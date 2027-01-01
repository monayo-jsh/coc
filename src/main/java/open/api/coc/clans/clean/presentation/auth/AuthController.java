package open.api.coc.clans.clean.presentation.auth;

import java.security.Principal;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    /** 운영 메뉴 표시를 위한 로그인 여부 */
    @GetMapping("/me")
    public ResponseEntity<AuthStatusResponse> me(Principal principal) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                             .body(new AuthStatusResponse(principal != null));
    }

    public record AuthStatusResponse(boolean authenticated) { }
}
