package open.api.coc.clans.clean.presentation.player.dto;

import open.api.coc.clans.clean.domain.league.model.LeagueTierRule;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.presentation.league.dto.LeagueResponse;

public record PlayerLeagueHistoryResponse(
    LeagueResponse league,
    long endAt,
    Integer placement,
    Integer trophies,
    int attackCount,
    int defenseCount,
    Integer maxBattles,
    Integer promotePercentage,
    Integer demotePercentage
) {

    public static PlayerLeagueHistoryResponse of(PlayerLeagueHistory history, LeagueResponse league) {
        LeagueTierRule rule = LeagueTierRule.of(history.leagueTierId()).orElse(null);
        return new PlayerLeagueHistoryResponse(league, history.endAt().toEpochMilli(), history.placement(), history.leagueTrophies(),
                                               history.attackCount(), history.defenseCount(), history.maxBattles(),
                                               rule == null ? null : rule.promotePercentage(),
                                               rule == null ? null : rule.demotePercentage());
    }
}
