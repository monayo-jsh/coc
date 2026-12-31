package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerLeagueGroupSnapshotEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaPlayerLeagueGroupSnapshotRepository extends JpaRepository<PlayerLeagueGroupSnapshotEntity, String> {
}
