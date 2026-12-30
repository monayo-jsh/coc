package open.api.coc.clans.clean.presentation.player.dto;

import java.time.Duration;
import java.util.List;
import open.api.coc.clans.clean.domain.league.model.LeagueTierRule;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueGroup;
import open.api.coc.clans.clean.presentation.league.dto.LeagueResponse;

public record PlayerLeagueGroupResponse(
    LeagueResponse league,
    long endAt,
    Integer maxBattles,
    Integer promoteCount,
    Integer demoteCount,
    List<PlayerLeagueGroup.Member> members,
    List<BattleLog> attackLogs,
    List<BattleLog> defenseLogs
) {

    public static PlayerLeagueGroupResponse of(PlayerLeagueGroup group, LeagueResponse league) {
        LeagueTierRule rule = LeagueTierRule.of(group.leagueTierId()).orElse(null);
        int groupSize = group.members().size();
        return new PlayerLeagueGroupResponse(league, group.startAt().plus(Duration.ofDays(7)).toEpochMilli(),
                                             rule == null ? null : rule.battleCount(),
                                             rule == null ? null : rule.promoteCount(groupSize),
                                             rule == null ? null : rule.demoteCount(groupSize),
                                             group.members(), toBattleLogs(group.attackLogs()), toBattleLogs(group.defenseLogs()));
    }

    private static List<BattleLog> toBattleLogs(List<PlayerLeagueGroup.BattleLog> battleLogs) {
        return battleLogs.stream()
                         .map(log -> new BattleLog(log.opponentTag(), log.opponentName(), log.stars(), log.destructionPercentage(),
                                                   log.trophies(), log.battleAt().toEpochMilli()))
                         .toList();
    }

    public record BattleLog(String opponentTag, String opponentName, int stars, int destructionPercentage, int trophies, long battleAt) { }
}
