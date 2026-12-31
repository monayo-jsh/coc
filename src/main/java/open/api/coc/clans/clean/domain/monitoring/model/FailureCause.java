package open.api.coc.clans.clean.domain.monitoring.model;

import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;

public enum FailureCause {

    API_KEY,  // 키가 잘못되었거나 서버의 공인 IP 가 바뀐 경우
    API_DOWN, // 점검 중이거나 응답이 없는 경우
    OTHER;

    public static FailureCause of(Throwable throwable) {
        for (Throwable cause = throwable; cause != null; cause = cause.getCause()) {
            if (cause instanceof HttpClientErrorException.Forbidden forbidden && isInvalidKey(forbidden)) return API_KEY;
            if (cause instanceof HttpServerErrorException || cause instanceof ResourceAccessException) return API_DOWN;
        }
        return OTHER;
    }

    // 전쟁 기록을 비공개한 클랜도 403 을 응답하므로 본문으로 구분한다
    private static boolean isInvalidKey(HttpClientErrorException exception) {
        String body = exception.getResponseBodyAsString();
        return body.contains("invalidIp") || body.contains("Invalid authorization");
    }

}
