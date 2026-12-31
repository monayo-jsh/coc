package open.api.coc.clans.clean.presentation.player.dto;

import java.time.ZoneId;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;

public record PlayerBattleLogResponse(
    String battleType,
    boolean attack,
    String opponentTag,
    String opponentName,
    Integer opponentTownHallLevel,
    Integer stars,
    Integer destructionPercentage,
    Integer durationSeconds,
    String armyShareCode,
    long battleAt
) {

    public static PlayerBattleLogResponse from(PlayerBattleLog battleLog) {
        return new PlayerBattleLogResponse(battleLog.battleType(), battleLog.attack(), battleLog.opponentTag(), battleLog.opponentName(),
                                           battleLog.opponentTownHallLevel(), battleLog.stars(), battleLog.destructionPercentage(),
                                           battleLog.durationSeconds(), battleLog.armyShareCode(),
                                           battleLog.battleAt().atZone(ZoneId.of("Asia/Seoul")).toInstant().toEpochMilli());
    }
}
