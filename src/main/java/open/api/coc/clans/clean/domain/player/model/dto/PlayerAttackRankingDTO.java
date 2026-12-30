package open.api.coc.clans.clean.domain.player.model.dto;

/** 기간 내 플레이어 공격 성적 */
public record PlayerAttackRankingDTO(
    String tag,
    String name,
    Integer townHallLevel,
    Long attackCount,
    Double averageStars,
    Double averageDestruction,
    Long threeStars
) { }
