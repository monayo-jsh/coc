package open.api.coc.clans.clean.application.player;

import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.domain.player.external.client.PlayerClient;
import open.api.coc.clans.clean.domain.player.service.PlayerBattleLogService;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlayerBattleLogUseCase {

    private final PlayerClient playerClient;
    private final PlayerBattleLogService battleLogService;

    public void collectBattleLogs(List<String> playerTags) {
        int savedCount = 0, failedCount = 0;

        for (String playerTag : playerTags) {
            try {
                savedCount += battleLogService.saveNew(playerTag, playerClient.findBattleLogs(playerTag));
            } catch (Exception e) {
                // 한 명의 실패가 나머지 수집을 막지 않도록 한다
                failedCount++;
                log.error("전투 기록 수집 실패: {} - {}", playerTag, e.getMessage());
            }
        }

        log.info("전투 기록 수집: 대상 {}명, 신규 {}건, 실패 {}명", playerTags.size(), savedCount, failedCount);
    }

    public void collectLeagueHistories(List<String> playerTags) {
        int failedCount = 0;

        for (String playerTag : playerTags) {
            try {
                battleLogService.saveLeagueHistories(playerClient.findLeagueHistories(playerTag));
            } catch (Exception e) {
                failedCount++;
                log.error("리그 이력 수집 실패: {} - {}", playerTag, e.getMessage());
            }
        }

        log.info("리그 이력 수집: 대상 {}명, 실패 {}명", playerTags.size(), failedCount);
    }

}
