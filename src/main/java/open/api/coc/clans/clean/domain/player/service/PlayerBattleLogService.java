package open.api.coc.clans.clean.domain.player.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO;
import open.api.coc.clans.clean.domain.player.repository.PlayerBattleLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlayerBattleLogService {

    private static final int API_MAX_SIZE = 50; // API 가 제공하는 최근 전투 수

    private static final List<String> LEAGUE_BATTLE_TYPES = List.of("ranked", "legend"); // 일반전은 상대를 고를 수 있어 제외
    private static final int RANKING_DAYS = 7;
    private static final int RECENT_DAYS = 3;
    private static final int RANKING_MINIMUM_ATTACKS = 5; // 한두 번의 공격으로 순위에 오르지 않도록 제한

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
    public List<PlayerBattleLog> findRecent(String playerTag) {
        return battleLogRepository.findAllSince(playerTag, LocalDateTime.now().minusDays(RECENT_DAYS));
    }

    /** 최근 7일 리그 공격 성적 순위 */
    @Transactional(readOnly = true)
    public List<PlayerAttackRankingDTO> findAttackRanking(int size) {
        LocalDateTime since = LocalDateTime.now(ZoneId.of("Asia/Seoul")).minusDays(RANKING_DAYS);
        return battleLogRepository.findAttackRanking(since, LEAGUE_BATTLE_TYPES, RANKING_MINIMUM_ATTACKS, size);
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
