package open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.clans.clean.domain.monitoring.model.JobResult;
import open.api.coc.clans.clean.domain.monitoring.model.JobRun;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import org.hibernate.annotations.Comment;

/**
 * 스케줄러 작업별 마지막 실행 상태
 */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "tb_scheduler_status")
public class SchedulerStatusEntity {

    // 작업이 늘어도 컬럼을 바꾸지 않도록 enum 대신 문자열로 저장한다
    @Id
    @Comment("작업")
    @Enumerated(EnumType.STRING)
    @Column(name = "job", columnDefinition = "varchar(50)")
    private SchedulerJob job;

    @Comment("마지막 실행 결과")
    @Enumerated(EnumType.STRING)
    @Column(name = "result", nullable = false, columnDefinition = "varchar(20)")
    private JobResult result;

    @Comment("마지막 시작 시각")
    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Comment("마지막 종료 시각")
    @Column(name = "finished_at", nullable = false)
    private Instant finishedAt;

    @Comment("마지막 성공 시각")
    @Column(name = "succeeded_at")
    private Instant succeededAt;

    @Comment("대상 수")
    @Column(name = "total_count", nullable = false)
    private int totalCount;

    @Comment("실패 수")
    @Column(name = "failed_count", nullable = false)
    private int failedCount;

    @Comment("연속 실패 횟수")
    @Column(name = "consecutive_failures", nullable = false)
    private int consecutiveFailures;

    @Comment("연속 실패가 시작된 시각")
    @Column(name = "failing_since")
    private Instant failingSince;

    @Comment("마지막 실행의 오류")
    @Column(name = "error", length = 500)
    private String error;

    public SchedulerStatusEntity(SchedulerJob job) {
        this.job = job;
    }

    public void change(JobRun run, Instant startedAt, Instant finishedAt) {
        this.result = run.getResult();
        this.startedAt = startedAt;
        this.finishedAt = finishedAt;
        this.totalCount = run.getTotalCount();
        this.failedCount = run.getFailedCount();
        this.error = run.getError();

        if (result == JobResult.FAILED) {
            consecutiveFailures++;
            if (failingSince == null) failingSince = finishedAt;
        } else if (result.isSucceeded()) {
            consecutiveFailures = 0;
            failingSince = null;
            succeededAt = finishedAt;
        }
    }

}
