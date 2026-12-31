package open.api.coc.external.coc.clan.domain.player;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;
import open.api.coc.clans.common.ExceptionCode;
import open.api.coc.clans.common.exception.CustomRuntimeException;
import open.api.coc.external.coc.clan.domain.common.Hero;
import open.api.coc.external.coc.clan.domain.common.HeroEquipment;
import open.api.coc.external.coc.clan.domain.common.Label;
import open.api.coc.external.coc.clan.domain.common.PlayerClan;
import open.api.coc.external.coc.clan.domain.common.Troops;

@ToString
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Player {

    private String name;
    private String tag;
    private Integer expLevel;

    private Integer townHallLevel;

    private Integer trophies;
    private Integer bestTrophies;

    private Integer donations;
    private Integer donationsReceived;

    private Integer attackWins;
    private Integer defenseWins;

    private Integer warStars;

    @JsonProperty("leagueTier") // league 는 개편 이전 리그라 실제 등급과 다르다
    private Label league;

    private String role;
    private String warPreference;
    private PlayerClan clan;

    private List<Hero> heroes;
    private List<HeroEquipment> heroEquipment;

    private List<Troops> troops;
    private List<Troops> spells;

    private List<AchievementProgressResponse> achievements;

    public Integer getClanGamePoint() {
        return achievements.stream()
                           .filter(AchievementProgressResponse::isClanGameData)
                           .findFirst()
                           .map(AchievementProgressResponse::getValue)
                           .orElseThrow(() -> new CustomRuntimeException(ExceptionCode.EXTERNAL_ERROR.getCode(), "클랜 게임 데이터 찾지 못함")); // 리팩토링 시 예외 객체 수정

    }

    public Integer getDonationTroops() {
        return achievements.stream()
                           .filter(AchievementProgressResponse::isDonationTroops)
                           .findFirst()
                           .map(AchievementProgressResponse::getValue)
                           .orElse(0);
    }

    public Integer getDonationSpell() {
        return achievements.stream()
                           .filter(AchievementProgressResponse::isDonationSpell)
                           .findFirst()
                           .map(AchievementProgressResponse::getValue)
                           .orElse(0);
    }

    public Integer getDonationSiege() {
        return achievements.stream()
                           .filter(AchievementProgressResponse::isDonationSiege)
                           .findFirst()
                           .map(AchievementProgressResponse::getValue)
                           .orElse(0);
    }
}
