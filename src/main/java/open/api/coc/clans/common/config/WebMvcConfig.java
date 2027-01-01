package open.api.coc.clans.common.config;

import java.time.Duration;
import java.util.List;
import open.api.coc.clans.controller.interceptors.LoggerInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.ResourceUrlEncodingFilter;
import org.springframework.web.servlet.resource.VersionResourceResolver;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final List<String> resourcePaths = List.of("/favicon.ico", "/assets/**", "/js/**", "/css/**", "/images/**", "/lib/**");
    private final String swaggerDocPath = "/clan/cms/docs/**";

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LoggerInterceptor())
                .excludePathPatterns(resourcePaths)
                .excludePathPatterns(swaggerDocPath);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/favicon.ico").addResourceLocations("classpath:/static/favicon.ico")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePublic());

        // React 빌드 결과. 파일 이름에 내용 해시가 들어 있다.
        registry.addResourceHandler("/assets/**").addResourceLocations("classpath:/static/app/assets/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());

        // 내용이 바뀌면 주소도 바뀌므로 브라우저와 Cloudflare 에 오래 캐시한다. 템플릿에서는 th:href, th:src 로 참조해야 한다.
        VersionResourceResolver versionResolver = new VersionResourceResolver().addVersionStrategy(new StaticResourceVersionStrategy(), "/**");
        for (String directory : List.of("js", "css", "images", "lib")) {
            registry.addResourceHandler("/" + directory + "/**").addResourceLocations("classpath:/static/" + directory + "/")
                    .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                    .resourceChain(true)
                    .addResolver(versionResolver);
        }
    }

    /** 템플릿의 정적 리소스 주소를 버전이 포함된 주소로 바꾼다. */
    @Bean
    public static ResourceUrlEncodingFilter resourceUrlEncodingFilter() {
        return new ResourceUrlEncodingFilter();
    }
}
