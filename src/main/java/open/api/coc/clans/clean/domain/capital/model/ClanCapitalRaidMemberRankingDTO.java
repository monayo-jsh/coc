package open.api.coc.clans.clean.domain.capital.model;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class ClanCapitalRaidMemberRankingDTO {

    private String tag; // 플레이어 태그
    private String name; // 플레이어 이름
    private Integer townHallLevel; // 플레이어 이름
    private Integer resourceLooted; // 플레이어 획득 점수
    private String clanName; // 클랜 이름 (여러 시즌 평균은 없음)
    private Integer attacks; // 공격 횟수 (여러 시즌 평균은 전체 합계)
    private Integer totalResourceLooted; // 전체 획득 점수

    /** 공격 한 번당 획득 점수 */
    public Integer getResourceLootedPerAttack() {
        return attacks == null || attacks == 0 ? 0 : totalResourceLooted / attacks;
    }

}
