package open.api.coc.clans.clean.domain.player.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.repository.PlayerBattleLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlayerBattleLogService {

    private static final int API_MAX_SIZE = 50; // API 가 제공하는 최근 전투 수

    private final PlayerBattleLogRepository battleLogRepository;

    /**
     * 아직 저장하지 않은 전투만 저장한다.
     *
     * @return 새로 저장한 전투 수
     */
    @Transactional
    public int saveNew(String playerTag, List<PlayerBattleLog> latestBattleLogs) {
        if (latestBattleLogs.isEmpty()) return 0;

        LocalDateTime oldest = latestBattleLogs.stream()
                                               .map(PlayerBattleLog::battleAt)
                                               .min(LocalDateTime::compareTo)
                                               .orElseThrow();
        Set<PlayerBattleLog.Key> savedKeys = battleLogRepository.findKeysSince(playerTag, oldest);

        if (savedKeys.isEmpty() && latestBattleLogs.size() >= API_MAX_SIZE && battleLogRepository.existsByPlayerTag(playerTag)) {
            log.warn("전투 기록 누락 가능: {} - 마지막 수집 이후 {}건 이상 전투", playerTag, API_MAX_SIZE);
        }

        List<PlayerBattleLog> newBattleLogs = latestBattleLogs.stream()
                                                              .filter(battleLog -> savedKeys.add(battleLog.key()))
                                                              .toList();
        battleLogRepository.saveAll(newBattleLogs);
        return newBattleLogs.size();
    }

    @Transactional(readOnly = true)
    public List<PlayerBattleLog> findRecent(String playerTag, int size) {
        return battleLogRepository.findRecent(playerTag, size);
    }

    @Transactional(readOnly = true)
    public List<PlayerLeagueHistory> findLeagueHistories(String playerTag) {
        return battleLogRepository.findLeagueHistories(playerTag);
    }

    @Transactional
    public void saveLeagueHistories(List<PlayerLeagueHistory> leagueHistories) {
        battleLogRepository.saveAllLeagueHistories(leagueHistories);
    }

}
