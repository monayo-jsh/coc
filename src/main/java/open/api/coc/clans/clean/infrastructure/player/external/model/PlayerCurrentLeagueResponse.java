package open.api.coc.clans.clean.infrastructure.player.external.model;

/** 플레이어가 현재 참여 중인 토너먼트 식별 정보 */
public record PlayerCurrentLeagueResponse(Tier leagueTier, String currentLeagueGroupTag, Long currentLeagueSeasonId) {

    private static final String NO_GROUP_TAG = "#0"; // 전설 리그 I 이거나 아직 참여하지 않은 경우

    public boolean hasGroup() {
        return leagueTier != null
            && currentLeagueSeasonId != null
            && currentLeagueGroupTag != null
            && !NO_GROUP_TAG.equals(currentLeagueGroupTag);
    }

    public record Tier(Integer id) { }
}
