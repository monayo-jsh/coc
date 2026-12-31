package open.api.coc.clans.clean.domain.monitoring.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;

@DisplayName("스케줄러 실행 결과")
class JobRunTest {

    @Test
    void 한_건이_실패해도_나머지를_계속_수집한다() {
        JobRun run = run(List.of("#1", "#2", "#3"), List.of("#1"));

        assertThat(run.getTotalCount()).isEqualTo(3);
        assertThat(run.getFailedCount()).isEqualTo(1);
        assertThat(run.getResult()).isEqualTo(JobResult.PARTIAL);
        assertThat(run.getError()).startsWith("#1");
    }

    @Test
    void 절반_이상_실패하거나_중단되면_실패로_본다() {
        assertThat(run(List.of("#1", "#2"), List.of("#1")).getResult()).isEqualTo(JobResult.FAILED);

        JobRun aborted = new JobRun(SchedulerJob.PLAYER_SYNC);
        aborted.abort(new IllegalStateException("DB"));
        assertThat(aborted.getResult()).isEqualTo(JobResult.FAILED);
    }

    @Test
    void 대상이_없으면_성공이고_쉬는_시간은_따로_구분한다() {
        assertThat(run(List.of(), List.of()).getResult()).isEqualTo(JobResult.SUCCESS);

        JobRun skipped = new JobRun(SchedulerJob.PLAYER_SYNC);
        skipped.skip();
        assertThat(skipped.getResult()).isEqualTo(JobResult.SKIPPED);
    }

    @Test
    void 키_오류와_비공개_클랜의_403_을_구분한다() {
        assertThat(FailureCause.of(forbidden("{\"reason\":\"accessDenied.invalidIp\",\"message\":\"Invalid authorization: API key does not allow access from IP\"}")))
            .isEqualTo(FailureCause.API_KEY);
        assertThat(FailureCause.of(forbidden("{\"reason\":\"accessDenied\"}"))).isEqualTo(FailureCause.OTHER);
        assertThat(FailureCause.of(new IllegalStateException(new HttpServerErrorException(HttpStatus.SERVICE_UNAVAILABLE)))).isEqualTo(FailureCause.API_DOWN);
        assertThat(FailureCause.of(new ResourceAccessException("timeout"))).isEqualTo(FailureCause.API_DOWN);
    }

    @Test
    void 예정_시간이_한참_지나야_미실행으로_본다() {
        Instant last = Instant.parse("2026-12-30T00:00:00Z");

        assertThat(SchedulerJob.PLAYER_SYNC.isLate(last, last.plusSeconds(60 * 14))).isFalse();
        assertThat(SchedulerJob.PLAYER_SYNC.isLate(last, last.plusSeconds(60 * 16))).isTrue();

        // 다음 실행은 2027-01-04(월) 16:00 KST
        assertThat(SchedulerJob.RAID_RESULT.isLate(last, Instant.parse("2027-01-04T07:09:00Z"))).isFalse();
        assertThat(SchedulerJob.RAID_RESULT.isLate(last, Instant.parse("2027-01-04T07:11:00Z"))).isTrue();
    }

    private static JobRun run(List<String> targets, List<String> failures) {
        JobRun run = new JobRun(SchedulerJob.PLAYER_SYNC);
        run.forEach(targets, target -> {
            if (failures.contains(target)) throw new IllegalStateException("실패");
        });
        return run;
    }

    private static HttpClientErrorException forbidden(String body) {
        return HttpClientErrorException.create(HttpStatus.FORBIDDEN, "Forbidden", HttpHeaders.EMPTY, body.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8);
    }
}
