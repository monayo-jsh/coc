package open.api.coc.clans.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.resource.ContentVersionStrategy;

class StaticResourceVersionStrategyTest {

    private final Resource css = new ClassPathResource("static/css/unit.css");
    private final Resource image = new ClassPathResource("static/images/unit/Archer.png");
    private final ContentVersionStrategy contentVersion = new ContentVersionStrategy();

    @Test
    @DisplayName("CSS 버전은 파일 내용과 이미지 버전을 함께 반영한다")
    void CSS_버전() {
        String content = contentVersion.getResourceVersion(css);

        assertThat(new StaticResourceVersionStrategy("image-1").getResourceVersion(css))
            .isEqualTo(new StaticResourceVersionStrategy("image-1").getResourceVersion(css))
            .isNotEqualTo(new StaticResourceVersionStrategy("image-2").getResourceVersion(css))
            .isNotEqualTo(content);
    }

    @Test
    @DisplayName("CSS 외 파일의 버전은 파일 내용으로만 만든다")
    void 이미지_버전() {
        assertThat(new StaticResourceVersionStrategy("image-1").getResourceVersion(image))
            .isEqualTo(contentVersion.getResourceVersion(image));
    }
}
