package open.api.coc.clans.common.config;

import java.time.Duration;
import java.util.List;
import open.api.coc.clans.controller.interceptors.LoggerInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final List<String> resourcePaths = List.of("/favicon.ico", "/assets/**", "/images/**", "/files/**");
    private final String swaggerDocPath = "/clan/cms/docs/**";

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LoggerInterceptor())
                .excludePathPatterns(resourcePaths)
                .excludePathPatterns(swaggerDocPath);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 주소가 바뀌지 않는 파일. 로고는 공유 미리보기(og:image)가 쓴다.
        registry.addResourceHandler("/favicon.ico", "/images/logo.png").addResourceLocations("classpath:/static/app/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePublic());

        // React 빌드 결과. 파일 이름에 내용 해시가 들어 있다.
        registry.addResourceHandler("/assets/**").addResourceLocations("classpath:/static/app/assets/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());

        // 배포 없이 올려 공유하는 파일(작업 디렉터리의 public). 누구나 볼 수 있다.
        registry.addResourceHandler("/files/**").addResourceLocations("file:./public/")
                .setCacheControl(CacheControl.noCache());
    }
}
