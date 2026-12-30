package open.api.coc.clans.clean.domain.player.config;

import java.util.Arrays;
import java.util.Objects;
import lombok.Getter;
import open.api.coc.clans.clean.domain.player.model.PlayerTroopType;

@Getter
public enum UnitConfig {

    BARBARIAN(PlayerTroopType.ELIXIR, 1, "Barbarian", "바바리안"),
    ARCHER(PlayerTroopType.ELIXIR, 2, "Archer", "아처"),
    GIANT(PlayerTroopType.ELIXIR, 3, "Giant", "자이언트"),
    GOBLIN(PlayerTroopType.ELIXIR, 4, "Goblin", "고블린"),
    WALL_BREAKER(PlayerTroopType.ELIXIR, 5, "Wall Breaker", "해골 돌격병"),
    BALLOON(PlayerTroopType.ELIXIR, 6, "Balloon", "해골 비행선"),
    WIZARD(PlayerTroopType.ELIXIR, 7, "Wizard", "마법사"),
    HEALER(PlayerTroopType.ELIXIR, 8, "Healer", "치유사"),
    DRAGON(PlayerTroopType.ELIXIR, 9, "Dragon", "드래곤"),
    PEKKA(PlayerTroopType.ELIXIR, 10, "P.E.K.K.A", "페카"),
    BABY_DRAGON(PlayerTroopType.ELIXIR, 11, "Baby Dragon", "베이비 드래곤"),
    MINER(PlayerTroopType.ELIXIR, 12, "Miner", "광부"),
    ELECTRO_DRAGON(PlayerTroopType.ELIXIR, 13, "Electro Dragon", "일렉트로 드래곤"),
    YETI(PlayerTroopType.ELIXIR, 14, "Yeti", "예티"),
    DRAGON_RIDER(PlayerTroopType.ELIXIR, 15, "Dragon Rider", "드래곤 라이더"),
    ELECTRO_TITAN(PlayerTroopType.ELIXIR, 16, "Electro Titan", "일렉트로 타이탄"),
    ROOT_RIDER(PlayerTroopType.ELIXIR, 17, "Root Rider", "트리 라이더"),
    THROWER(PlayerTroopType.ELIXIR, 18, "Thrower", "창 투척수"),
    METEOR_GOLEM(PlayerTroopType.ELIXIR, 19, "Meteor Golem", "운석 골렘"),

    MINION(PlayerTroopType.DARK_ELIXIR, 1, "Minion", "미니언"),
    HOG_RIDER(PlayerTroopType.DARK_ELIXIR, 2, "Hog Rider", "호그 라이더"),
    VALKYRIE(PlayerTroopType.DARK_ELIXIR, 3, "Valkyrie", "발키리"),
    GOLEM(PlayerTroopType.DARK_ELIXIR, 4, "Golem", "골렘"),
    WITCH(PlayerTroopType.DARK_ELIXIR, 5, "Witch", "마녀"),
    LAVA_HOUND(PlayerTroopType.DARK_ELIXIR, 6, "Lava Hound", "라바 하운드"),
    BOWLER(PlayerTroopType.DARK_ELIXIR, 7, "Bowler", "볼러"),
    ICE_GOLEM(PlayerTroopType.DARK_ELIXIR, 8, "Ice Golem", "아이스 골렘"),
    HEADHUNTER(PlayerTroopType.DARK_ELIXIR, 9, "Headhunter", "헤드헌터"),
    APPRENTICE_WARDEN(PlayerTroopType.DARK_ELIXIR, 10, "Apprentice Warden", "견습생 워든"),
    DRUID(PlayerTroopType.DARK_ELIXIR, 11, "Druid", "드루이드"),
    FURNACE(PlayerTroopType.DARK_ELIXIR, 12, "Furnace", "용광로"),
    RUIN_WITCH(PlayerTroopType.DARK_ELIXIR, 13, "Ruin Witch", "파멸 마녀"),

    BARCH_SQUAD(PlayerTroopType.SQUAD, 1, "Barch Squad", "바처 스쿼드"),
    GIANT_WIZARD_SQUAD(PlayerTroopType.SQUAD, 2, "Giant Wizard Squad", "자이언트 마법사 스쿼드"),
    WALL_BREAKER_SQUAD(PlayerTroopType.SQUAD, 3, "Wall Breaker Squad", "해골 돌격병 스쿼드"),
    MINION_SQUAD(PlayerTroopType.SQUAD, 4, "Minion Squad", "미니언 스쿼드"),
    BALLOON_SQUAD(PlayerTroopType.SQUAD, 5, "Balloon Squad", "해골 비행선 스쿼드"),
    GOLEM_WITCH_SQUAD(PlayerTroopType.SQUAD, 6, "Golem Witch Squad", "골렘 마녀 스쿼드"),
    HOG_RIDER_SQUAD(PlayerTroopType.SQUAD, 7, "Hog Rider Squad", "호그 라이더 스쿼드"),
    MINER_SQUAD(PlayerTroopType.SQUAD, 8, "Miner Squad", "광부 스쿼드"),
    HEALER_SQUAD(PlayerTroopType.SQUAD, 9, "Healer Squad", "치유사 스쿼드"),
    PEKKA_TITAN_SQUAD(PlayerTroopType.SQUAD, 10, "P.E.K.K.A Titan Squad", "페카 타이탄 스쿼드"),
    DRAGONS_SQUAD(PlayerTroopType.SQUAD, 11, "Dragons Squad", "드래곤 스쿼드"),
    BABY_DRAGON_SQUAD(PlayerTroopType.SQUAD, 12, "Baby Dragon Squad", "베이비 드래곤 스쿼드"),

    UNKNOWN(PlayerTroopType.UNKNOWN, 99,"unknown", "알 수 없음");

    private final PlayerTroopType type;
    private final Integer order;
    private final String name;
    private final String koreanName;

    UnitConfig(PlayerTroopType type, Integer order, String name, String koreanName) {
        this.type = type;
        this.order = order;
        this.name = name;
        this.koreanName = koreanName;
    }

    public static UnitConfig findByName(String troopName) {
        return Arrays.stream(values())
                     .filter(troop -> Objects.equals(troop.getName(), troopName))
                     .findFirst()
                     .orElse(UNKNOWN);
    }

    public boolean isUnit() {
        return this != UNKNOWN;
    }
}
