package open.api.coc.clans.clean.infrastructure.player.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

/**
 * 진행 중인 토너먼트 순위표. 최신 결과만 보관한다.
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "tb_player_league_group_snapshot")
public class PlayerLeagueGroupSnapshotEntity {

    @Id
    @Comment("플레이어 태그")
    @Column(name = "player_tag", length = 100)
    private String playerTag;

    @Comment("순위표 응답 JSON. 참여 중인 토너먼트가 없으면 null")
    @Column(name = "body", columnDefinition = "mediumtext")
    private String body;

    @Comment("수집 시각")
    @Column(name = "collected_at", nullable = false)
    private Instant collectedAt;

}
