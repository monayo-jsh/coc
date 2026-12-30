package open.api.coc.clans.clean.domain.player.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerAttackRankingDTO;

public interface PlayerBattleLogRepository {

    boolean existsByPlayerTag(String playerTag);

    Set<PlayerBattleLog.Key> findKeysSince(String playerTag, LocalDateTime since);

    List<PlayerBattleLog> findRecent(String playerTag, int size);

    List<PlayerLeagueHistory> findLeagueHistories(String playerTag);

    List<PlayerAttackRankingDTO> findAttackRanking(LocalDateTime since, List<String> battleTypes, int minimumAttacks, int size);

    void saveAll(List<PlayerBattleLog> battleLogs);

    void saveAllLeagueHistories(List<PlayerLeagueHistory> leagueHistories);

}
