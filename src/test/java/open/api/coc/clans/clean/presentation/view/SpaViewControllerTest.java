package open.api.coc.clans.clean.presentation.view;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.regex.Pattern;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.GetMapping;

class SpaViewControllerTest {

    private static final Pattern ROUTE = Pattern.compile("(?:page\\('|path: ')(/[^']*)'");

    @Test
    @DisplayName("React 화면의 주소를 모두 제공해 새로고침하거나 바로 열 수 있다")
    void servesEveryRoute() throws Exception {
        assertThat(SpaViewController.class.getMethod("index").getAnnotation(GetMapping.class).value())
            .containsExactlyInAnyOrderElementsOf(getRoutes());
    }

    private List<String> getRoutes() throws IOException {
        String source = Files.readString(Path.of("frontend/src/routes.tsx"));
        return ROUTE.matcher(source).results().map(result -> result.group(1)).toList();
    }
}
