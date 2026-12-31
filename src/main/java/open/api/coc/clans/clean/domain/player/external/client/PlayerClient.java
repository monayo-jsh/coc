package open.api.coc.clans.clean.domain.player.external.client;

import java.util.List;
import java.util.Optional;
import open.api.coc.clans.clean.domain.player.model.Player;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueGroup;
import open.api.coc.clans.clean.domain.player.model.PlayerLeagueHistory;

public interface PlayerClient {

    Player findByTag(String playerTag);

    List<PlayerBattleLog> findBattleLogs(String playerTag);

    List<PlayerLeagueHistory> findLeagueHistories(String playerTag);

    Optional<PlayerLeagueGroup> findCurrentLeagueGroup(String playerTag);

}