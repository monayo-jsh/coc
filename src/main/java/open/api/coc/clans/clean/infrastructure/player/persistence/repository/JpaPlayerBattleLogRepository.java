package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import java.time.LocalDateTime;
import java.util.List;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerBattleLogEntity;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JpaPlayerBattleLogRepository extends JpaRepository<PlayerBattleLogEntity, Long> {

    boolean existsByPlayerTag(String playerTag);

    List<PlayerBattleLogEntity> findAllByPlayerTagAndBattleAtGreaterThanEqual(String playerTag, LocalDateTime battleAt);

    List<PlayerBattleLogEntity> findAllByPlayerTagAndBattleAtGreaterThanEqualOrderByBattleAtDesc(String playerTag, LocalDateTime battleAt);

    @Query("""
        select new open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO(
                   player.playerTag, player.name, player.townHallLevel, count(battle), avg(battle.stars), avg(battle.destructionPercentage),
                   sum(case when battle.stars = 3 then 1L else 0L end))
          from PlayerBattleLogEntity battle
          join PlayerEntity player on player.playerTag = battle.playerTag
         where battle.attackYn = open.api.coc.clans.database.entity.common.YnType.Y
           and battle.battleType in :battleTypes
           and battle.battleAt >= :since
         group by player.playerTag, player.name, player.townHallLevel
        having count(battle) >= :minimumAttacks
         order by avg(case when battle.stars = 3 then 1.0 else 0.0 end) desc, count(battle) desc, avg(battle.destructionPercentage) desc
        """)
    List<PlayerAttackRankingDTO> findAttackRanking(@Param("since") LocalDateTime since, @Param("battleTypes") List<String> battleTypes,
                                                   @Param("minimumAttacks") long minimumAttacks, Limit limit);

}
