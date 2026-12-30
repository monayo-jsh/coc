package open.api.coc.clans.clean.domain.player.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class UpgradeProgressTest {

    private PlayerUnit unit(String name, int level, int maxLevel) {
        return PlayerUnit.builder().name(name).level(level).maxLevel(maxLevel).build();
    }

    @Test
    @DisplayName("보유하지 않은 항목도 기준에 포함하고 유닛과 스쿼드를 나눠 계산한다")
    void 전체_항목_기준() {
        Player player = Player.builder()
                              .tag("#A")
                              .units(List.of(unit("Barbarian", 7, 14), unit("Barch Squad", 1, 3)))
                              .build();

        UpgradeProgress progress = UpgradeProgress.of(player, Map.of(UpgradeType.UNIT, 28, UpgradeType.SQUAD, 6, UpgradeType.PET, 10));

        assertThat(progress.items()).extracting(UpgradeProgress.Item::type, UpgradeProgress.Item::getPercent)
                                    .containsExactly(org.assertj.core.groups.Tuple.tuple(UpgradeType.UNIT, 25.0),
                                                     org.assertj.core.groups.Tuple.tuple(UpgradeType.SQUAD, 16.6),
                                                     org.assertj.core.groups.Tuple.tuple(UpgradeType.PET, 0.0));
        assertThat(progress.getPercent()).isEqualTo(18.1);
    }

    @Test
    @DisplayName("완료 전에는 100%로 올림하지 않는다")
    void 내림() {
        Player player = Player.builder().tag("#A").units(List.of(unit("Barbarian", 1999, 2000))).build();

        assertThat(UpgradeProgress.of(player, Map.of(UpgradeType.UNIT, 2000)).getPercent()).isEqualTo(99.9);
    }

    @Test
    @DisplayName("수집된 기준이 없으면 0%이다")
    void 기준_없음() {
        assertThat(UpgradeProgress.of(Player.builder().tag("#A").build(), Map.of()).getPercent()).isZero();
    }
}
