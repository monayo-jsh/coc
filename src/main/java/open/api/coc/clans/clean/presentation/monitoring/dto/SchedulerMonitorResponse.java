package open.api.coc.clans.clean.presentation.monitoring.dto;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import open.api.coc.clans.clean.domain.monitoring.model.JobResult;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerAlertEntity;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerStatusEntity;

public record SchedulerMonitorResponse(boolean slackEnabled, List<Alert> alerts, List<Job> jobs) {

    public record Alert(String title, String description, Instant openedAt) {

        public static Alert from(SchedulerAlertEntity alert) {
            return new Alert(alert.getTitle(), alert.getDescription(), alert.getOpenedAt());
        }
    }

    /** 아직 실행된 적이 없으면 result 이하가 없다. */
    public record Job(String id, String title, String cycle, boolean frequent, JobResult result, Instant startedAt, Long elapsedMillis,
                      Instant succeededAt, Integer totalCount, Integer failedCount, Integer consecutiveFailures, String error) {

        public static Job of(SchedulerJob job, SchedulerStatusEntity status) {
            if (status == null) {
                return new Job(job.name(), job.getTitle(), job.getCycle(), job.isFrequent(), null, null, null, null, null, null, null, null);
            }
            return new Job(job.name(), job.getTitle(), job.getCycle(), job.isFrequent(), status.getResult(), status.getStartedAt(),
                           Duration.between(status.getStartedAt(), status.getFinishedAt()).toMillis(), status.getSucceededAt(),
                           status.getTotalCount(), status.getFailedCount(), status.getConsecutiveFailures(), status.getError());
        }
    }

}
