package open.api.coc.clans.clean.presentation.monitoring;

import java.util.List;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.monitoring.SchedulerMonitorUseCase;
import open.api.coc.clans.clean.domain.monitoring.model.SchedulerJob;
import open.api.coc.clans.clean.infrastructure.monitoring.external.SlackNotifier;
import open.api.coc.clans.clean.presentation.monitoring.dto.SchedulerHistoryResponse;
import open.api.coc.clans.clean.presentation.monitoring.dto.SchedulerMonitorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 오류 내용에 서버 IP 가 담길 수 있다. GET /api/** 는 로그인 없이 열리므로 CMS 경로에 둔다.
 */
@RestController
@RequestMapping("/clan/cms/api/schedulers")
@RequiredArgsConstructor
public class SchedulerMonitorController {

    private final SchedulerMonitorUseCase monitorUseCase;
    private final SlackNotifier slackNotifier;

    @GetMapping
    public SchedulerMonitorResponse getMonitor() {
        return monitorUseCase.getMonitor();
    }

    @GetMapping("/{job}/histories")
    public List<SchedulerHistoryResponse> getHistories(@PathVariable SchedulerJob job) {
        return monitorUseCase.getHistories(job);
    }

    @PostMapping("/slack-test")
    public ResponseEntity<Void> sendSlackTest() {
        boolean isSent = slackNotifier.send("✅ [COC] 스케줄러 알림 테스트");
        return ResponseEntity.status(isSent ? HttpStatus.OK : HttpStatus.BAD_GATEWAY).build();
    }

}
