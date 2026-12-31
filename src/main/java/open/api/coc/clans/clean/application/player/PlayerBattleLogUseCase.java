package open.api.coc.clans.clean.application.player;

import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.player.external.client.PlayerClient;
import open.api.coc.clans.clean.domain.player.service.PlayerBattleLogService;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PlayerBattleLogUseCase {

    private final PlayerClient playerClient;
    private final PlayerBattleLogService battleLogService;

    public void collectBattleLogs(String playerTag) {
        battleLogService.saveNew(playerTag, playerClient.findBattleLogs(playerTag));
    }

    public void collectLeagueHistories(String playerTag) {
        battleLogService.saveLeagueHistories(playerClient.findLeagueHistories(playerTag));
    }

}
