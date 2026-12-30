package open.api.coc.clans.schedule;

import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.player.PlayerBattleLogUseCase;
import open.api.coc.clans.service.PlayersService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PlayerBattleLogScheduler {

    private final PlayersService playersService;
    private final PlayerBattleLogUseCase battleLogUseCase;

    // API 는 최근 전투 50건만 제공하므로 밀려나기 전에 매시간 수집한다
    @Scheduled(initialDelay = 1, fixedDelay = 60, timeUnit = TimeUnit.MINUTES)
    public void collectBattleLogs() {
        battleLogUseCase.collectBattleLogs(playersService.findAllPlayerTags());
    }

    // 시즌이 끝나야 추가되는 데이터라 자주 조회하지 않는다
    @Scheduled(initialDelay = 2, fixedDelay = 360, timeUnit = TimeUnit.MINUTES)
    public void collectLeagueHistories() {
        battleLogUseCase.collectLeagueHistories(playersService.findAllPlayerTags());
    }
}
