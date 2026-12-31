package open.api.coc.clans.clean.infrastructure.player.external.service;

import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.player.external.client.PlayerClient;
import open.api.coc.clans.clean.domain.player.model.Player;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueGroup;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.infrastructure.player.external.model.PlayerBattleLogListResponse;
import open.api.coc.clans.clean.infrastructure.player.external.model.PlayerCurrentLeagueResponse;
import open.api.coc.clans.clean.infrastructure.player.external.model.PlayerLeagueGroupResponse;
import open.api.coc.clans.clean.infrastructure.player.external.model.PlayerLeagueHistoryListResponse;
import open.api.coc.clans.clean.infrastructure.player.external.model.PlayerResponse;
import open.api.coc.clans.clean.infrastructure.player.external.exception.PlayerClientException;
import open.api.coc.clans.clean.infrastructure.player.external.mapper.PlayerClientMapper;
import open.api.coc.external.coc.config.ClashOfClanConfig;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@RequiredArgsConstructor
public class PlayerClientService implements PlayerClient {

    private final ClashOfClanConfig clashOfClanConfig;
    private final RestClient restClient;

    private final PlayerClientMapper playerClientMapper;

    @Override
    public Player findByTag(String playerTag) {
        PlayerResponse playerResponse = restClient.get()
                                                  .uri(clashOfClanConfig.getPlayerUri(), playerTag)
                                                  .retrieve()
                                                  .body(PlayerResponse.class);

        if (Objects.isNull(playerResponse)) {
            throw new PlayerClientException(playerTag);
        }

        return playerClientMapper.toPlayer(playerResponse);
    }

    @Override
    public List<PlayerBattleLog> findBattleLogs(String playerTag) {
        PlayerBattleLogListResponse response = restClient.get()
                                   .uri(clashOfClanConfig.getPlayerBattleLogUri(), playerTag)
                                   .retrieve()
                                   .body(PlayerBattleLogListResponse.class);

        if (Objects.isNull(response)) {
            throw new PlayerClientException(playerTag);
        }

        return response.toBattleLogs(playerTag);
    }

    @Override
    public List<PlayerLeagueHistory> findLeagueHistories(String playerTag) {
        PlayerLeagueHistoryListResponse response = restClient.get()
                                   .uri(clashOfClanConfig.getPlayerLeagueHistoryUri(), playerTag)
                                   .retrieve()
                                   .body(PlayerLeagueHistoryListResponse.class);

        if (Objects.isNull(response)) {
            throw new PlayerClientException(playerTag);
        }

        return response.toLeagueHistories(playerTag);
    }

    @Override
    public Optional<PlayerLeagueGroup> findCurrentLeagueGroup(String playerTag) {
        PlayerCurrentLeagueResponse current = restClient.get()
                                                        .uri(clashOfClanConfig.getPlayerUri(), playerTag)
                                                        .retrieve()
                                                        .body(PlayerCurrentLeagueResponse.class);

        if (Objects.isNull(current)) {
            throw new PlayerClientException(playerTag);
        }
        if (!current.hasGroup()) {
            return Optional.empty();
        }

        PlayerLeagueGroupResponse group = restClient.get()
                                                    .uri(clashOfClanConfig.getLeagueGroupUri(),
                                                         current.currentLeagueGroupTag(), current.currentLeagueSeasonId(), playerTag)
                                                    .retrieve()
                                                    .body(PlayerLeagueGroupResponse.class);

        return Optional.ofNullable(group)
                       .map(response -> response.toLeagueGroup(current.leagueTier().id(),
                                                               Instant.ofEpochSecond(current.currentLeagueSeasonId())));
    }

}
