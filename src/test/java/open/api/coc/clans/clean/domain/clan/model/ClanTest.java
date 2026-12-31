package open.api.coc.clans.clean.domain.clan.model;

import static org.assertj.core.api.Assertions.assertThat;

import open.api.coc.clans.clean.domain.common.model.IconUrl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ClanTest {

    private final IconUrl badge = IconUrl.builder().small("small").build();

    @Test
    @DisplayName("배지가 없는 클랜은 최신 정보의 배지로 채워진다")
    void fillsMissingBadge() {
        Clan clan = clanWithBadge(null);

        clan.changeLatestInfo(clanWithBadge(badge));

        assertThat(clan.getBadgeUrl()).isEqualTo(badge);
    }

    @Test
    @DisplayName("최신 정보에 배지가 없으면 기존 배지를 유지한다")
    void keepsBadgeWhenLatestHasNone() {
        Clan clan = clanWithBadge(badge);

        clan.changeLatestInfo(clanWithBadge(null));

        assertThat(clan.getBadgeUrl()).isEqualTo(badge);
    }

    private Clan clanWithBadge(IconUrl badgeUrl) {
        return Clan.builder()
                   .tag("#TAG")
                   .badgeUrl(badgeUrl)
                   .clanCapital(ClanCapitalInfo.builder().build())
                   .build();
    }
}
