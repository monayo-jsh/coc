package open.api.coc.clans.clean.domain.player.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import open.api.coc.clans.clean.domain.league.model.LeagueTierRule;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("플레이어 리그 이력")
class PlayerLeagueHistoryTest {

    private static final int LEGEND_LEAGUE_2 = 105000035;
    private static final int LEGEND_LEAGUE_1 = 105000036;

    @Test
    void 주간_토너먼트는_시즌_시작_7일_후에_끝난다() {
        assertThat(history(1797829200L, LEGEND_LEAGUE_2).endAt()).isEqualTo(Instant.parse("2026-12-28T05:00:00Z"));
    }

    @Test
    void 전설_리그_I_은_시즌_고유키가_종료_시각이다() {
        assertThat(history(1798434000L, LEGEND_LEAGUE_1).endAt()).isEqualTo(Instant.parse("2026-12-28T05:00:00Z"));
    }

    @Test
    void 전투_수는_승패를_합한_횟수다() {
        PlayerLeagueHistory history = history(1797829200L, LEGEND_LEAGUE_2);

        assertThat(history.attackCount()).isEqualTo(25);
        assertThat(history.defenseCount()).isEqualTo(28);
    }

    @Test
    void 승급_인원은_그룹_인원의_비율로_계산한다() {
        LeagueTierRule rule = LeagueTierRule.of(LEGEND_LEAGUE_2).orElseThrow();

        assertThat(rule.promoteCount(100)).isEqualTo(3);
        assertThat(rule.demoteCount(100)).isEqualTo(15);
        assertThat(LeagueTierRule.of(LEGEND_LEAGUE_1)).isEmpty();
    }

    private PlayerLeagueHistory history(Long seasonId, Integer tierId) {
        return new PlayerLeagueHistory("#A", seasonId, tierId, 1126, 68, 25, 0, 0, 1, 27, 70, 30);
    }
}
