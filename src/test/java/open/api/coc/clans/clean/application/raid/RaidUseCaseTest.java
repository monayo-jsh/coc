package open.api.coc.clans.clean.application.raid;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import open.api.coc.clans.clean.application.raid.mapper.RaidUseCaseMapper;
import open.api.coc.clans.clean.domain.capital.model.ClanCapitalRaid;
import open.api.coc.clans.clean.domain.capital.model.ClanCapitalRaidMember;
import open.api.coc.clans.clean.domain.capital.service.ClanCapitalService;
import open.api.coc.clans.clean.domain.clan.model.Clan;
import open.api.coc.clans.clean.domain.clan.repository.ClanRepository;
import open.api.coc.clans.clean.domain.clan.service.ClanRegistrationService;
import open.api.coc.clans.clean.presentation.common.dto.ClanSimpleResponse;
import open.api.coc.clans.clean.presentation.raid.dto.ClanCapitalRaidScoreResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class RaidUseCaseTest {

    private final ClanCapitalService capitalService = mock(ClanCapitalService.class);
    private final RaidUseCaseMapper mapper = mock(RaidUseCaseMapper.class);

    @Test
    @DisplayName("등록하지 않은 클랜의 기록이 섞여도 미공·미달 목록을 조회하고 그 기록은 뒤에 둔다")
    void unregisteredClanGoesLast() {
        ClanRegistrationService clanService = mock(ClanRegistrationService.class);
        Clan clan = mock(Clan.class);
        ClanCapitalRaid unregistered = makeRaid("#NONE", 1L, null, null);
        ClanCapitalRaid registered = makeRaid("#CLAN", 2L, clan, new ClanSimpleResponse("#CLAN", "아카데미", 10, 1, null));
        given(capitalService.findLatestStartDate()).willReturn(LocalDate.of(2027, 1, 1));
        given(capitalService.findAllByStartDate(any())).willReturn(List.of(unregistered, registered));
        given(clanService.findAllMapByIds(any())).willReturn(Map.of("#CLAN", clan));

        assertThat(makeUseCase(clanService).getClanCapitalCurrentSeasonAttacks())
            .extracting(ClanCapitalRaidScoreResponse::id).containsExactly(2L, 1L);
    }

    @Test
    @DisplayName("지난주 습격전 기록이 없으면 위반 목록은 비어 있다")
    void noViolationsWithoutLastWeek() {
        given(capitalService.findAllWithMembersFromLastWeek()).willReturn(List.of());

        assertThat(makeUseCase(new ClanRegistrationService(null, mock(ClanRepository.class))).getViolationRaiders()).isEmpty();
    }

    private RaidUseCase makeUseCase(ClanRegistrationService clanService) {
        return new RaidUseCase(null, null, capitalService, null, clanService, null, mapper);
    }

    private ClanCapitalRaid makeRaid(String clanTag, Long memberId, Clan clan, ClanSimpleResponse clanResponse) {
        ClanCapitalRaid raid = mock(ClanCapitalRaid.class);
        ClanCapitalRaidMember member = mock(ClanCapitalRaidMember.class);
        given(raid.getClanTag()).willReturn(clanTag);
        given(raid.getMembers()).willReturn(List.of(member));
        given(mapper.toClanCapitalRaidScoreResponse(eq(member), eq(raid), eq(clan)))
            .willReturn(new ClanCapitalRaidScoreResponse(memberId, "#P" + memberId, "가람", clanResponse, 0, 0, 5, 1000));
        return raid;
    }
}
