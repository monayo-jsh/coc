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
        "/clan/cms/login",
    })
    public ResponseEntity<Resource> index() {
        // 배포하면 바로 새 화면을 받도록 매번 확인한다
        return ResponseEntity.ok().cacheControl(CacheControl.noCache()).contentType(MediaType.TEXT_HTML).body(INDEX);
    }
}
