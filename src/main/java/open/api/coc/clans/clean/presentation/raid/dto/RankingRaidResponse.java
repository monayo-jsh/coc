package open.api.coc.clans.clean.presentation.raid.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record RankingRaidResponse(

    @Schema(description = "태그")
    String tag,

    @Schema(description = "이름")
    String name,

    @Schema(description = "점수")
    Integer score,

    @Schema(description = "타운홀 레벨")
    Integer townHallLevel,

    @Schema(description = "클랜 이름 - 시즌 평균 랭킹은 제공하지 않음")
    String clanName,

    @Schema(description = "공격 횟수 - 시즌 평균 랭킹은 전체 합계")
    Integer attacks,

    @Schema(description = "공격 한 번당 획득 점수")
    Integer scorePerAttack

) {}
