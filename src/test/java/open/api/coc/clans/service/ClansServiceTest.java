package open.api.coc.clans.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;
import open.api.coc.clans.clean.domain.clan.service.LeagueMatchingStatus;
import open.api.coc.clans.database.repository.clan.ClanRepository;
import open.api.coc.clans.domain.clans.converter.ClanCurrentWarLeagueGroupResponseConverter;
import open.api.coc.external.coc.clan.ClanApiService;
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
    @Mock
    private ClanApiService clanApiService;
    @Mock
    private ClanRepository clanRepository;
    @Mock
    private ClanCurrentWarLeagueGroupResponseConverter clanCurrentWarLeagueGroupResponseConverter;
    @Spy
    private LeagueMatchingStatus leagueMatchingStatus;
    @InjectMocks
    private ClansService clansService;

    @Test
    @DisplayName("재시작하면 수집된 파일만으로 상대 검색 중인 클랜을 되살린다")
    void restoreLeagueMatching() {
        saveGroup("#MATCHING", "notInWar");
        saveGroup("#MATCHED", "notInWar"); // 검색 중일 때의 파일이 남아 있다
        when(clanWarService.hasLeagueGroupFile(anyString(), eq("#MATCHING"))).thenReturn(false);
        when(clanWarService.hasLeagueGroupFile(anyString(), eq("#MATCHED"))).thenReturn(true);
        saveGroup("#NOT_JOINED", "groupNotFound");

        for (String clanTag : new String[]{"#MATCHING", "#MATCHED", "#NOT_JOINED", "#NO_FILE"}) clansService.restoreLeagueMatching(clanTag);

        assertThat(leagueMatchingStatus.isMatching("#MATCHING")).isTrue();
        assertThat(leagueMatchingStatus.isMatching("#MATCHED")).isFalse();
        assertThat(leagueMatchingStatus.isMatching("#NOT_JOINED")).isFalse();
        assertThat(leagueMatchingStatus.isMatching("#NO_FILE")).isFalse();
        verifyNoInteractions(clanApiService);
    }

    @Test
    @DisplayName("참가하지 않은 상태가 되면 검색 중이던 파일이 있을 때만 덮어쓴다")
    void overwriteMatchingFile() {
        saveGroup("#CANCELED", "notInWar");
        when(clanApiService.findClanCurrentWarLeagueGroupBy(anyString())).thenReturn(Optional.of(group("groupNotFound")));

        clansService.getClanCurrentWarLeagueGroup("#CANCELED");
        clansService.getClanCurrentWarLeagueGroup("#NO_FILE");

        verify(clanWarService).writeClanWarLeagueSeasonGroup(eq("#CANCELED"), argThat(ClanCurrentWarLeagueGroup::isGroupNotFound));
        verify(clanWarService, never()).writeClanWarLeagueSeasonGroup(eq("#NO_FILE"), any());
    }

    private void saveGroup(String clanTag, String state) {
        when(clanWarService.findClanCurrentWarLeagueGroupFromFile(anyString(), eq(clanTag))).thenReturn(group(state));
    }

    private ClanCurrentWarLeagueGroup group(String state) {
        return new ClanCurrentWarLeagueGroup(state, "2027-01", null, null);
    }

}
