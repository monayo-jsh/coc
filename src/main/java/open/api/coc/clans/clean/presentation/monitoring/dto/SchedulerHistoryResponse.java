package open.api.coc.clans.clean.presentation.monitoring.dto;

import java.time.Instant;
import open.api.coc.clans.clean.domain.monitoring.model.JobResult;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerHistoryEntity;

public record SchedulerHistoryResponse(JobResult result, Instant startedAt, long elapsedMillis, int totalCount, int failedCount, String error) {

    public static SchedulerHistoryResponse from(SchedulerHistoryEntity history) {
        return new SchedulerHistoryResponse(history.getResult(), history.getStartedAt(), history.getElapsedMillis(),
                                            history.getTotalCount(), history.getFailedCount(), history.getError());
    }

}
