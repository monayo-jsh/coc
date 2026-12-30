package open.api.coc.clans.clean.presentation.player.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO;

public record RankingAttackResponse(
    @Schema(description = "태그") String tag,
    @Schema(description = "이름") String name,
    @Schema(description = "타운홀 레벨") Integer townHallLevel,
    @Schema(description = "공격 수") Long attackCount,
    @Schema(description = "평균 별") Double averageStars,
    @Schema(description = "평균 파괴율") Double averageDestruction,
    @Schema(description = "3별 공격 수") Long threeStars
) {

    public static RankingAttackResponse from(PlayerAttackRankingDTO ranking) {
        return new RankingAttackResponse(ranking.tag(), ranking.name(), ranking.townHallLevel(), ranking.attackCount(),
                                         ranking.averageStars(), ranking.averageDestruction(), ranking.threeStars());
    }

}
