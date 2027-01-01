package open.api.coc.external.coc.clan;

import java.util.List;
import java.util.Optional;
import open.api.coc.external.coc.clan.domain.clan.ClanCurrentWarLeagueGroup;
import open.api.coc.external.coc.clan.domain.clan.ClanWar;
import open.api.coc.external.coc.clan.domain.leagues.LabelList;
import open.api.coc.external.coc.clan.domain.player.Player;
import org.springframework.stereotype.Component;

@Component
public interface ClanApiService {

    Optional<ClanWar> findClanCurrentWarByClanTag(String clanTag);

    Optional<Player> findPlayerBy(String playerTag);

    Optional<LabelList> findLeagues();

    Optional<LabelList> findLeagueTiers();

    Optional<ClanWar> findLeagueWarByRoundTag(String roundTag);

    Optional<ClanCurrentWarLeagueGroup> findClanCurrentWarLeagueGroupBy(String clanTag);
    Optional<ClanWar> findWarLeagueByWarTag(String warTag);

}
