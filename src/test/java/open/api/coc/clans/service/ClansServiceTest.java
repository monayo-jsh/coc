package open.api.coc.clans.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import open.api.coc.clans.clean.domain.clan.service.LeagueMatchingStatus;
import open.api.coc.external.coc.clan.domain.clan.ClanCurrentWarLeagueGroup;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ClansServiceTest {

    @Mock
    private ClanWarService clanWarService;
    @Spy
    private LeagueMatchingStatus leagueMatchingStatus;
    @InjectMocks
    private ClansService clansService;

    @Test
    @DisplayName("재시작하면 저장된 파일에서 상대 검색 중인 클랜만 되살린다")
    void restoreLeagueMatching() throws Exception {
        saveGroup("#A", "notInWar");
        saveGroup("#B", "inWar");

        clansService.restoreLeagueMatching("#A");
        clansService.restoreLeagueMatching("#B");
        clansService.restoreLeagueMatching("#NO_FILE");

        assertThat(leagueMatchingStatus.isMatching("#A")).isTrue();
        assertThat(leagueMatchingStatus.isMatching("#B")).isFalse();
        assertThat(leagueMatchingStatus.isMatching("#NO_FILE")).isFalse();
    }

    private void saveGroup(String clanTag, String state) throws Exception {
        String json = "{\"state\":\"%s\",\"season\":\"2027-01\",\"clans\":null,\"rounds\":null}".formatted(state);
        ClanCurrentWarLeagueGroup group = new ObjectMapper().readValue(json, ClanCurrentWarLeagueGroup.class);
        when(clanWarService.findClanCurrentWarLeagueGroupFromFile(anyString(), eq(clanTag))).thenReturn(group);
    }

}
