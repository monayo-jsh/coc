package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import java.util.List;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerLeagueHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaPlayerLeagueHistoryRepository extends JpaRepository<PlayerLeagueHistoryEntity, PlayerLeagueHistoryEntity.Id> {

    List<PlayerLeagueHistoryEntity> findAllByIdPlayerTagOrderByIdLeagueSeasonIdDesc(String playerTag);

}
