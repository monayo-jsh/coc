package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO;
import open.api.coc.clans.clean.domain.player.repository.PlayerBattleLogRepository;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerBattleLogEntity;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerLeagueHistoryEntity;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class PlayerBattleLogDatabaseService implements PlayerBattleLogRepository {

    private final JpaPlayerBattleLogRepository jpaBattleLogRepository;
    private final JpaPlayerLeagueHistoryRepository jpaLeagueHistoryRepository;

    @Override
    public boolean existsByPlayerTag(String playerTag) {
        return jpaBattleLogRepository.existsByPlayerTag(playerTag);
    }

    @Override
    public Set<PlayerBattleLog.Key> findKeysSince(String playerTag, LocalDateTime since) {
        return jpaBattleLogRepository.findAllByPlayerTagAndBattleAtGreaterThanEqual(playerTag, since)
                                     .stream()
                                     .map(PlayerBattleLogEntity::toKey)
                                     .collect(Collectors.toCollection(HashSet::new));
    }

    @Override
    public List<PlayerBattleLog> findAllSince(String playerTag, LocalDateTime since) {
        return jpaBattleLogRepository.findAllByPlayerTagAndBattleAtGreaterThanEqualOrderByBattleAtDesc(playerTag, since)
                                     .stream()
                                     .map(PlayerBattleLogEntity::toBattleLog)
                                     .toList();
    }

    @Override
    public List<PlayerLeagueHistory> findLeagueHistories(String playerTag) {
        return jpaLeagueHistoryRepository.findAllByIdPlayerTagOrderByIdLeagueSeasonIdDesc(playerTag)
                                         .stream()
                                         .map(PlayerLeagueHistoryEntity::toLeagueHistory)
                                         .toList();
    }

    @Override
    public List<PlayerAttackRankingDTO> findAttackRanking(LocalDateTime since, List<String> battleTypes, int minimumAttacks, int size) {
        return jpaBattleLogRepository.findAttackRanking(since, battleTypes, minimumAttacks, Limit.of(size));
    }

    @Override
    public void saveAll(List<PlayerBattleLog> battleLogs) {
        jpaBattleLogRepository.saveAll(battleLogs.stream().map(PlayerBattleLogEntity::from).toList());
    }

    @Override
    public void saveAllLeagueHistories(List<PlayerLeagueHistory> leagueHistories) {
        jpaLeagueHistoryRepository.saveAll(leagueHistories.stream().map(PlayerLeagueHistoryEntity::from).toList());
    }

}
