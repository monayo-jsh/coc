package open.api.coc.clans.clean.presentation.player;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import lombok.RequiredArgsConstructor;
import open.api.coc.clans.clean.application.player.PlayerRecordUseCase;
import open.api.coc.clans.clean.presentation.player.dto.PlayerBattleLogResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueGroupResponse;
import open.api.coc.clans.clean.presentation.player.dto.PlayerLeagueHistoryResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/players/{playerTag}")
public class PlayerRecordController {

    private final PlayerRecordUseCase playerRecordUseCase;

    @Operation(summary = "플레이어가 참여 중인 토너먼트의 순위표와 전투 기록을 실시간으로 조회합니다. 참여 중이 아니면 204 로 응답합니다.")
    @GetMapping("/league/group")
    public ResponseEntity<PlayerLeagueGroupResponse> getCurrentLeagueGroup(@PathVariable String playerTag) {
        return playerRecordUseCase.getCurrentLeagueGroup(playerTag)
                                  .map(ResponseEntity::ok)
                                  .orElseGet(() -> ResponseEntity.noContent().build());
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
