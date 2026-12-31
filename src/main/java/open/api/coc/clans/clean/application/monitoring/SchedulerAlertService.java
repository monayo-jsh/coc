package open.api.coc.clans.clean.application.monitoring;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.external.SlackNotifier;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerAlertEntity;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository.JpaSchedulerAlertRepository;
import org.springframework.stereotype.Service;

/**
 * 문제는 발생과 복구를 한 번씩만 알린다.
 * Slack 에는 서버 IP 나 플레이어 태그가 담길 수 있는 오류 원문을 보내지 않는다.
 */
@Service
@RequiredArgsConstructor
public class SchedulerAlertService {

    private static final String API_KEY = "API_KEY";
    private static final String API_DOWN = "API_DOWN";
    private static final String FAILURE = "FAILURE:";
    private static final String LATE = "LATE:";

    private final JpaSchedulerAlertRepository alertRepository;
    private final SlackNotifier slackNotifier;

    public void openApiKey() {
        open(API_KEY, "클래시 API 키 오류", "모든 수집이 멈췄습니다. 서버의 공인 IP가 바뀌었는지 확인하고 키를 다시 발급하세요. 바뀐 IP는 CMS 스케줄러 현황의 오류 내용에 있습니다.");
    }

    public void openApiDown() {
        open(API_DOWN, "클래시 API 응답 없음", "게임 서버 점검이거나 네트워크 문제일 수 있습니다. 복구되면 자동으로 다시 수집합니다.");
    }

    public void openFailure(SchedulerJob job) {
        open(FAILURE + job.name(), job.getTitle() + " 연속 실패", "CMS 스케줄러 현황에서 오류 내용을 확인하세요.");
    }

    public void openLate(SchedulerJob job) {
        open(LATE + job.name(), job.getTitle() + " 미실행", "예정된 시간(%s)이 지났지만 실행되지 않았습니다.".formatted(job.getCycle()));
    }

    public void resolveApi() {
        resolve(API_KEY);
        resolve(API_DOWN);
    }

    public void resolveFailure(SchedulerJob job) {
        resolve(FAILURE + job.name());
    }

    public void resolveLate(SchedulerJob job) {
        resolve(LATE + job.name());
    }

    public List<SchedulerAlertEntity> findOpened() {
        return alertRepository.findAllByResolvedAtIsNullOrderByOpenedAt();
    }

    /** 알리지 않은 발생과 복구를 전송한다. 전송하지 못하면 다음에 다시 시도한다. */
    public void deliver() {
        for (SchedulerAlertEntity alert : alertRepository.findAll()) {
            if (!alert.isResolved()) {
                if (!alert.isSent() && slackNotifier.send("🔴 [COC] %s\n%s".formatted(alert.getTitle(), alert.getDescription()))) {
                    alertRepository.markSent(alert.getKey(), Instant.now());
                }
                continue;
            }

            // 발생을 알리지 못했으면 복구도 알리지 않는다
            if (!alert.isSent() || slackNotifier.send("🟢 [COC] %s 복구 (%s 만에)".formatted(alert.getTitle(), formatDuration(alert)))) {
                alertRepository.deleteResolved(alert.getKey());
            }
        }
    }

    private void open(String key, String title, String description) {
        if (alertRepository.existsById(key)) alertRepository.reopen(key);
        else alertRepository.insertIfAbsent(key, title, description, Instant.now());
    }

    private void resolve(String key) {
        // 없는 행을 수정하면 MySQL 이 빈 구간을 잠가 다른 작업과 교착될 수 있다
        if (alertRepository.existsById(key)) alertRepository.resolve(key, Instant.now());
    }

    private static String formatDuration(SchedulerAlertEntity alert) {
        Duration duration = Duration.between(alert.getOpenedAt(), alert.getResolvedAt());
        long minutes = Math.max(1, duration.toMinutes());
        return minutes < 60 ? minutes + "분" : "%d시간 %d분".formatted(minutes / 60, minutes % 60);
    }

}
