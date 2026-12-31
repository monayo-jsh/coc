package open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository;

import java.time.Instant;
import java.util.List;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface JpaSchedulerHistoryRepository extends JpaRepository<SchedulerHistoryEntity, Long> {

    List<SchedulerHistoryEntity> findTop20ByJobOrderByStartedAtDesc(SchedulerJob job);

    @Modifying
    @Query("delete from SchedulerHistoryEntity history where history.startedAt < :before")
    int deleteAllBefore(Instant before);

}
