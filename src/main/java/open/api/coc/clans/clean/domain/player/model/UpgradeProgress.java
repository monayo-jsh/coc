package open.api.coc.clans.clean.domain.player.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/**
 * 업그레이드 진행률
 *
 * 게임 API 는 보유하지 않은 항목을 제공하지 않으므로, 보유 항목의 최대 레벨이 아닌 전체 항목의 최대 레벨 합을 기준으로 계산한다.
 */
public record UpgradeProgress(int level, int maxLevel, List<Item> items) {

    public record Item(UpgradeType type, int level, int maxLevel) {

        public double getPercent() {
            return toPercent(level, maxLevel);
        }
    }

    public static UpgradeProgress of(Player player, Map<UpgradeType, Integer> maxLevels) {
        List<Item> items = new ArrayList<>();
        for (UpgradeType type : UpgradeType.values()) {
            int maxLevel = maxLevels.getOrDefault(type, 0);
            if (maxLevel == 0) continue; // 수집된 기준이 없는 유형은 제외

            items.add(new Item(type, sumLevel(player, type), maxLevel));
        }

        return new UpgradeProgress(items.stream().mapToInt(Item::level).sum(),
                                   items.stream().mapToInt(Item::maxLevel).sum(),
                                   items);
    }

    public double getPercent() {
        return toPercent(level, maxLevel);
    }

    private static int sumLevel(Player player, UpgradeType type) {
        return switch (type) {
            case HERO -> sum(player.getHeroes(), PlayerHero::getLevel);
            case HERO_EQUIPMENT -> sum(player.getHeroEquipments(), PlayerHeroEquipment::getLevel);
            case UNIT -> sum(player.getUnits().stream().filter(unit -> !unit.isSquad()).toList(), PlayerUnit::getLevel);
            case SQUAD -> sum(player.getUnits().stream().filter(PlayerUnit::isSquad).toList(), PlayerUnit::getLevel);
            case PET -> sum(player.getPets(), PlayerPet::getLevel);
            case SIEGE_MACHINE -> sum(player.getSiegeMachines(), PlayerSiegeMachine::getLevel);
            case SPELL -> sum(player.getSpells(), PlayerSpell::getLevel);
        };
    }

    private static <T> int sum(List<T> values, Function<T, Integer> level) {
        return values.stream().map(level).mapToInt(Integer::intValue).sum();
    }

    // 완료 전에 100%로 보이지 않도록 소수 첫째 자리에서 내림
    private static double toPercent(int level, int maxLevel) {
        if (maxLevel == 0) return 0;
        return Math.floor(level * 1000.0 / maxLevel) / 10;
    }
}
