package open.api.coc.clans.clean.application.clan;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import open.api.coc.clans.clean.domain.clan.model.Clan;
import open.api.coc.clans.clean.domain.clan.model.ClanContentType;
import open.api.coc.clans.clean.domain.clan.service.ClanQueryService;
import open.api.coc.clans.clean.domain.clan.service.LeagueMatchingStatus;
import open.api.coc.clans.clean.presentation.clan.dto.war.LeagueMatchingClanResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ClanWarUseCaseTest {

    private final ClanQueryService clanQueryService = mock(ClanQueryService.class);
    private final LeagueMatchingStatus matchingStatus = new LeagueMatchingStatus();
    private final ClanWarUseCase useCase = new ClanWarUseCase(null, null, null, null, clanQueryService, matchingStatus);

    @Test
    @DisplayName("리그전을 노출하는 클랜 중 상대를 검색 중인 클랜만 순서대로 돌려준다")
    void getLeagueMatchingClans() {
        List<Clan> clans = List.of(clan("#A", "아카데미"), clan("#B", "아카데미 2.0"), clan("#C", "아카데미 3.0"));
        when(clanQueryService.findAllActiveContentByClanContentType(ClanContentType.CLAN_WAR_LEAGUE)).thenReturn(clans);
        matchingStatus.update("#HIDDEN", true);
        matchingStatus.update("#C", true);
        matchingStatus.update("#A", true);
        matchingStatus.update("#B", true);
        matchingStatus.update("#B", false); // 대진이 정해졌다

        assertThat(useCase.getLeagueMatchingClans()).containsExactly(new LeagueMatchingClanResponse("#A", "아카데미"),
                                                                     new LeagueMatchingClanResponse("#C", "아카데미 3.0"));
    }

    private Clan clan(String tag, String name) {
        Clan clan = mock(Clan.class);
        when(clan.getTag()).thenReturn(tag);
        when(clan.getName()).thenReturn(name);
        return clan;
    }

}
