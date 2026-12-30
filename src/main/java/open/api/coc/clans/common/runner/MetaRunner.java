package open.api.coc.clans.common.runner;

import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.infrastructure.league.persistence.entity.LeagueEntity;
import open.api.coc.clans.clean.infrastructure.league.persistence.mapper.LeagueEntityMapper;
import open.api.coc.clans.clean.infrastructure.league.persistence.repository.JpaLeagueRepository;
import open.api.coc.external.coc.clan.ClanApiService;
import open.api.coc.external.coc.clan.domain.common.Label;
import open.api.coc.external.coc.clan.domain.leagues.LabelList;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class MetaRunner implements CommandLineRunner {

    private final ClanApiService clanApiService;

    private final JpaLeagueRepository jpaLeagueRepository;
    private final LeagueEntityMapper leagueEntityMapper;

    @Override
    public void run(String... args) {
        saveLeagues("클랜 리그", clanApiService::findLeagues);
        saveLeagues("플레이어 리그 티어", clanApiService::findLeagueTiers);
    }

    private void saveLeagues(String title, Supplier<Optional<LabelList>> finder) {
        try {
            List<LeagueEntity> leagueEntities = finder.get()
                                                      .map(LabelList::getItems)
                                                      .orElseGet(List::of)
                                                      .stream()
                                                      .map(this::toLeagueEntity)
                                                      .toList();

            jpaLeagueRepository.saveAll(leagueEntities);
            log.info("{} 저장: {}건", title, leagueEntities.size());
        } catch (Exception e) {
            // 게임 점검 등으로 조회하지 못해도 이전에 저장한 정보로 기동한다
            log.error("{} 조회 실패", title, e);
        }
    }

    private LeagueEntity toLeagueEntity(Label league) {
        LeagueEntity leagueEntity = leagueEntityMapper.toLeagueEntity(league);
        leagueEntity.markedNotNew();
        return leagueEntity;
    }
}
