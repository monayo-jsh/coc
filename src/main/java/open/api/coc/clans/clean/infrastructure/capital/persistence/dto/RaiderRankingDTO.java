package open.api.coc.clans.clean.infrastructure.capital.persistence.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RaiderRankingDTO {

    @Schema(description = "태그")
    private final String tag;

    @Schema(description = "이름")
    private final String name;

    @Schema(description = "타운홀 레벨")
    private final Integer townHallLevel;

    @Schema(description = "점수")
    private final Integer resourceLooted;

    @Schema(description = "클랜 이름 - 여러 시즌 평균은 클랜이 바뀔 수 있어 제공하지 않음")
    private final String clanName;

    @Schema(description = "공격 횟수 - 여러 시즌 평균은 전체 합계")
    private final Integer attacks;

    @Schema(description = "전체 획득 점수")
    private final Integer totalResourceLooted;

}
