package open.api.coc.clans.clean.domain.league.model;


import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.clans.clean.domain.common.model.IconUrl;

@Getter
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class League {

    private static final int PLAYER_TIER_ID_BASE = 105000000;

    private Integer id; // 고유키
    private String name; // 이름
    private IconUrl iconUrl; // 아이콘 정보

    public static League create(String warLeague) {
        return League.builder().name(warLeague).build();
    }

    // 플레이어 리그 티어 여부 (클랜전·캐피탈 리그와 이름이 겹치는 등급이 있어 ID 로 구분)
    public boolean isPlayerTier() {
        return this.id >= PLAYER_TIER_ID_BASE;
    }

    public boolean isLegend() {
        return this.name.toLowerCase().contains("legend");
    }

}
