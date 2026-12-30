package open.api.coc.clans.clean.domain.player.repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import open.api.coc.clans.clean.domain.player.model.Player;
import open.api.coc.clans.clean.domain.player.model.UpgradeType;
import open.api.coc.clans.clean.domain.player.model.dto.PlayerSearchQuery;

public interface PlayerRepository {

    List<Player> findAll(PlayerSearchQuery query);

    List<Player> findAllSummarized(PlayerSearchQuery query);

    List<String> findAllTag(PlayerSearchQuery query);

    Optional<Player> findById(String playerTag);

    /** 등록된 플레이어 전체에서 항목별 최대 레벨을 모아 유형별로 합산한다. */
    Map<UpgradeType, Integer> findUpgradeMaxLevels();

    boolean exists(String playerTag);

    Player save(Player newPlayer);
    void deleteById(String playerTag);

    List<Player> findTrophiesRanking(Integer pageSize);

    List<Player> findAttackWinsRanking(Integer pageSize);

}
