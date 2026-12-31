package open.api.coc.external.coc.clan.domain.clan;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import open.api.coc.clans.clean.infrastructure.clan.external.dto.ClanMemberResponse;
import org.junit.jupiter.api.Test;

class ClanMemberTest {

    private static final String MEMBER = """
        {"tag":"#A","name":"min","league":{"id":29000022,"name":"Legend League"},
         "leagueTier":{"id":105000036,"name":"Legend League I"}}
        """;

    private final ObjectMapper objectMapper = new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Test
    void 클랜원의_리그는_개편된_티어로_읽는다() throws Exception {
        assertThat(objectMapper.readValue(MEMBER, ClanMember.class).getLeague().getName()).isEqualTo("Legend League I");
        assertThat(objectMapper.readValue(MEMBER, ClanMemberResponse.class).getLeague().getName()).isEqualTo("Legend League I");
    }
}
