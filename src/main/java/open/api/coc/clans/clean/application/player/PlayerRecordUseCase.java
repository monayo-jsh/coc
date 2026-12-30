package open.api.coc.clans.clean.application.player;

import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.league.service.LeagueService;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.service.PlayerBattleLogService;
import open.api.coc.clans.clean.presentation.league.dto.LeagueResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerBattleLogResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueHistoryResponse;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PlayerRecordUseCase {

    private static final int RECENT_BATTLE_LOG_SIZE = 200;

    private final PlayerBattleLogService battleLogService;
    private final LeagueService leagueService;

    public List<PlayerBattleLogResponse> getBattleLogs(String playerTag) {
        return battleLogService.findRecent(playerTag, RECENT_BATTLE_LOG_SIZE)
                               .stream()
                               .map(PlayerBattleLogResponse::from)
                               .toList();
    }

    public List<PlayerLeagueHistoryResponse> getLeagueHistories(String playerTag) {
        List<PlayerLeagueHistory> histories = battleLogService.findLeagueHistories(playerTag);
        Map<Integer, LeagueResponse> tiers = leagueService.getPlayerTiers();
        return histories.stream()
                        .map(history -> PlayerLeagueHistoryResponse.of(history, tiers.get(history.leagueTierId())))
                        .toList();
    }

}
