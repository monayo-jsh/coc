package open.api.coc.clans.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.File;
import open.api.coc.external.coc.clan.domain.clan.ClanCurrentWarLeagueGroup;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.util.FileSystemUtils;

@ExtendWith(MockitoExtension.class)
class ClanWarServiceTest {

    // 실제 수집 파일과 겹치지 않는 달
    private static final String MONTH = "2999-01";
    private static final String SEASON = "2999-01-01";

    @InjectMocks
    private ClanWarService clanWarService;

    @AfterEach
    void cleanUp() {
        FileSystemUtils.deleteRecursively(new File("./war-league", MONTH));
        FileSystemUtils.deleteRecursively(new File("./war-league", SEASON));
        new File("./war-league").delete(); // 비어 있을 때만 지워진다
    }

    @Test
    @DisplayName("대진이 정해진 시즌 파일만 그 달의 대진으로 본다")
    void hasLeagueGroupFile() {
        assertThat(clanWarService.hasLeagueGroupFile(MONTH, "#A")).isFalse();

        write("#A", "notInWar", MONTH);
        assertThat(clanWarService.hasLeagueGroupFile(MONTH, "#A")).isFalse();

        write("#A", "preparation", SEASON);
        assertThat(clanWarService.hasLeagueGroupFile(MONTH, "#A")).isTrue();
        assertThat(clanWarService.hasLeagueGroupFile(MONTH, "#B")).isFalse();
        assertThat(clanWarService.hasLeagueGroupFile("2998-12", "#A")).isFalse();
    }

    private void write(String clanTag, String state, String season) {
        clanWarService.writeClanWarLeagueSeasonGroup(clanTag, new ClanCurrentWarLeagueGroup(state, season, null, null));
    }

}
