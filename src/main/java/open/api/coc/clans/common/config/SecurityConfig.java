package open.api.coc.clans.common.config;

import org.springframework.http.HttpHeaders;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.rememberme.JdbcTokenRepositoryImpl;
import org.springframework.security.web.authentication.rememberme.PersistentTokenRepository;
import org.springframework.security.web.savedrequest.DefaultSavedRequest;
import org.springframework.security.web.savedrequest.HttpSessionRequestCache;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;


@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    @Value("${cms.admin-id}")
    private String username;

    @Value("${cms.admin-password}")
    private String password;

    private final DataSource dataSource;

    private static final String[] BLACK_LIST = {"/clan/cms/**"};
    private static final String[] API_LIST = {"/api/**", "/clans/**", "/clan/cms/api/**"};

    @Bean
    protected SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http.httpBasic(AbstractHttpConfigurer::disable)
                .headers(header -> header.frameOptions(HeadersConfigurer.FrameOptionsConfig::sameOrigin))
                .formLogin(login -> login.loginPage("/clan/cms/login")
                        .successHandler(this::handleLoginSuccess)
                        .failureHandler((request, response, exception) -> response.setStatus(HttpStatus.UNAUTHORIZED.value()))
                        .permitAll())
                .logout(logout -> logout.logoutRequestMatcher(AntPathRequestMatcher.antMatcher(HttpMethod.POST, "/clan/cms/logout"))
                        .logoutSuccessHandler((request, response, authentication) -> response.setStatus(HttpStatus.NO_CONTENT.value())))
                // API 는 로그인 화면으로 보내지 않고 401 로 알려 화면이 실패를 구분하게 한다
                .exceptionHandling(exception -> {
                    for (String path : API_LIST) {
                        exception.defaultAuthenticationEntryPointFor(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                                                                     AntPathRequestMatcher.antMatcher(path));
                    }
                })
                .rememberMe(remember -> remember
                        .key("AcademyCMS")
                        .rememberMeParameter("academy-cms-remember-me")
                        .rememberMeCookieName("academy-cms-remember-me")
                        .tokenRepository(tokenRepository())
                        .userDetailsService(users()))
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(authorize ->
                        authorize.requestMatchers(BLACK_LIST).authenticated()
                                 .requestMatchers(HttpMethod.GET, "/**").permitAll()
                                 .requestMatchers(HttpMethod.PUT, "/api/players/{playerTag}/nickname").permitAll()
//                                .requestMatchers(HttpMethod.POST, "/**").permitAll()
//                                .requestMatchers(HttpMethod.PUT, "/**").permitAll()
//                                .requestMatchers(HttpMethod.DELETE, "/**").permitAll()
                                .anyRequest().authenticated()).build();

    }


    /** 로그인하지 않고 바로 연 운영 주소가 있으면 Location 으로 알려, 화면이 로그인 뒤 그 주소로 돌아가게 한다 */
    private void handleLoginSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) {
        HttpSessionRequestCache requestCache = new HttpSessionRequestCache();
        if (requestCache.getRequest(request, response) instanceof DefaultSavedRequest savedRequest) {
            String query = savedRequest.getQueryString();
            response.setHeader(HttpHeaders.LOCATION, savedRequest.getRequestURI() + (query == null ? "" : "?" + query));
            requestCache.removeRequest(request, response);
        }
        response.setStatus(HttpStatus.NO_CONTENT.value());
    }

    @Bean
    public UserDetailsService users() {
        List<UserDetails> users = getUsers();
        return new InMemoryUserDetailsManager(users.stream().toList());
    }

    private List<UserDetails> getUsers() {
        return List.of(
            makeUserDetails(username, password, "ADMIN"),
            makeUserDetails(username+"2", password, "ADMIN"),
            makeUserDetails(username+"3", password, "ADMIN"),
            makeUserDetails(username+"4", password, "ADMIN"),
            makeUserDetails(username+"5", password, "ADMIN"),
            makeUserDetails("coc-developer-1", password, "ADMIN"),
            makeUserDetails("coc-developer-2", password, "ADMIN")
        );
    }

    private UserDetails makeUserDetails(String username, String password, String role) {
        return User.builder()
                   .username(username)
                   .password(PasswordEncoderFactories.createDelegatingPasswordEncoder().encode(password))
                   .roles(role)
                   .build();
    }

    @Bean
    public PersistentTokenRepository tokenRepository() {
        JdbcTokenRepositoryImpl tokenRepository = new JdbcTokenRepositoryImpl();
        tokenRepository.setDataSource(dataSource);
        return tokenRepository;
    }
}
