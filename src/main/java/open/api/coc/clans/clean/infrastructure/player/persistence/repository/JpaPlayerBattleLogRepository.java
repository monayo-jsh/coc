package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import java.time.LocalDateTime;
import java.util.List;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerBattleLogEntity;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaPlayerBattleLogRepository extends JpaRepository<PlayerBattleLogEntity, Long> {

    boolean existsByPlayerTag(String playerTag);

    List<PlayerBattleLogEntity> findAllByPlayerTagAndBattleAtGreaterThanEqual(String playerTag, LocalDateTime battleAt);

    List<PlayerBattleLogEntity> findAllByPlayerTagOrderByBattleAtDesc(String playerTag, Limit limit);

}
