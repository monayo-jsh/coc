package open.api.coc.clans.clean.application.monitoring;

import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.monitoring.model.FailureCause;
import open.api.coc.clans.clean.domain.monitoring.model.JobResult;
import open.api.coc.clans.clean.domain.monitoring.model.JobRun;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.external.SlackNotifier;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerHistoryEntity;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerStatusEntity;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository.JpaSchedulerHistoryRepository;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository.JpaSchedulerStatusRepository;
import open.api.coc.clans.clean.presentation.monitoring.dto.SchedulerHistoryResponse;
import open.api.coc.clans.clean.presentation.monitoring.dto.SchedulerMonitorResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SchedulerMonitorUseCase {

    private static final Duration SLOW = Duration.ofSeconds(5);
    private static final Duration HISTORY_RETENTION = Duration.ofDays(30);
    // 일시적인 오류는 알리지 않는다
    private static final int ALERT_FAILURES = 3;
    private static final Duration ALERT_FAILING_TIME = Duration.ofMinutes(5);

    private final JpaSchedulerStatusRepository statusRepository;
    private final JpaSchedulerHistoryRepository historyRepository;
    private final SchedulerAlertService alertService;
    private final SlackNotifier slackNotifier;

    @Transactional
    public void record(JobRun run, Instant startedAt, long elapsedMillis) {
        SchedulerJob job = run.getJob();
        SchedulerStatusEntity status = statusRepository.findById(job).orElseGet(() -> new SchedulerStatusEntity(job));
        boolean isResultChanged = status.getResult() != run.getResult();

        status.change(run, startedAt, startedAt.plusMillis(elapsedMillis));
        statusRepository.save(status);

        if (isHistoryRequired(run, isResultChanged, elapsedMillis)) {
            historyRepository.save(new SchedulerHistoryEntity(run, startedAt, elapsedMillis));
        }

        changeAlerts(run, status);
    }

    // 1분마다 실행되는 작업은 결과가 바뀌거나 오래 걸렸을 때만 남긴다
    private boolean isHistoryRequired(JobRun run, boolean isResultChanged, long elapsedMillis) {
        if (!run.getJob().isFrequent()) return true;
        return isResultChanged || (run.getResult() == JobResult.SUCCESS && elapsedMillis >= SLOW.toMillis());
    }

    private void changeAlerts(JobRun run, SchedulerStatusEntity status) {
        SchedulerJob job = run.getJob();
        alertService.resolveLate(job);

        if (run.getResult() == JobResult.FAILED) {
            if (run.getCause() == FailureCause.API_KEY) {
                alertService.openApiKey();
            } else if (isFailureContinued(status)) {
                if (run.getCause() == FailureCause.API_DOWN) alertService.openApiDown();
                else alertService.openFailure(job);
            }
            return;
        }

        if (run.getResult().isSucceeded()) {
            alertService.resolveFailure(job);
            // 대상이 없으면 API 를 호출하지 않으므로 복구로 보지 않는다
            if (job.isApiProbe() && run.getTotalCount() > 0) alertService.resolveApi();
        }
    }

    private boolean isFailureContinued(SchedulerStatusEntity status) {
        return status.getConsecutiveFailures() >= ALERT_FAILURES
            && !status.getFailingSince().plus(ALERT_FAILING_TIME).isAfter(status.getFinishedAt());
    }

    /** 예정 시간이 한참 지났는데 실행되지 않은 작업을 찾는다. 서버가 꺼져 있던 시간은 세지 않는다. */
    @Transactional
    public void checkLateJobs(Instant serverStartedAt, Instant now) {
        Map<SchedulerJob, SchedulerStatusEntity> statuses = findStatuses();

        for (SchedulerJob job : SchedulerJob.values()) {
            SchedulerStatusEntity status = statuses.get(job);
            Instant base = status == null || status.getFinishedAt().isBefore(serverStartedAt) ? serverStartedAt : status.getFinishedAt();
            if (job.isLate(base, now)) alertService.openLate(job);
        }
    }

    @Transactional
    public void deleteOldHistories(Instant now) {
        historyRepository.deleteAllBefore(now.minus(HISTORY_RETENTION));
    }

    @Transactional(readOnly = true)
    public SchedulerMonitorResponse getMonitor() {
        Map<SchedulerJob, SchedulerStatusEntity> statuses = findStatuses();

        return new SchedulerMonitorResponse(
            slackNotifier.isEnabled(),
            alertService.findOpened().stream().map(SchedulerMonitorResponse.Alert::from).toList(),
            Arrays.stream(SchedulerJob.values()).map(job -> SchedulerMonitorResponse.Job.of(job, statuses.get(job))).toList());
    }

    @Transactional(readOnly = true)
    public List<SchedulerHistoryResponse> getHistories(SchedulerJob job) {
        return historyRepository.findTop20ByJobOrderByStartedAtDesc(job).stream().map(SchedulerHistoryResponse::from).toList();
    }

    private Map<SchedulerJob, SchedulerStatusEntity> findStatuses() {
        return statusRepository.findAll().stream().collect(Collectors.toMap(SchedulerStatusEntity::getJob, Function.identity()));
    }

}
