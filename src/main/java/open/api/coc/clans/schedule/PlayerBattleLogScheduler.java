package open.api.coc.clans.schedule;

import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.monitoring.SchedulerMonitor;
import open.api.coc.clans.clean.application.player.PlayerBattleLogUseCase;
import open.api.coc.clans.clean.application.player.PlayerLeagueGroupUseCase;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.service.PlayersService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PlayerBattleLogScheduler {

    private final SchedulerMonitor schedulerMonitor;
    private final PlayersService playersService;
    private final PlayerBattleLogUseCase battleLogUseCase;
    private final PlayerLeagueGroupUseCase leagueGroupUseCase;

    // 주기를 바꾸면 리그 기록 화면의 갱신 주기 안내도 함께 바꾼다
    @Scheduled(initialDelay = 30, fixedDelay = 600, timeUnit = TimeUnit.SECONDS)
    public void collectLeagueGroups() {
        // 실패하면 마지막으로 수집한 순위표를 유지한다
        schedulerMonitor.run(SchedulerJob.LEAGUE_GROUP, run -> run.forEach(playersService.findAllPlayerTags(), leagueGroupUseCase::refreshLeagueGroup));
    }

    // API 는 최근 전투 50건만 제공하므로 밀려나기 전에 매시간 수집한다
    @Scheduled(initialDelay = 1, fixedDelay = 60, timeUnit = TimeUnit.MINUTES)
    public void collectBattleLogs() {
        schedulerMonitor.run(SchedulerJob.BATTLE_LOG, run -> run.forEach(playersService.findAllPlayerTags(), battleLogUseCase::collectBattleLogs));
    }

    // 시즌이 끝나야 추가되는 데이터라 자주 조회하지 않는다
    @Scheduled(initialDelay = 2, fixedDelay = 360, timeUnit = TimeUnit.MINUTES)
    public void collectLeagueHistories() {
        schedulerMonitor.run(SchedulerJob.LEAGUE_HISTORY, run -> run.forEach(playersService.findAllPlayerTags(), battleLogUseCase::collectLeagueHistories));
    }
}
