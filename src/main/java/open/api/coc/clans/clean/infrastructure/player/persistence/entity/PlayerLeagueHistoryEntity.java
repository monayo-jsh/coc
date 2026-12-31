package open.api.coc.clans.clean.infrastructure.player.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.io.Serializable;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import org.hibernate.annotations.Comment;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "tb_player_league_history")
@Comment("플레이어 리그 시즌 결과")
public class PlayerLeagueHistoryEntity {

    @EmbeddedId
    private Id id;

    @Comment("리그 티어 고유키 (tb_league)")
    @Column(name = "league_tier_id")
    private Integer leagueTierId;

    @Comment("시즌 트로피")
    @Column(name = "league_trophies")
    private Integer leagueTrophies;

    @Comment("순위")
    @Column(name = "placement")
    private Integer placement;

    @Comment("공격 성공 수")
    @Column(name = "attack_wins")
    private Integer attackWins;

    @Comment("공격 실패 수")
    @Column(name = "attack_losses")
    private Integer attackLosses;

    @Comment("공격 별 (API 가 0 으로 제공)")
    @Column(name = "attack_stars")
    private Integer attackStars;

    @Comment("방어 성공 수")
    @Column(name = "defense_wins")
    private Integer defenseWins;

    @Comment("방어 실패 수")
    @Column(name = "defense_losses")
    private Integer defenseLosses;

    @Comment("방어 시 내준 별")
    @Column(name = "defense_stars")
    private Integer defenseStars;

    @Comment("시즌 최대 전투 수")
    @Column(name = "max_battles")
    private Integer maxBattles;

    public static PlayerLeagueHistoryEntity from(PlayerLeagueHistory history) {
        PlayerLeagueHistoryEntity entity = new PlayerLeagueHistoryEntity();
        entity.id = new Id(history.playerTag(), history.leagueSeasonId());
        entity.leagueTierId = history.leagueTierId();
        entity.leagueTrophies = history.leagueTrophies();
        entity.placement = history.placement();
        entity.attackWins = history.attackWins();
        entity.attackLosses = history.attackLosses();
        entity.attackStars = history.attackStars();
        entity.defenseWins = history.defenseWins();
        entity.defenseLosses = history.defenseLosses();
        entity.defenseStars = history.defenseStars();
        entity.maxBattles = history.maxBattles();
        return entity;
    }

    public PlayerLeagueHistory toLeagueHistory() {
        return new PlayerLeagueHistory(id.getPlayerTag(), id.getLeagueSeasonId(), leagueTierId, leagueTrophies, placement,
                                       attackWins, attackLosses, attackStars,
                                       defenseWins, defenseLosses, defenseStars, maxBattles);
    }

    @Getter
    @EqualsAndHashCode
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Embeddable
    public static class Id implements Serializable {

        @Column(name = "player_tag", length = 100)
        private String playerTag;

        @Column(name = "league_season_id")
        private Long leagueSeasonId;
    }
}
