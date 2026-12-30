package open.api.coc.clans.clean.infrastructure.player.external.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class PlayerAchievementProgressResponse {

    // 수집 대상
    // 클랜 게임: Games Champion
    private String name;
    private Integer value;

    public boolean isClanGameData() {
        return "Games Champion".equals(this.name);
    }

}
