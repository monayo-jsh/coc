package open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.clans.clean.domain.monitoring.model.JobResult;
import open.api.coc.clans.clean.domain.monitoring.model.JobRun;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import org.hibernate.annotations.Comment;

/**
 * 스케줄러 실행 이력
 */
@Getter
@NoArgsConstructor
@Entity
@Table(
    name = "tb_scheduler_history",
    indexes = {
        @Index(name = "idx_scheduler_history_job", columnList = "job, started_at"),
        @Index(name = "idx_scheduler_history_started_at", columnList = "started_at")
    }
)
public class SchedulerHistoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Comment("작업")
    @Enumerated(EnumType.STRING)
    @Column(name = "job", nullable = false, columnDefinition = "varchar(50)")
    private SchedulerJob job;

    @Comment("실행 결과")
    @Enumerated(EnumType.STRING)
    @Column(name = "result", nullable = false, columnDefinition = "varchar(20)")
    private JobResult result;

    @Comment("시작 시각")
    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Comment("수행시간(ms)")
    @Column(name = "elapsed_millis", nullable = false)
    private long elapsedMillis;

    @Comment("대상 수")
    @Column(name = "total_count", nullable = false)
    private int totalCount;

    @Comment("실패 수")
    @Column(name = "failed_count", nullable = false)
    private int failedCount;

    @Comment("오류")
    @Column(name = "error", length = 500)
    private String error;

    public SchedulerHistoryEntity(JobRun run, Instant startedAt, long elapsedMillis) {
        this.job = run.getJob();
        this.result = run.getResult();
        this.startedAt = startedAt;
        this.elapsedMillis = elapsedMillis;
        this.totalCount = run.getTotalCount();
        this.failedCount = run.getFailedCount();
        this.error = run.getError();
    }

}
