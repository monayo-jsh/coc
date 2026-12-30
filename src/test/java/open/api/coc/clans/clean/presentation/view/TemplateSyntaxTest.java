package open.api.coc.clans.clean.presentation.view;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class TemplateSyntaxTest {

    private static final Path TEMPLATES = Path.of("src/main/resources/templates");
    private static final Pattern INLINE_EXPRESSION = Pattern.compile("\\[\\[|\\[\\(");
    private static final Pattern UNVERSIONED_RESOURCE = Pattern.compile("(?<!th:)(href|src)=\"/(css|js|images|lib)/");

    @Test
    @DisplayName("스크립트의 [[ 와 [( 는 Thymeleaf 가 표현식으로 읽어 화면이 열리지 않으므로 쓰지 않는다")
    void 템플릿에_인라인_표현식과_겹치는_문법이_없다() throws IOException {
        assertThat(findViolations(INLINE_EXPRESSION)).isEmpty();
    }

    @Test
    @DisplayName("정적 리소스는 1년간 캐시되므로 버전이 붙도록 th:href, th:src 로 참조한다")
    void 버전_없는_정적_리소스_주소가_없다() throws IOException {
        assertThat(findViolations(UNVERSIONED_RESOURCE)).isEmpty();
    }

    private static List<String> findViolations(Pattern pattern) throws IOException {
        try (Stream<Path> files = Files.walk(TEMPLATES)) {
            return files.filter(path -> path.toString().endsWith(".html"))
                        .flatMap(path -> findViolations(path, pattern))
                        .toList();
        }
    }

    private static Stream<String> findViolations(Path path, Pattern pattern) {
        try {
            List<String> lines = Files.readAllLines(path);
            return Stream.iterate(0, i -> i < lines.size(), i -> i + 1)
                         .filter(i -> pattern.matcher(lines.get(i)).find())
                         .map(i -> path + ":" + (i + 1));
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
