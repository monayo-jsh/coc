package open.api.coc.clans.schedule;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import open.api.coc.clans.clean.application.monitoring.SchedulerAlertService;
import open.api.coc.clans.clean.application.monitoring.SchedulerMonitorUseCase;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * 1분마다 실행되지 않은 작업을 찾고 알림을 전송한다.
 * 작업이 스케줄러 스레드를 모두 점유해도 알릴 수 있도록 별도 스레드를 쓴다.
 */
@Slf4j
@Component
@ConditionalOnProperty(name = "scheduling.enabled", havingValue = "true")
@RequiredArgsConstructor
public class SchedulerWatcher {

    private static final Duration SLEEP_THRESHOLD = Duration.ofMinutes(3);
    private static final Duration CLEANUP_INTERVAL = Duration.ofDays(1);

    private final SchedulerMonitorUseCase monitorUseCase;
    private final SchedulerAlertService alertService;

    private final ScheduledExecutorService executor = Executors.newSingleThreadScheduledExecutor(runnable -> new Thread(runnable, "scheduler-watcher"));

    private Instant awakeSince = Instant.now();
    private Instant lastWatchedAt = Instant.now();
    private Instant lastCleanedAt = Instant.EPOCH;

    @PostConstruct
    void start() {
        executor.scheduleWithFixedDelay(this::watch, 1, 1, TimeUnit.MINUTES);
    }

    @PreDestroy
    void stop() {
        executor.shutdownNow();
    }

    private void watch() {
        try {
            Instant now = Instant.now();
            // 맥북이 잠들었다 깨어나면 멈춰 있던 시간은 미실행으로 세지 않는다
            if (Duration.between(lastWatchedAt, now).compareTo(SLEEP_THRESHOLD) > 0) awakeSince = now;
            lastWatchedAt = now;

            monitorUseCase.checkLateJobs(awakeSince, now);
            alertService.deliver();

            if (Duration.between(lastCleanedAt, now).compareTo(CLEANUP_INTERVAL) >= 0) {
                monitorUseCase.deleteOldHistories(now);
                lastCleanedAt = now;
            }
        } catch (Exception e) {
            // 예외를 던지면 이후 실행이 모두 취소된다
            log.error("[스케줄러] 상태 확인 실패", e);
        }
    }

}
