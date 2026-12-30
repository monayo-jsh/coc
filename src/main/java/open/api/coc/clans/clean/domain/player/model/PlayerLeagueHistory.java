package open.api.coc.clans.clean.domain.player.model;

/**
 * 플레이어 리그 시즌 결과
 *
 * @param leagueSeasonId 시즌 고유키 (epoch 초). 주간 리그는 시즌 시작, 월간으로 진행되는 전설 리그 I 은 시즌 종료 시각으로 제공된다
 */
public record PlayerLeagueHistory(
    String playerTag,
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
) { }
