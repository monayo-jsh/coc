package open.api.coc.clans.schedule;

import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.monitoring.SchedulerMonitor;
import open.api.coc.clans.clean.application.raid.RaidUseCase;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ClanCapitalScheduler {

    private final SchedulerMonitor schedulerMonitor;
    private final RaidUseCase raidUseCase;

    // 매주 월요일 오후 4시 0분부터 5분 간격으로 클랜 캐피탈 종료 데이터 수집
    @Scheduled(cron = SchedulerJob.Cron.RAID_RESULT)
    public void raidScheduling() {
        schedulerMonitor.run(SchedulerJob.RAID_RESULT, run -> run.forEach(raidUseCase.findClanTagsThatNeedSync(), raidUseCase::collectCapitalCurrentSeason));
    }

}
