package open.api.coc.clans.database.repository.player;

import java.util.List;
import open.api.coc.clans.database.entity.common.YnType;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerEntity;
import open.api.coc.clans.domain.ranking.RankingHallOfFame;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface PlayerRepository extends JpaRepository<PlayerEntity, String> {

    @Query("select p"
        + " from PlayerEntity p"
        + " left join fetch LeagueEntity l on l.id = p.league.id"
        + " left join fetch ClanEntity c on c.tag = p.clan.tag"
        + " left join fetch ClanBadgeEntity cb on cb.tag = c.tag"
    )
    List<PlayerEntity> findAll();

    @Query("select p"
        + " from PlayerEntity p"
        + " left join fetch LeagueEntity l on l.id = p.league.id"
        + " left join fetch ClanEntity c on c.tag = p.clan.tag"
        + " left join fetch ClanBadgeEntity cb on cb.tag = c.tag"
        + " where p.name like CONCAT(:name, '%')"
    )
    List<PlayerEntity> findByName(String name);

    @Query("select p"
        + " from PlayerEntity p"
        + " left join fetch LeagueEntity l on l.id = p.league.id"
        + " left join fetch ClanEntity c on c.tag = p.clan.tag"
        + " left join fetch ClanBadgeEntity cb on cb.tag = c.tag"
        + " where p.supportYn = :supportYn"
    )
    List<PlayerEntity> findAllBySupportYn(YnType supportYn);

    @Query("select p.playerTag from PlayerEntity p")
    List<String> findAllPlayerTag();

    @Query("select p.playerTag from PlayerEntity p")
    List<String> findAllPlayersNotIn(List<String> playerTags);

    @Query("select player.name as name, player.playerTag as tag, player.trophies as score, player.townHallLevel as townHallLevel from PlayerEntity player order by player.trophies desc")
    List<RankingHallOfFame> selectRankingTrophiesCurrent(Pageable pageable);

    @Query("select player.name as name, player.playerTag as tag, player.attackWins as score, player.townHallLevel as townHallLevel from PlayerEntity player order by player.attackWins desc")
    List<RankingHallOfFame> selectRankingAttackWins(Pageable pageable);

}
