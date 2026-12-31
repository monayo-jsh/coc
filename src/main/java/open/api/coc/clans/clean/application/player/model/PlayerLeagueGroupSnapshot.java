package open.api.coc.clans.clean.application.player.model;

import java.time.Instant;

/**
 * @param body        순위표 응답 JSON. 참여 중인 토너먼트가 없으면 null
 * @param collectedAt 수집 시각
 */
public record PlayerLeagueGroupSnapshot(String body, Instant collectedAt) { }
