package open.api.coc.clans.clean.infrastructure.monitoring.external;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.ClientHttpRequestFactories;
import org.springframework.boot.web.client.ClientHttpRequestFactorySettings;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Slf4j
@Component
public class SlackNotifier {

    // 멘션이 없으면 Slack 기본 설정에서 휴대폰 푸시가 오지 않는다
    private static final String MENTION = "<!channel> ";

    private final String webhookUrl;
    private final ObjectMapper objectMapper;

    // 공용 RestClient 는 COC API 키를 헤더에 담으므로 함께 쓰지 않는다
    private final RestClient restClient = RestClient.builder()
        .requestFactory(ClientHttpRequestFactories.get(
            ClientHttpRequestFactorySettings.DEFAULTS.withConnectTimeout(Duration.ofSeconds(3)).withReadTimeout(Duration.ofSeconds(5))))
        .build();

    public SlackNotifier(@Value("${monitoring.slack-webhook-url:}") String webhookUrl, ObjectMapper objectMapper) {
        this.webhookUrl = webhookUrl;
        this.objectMapper = objectMapper;
    }

    public boolean isEnabled() {
        return StringUtils.hasText(webhookUrl);
    }

    public boolean send(String text) {
        if (!isEnabled()) return false;

        try {
            restClient.post()
                      .uri(webhookUrl)
                      .contentType(MediaType.APPLICATION_JSON)
                      // 객체로 넘기면 길이를 알 수 없어 나눠 전송(chunked)되므로 문자열로 보낸다
                      .body(objectMapper.writeValueAsString(Map.of("text", MENTION + text)))
                      .retrieve()
                      .toBodilessEntity();
            return true;
        } catch (Exception e) {
            // 예외 메시지에 비밀 값인 Webhook 주소가 들어 있을 수 있어 종류만 남긴다
            String reason = e instanceof RestClientResponseException response ? response.getStatusCode().toString() : e.getClass().getSimpleName();
            log.warn("[스케줄러] Slack 전송 실패: {}", reason);
            return false;
        }
    }

}
