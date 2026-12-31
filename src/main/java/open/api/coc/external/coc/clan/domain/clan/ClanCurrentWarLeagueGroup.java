package open.api.coc.external.coc.clan.domain.clan;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClanCurrentWarLeagueGroup {

    private static final String GROUP_NOT_FOUND = "groupNotFound"; // COC API 의 리그 그룹 상태값

    private String state;

    @Setter
    private String season;

    private List<ClanWarLeague> clans;
    private List<ClanCurrentWarLeagueRound> rounds;

    @JsonIgnore
    public boolean isWarEnded() {
        return "ended".equals(state);
    }

    @JsonIgnore
    public boolean isWarNotEnded() {
        return !isWarEnded();
    }

    @JsonIgnore
    public boolean isGroupNotFound() {
        return GROUP_NOT_FOUND.equals(state);
    }

    // 이번 시즌 리그전에 참가하지 않은 클랜
    public static ClanCurrentWarLeagueGroup groupNotFound(String season) {
        ClanCurrentWarLeagueGroup group = new ClanCurrentWarLeagueGroup();
        group.state = GROUP_NOT_FOUND;
        group.season = season;
        group.clans = List.of();
        group.rounds = List.of();
        return group;
    }

    @JsonIgnore
    public boolean isNotInWar() {
        return "notInWar".equals(state);
    }
}
