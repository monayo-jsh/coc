package open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository;

import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerStatusEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaSchedulerStatusRepository extends JpaRepository<SchedulerStatusEntity, SchedulerJob> {
}
