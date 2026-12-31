package open.api.coc.clans.clean.domain.player.model;

import java.util.Objects;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.clans.clean.domain.player.config.UnitConfig;

@Getter
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class PlayerUnit {

    private UnitConfig config; // 유닛 메타 정보

    private String playerTag; // 플레이어 태그
    private String name; // 이름

    private Integer level; // 현재 레벨
    private Integer maxLevel; // 최대 레벨

    private String village; // 제공 마을 유형 - home: 본 마을, builderBase: 장인기지

    private PlayerUnit(String playerTag, String name, Integer level, Integer maxLevel, String village) {
        this.playerTag = playerTag;
        this.name = name;
        this.level = level;
        this.maxLevel = maxLevel;
        this.village = village;

        this.config = loadConfig();
    }

    public boolean isVillageHome() {
        return Objects.equals("home", village);
    }
    private UnitConfig loadConfig() {
        return UnitConfig.findByName(this.name);
    }
    public boolean isSquad() {
        return this.config.getType() == PlayerTroopType.SQUAD;
    }
    public String getType() {
        return this.config.getType().name();
    }
    public String getKoreanName() {
        return this.config.getKoreanName();
    }
    public int getOrder() {
        return this.config.getOrder();
    }

    public void assignPlayerTagIfAbsent(String playerTag) {
        if (this.playerTag == null) {
            this.playerTag = playerTag;
        }
    }

    public void changeInfo(PlayerUnit newUnit) {
        this.level = newUnit.getLevel();
        this.maxLevel = newUnit.getMaxLevel();
    }


    public static class PlayerUnitBuilder {
        private String playerTag;
        private String name;

        private String village = "home";

        private Integer level;
        private Integer maxLevel;

        public PlayerUnit build() {
            return new PlayerUnit(playerTag, name, level, maxLevel, village);
        }

    }

}
