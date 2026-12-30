package open.api.coc.clans.clean.application.player;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.application.player.model.PlayerLeagueGroupSnapshot;
import open.api.coc.clans.clean.domain.league.service.LeagueService;
import open.api.coc.clans.clean.domain.player.external.client.PlayerClient;
import open.api.coc.clans.clean.domain.player.repository.PlayerRepository;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerLeagueGroupSnapshotEntity;
import open.api.coc.clans.clean.infrastructure.player.persistence.repository.JpaPlayerLeagueGroupSnapshotRepository;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueGroupResponse;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlayerLeagueGroupUseCase {

    private final PlayerClient playerClient;
    private final LeagueService leagueService;
    private final PlayerRepository playerRepository;
    private final JpaPlayerLeagueGroupSnapshotRepository snapshotRepository;
    private final ObjectMapper objectMapper;

    /** 수집된 순위표를 조회한다. 아직 수집되지 않았으면 실시간으로 조회한다. */
    public PlayerLeagueGroupSnapshot getLeagueGroup(String playerTag) {
        return snapshotRepository.findById(playerTag)
                                 .map(snapshot -> new PlayerLeagueGroupSnapshot(snapshot.getBody(), snapshot.getCollectedAt()))
                                 .orElseGet(() -> refreshLeagueGroup(playerTag));
    }

    /** 순위표를 실시간으로 조회하고, 등록된 플레이어이면 저장한다. */
    public PlayerLeagueGroupSnapshot refreshLeagueGroup(String playerTag) {
        String body = playerClient.findCurrentLeagueGroup(playerTag)
                                  .map(group -> PlayerLeagueGroupResponse.of(group, leagueService.getPlayerTiers().get(group.leagueTierId())))
                                  .map(this::toJson)
                                  .orElse(null);
        Instant collectedAt = Instant.now();

        if (playerRepository.exists(playerTag)) {
            snapshotRepository.save(new PlayerLeagueGroupSnapshotEntity(playerTag, body, collectedAt));
        }
        return new PlayerLeagueGroupSnapshot(body, collectedAt);
    }

    public void collectLeagueGroups(List<String> playerTags) {
        int failedCount = 0;

        for (String playerTag : playerTags) {
            try {
                refreshLeagueGroup(playerTag);
            } catch (Exception e) {
                // 실패하면 마지막으로 수집한 순위표를 유지한다
                failedCount++;
                log.warn("순위표 수집 실패: {} - {}", playerTag, e.getMessage());
            }
        }

        log.info("순위표 수집: 대상 {}명, 실패 {}명", playerTags.size(), failedCount);
    }

    private String toJson(PlayerLeagueGroupResponse response) {
        try {
            return objectMapper.writeValueAsString(response);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

}
