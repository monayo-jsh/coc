package open.api.coc.clans.clean.infrastructure.player.persistence.repository;

import open.api.coc.clans.clean.infrastructure.player.persistence.entity.PlayerHeroEquipmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaPlayerHeroEquipmentRepository extends JpaRepository<PlayerHeroEquipmentEntity, String> {

}
