package open.api.coc.clans.clean.application.monitoring;

import java.time.Duration;
import java.time.Instant;
import java.util.function.Consumer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.domain.monitoring.model.JobResult;
import open.api.coc.clans.clean.domain.monitoring.model.JobRun;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import org.springframework.stereotype.Component;

/**
 * 스케줄러 작업을 실행하고 수행시간과 결과를 남긴다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class SchedulerMonitor {

    private final SchedulerMonitorUseCase monitorUseCase;

    public void run(SchedulerJob job, Consumer<JobRun> task) {
        JobRun run = new JobRun(job);
        Instant startedAt = Instant.now();
        long startedNanos = System.nanoTime();

        try {
            task.accept(run);
        } catch (Exception e) {
            run.abort(e);
        }

        long elapsedMillis = Duration.ofNanos(System.nanoTime() - startedNanos).toMillis();
        if (!job.isFrequent() || run.getResult() != JobResult.SUCCESS) {
            log.info("[스케줄러] {} {} ({}초) 대상 {}건, 실패 {}건", job.getTitle(), run.getResult(), elapsedMillis / 1000.0, run.getTotalCount(), run.getFailedCount());
        }

        try {
            monitorUseCase.record(run, startedAt, elapsedMillis);
        } catch (Exception e) {
            // 모니터링 때문에 수집이 멈추지 않도록 한다
            log.error("[스케줄러] {} 결과 저장 실패", job.getTitle(), e);
        }
    }

}
