package open.api.coc.clans.clean.domain.player.model;

import java.time.LocalDateTime;

/**
 * 플레이어 전투 기록
 *
 * @param opponentTag 상대 태그 - 공격받지 않은 방어전이면 빈 문자열
 * @param battleType 전투 유형 - ranked: 랭크전, legend: 전설 리그 I, homeVillage: 일반전 (게임에서 추가될 수 있어 원본 값 유지)
 * @param attack     true: 공격, false: 방어
 * @param armyShareCode 공격한 쪽의 군대 공유 코드 (방어 기록이면 상대의 군대)
 */
public record PlayerBattleLog(
    String playerTag,
    LocalDateTime battleAt,
    boolean attack,
    String opponentTag,
    String opponentName,
    Integer opponentTownHallLevel,
    String battleType,
    Integer stars,
    Integer destructionPercentage,
    Integer durationSeconds,
    String armyShareCode,
    BattleLoot loot,
    BattleLoot extraLoot
) {

    // API 는 전투 고유키를 제공하지 않아 같은 전투인지 판단하는 기준으로 사용
    public record Key(LocalDateTime battleAt, boolean attack, String opponentTag) { }

    public Key key() {
        return new Key(battleAt, attack, opponentTag);
    }
}
