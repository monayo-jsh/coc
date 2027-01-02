package open.api.coc.clans.clean.infrastructure.monitoring.external;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class SlackNotifierTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    @DisplayName("휴대폰 푸시가 오도록 채널 멘션을 붙여 보낸다")
    void sendWithMention() throws Exception {
        AtomicReference<byte[]> body = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", exchange -> {
            body.set(exchange.getRequestBody().readAllBytes());
            exchange.sendResponseHeaders(200, -1);
            exchange.close();
        });
        server.start();
        try {
            String url = "http://127.0.0.1:" + server.getAddress().getPort() + "/";

            assertThat(new SlackNotifier(url, objectMapper).send("알림")).isTrue();
            assertThat(objectMapper.readTree(body.get()).get("text").asText()).isEqualTo("<!channel> 알림");
        } finally {
            server.stop(0);
        }
    }

}
