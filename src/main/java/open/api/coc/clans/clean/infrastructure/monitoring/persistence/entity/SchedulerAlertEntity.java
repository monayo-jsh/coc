package open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

/**
 * 해결되지 않은 문제. 복구를 알리면 삭제한다. 재배포해도 같은 문제를 다시 알리지 않도록 DB 에 둔다.
 */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "tb_scheduler_alert")
public class SchedulerAlertEntity {

    @Id
    @Comment("문제 구분")
    @Column(name = "alert_key", length = 100)
    private String key;

    @Comment("제목")
    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Comment("안내")
    @Column(name = "description", nullable = false, length = 500)
    private String description;

    @Comment("발생 시각")
    @Column(name = "opened_at", nullable = false)
    private Instant openedAt;

    @Comment("복구 시각")
    @Column(name = "resolved_at")
    private Instant resolvedAt;

    @Comment("Slack 전송 시각")
    @Column(name = "sent_at")
    private Instant sentAt;

    public boolean isResolved() {
        return resolvedAt != null;
    }

    public boolean isSent() {
        return sentAt != null;
    }

}
