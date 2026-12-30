package open.api.coc.external.coc.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import open.api.coc.clans.clean.domain.player.config.PetConfig;
import open.api.coc.clans.clean.domain.player.config.SiegeMachineConfig;
import open.api.coc.clans.clean.domain.player.config.SpellConfig;
import open.api.coc.clans.clean.domain.player.config.UnitConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("게임 데이터 매핑별 이미지 리소스")
class GameAssetMappingTest {

    private static final Path STATIC = Path.of("src/main/resources/static");

    @Test
    void 영웅() throws IOException {
        assertImages("hero.css", ".hero.", names(HeroConfig.values(), HeroConfig::getName));
    }

    @Test
    void 영웅_장비() throws IOException {
        assertImages("heroEquipment.css", ".img-icon.", names(HeroEquipmentConfig.values(), HeroEquipmentConfig::getName));
    }

    @Test
    void 펫() throws IOException {
        assertImages("pet.css", ".img-icon.", names(PetConfig.values(), PetConfig::getName));
    }

    @Test
    void 마법() throws IOException {
        assertImages("spell.css", ".img-icon.", names(SpellConfig.values(), SpellConfig::getName));
    }

    @Test
    void 시즈머신() throws IOException {
        assertImages("siegemachine.css", ".img-icon.", names(SiegeMachineConfig.values(), SiegeMachineConfig::getName));
    }

    private <T> List<String> names(T[] values, java.util.function.Function<T, String> getName) {
        return Arrays.stream(values).map(getName).filter(name -> !"unknown".equals(name)).toList();
    }

    @Test
    void 유닛() throws IOException {
        assertImages("unit.css", ".img-icon.", names(UnitConfig.values(), UnitConfig::getName));
    }

    private void assertImages(String cssFile, String selector, List<String> names) throws IOException {
        String css = Files.readString(STATIC.resolve("css").resolve(cssFile));
        assertThat(names).isNotEmpty();

        for (String name : names) {
            // 화면 스크립트가 이름으로 class 를 만드는 규칙과 동일
            String className = name.toLowerCase().replaceAll("\\s", "_").replace(".", "");
            Matcher matcher = Pattern.compile(Pattern.quote(selector + className) + " \\{[^}]*url\\(\"?/([^)\"]+)").matcher(css);

            assertThat(matcher.find()).as("%s 의 CSS (%s)", name, cssFile).isTrue();
            assertThat(STATIC.resolve(matcher.group(1))).as("%s 의 이미지", name).exists();
        }
    }
}
