package open.api.coc.clans.clean.presentation.player;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.player.PlayerLeagueGroupUseCase;
import open.api.coc.clans.clean.application.player.PlayerRecordUseCase;
import open.api.coc.clans.clean.application.player.model.PlayerLeagueGroupSnapshot;
import open.api.coc.clans.clean.presentation.player.dto.PlayerBattleLogResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueGroupResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueHistoryResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/players/{playerTag}")
public class PlayerRecordController {

    private final PlayerRecordUseCase playerRecordUseCase;
    private final PlayerLeagueGroupUseCase leagueGroupUseCase;

    @Operation(summary = "플레이어가 참여 중인 토너먼트의 순위표와 전투 기록을 조회합니다. 참여 중이 아니면 204 로 응답합니다.",
               description = "서버에 수집된 결과를 제공하며, realtime=true 이면 실시간으로 조회합니다. 수집 시각은 X-Collected-At 헤더로 제공합니다.")
    @ApiResponse(responseCode = "200", content = @Content(schema = @Schema(implementation = PlayerLeagueGroupResponse.class)))
    @GetMapping("/league/group")
    public ResponseEntity<String> getCurrentLeagueGroup(@PathVariable String playerTag,
                                                        @RequestParam(defaultValue = "false") boolean realtime) {
        PlayerLeagueGroupSnapshot snapshot = realtime ? leagueGroupUseCase.refreshLeagueGroup(playerTag)
                                                      : leagueGroupUseCase.getLeagueGroup(playerTag);

        return ResponseEntity.status(snapshot.body() == null ? HttpStatus.NO_CONTENT : HttpStatus.OK)
                             .header("X-Collected-At", snapshot.collectedAt().toString())
                             .contentType(MediaType.APPLICATION_JSON)
                             .body(snapshot.body());
    }

    @Operation(summary = "서버에 수집된 최근 전투 기록을 조회합니다.")
    @GetMapping("/battle/logs")
    public ResponseEntity<List<PlayerBattleLogResponse>> getBattleLogs(@PathVariable String playerTag) {
        return ResponseEntity.ok(playerRecordUseCase.getBattleLogs(playerTag));
    }

    @Operation(summary = "서버에 수집된 리그 시즌 이력을 조회합니다.")
    @GetMapping("/league/histories")
    public ResponseEntity<List<PlayerLeagueHistoryResponse>> getLeagueHistories(@PathVariable String playerTag) {
        return ResponseEntity.ok(playerRecordUseCase.getLeagueHistories(playerTag));
    }

}
