package open.api.coc.clans.clean.application.monitoring;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import open.api.coc.clans.clean.domain.monitoring.model.JobRun;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.external.SlackNotifier;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.entity.SchedulerStatusEntity;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository.JpaSchedulerHistoryRepository;
import open.api.coc.clans.clean.infrastructure.monitoring.persistence.repository.JpaSchedulerStatusRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpServerErrorException;

@DisplayName("스케줄러 알림 조건")
class SchedulerMonitorUseCaseTest {

    private static final Instant START = Instant.parse("2026-12-30T00:00:00Z");

    private final JpaSchedulerStatusRepository statusRepository = mock();
    private final JpaSchedulerHistoryRepository historyRepository = mock();
    private final SchedulerAlertService alertService = mock();
    private final SchedulerMonitorUseCase useCase =
        new SchedulerMonitorUseCase(statusRepository, historyRepository, alertService, mock(SlackNotifier.class));

    @BeforeEach
    void setUp() {
        for (SchedulerJob job : SchedulerJob.values()) {
            when(statusRepository.findById(job)).thenReturn(Optional.of(new SchedulerStatusEntity(job)));
        }
    }

    @Test
    void 세_번_연속_실패하면_알린다() {
        record(SchedulerJob.PLAYER_SYNC, 0, new IllegalStateException());
        record(SchedulerJob.PLAYER_SYNC, 5, new IllegalStateException());
        verify(alertService, never()).openFailure(any());

        record(SchedulerJob.PLAYER_SYNC, 10, new IllegalStateException());
        verify(alertService).openFailure(SchedulerJob.PLAYER_SYNC);
    }

    @Test
    void 자주_실행되는_작업은_5분_넘게_실패해야_알린다() {
        for (int minute = 0; minute < 5; minute++) record(SchedulerJob.CLAN_WAR_RESULT, minute, new IllegalStateException());
        verify(alertService, never()).openFailure(any());

        record(SchedulerJob.CLAN_WAR_RESULT, 5, new IllegalStateException());
        verify(alertService).openFailure(SchedulerJob.CLAN_WAR_RESULT);
        // 결과가 바뀔 때만 이력을 남긴다
        verify(historyRepository, times(1)).save(any());
    }

    @Test
    void 중간에_성공하면_다시_센다() {
        record(SchedulerJob.PLAYER_SYNC, 0, new IllegalStateException());
        record(SchedulerJob.PLAYER_SYNC, 5, new IllegalStateException());
        record(SchedulerJob.PLAYER_SYNC, 10, null);
        record(SchedulerJob.PLAYER_SYNC, 15, new IllegalStateException());

        verify(alertService, never()).openFailure(any());
        verify(alertService).resolveApi();
    }

    @Test
    void 서버_점검은_작업별로_알리지_않는다() {
        for (int minute = 0; minute <= 10; minute += 5) {
            record(SchedulerJob.PLAYER_SYNC, minute, new HttpServerErrorException(HttpStatus.SERVICE_UNAVAILABLE));
        }

        verify(alertService).openApiDown();
        verify(alertService, never()).openFailure(any());
    }

    @Test
    void 서버가_꺼져_있던_시간은_미실행으로_세지_않는다() {
        when(statusRepository.findAll()).thenReturn(List.of());

        useCase.checkLateJobs(START, START.plus(Duration.ofMinutes(10)));
        verify(alertService, never()).openLate(any());

        useCase.checkLateJobs(START, START.plus(Duration.ofMinutes(16)));
        verify(alertService).openLate(SchedulerJob.PLAYER_SYNC);
        verify(alertService, never()).openLate(SchedulerJob.LEAGUE_HISTORY);
    }

    private void record(SchedulerJob job, int minute, RuntimeException failure) {
        JobRun run = new JobRun(job);
        run.attempt("#1", () -> {
            if (failure != null) throw failure;
        });
        useCase.record(run, START.plus(Duration.ofMinutes(minute)), 100);
    }
}
