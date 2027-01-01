package open.api.coc.clans.clean.domain.clan.service;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * 리그전 상대 클랜을 검색 중인 클랜. 게임에서 리그전을 조회할 때마다 바뀐다.
 * 대진이 정해지기 전에는 전쟁 기록이 없어 따로 기억한다. 재시작하면 비었다가 다음 수집 때 채워진다.
 */
@Component
public class LeagueMatchingStatus {

    private final Set<String> clanTags = ConcurrentHashMap.newKeySet();

    public void update(String clanTag, boolean isMatching) {
        if (isMatching) clanTags.add(clanTag);
        else clanTags.remove(clanTag);
    }

    public boolean isMatching(String clanTag) {
        return clanTags.contains(clanTag);
    }

}
