package open.api.coc.clans.schedule;

import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.monitoring.SchedulerMonitor;
import open.api.coc.clans.clean.domain.clan.model.Clan;
import open.api.coc.clans.clean.domain.clan.model.ClanContentType;
import open.api.coc.clans.clean.domain.clan.service.ClanQueryService;
import open.api.coc.clans.clean.domain.monitoring.model.JobRun;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.domain.clans.ClanCurrentWarLeagueGroupResponse;
import open.api.coc.clans.service.ClansService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 클랜전과 리그전은 조회할 때 기록이 저장된다. 아무도 화면을 열지 않은 전쟁도 기록에 남도록 주기적으로 조회한다.
 */
@Component
@RequiredArgsConstructor
public class ClanWarRecordScheduler {

    private static final String UNASSIGNED_WAR_TAG = "#0"; // 아직 대진이 정해지지 않은 라운드
    private static final String WAR_ENDED = "warEnded";

    private final SchedulerMonitor schedulerMonitor;
    private final ClanQueryService clanQueryService;
    private final ClansService clansService;

    // 종료된 전쟁은 더 바뀌지 않으므로 다시 조회하지 않는다
    private final Set<String> endedLeagueWars = ConcurrentHashMap.newKeySet();

    // 재시작한 뒤 첫 수집 전에도 홈과 메뉴가 리그전 기간을 알 수 있게 한다
    @EventListener(ApplicationReadyEvent.class)
    public void restoreLeagueMatching() {
        findClanTags(ClanContentType.CLAN_WAR_LEAGUE).forEach(clansService::restoreLeagueMatching);
    }

    @Scheduled(initialDelay = 1, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
    public void recordClanWars() {
        schedulerMonitor.run(SchedulerJob.CLAN_WAR_RECORD, run -> {
            List<String> clanTags = Stream.of(ClanContentType.CLAN_WAR, ClanContentType.CLAN_WAR_PARALLEL)
                                          .flatMap(type -> findClanTags(type).stream())
                                          .distinct()
                                          .toList();
            run.forEach(clanTags, clansService::getClanCurrentWar);
        });
    }

    @Scheduled(initialDelay = 2, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
    public void recordClanWarLeagues() {
        schedulerMonitor.run(SchedulerJob.CLAN_WAR_LEAGUE_RECORD, run ->
            run.forEach(findClanTags(ClanContentType.CLAN_WAR_LEAGUE),
                        clanTag -> recordLeagueRounds(run, clanTag, clansService.getClanCurrentWarLeagueGroup(clanTag))));
    }

    private void recordLeagueRounds(JobRun run, String clanTag, ClanCurrentWarLeagueGroupResponse group) {
        if (group.getRounds() == null) return;

        group.getRounds()
             .stream()
             .flatMap(round -> round.getWarTags().stream())
             .filter(warTag -> !UNASSIGNED_WAR_TAG.equals(warTag))
             .filter(warTag -> !endedLeagueWars.contains(clanTag + warTag))
             .forEach(warTag -> run.attempt(clanTag + " 라운드 " + warTag, () -> {
                 if (WAR_ENDED.equals(clansService.getClanWarLeagueRound(clanTag, group.getSeason(), warTag).getState())) {
                     endedLeagueWars.add(clanTag + warTag);
                 }
             }));
    }

    private List<String> findClanTags(ClanContentType type) {
        return clanQueryService.findAllActiveContentByClanContentType(type).stream().map(Clan::getTag).toList();
    }

}
