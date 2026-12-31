package open.api.coc.clans.clean.infrastructure.player.external.model;

import java.util.List;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;

public record PlayerLeagueHistoryListResponse(List<Item> items) {

    public List<PlayerLeagueHistory> toLeagueHistories(String playerTag) {
        if (items == null) return List.of();
        return items.stream().map(item -> item.toLeagueHistory(playerTag)).toList();
    }

    public record Item(
        Long leagueSeasonId,
        Integer leagueTierId,
        Integer leagueTrophies,
        Integer placement,
        Integer attackWins,
        Integer attackLosses,
        Integer attackStars,
        Integer defenseWins,
        Integer defenseLosses,
        Integer defenseStars,
        Integer maxBattles
    ) {

        private PlayerLeagueHistory toLeagueHistory(String playerTag) {
            return new PlayerLeagueHistory(playerTag, leagueSeasonId, leagueTierId, leagueTrophies, placement,
                                           attackWins, attackLosses, attackStars,
                                           defenseWins, defenseLosses, defenseStars, maxBattles);
        }
    }
}
