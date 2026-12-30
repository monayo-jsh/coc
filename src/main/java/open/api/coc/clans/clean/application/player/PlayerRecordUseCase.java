package open.api.coc.clans.clean.application.player;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.league.service.LeagueService;
import open.api.coc.clans.clean.domain.player.external.client.PlayerClient;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.service.PlayerBattleLogService;
import open.api.coc.clans.clean.presentation.league.dto.LeagueResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerBattleLogResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueGroupResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueHistoryResponse;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PlayerRecordUseCase {

    private static final int RECENT_BATTLE_LOG_SIZE = 200;

    private final PlayerClient playerClient;
    private final PlayerBattleLogService battleLogService;
    private final LeagueService leagueService;

    /** 진행 중인 토너먼트를 조회한다. 참여 중인 그룹이 없으면 비어 있다. */
    public Optional<PlayerLeagueGroupResponse> getCurrentLeagueGroup(String playerTag) {
        return playerClient.findCurrentLeagueGroup(playerTag)
                           .map(group -> PlayerLeagueGroupResponse.of(group, leagueService.getPlayerTiers().get(group.leagueTierId())));
    }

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
