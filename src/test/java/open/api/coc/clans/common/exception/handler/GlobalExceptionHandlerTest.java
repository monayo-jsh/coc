package open.api.coc.clans.common.exception.handler;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.resource.NoResourceFoundException;

class GlobalExceptionHandlerTest {

    @Test
    @DisplayName("없는 파일은 서버 오류가 아니라 404 로 응답한다")
    void missingFileIsNotFound() throws Exception {
        MockMvcBuilders.standaloneSetup(new MissingFileController())
                       .setControllerAdvice(new GlobalExceptionHandler())
                       .build()
                       .perform(get("/files/none.png"))
                       .andExpect(status().isNotFound());
    }

    @RestController
    static class MissingFileController {

        @GetMapping("/files/none.png")
        void find() throws NoResourceFoundException {
            throw new NoResourceFoundException(HttpMethod.GET, "none.png");
        }
    }
}
