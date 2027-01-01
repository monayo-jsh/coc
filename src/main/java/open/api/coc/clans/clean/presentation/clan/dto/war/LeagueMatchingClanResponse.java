package open.api.coc.clans.clean.presentation.clan.dto.war;

import io.swagger.v3.oas.annotations.media.Schema;

public record LeagueMatchingClanResponse(
    @Schema(description = "클랜 태그") String tag,
    @Schema(description = "클랜 이름") String name
) { }
