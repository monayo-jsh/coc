package open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository;

import java.time.Instant;
import java.util.List;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerAlertEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/**
 * 여러 작업과 알림 전송이 같은 행을 함께 바꾸므로 필요한 컬럼만 직접 수정한다.
 */
@Transactional
public interface JpaSchedulerAlertRepository extends JpaRepository<SchedulerAlertEntity, String> {

    List<SchedulerAlertEntity> findAllByResolvedAtIsNullOrderByOpenedAt();

    @Modifying
    @Query(value = """
        insert ignore into tb_scheduler_alert (alert_key, title, description, opened_at)
        values (:key, :title, :description, :now)
        """, nativeQuery = true)
    void insertIfAbsent(String key, String title, String description, Instant now);

    // 복구를 알리기 전에 다시 발생하면 이어진 문제로 본다
    @Modifying
    @Query("update SchedulerAlertEntity alert set alert.resolvedAt = null where alert.key = :key and alert.resolvedAt is not null")
    void reopen(String key);

    @Modifying
    @Query("update SchedulerAlertEntity alert set alert.resolvedAt = :now where alert.key = :key and alert.resolvedAt is null")
    void resolve(String key, Instant now);

    @Modifying
    @Query("update SchedulerAlertEntity alert set alert.sentAt = :now where alert.key = :key")
    void markSent(String key, Instant now);

    @Modifying
    @Query("delete from SchedulerAlertEntity alert where alert.key = :key and alert.resolvedAt is not null")
    void deleteResolved(String key);

}
