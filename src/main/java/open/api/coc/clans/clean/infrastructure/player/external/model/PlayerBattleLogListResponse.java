package open.api.coc.clans.clean.infrastructure.player.external.model;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Objects;
import open.api.coc.clans.clean.domain.player.model.BattleLoot;
import open.api.coc.clans.clean.domain.player.model.PlayerBattleLog;

public record PlayerBattleLogListResponse(List<Item> items) {

    private static final DateTimeFormatter BATTLE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss.SSSX");
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    public List<PlayerBattleLog> toBattleLogs(String playerTag) {
        if (items == null) return List.of();
        return items.stream().map(item -> item.toBattleLog(playerTag)).toList();
    }

    public record Item(
        String battleType,
        boolean attack,
        String armyShareCode,
        String opponentPlayerTag,
        String opponentName,
        Integer opponentTownHallLevel,
        Integer stars,
        Integer destructionPercentage,
        List<Resource> lootedResources,
        List<Resource> extraLootedResources,
        Integer battleTime,
        String battleTimestamp
    ) {

        private PlayerBattleLog toBattleLog(String playerTag) {
            LocalDateTime battleAt = OffsetDateTime.parse(battleTimestamp, BATTLE_TIME_FORMATTER)
                                                   .atZoneSameInstant(SEOUL)
                                                   .toLocalDateTime();

            return new PlayerBattleLog(playerTag, battleAt, attack, opponentPlayerTag, opponentName, opponentTownHallLevel,
                                       battleType, stars, destructionPercentage, battleTime, armyShareCode,
                                       toLoot(lootedResources), toLoot(extraLootedResources));
        }

        private BattleLoot toLoot(List<Resource> resources) {
            return new BattleLoot(amountOf(resources, "Gold"), amountOf(resources, "Elixir"), amountOf(resources, "DarkElixir"));
        }

        private long amountOf(List<Resource> resources, String name) {
            if (resources == null) return 0;
            return resources.stream()
                            .filter(resource -> Objects.equals(resource.name(), name))
                            .mapToLong(Resource::amount)
                            .sum();
        }
    }

    public record Resource(String name, long amount) { }
}
