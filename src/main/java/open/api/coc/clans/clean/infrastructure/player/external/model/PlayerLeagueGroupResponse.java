package open.api.coc.clans.clean.infrastructure.player.external.model;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueGroup;

public record PlayerLeagueGroupResponse(List<Member> members, List<BattleLog> attackLogs, List<BattleLog> defenseLogs) {

    public PlayerLeagueGroup toLeagueGroup(Integer leagueTierId, Instant startAt) {
        return new PlayerLeagueGroup(leagueTierId, startAt, toMembers(), toBattleLogs(attackLogs), toBattleLogs(defenseLogs));
    }

    private List<PlayerLeagueGroup.Member> toMembers() {
        if (members == null) return List.of();
        return members.stream()
                      .map(Member::toMember)
                      .sorted(Comparator.comparingInt(PlayerLeagueGroup.Member::trophies).reversed())
                      .toList();
    }

    private List<PlayerLeagueGroup.BattleLog> toBattleLogs(List<BattleLog> battleLogs) {
        if (battleLogs == null) return List.of();
        return battleLogs.stream().map(BattleLog::toBattleLog).toList();
    }

    public record Member(
        String playerTag,
        String playerName,
        String clanName,
        int leagueTrophies,
        int attackWinCount,
        int attackLoseCount,
        int defenseWinCount,
        int defenseLoseCount
    ) {

        // 게임과 같이 승패와 관계없이 진행한 횟수로 표시한다
        private PlayerLeagueGroup.Member toMember() {
            return new PlayerLeagueGroup.Member(playerTag, playerName, clanName, leagueTrophies,
                                                attackWinCount + attackLoseCount, defenseWinCount + defenseLoseCount);
        }
    }

    public record BattleLog(
        String opponentPlayerTag,
        String opponentName,
        int stars,
        int destructionPercentage,
        int trophies,
        Instant creationTime
    ) {

        private PlayerLeagueGroup.BattleLog toBattleLog() {
            return new PlayerLeagueGroup.BattleLog(opponentPlayerTag, opponentName, stars, destructionPercentage, trophies, creationTime);
        }
    }
}
