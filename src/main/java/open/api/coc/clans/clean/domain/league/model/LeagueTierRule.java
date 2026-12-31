package open.api.coc.clans.clean.domain.league.model;

import java.util.List;
import java.util.Optional;

/**
 * 주간 토너먼트로 진행되는 플레이어 리그 티어의 규칙 (API 가 제공하지 않아 게임 데이터 기준으로 관리)
 *
 * @param battleCount       공격·방어 각각의 최대 전투 수
 * @param promotePercentage 승급 비율
 * @param demotePercentage  강등 비율
 */
public record LeagueTierRule(int battleCount, int promotePercentage, int demotePercentage) {

    private static final int FIRST_TIER_ID = 105000001; // 해골 리그 1

    // 해골 리그 1 ~ 전설 리그 II. 월간으로 진행되는 전설 리그 I 은 승급·강등 비율이 없어 제외
    private static final List<LeagueTierRule> RULES = List.of(
        new LeagueTierRule(6, 50, 0), new LeagueTierRule(6, 50, 5), new LeagueTierRule(6, 50, 5),
        new LeagueTierRule(6, 50, 5), new LeagueTierRule(6, 50, 5), new LeagueTierRule(6, 50, 5),
        new LeagueTierRule(8, 50, 5), new LeagueTierRule(8, 40, 10), new LeagueTierRule(8, 40, 10),
        new LeagueTierRule(8, 35, 10), new LeagueTierRule(8, 40, 15), new LeagueTierRule(8, 35, 15),
        new LeagueTierRule(10, 30, 15), new LeagueTierRule(10, 40, 15), new LeagueTierRule(10, 35, 15),
        new LeagueTierRule(10, 30, 15), new LeagueTierRule(10, 40, 15), new LeagueTierRule(10, 35, 15),
        new LeagueTierRule(12, 30, 15), new LeagueTierRule(12, 35, 20), new LeagueTierRule(12, 30, 20),
        new LeagueTierRule(12, 30, 20), new LeagueTierRule(12, 35, 20), new LeagueTierRule(12, 30, 20),
        new LeagueTierRule(12, 25, 20), new LeagueTierRule(12, 35, 20), new LeagueTierRule(12, 30, 20),
        new LeagueTierRule(14, 25, 20), new LeagueTierRule(14, 20, 20), new LeagueTierRule(14, 20, 20),
        new LeagueTierRule(18, 20, 20), new LeagueTierRule(18, 20, 20), new LeagueTierRule(18, 15, 15),
        new LeagueTierRule(24, 5, 15), new LeagueTierRule(30, 3, 15)
    );

    public static Optional<LeagueTierRule> of(Integer leagueTierId) {
        if (leagueTierId == null) return Optional.empty();

        int index = leagueTierId - FIRST_TIER_ID;
        return index >= 0 && index < RULES.size() ? Optional.of(RULES.get(index)) : Optional.empty();
    }

    public int promoteCount(int groupSize) {
        return groupSize * promotePercentage / 100;
    }

    public int demoteCount(int groupSize) {
        return groupSize * demotePercentage / 100;
    }
}
