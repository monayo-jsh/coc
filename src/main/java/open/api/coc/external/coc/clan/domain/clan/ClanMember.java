package open.api.coc.external.coc.clan.domain.clan;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.external.coc.clan.domain.common.Label;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClanMember {

    private String name;
    private String tag;
    private String role;
    private Integer townHallLevel;
    private Integer expLevel;

    @JsonProperty("leagueTier") // league 는 개편 이전 리그라 실제 등급과 다르다
    private Label league;
    private Integer trophies;
    private Integer clanRank;
    private Integer previousClanRank;
    private Integer donations;
    private Integer donationsReceived;

}
