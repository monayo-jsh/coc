package open.api.coc.clans.clean.infrastructure.player.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import open.api.coc.clans.clean.domain.player.model.BattleLoot;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;
import open.api.coc.clans.database.entity.common.YnType;
import org.hibernate.annotations.Comment;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(
    name = "tb_player_battle_log",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_player_battle_log",
        columnNames = {"player_tag", "battle_at", "attack_yn", "opponent_tag"}
    )
)
@Comment("플레이어 전투 기록")
public class PlayerBattleLogEntity {

    @Comment("전투 기록 고유키")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "battle_log_id")
    private Long id;

    @Comment("플레이어 태그")
    @Column(name = "player_tag", nullable = false, length = 100)
    private String playerTag;

    @Comment("전투 시각 (한국 시간)")
    @Column(name = "battle_at", nullable = false)
    private LocalDateTime battleAt;

    @Comment("공격 여부 - Y: 공격, N: 방어")
    @Enumerated(EnumType.STRING)
    @Column(name = "attack_yn", nullable = false)
    private YnType attackYn;

    @Comment("상대 태그")
    @Column(name = "opponent_tag", nullable = false, length = 100)
    private String opponentTag;

    @Comment("상대 이름")
    @Column(name = "opponent_name")
    private String opponentName;

    @Comment("상대 홀 레벨")
    @Column(name = "opponent_town_hall_level")
    private Integer opponentTownHallLevel;

    @Comment("전투 유형 - ranked, legend, homeVillage")
    @Column(name = "battle_type", nullable = false, length = 50)
    private String battleType;

    @Comment("획득 별")
    @Column(name = "stars", nullable = false)
    private Integer stars;

    @Comment("파괴율")
    @Column(name = "destruction_percentage", nullable = false)
    private Integer destructionPercentage;

    @Comment("전투 소요 시간 (초)")
    @Column(name = "duration_seconds")
    private Integer durationSeconds;

    @Comment("공격한 쪽의 군대 공유 코드")
    @Column(name = "army_share_code", length = 1000)
    private String armyShareCode;

    @Comment("약탈 골드")
    @Column(name = "loot_gold", nullable = false)
    private long lootGold;

    @Comment("약탈 엘릭서")
    @Column(name = "loot_elixir", nullable = false)
    private long lootElixir;

    @Comment("약탈 다크 엘릭서")
    @Column(name = "loot_dark_elixir", nullable = false)
    private long lootDarkElixir;

    @Comment("추가 골드")
    @Column(name = "extra_loot_gold", nullable = false)
    private long extraLootGold;

    @Comment("추가 엘릭서")
    @Column(name = "extra_loot_elixir", nullable = false)
    private long extraLootElixir;

    @Comment("추가 다크 엘릭서")
    @Column(name = "extra_loot_dark_elixir", nullable = false)
    private long extraLootDarkElixir;

    public static PlayerBattleLogEntity from(PlayerBattleLog battleLog) {
        PlayerBattleLogEntity entity = new PlayerBattleLogEntity();
        entity.playerTag = battleLog.playerTag();
        entity.battleAt = battleLog.battleAt();
        entity.attackYn = battleLog.attack() ? YnType.Y : YnType.N;
        entity.opponentTag = battleLog.opponentTag();
        entity.opponentName = battleLog.opponentName();
        entity.opponentTownHallLevel = battleLog.opponentTownHallLevel();
        entity.battleType = battleLog.battleType();
        entity.stars = battleLog.stars();
        entity.destructionPercentage = battleLog.destructionPercentage();
        entity.durationSeconds = battleLog.durationSeconds();
        entity.armyShareCode = battleLog.armyShareCode();
        entity.lootGold = battleLog.loot().gold();
        entity.lootElixir = battleLog.loot().elixir();
        entity.lootDarkElixir = battleLog.loot().darkElixir();
        entity.extraLootGold = battleLog.extraLoot().gold();
        entity.extraLootElixir = battleLog.extraLoot().elixir();
        entity.extraLootDarkElixir = battleLog.extraLoot().darkElixir();
        return entity;
    }

    public PlayerBattleLog toBattleLog() {
        return new PlayerBattleLog(playerTag, battleAt, YnType.Y.equals(attackYn), opponentTag, opponentName, opponentTownHallLevel,
                                   battleType, stars, destructionPercentage, durationSeconds, armyShareCode,
                                   new BattleLoot(lootGold, lootElixir, lootDarkElixir),
                                   new BattleLoot(extraLootGold, extraLootElixir, extraLootDarkElixir));
    }

    public PlayerBattleLog.Key toKey() {
        return new PlayerBattleLog.Key(battleAt, YnType.Y.equals(attackYn), opponentTag);
    }
}
