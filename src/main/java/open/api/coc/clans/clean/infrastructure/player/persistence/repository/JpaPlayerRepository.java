package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import java.util.List;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerEntity;
import open.api.coc.clans.clean.infrastructure.player.persistence.entity.TroopType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface JpaPlayerRepository extends JpaRepository<PlayerEntity, String> {

    @Query("select max(h.levelInfo.maxLevel) from PlayerHeroEntity h group by h.id.name")
    List<Integer> findHeroMaxLevels();

    @Query("select max(e.levelInfo.maxLevel) from PlayerHeroEquipmentEntity e group by e.id.name")
    List<Integer> findHeroEquipmentMaxLevels();

    @Query("select max(s.levelInfo.maxLevel) from PlayerSpellEntity s group by s.id.name")
    List<Integer> findSpellMaxLevels();

    @Query("select t.type as type, max(t.levelInfo.maxLevel) as maxLevel from PlayerTroopsEntity t group by t.type, t.id.name")
    List<TroopMaxLevel> findTroopMaxLevels();

    interface TroopMaxLevel {
        TroopType getType();
        Integer getMaxLevel();
    }
}
