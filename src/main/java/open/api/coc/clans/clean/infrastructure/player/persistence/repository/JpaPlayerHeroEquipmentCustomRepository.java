package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import jakarta.persistence.EntityManager;
import java.util.List;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.player.model.dto.RankingHeroEquipmentDTO;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class JpaPlayerHeroEquipmentCustomRepository {

    final private EntityManager entityManager;

    public List<RankingHeroEquipmentDTO> findRankingHeroEquipmentByTags(List<String> playerTags) {

        // 플레이어별 착용 장비 세트를 이름순으로 묶어 영웅별 사용 개수를 집계한다
        String query = """
            select m.heroName,
                   m.equipmentNames,
                   m.setCount,
                   cast(sum(m.setCount) over(partition by m.heroName) as signed) as totalCount
              from (
                    select x.target_hero_name as heroName,
                           x.equipments as equipmentNames,
                           count(*) as setCount
                      from (
                            select player_tag,
                                   target_hero_name,
                                   group_concat(name order by name separator '|') as equipments
                              from tb_player_hero_equipment
                             where player_tag in (:playerTags)
                               and wear_yn = 'Y'
                             group by player_tag, target_hero_name
                           ) x
                     group by x.target_hero_name, x.equipments
                   ) m
             order by m.heroName, m.setCount desc
            """;

        List<Object[]> results = entityManager.createNativeQuery(query)
                                              .setParameter("playerTags", playerTags)
                                              .getResultList();

        return results.stream()
                      .map(RankingHeroEquipmentDTO::create)
                      .toList();
    }

}
