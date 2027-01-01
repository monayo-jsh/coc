package open.api.coc.clans.clean.presentation.view;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** React 화면. 주소별 화면은 frontend/src/routes.tsx 에서 정한다. */
@Controller
public class SpaViewController {

    private static final Resource INDEX = new ClassPathResource("static/app/index.html");

    @GetMapping({
        "/",
        "/hall-of-fame",
        "/notice",
        "/event/team/legend",
        "/clan/member",
        "/find/member",
        "/lab/links",
        "/clan",
        "/player/record",
        "/assigned-member",
        "/hero/equipments",
        "/capital/raid",
        "/clan/war",
        "/clan/league/new",
        "/clan-game",
        "/clan/league",
        "/clan/cms/login",
        "/clan/cms",
        "/clan/cms/notice/manager",
        "/clan/cms/scheduler",
        "/clan/cms/season/manager",
        "/clan/cms/member/manager",
        "/clan/cms/member/support/manager",
        "/clan/cms/clan/manager",
        "/clan/cms/clan/war/calendar",
        "/clan/cms/clan/war/statistics/player",
        "/clan/cms/clan/war/calendar/missing",
        "/clan/cms/clan/war/member/missing",
        "/clan/cms/raid/attack/season",
        "/clan/cms/raid",
        "/clan/cms/raid/score",
        "/clan/cms/competition",
        "/clan/cms/competition/round/entry",
    })
    public ResponseEntity<Resource> index() {
        // 배포하면 바로 새 화면을 받도록 매번 확인한다
        return ResponseEntity.ok().cacheControl(CacheControl.noCache()).contentType(MediaType.TEXT_HTML).body(INDEX);
    }
}
