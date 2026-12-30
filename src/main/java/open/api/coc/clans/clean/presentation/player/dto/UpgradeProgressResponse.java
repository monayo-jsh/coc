package open.api.coc.clans.clean.presentation.player.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class UpgradeProgressResponse {

    @Schema(description = "전체 진행률 (%)")
    private Double percent;

    @Schema(description = "보유 레벨 합")
    private Integer level;

    @Schema(description = "전체 항목의 최대 레벨 합")
    private Integer maxLevel;

    @Schema(description = "유형별 진행률")
    private List<Item> items;

    @Getter
    @Builder
    @AllArgsConstructor
    public static class Item {

        @Schema(description = "유형 - HERO, HERO_EQUIPMENT, UNIT, SQUAD, PET, SIEGE_MACHINE, SPELL")
        private String type;

        @Schema(description = "진행률 (%)")
        private Double percent;

        @Schema(description = "보유 레벨 합")
        private Integer level;

        @Schema(description = "전체 항목의 최대 레벨 합")
        private Integer maxLevel;
    }
}
