package open.api.coc.clans.common.config;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Arrays;
import java.util.Comparator;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.util.DigestUtils;
import org.springframework.web.servlet.resource.ContentVersionStrategy;

/**
 * 파일 내용으로 버전을 만든다.
 *
 * CSS 안의 이미지 주소에도 이미지 버전이 붙는다. CSS 파일 내용만으로 버전을 만들면 이미지만 바뀌었을 때
 * 캐시된 CSS 가 예전 이미지를 계속 가리키므로, CSS 버전에는 전체 이미지의 버전을 함께 반영한다.
 */
public class StaticResourceVersionStrategy extends ContentVersionStrategy {

    private static final String IMAGE_PATTERN = "classpath:/static/images/**/*.*";

    private final String imagesVersion;

    public StaticResourceVersionStrategy() {
        this(createImagesVersion());
    }

    StaticResourceVersionStrategy(String imagesVersion) {
        this.imagesVersion = imagesVersion;
    }

    @Override
    public String getResourceVersion(Resource resource) {
        String version = super.getResourceVersion(resource);

        String filename = resource.getFilename();
        if (filename == null || !filename.endsWith(".css")) return version;

        return combine(version, imagesVersion);
    }

    private static String combine(String... versions) {
        return DigestUtils.md5DigestAsHex(String.join(",", versions).getBytes());
    }

    private static String createImagesVersion() {
        try {
            Resource[] images = new PathMatchingResourcePatternResolver().getResources(IMAGE_PATTERN);
            return combine(Arrays.stream(images)
                                 .map(StaticResourceVersionStrategy::digest)
                                 .sorted(Comparator.naturalOrder())
                                 .toArray(String[]::new));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String digest(Resource image) {
        try (InputStream inputStream = image.getInputStream()) {
            return image.getFilename() + DigestUtils.md5DigestAsHex(inputStream);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
