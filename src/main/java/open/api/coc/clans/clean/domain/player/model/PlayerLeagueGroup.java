package open.api.coc.clans.clean.domain.player.model;

import java.time.Instant;
import java.util.List;

/**
 * 플레이어가 참여 중인 주간 토너먼트 그룹
 *
 * @param members     트로피 순으로 정렬된 그룹 전체 참여자
 * @param attackLogs  조회한 플레이어의 이번 토너먼트 공격
 * @param defenseLogs 조회한 플레이어의 이번 토너먼트 방어
 */
public record PlayerLeagueGroup(
    Integer leagueTierId,
    Instant startAt,
    List<Member> members,
    List<BattleLog> attackLogs,
    List<BattleLog> defenseLogs
) {

    public record Member(String tag, String name, String clanName, int trophies, int attackCount, int defenseCount) { }

    public record BattleLog(String opponentTag, String opponentName, int stars, int destructionPercentage, int trophies, Instant battleAt) { }
}
