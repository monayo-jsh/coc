package open.api.coc.clans.clean.domain.monitoring.model;

import java.util.Collection;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Consumer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.client.RestClientException;

/**
 * 작업 1회의 실행 결과. 대상을 병렬로 처리해도 된다.
 */
@Slf4j
public class JobRun {

    private static final int MAX_ERROR_LENGTH = 500;

    private final SchedulerJob job;
    private final AtomicInteger totalCount = new AtomicInteger();
    private final AtomicInteger failedCount = new AtomicInteger();
    private final AtomicReference<Failure> lastFailure = new AtomicReference<>();
    private volatile boolean aborted;
    private volatile boolean skipped;

    public JobRun(SchedulerJob job) {
        this.job = job;
    }

    public void forEach(Collection<String> targets, Consumer<String> action) {
        targets.forEach(target -> attempt(target, () -> action.accept(target)));
    }

    /** 한 건의 실패가 나머지 수집을 막지 않도록 실패를 기록하고 넘어간다. */
    public void attempt(String target, Runnable action) {
        totalCount.incrementAndGet();
        try {
            action.run();
        } catch (Exception e) {
            failedCount.incrementAndGet();
            lastFailure.set(new Failure(target + " - " + e.getMessage(), FailureCause.of(e)));

            if (e instanceof RestClientException) {
                log.warn("[스케줄러] {} 실패: {} - {}", job.getTitle(), target, e.getMessage());
            } else {
                log.error("[스케줄러] {} 실패: {}", job.getTitle(), target, e);
            }
        }
    }

    public void skip() {
        skipped = true;
    }

    public void abort(Exception e) {
        aborted = true;
        lastFailure.set(new Failure(String.valueOf(e.getMessage()), FailureCause.of(e)));
        log.error("[스케줄러] {} 중단", job.getTitle(), e);
    }

    public JobResult getResult() {
        if (aborted) return JobResult.FAILED;
        if (skipped) return JobResult.SKIPPED;
        if (getFailedCount() == 0) return JobResult.SUCCESS;
        return getFailedCount() * 2 >= getTotalCount() ? JobResult.FAILED : JobResult.PARTIAL;
    }

    public SchedulerJob getJob() {
        return job;
    }

    public int getTotalCount() {
        return totalCount.get();
    }

    public int getFailedCount() {
        return failedCount.get();
    }

    public FailureCause getCause() {
        Failure failure = lastFailure.get();
        return failure == null ? null : failure.cause();
    }

    public String getError() {
        Failure failure = lastFailure.get();
        if (failure == null) return null;
        return failure.message().length() <= MAX_ERROR_LENGTH ? failure.message() : failure.message().substring(0, MAX_ERROR_LENGTH);
    }

    private record Failure(String message, FailureCause cause) {
    }

}
