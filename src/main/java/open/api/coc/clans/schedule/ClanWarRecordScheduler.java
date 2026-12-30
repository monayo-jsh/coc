package open.api.coc.clans.schedule;

import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.domain.clan.model.Clan;
import open.api.coc.clans.clean.domain.clan.model.ClanContentType;
import open.api.coc.clans.clean.domain.clan.service.ClanQueryService;
import open.api.coc.clans.domain.clans.ClanCurrentWarLeagueGroupResponse;
import open.api.coc.clans.service.ClansService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 클랜전과 리그전은 조회할 때 기록이 저장된다. 아무도 화면을 열지 않은 전쟁도 기록에 남도록 주기적으로 조회한다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ClanWarRecordScheduler {

    private static final String UNASSIGNED_WAR_TAG = "#0"; // 아직 대진이 정해지지 않은 라운드
    private static final String WAR_ENDED = "warEnded";

    private final ClanQueryService clanQueryService;
    private final ClansService clansService;

    // 종료된 전쟁은 더 바뀌지 않으므로 다시 조회하지 않는다
    private final Set<String> endedLeagueWars = ConcurrentHashMap.newKeySet();

    @Scheduled(initialDelay = 1, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
    public void recordClanWars() {
        Stream.of(ClanContentType.CLAN_WAR, ClanContentType.CLAN_WAR_PARALLEL)
              .flatMap(type -> findClanTags(type).stream())
              .distinct()
              .forEach(clanTag -> record("클랜전", clanTag, () -> clansService.getClanCurrentWar(clanTag)));
    }

    @Scheduled(initialDelay = 2, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
    public void recordClanWarLeagues() {
        for (String clanTag : findClanTags(ClanContentType.CLAN_WAR_LEAGUE)) {
            record("리그전", clanTag, () -> recordLeagueRounds(clanTag, clansService.getClanCurrentWarLeagueGroup(clanTag)));
        }
    }

    private void recordLeagueRounds(String clanTag, ClanCurrentWarLeagueGroupResponse group) {
        if (group.getRounds() == null) return;

        group.getRounds()
             .stream()
             .flatMap(round -> round.getWarTags().stream())
             .filter(warTag -> !UNASSIGNED_WAR_TAG.equals(warTag))
             .filter(warTag -> !endedLeagueWars.contains(clanTag + warTag))
             .forEach(warTag -> record("리그전 라운드 " + warTag, clanTag, () -> {
                 if (WAR_ENDED.equals(clansService.getClanWarLeagueRound(clanTag, group.getSeason(), warTag).getState())) {
                     endedLeagueWars.add(clanTag + warTag);
                 }
             }));
    }

    // 한 건의 실패가 나머지 기록을 막지 않도록 한다
    private void record(String name, String clanTag, Runnable runnable) {
        try {
            runnable.run();
        } catch (Exception e) {
            log.warn("{} 기록 실패: {} - {}", name, clanTag, e.getMessage());
        }
    }

    private List<String> findClanTags(ClanContentType type) {
        return clanQueryService.findAllActiveContentByClanContentType(type).stream().map(Clan::getTag).toList();
    }

}
