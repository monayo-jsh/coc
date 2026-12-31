package open.api.coc.clans.clean.domain.player.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO;
import open.api.coc.clans.clean.domain.player.repository.PlayerBattleLogRepository;
import open.api.coc.clans.clean.infrastructure.player.external.model.PlayerBattleLogListResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("전투 기록 수집")
class PlayerBattleLogServiceTest {

    private final List<PlayerBattleLog> saved = new ArrayList<>();
    private final PlayerBattleLogService service = new PlayerBattleLogService(new FakeRepository());

    @Test
    void 응답의_시각은_한국_시간으로_약탈량은_자원별로_변환한다() throws Exception {
        PlayerBattleLog battleLog = battleLogs("20261227T170130.000Z").get(0);

        assertThat(battleLog.battleAt()).isEqualTo(LocalDateTime.of(2026, 12, 28, 2, 1, 30));
        assertThat(battleLog.loot().gold()).isEqualTo(10);
        assertThat(battleLog.loot().darkElixir()).isEqualTo(3);
        assertThat(battleLog.extraLoot().gold()).isZero();
    }

    @Test
    void 다시_수집하면_새_전투만_저장한다() throws Exception {
        assertThat(service.saveNew("#A", battleLogs("20261227T010000.000Z", "20261227T020000.000Z"))).isEqualTo(2);
        assertThat(service.saveNew("#A", battleLogs("20261227T020000.000Z", "20261227T030000.000Z"))).isEqualTo(1);
        assertThat(saved).hasSize(3);
    }

    @Test
    void 공격_성적_순위는_최근_7일의_리그_공격만_집계한다() {
        FakeRepository rankingRepository = new FakeRepository();

        new PlayerBattleLogService(rankingRepository).findAttackRanking(10);

        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        assertThat(rankingRepository.rankingSince).isBetween(now.minusDays(7).minusMinutes(1), now.minusDays(7));
        assertThat(rankingRepository.rankingBattleTypes).containsExactly("ranked", "legend");
    }

    @Test
    void 공격받지_않은_방어전도_한_번만_저장한다() throws Exception {
        PlayerBattleLogListResponse response = new ObjectMapper().readValue("""
            {"items":[{"battleType":"ranked","attack":false,"armyShareCode":null,"opponentPlayerTag":null,"opponentName":null,
             "opponentTownHallLevel":0,"stars":0,"destructionPercentage":0,"battleTime":0,"battleTimestamp":"20261228T175544.000Z"}]}
            """, PlayerBattleLogListResponse.class);

        assertThat(service.saveNew("#A", response.toBattleLogs("#A"))).isEqualTo(1);
        assertThat(service.saveNew("#A", response.toBattleLogs("#A"))).isZero();
        assertThat(saved.get(0).opponentTag()).isEmpty();
    }

    private List<PlayerBattleLog> battleLogs(String... timestamps) throws Exception {
        String items = List.of(timestamps).stream().map("""
            {"battleType":"ranked","attack":true,"armyShareCode":"u1x0","opponentPlayerTag":"#B","opponentName":"상대",
             "opponentTownHallLevel":18,"stars":3,"destructionPercentage":100,"battleTime":120,"battleTimestamp":"%s",
             "lootedResources":[{"name":"Gold","amount":10},{"name":"DarkElixir","amount":3}],"availableLoot":[]}
            """::formatted).collect(Collectors.joining(","));

        return new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
                                 .readValue("{\"items\":[" + items + "]}", PlayerBattleLogListResponse.class)
                                 .toBattleLogs("#A");
    }

    private class FakeRepository implements PlayerBattleLogRepository {

        private LocalDateTime rankingSince;
        private List<String> rankingBattleTypes;

        @Override
        public List<PlayerAttackRankingDTO> findAttackRanking(LocalDateTime since, List<String> battleTypes, int minimumAttacks, int size) {
            rankingSince = since;
            rankingBattleTypes = battleTypes;
            return List.of();
        }

        @Override
        public boolean existsByPlayerTag(String playerTag) {
            return !saved.isEmpty();
        }

        @Override
        public Set<PlayerBattleLog.Key> findKeysSince(String playerTag, LocalDateTime since) {
            return saved.stream()
                        .filter(battleLog -> !battleLog.battleAt().isBefore(since))
                        .map(PlayerBattleLog::key)
                        .collect(Collectors.toCollection(HashSet::new));
        }

        @Override
        public List<PlayerBattleLog> findAllSince(String playerTag, LocalDateTime since) {
            return saved;
        }

        @Override
        public List<PlayerLeagueHistory> findLeagueHistories(String playerTag) {
            return List.of();
        }

        @Override
        public void saveAll(List<PlayerBattleLog> battleLogs) {
            saved.addAll(battleLogs);
        }

        @Override
        public void saveAllLeagueHistories(List<PlayerLeagueHistory> leagueHistories) {
        }
    }
}
