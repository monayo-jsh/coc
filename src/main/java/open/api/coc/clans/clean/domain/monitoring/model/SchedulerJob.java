package open.api.coc.clans.clean.domain.monitoring.model;

import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import lombok.Getter;
import org.springframework.scheduling.support.CronExpression;

/**
 * 모니터링하는 스케줄러 작업. 실행 주기는 각 스케줄러의 @Scheduled 와 같은 값을 쓴다.
 */
@Getter
public enum SchedulerJob {

    PLAYER_SYNC("클랜원 정보 갱신", Duration.ofMinutes(5), true),
    LEAGUE_GROUP("순위표 수집", Duration.ofMinutes(10), true),
    CLAN_WAR_RECORD("클랜전 기록", Duration.ofMinutes(10), false),
    CLAN_WAR_LEAGUE_RECORD("리그전 기록", Duration.ofMinutes(10), false),
    BATTLE_LOG("전투 기록 수집", Duration.ofHours(1), true),
    LEAGUE_HISTORY("리그 이력 수집", Duration.ofHours(6), true),
    CLAN_WAR_RESULT("종료된 클랜전 결과 수집", Duration.ofMinutes(1), false),
    RAID_RESULT("습격전 종료 결과 수집", Cron.RAID_RESULT, "매주 월요일 16시대 5분마다");

    /** 애너테이션에서 쓰는 상수 */
    public static final class Cron {
        public static final String RAID_RESULT = "0 0/5 16 ? * MON";

        private Cron() {
        }
    }

    private static final ZoneId ZONE = ZoneId.of("Asia/Seoul");
    private static final Duration MINIMUM_GRACE = Duration.ofMinutes(10);
    private static final Duration FREQUENT_INTERVAL = Duration.ofMinutes(1);

    private final String title;
    private final Duration interval; // cron 작업이면 null
    private final CronExpression cron; // 간격 작업이면 null
    private final String cycle;
    private final boolean apiProbe; // 실행할 때마다 COC API 를 호출하므로 성공하면 API 가 정상이라고 볼 수 있다

    SchedulerJob(String title, Duration interval, boolean apiProbe) {
        this.title = title;
        this.interval = interval;
        this.cron = null;
        this.cycle = interval.toMinutes() < 60 ? interval.toMinutes() + "분마다" : interval.toHours() + "시간마다";
        this.apiProbe = apiProbe;
    }

    SchedulerJob(String title, String cron, String cycle) {
        this.title = title;
        this.interval = null;
        this.cron = CronExpression.parse(cron);
        this.cycle = cycle;
        this.apiProbe = false;
    }

    /** 너무 자주 실행되어 정상 이력은 남기지 않는 작업 */
    public boolean isFrequent() {
        return interval != null && interval.compareTo(FREQUENT_INTERVAL) <= 0;
    }

    /** 마지막 실행 이후 예정 시간이 한참 지났는데도 실행되지 않았는지 확인한다. */
    public boolean isLate(Instant lastFinishedAt, Instant now) {
        if (interval != null) {
            Duration grace = interval.compareTo(MINIMUM_GRACE) > 0 ? interval : MINIMUM_GRACE;
            return lastFinishedAt.plus(interval).plus(grace).isBefore(now);
        }

        ZonedDateTime next = cron.next(lastFinishedAt.atZone(ZONE));
        return next != null && next.toInstant().plus(MINIMUM_GRACE).isBefore(now);
    }

}
