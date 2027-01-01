import { useQueries, useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { fetchClanDetail, fetchClans, type ClanDetail, type ClanMember } from '../api/clan';
import { fetchLeagues, fetchPlayerTags } from '../api/player';
import type { Clan as ClanData, League } from '../api/types';
import { Empty, ErrorMessage, Loading, Segment } from '../components/common';
import { Page, PageHeader } from '../layout/Page';
import { copyClipboard, openClanProfile } from '../lib/browser';
import { convertJoinTypeName, convertLeagueName, convertRoleName } from '../lib/names';
import { useSwipe } from '../lib/swipe';
import clanCardCss from '../styles/clan/clanCard.css?inline';
import commonCss from '../styles/common.css?inline';
import themeCss from '../styles/theme.css?inline';
import townhallCss from '../styles/townhall.css?inline';
import warLeagueCss from '../styles/warLeague.css?inline';

const MAX_MEMBERS = 50;
const CONTENTS = [['clanCapitalYn', '습격전'], ['clanWarLeagueYn', '리그전'], ['clanWarYn', '클랜전'], ['clanWarParallelYn', '병행클랜전']] as const;
type Filter = '' | (typeof CONTENTS)[number][0];
const FILTERS: (readonly [Filter, string])[] = [['', '전체'], ['clanCapitalYn', '습격전'], ['clanWarLeagueYn', '리그전'], ['clanWarYn', '클랜전'], ['clanWarParallelYn', '병행']];
const FILTER_VALUES = FILTERS.map(([value]) => value);

interface LeagueItemProps { label: string; league?: { name: string }; image: ReactNode; point?: string }
const LeagueItem = ({ label, league, image, point }: LeagueItemProps) => (
  <div className="league-item">
    {image}
    <div className="league-text">
      <div className="label">{label}</div>
      <div className="value">{league ? convertLeagueName(league.name) : '정보 없음'}</div>
      {point && <div className="label">{point}</div>}
    </div>
  </div>
);

function LeagueImage({ name, leagues }: { name?: string; leagues: League[] }) {
  const iconUrls = leagues.find((league) => league.name === name)?.iconUrls;
  return iconUrls && <img className="league-image" alt="" src={iconUrls.small} />;
}

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => <div className="info-row"><dt>{label}</dt><dd>{value}</dd></div>;

function ClanInfo({ detail: { level, joinType, members, points, description, clanCapital, labels } }: { detail: ClanDetail }) {
  return (
    <div className="clan-info">
      {description?.trim() && <p className="description">{description.trim()}</p>}
      <dl>
        <InfoRow label="대표" value={members.find(({ role }) => role === 'leader')?.name ?? '알 수 없음'} />
        <InfoRow label="클랜 레벨" value={level} />
        <InfoRow label="가입 유형" value={convertJoinTypeName(joinType)} />
        <InfoRow label="클랜 트로피" value={points.toLocaleString()} />
        {!!clanCapital?.capitalHallLevel && <InfoRow label="캐피탈 홀" value={clanCapital.capitalHallLevel} />}
      </dl>
      {!!labels?.length && <div className="clan-labels">{labels.map(({ id, iconUrl }) => <img key={id} alt="" src={iconUrl?.small} />)}</div>}
    </div>
  );
}

/** 이전 순위 대비 변화 */
function RankChange({ clanRank, previousClanRank }: ClanMember) {
  const change = previousClanRank ? previousClanRank - clanRank : 0;
  if (!change) return null;
  const isUp = change > 0;
  return (
    <span className={`rank-change ${isUp ? 'up' : 'down'}`} aria-label={`클랜 순위 ${Math.abs(change)}계단 ${isUp ? '상승' : '하락'}`}>
      {isUp ? '▲' : '▼'}{Math.abs(change)}
    </span>
  );
}

function MemberRow({ member, isRegistered }: { member: ClanMember; isRegistered?: boolean }) {
  const { clanRank, name, tag, role, townHallLevel, trophies, league } = member;
  const content = (
    <>
      <span className="no">{clanRank}</span>
      <span className={`town-hall th${townHallLevel}`} role="img" aria-label={`홀 ${townHallLevel}`} />
      <div className="identity">
        <div className="title">
          <span className="name">{name}</span>
          <RankChange {...member} />
          {isRegistered === false && <span className="chip">미등록</span>}
        </div>
        <div className="meta">{[convertRoleName(role), league && convertLeagueName(league.name)].filter(Boolean).join(' · ')}</div>
      </div>
      <span className="trophy">{trophies.toLocaleString()}</span>
    </>
  );
  // 등록된 플레이어는 리그 기록으로 이동
  return isRegistered ? <Link className="clan-member" to={`/player/record?tag=${encodeURIComponent(tag)}`}>{content}</Link>
                      : <div className="clan-member">{content}</div>;
}

function ClanMembers({ members, registeredTags }: { members: ClanMember[]; registeredTags?: Set<string> }) {
  if (!members.length) return <div className="clan-members"><Empty>클랜원이 없습니다</Empty></div>;
  const unregistered = registeredTags ? members.filter(({ tag }) => !registeredTags.has(tag)).length : 0;
  return (
    <div className="clan-members">
      {!registeredTags && <p className="member-note" role="alert">서버 등록 여부를 불러오지 못했습니다</p>}
      {!!unregistered && <p className="member-note">서버에 등록되지 않은 계정 {unregistered}명</p>}
      {[...members].sort((a, b) => a.clanRank - b.clanRank).map((member) => (
        <MemberRow key={member.tag} member={member} isRegistered={registeredTags?.has(member.tag)} />
      ))}
    </div>
  );
}

interface ClanCardProps { clan: ClanData; detail?: ClanDetail; leagues: League[]; registeredTags?: Set<string> }

function ClanCard({ clan, detail, leagues, registeredTags }: ClanCardProps) {
  const [openPanel, setOpenPanel] = useState<'members' | 'info' | null>(null);
  const { tag, clanContent } = clan;
  // 리그·점수는 실시간 상세 정보를 우선하고, 조회하지 못하면 저장된 정보로 표시
  const { name, warLeague, capitalLeague, clanCapitalPoints } = { ...clan, ...detail };
  const contents = CONTENTS.filter(([key]) => clanContent?.[key] === 'Y').map(([, text]) => text);
  // 카드 높이가 같도록 내용이 없어도 한 줄을 차지한다
  const contentText = contents.length ? `참여 중 · ${contents.join(', ')}` : '참여 중인 컨텐츠 없음';
  const isWarLeagueRanked = warLeague && warLeague.name !== 'Unranked';

  const renderToggle = (panel: 'members' | 'info', text: string) => (
    <button className="ghost-button" type="button" aria-expanded={openPanel === panel}
            onClick={() => setOpenPanel(openPanel === panel ? null : panel)}>{text}</button>
  );

  return (
    <article className="clan-card panel">
      <div className="clan-head">
        <img className="badge" alt="" src={detail?.badgeUrl?.small} />
        <div className="identity">
          <h2 className="name">{name}</h2>
          <button className="tag" type="button" aria-label={`클랜 태그 ${tag} 복사`} onClick={() => void copyClipboard(tag)}>{tag}</button>
        </div>
        {detail && <div className="member-count"><b>{detail.members.length}</b>/{MAX_MEMBERS}명</div>}
      </div>
      <div className="leagues">
        <LeagueItem label="클랜전 리그" league={warLeague}
                    image={isWarLeagueRanked ? <div className={`league-image img-icon ${warLeague.name.replace(/\s/g, '')}`} />
                                             : <LeagueImage name={warLeague?.name} leagues={leagues} />} />
        <LeagueItem label="캐피탈 리그" league={capitalLeague} image={<LeagueImage name={capitalLeague?.name} leagues={leagues} />}
                    point={clanCapitalPoints ? `${clanCapitalPoints.toLocaleString()}점` : undefined} />
      </div>
      <div className="contents">{detail ? contentText : '상세 정보를 불러오지 못했습니다'}</div>
      <div className="clan-actions">
        {detail && renderToggle('members', '클랜원')}
        {detail && renderToggle('info', '클랜 정보')}
        <button className="ghost-button" type="button" onClick={() => openClanProfile(tag)}>게임에서 열기</button>
      </div>
      {detail && openPanel && (
        <div className="clan-panel">
          {openPanel === 'members' ? <ClanMembers members={detail.members} registeredTags={registeredTags} /> : <ClanInfo detail={detail} />}
        </div>
      )}
    </article>
  );
}

export default function Clan() {
  const [filter, setFilter] = useState<Filter>('');
  const swipe = useSwipe(FILTER_VALUES, filter, (next) => {
    setFilter(next);
    window.scrollTo(0, 0); // 목록 아래에서 밀어도 바뀐 탭과 첫 클랜부터 보이게 한다
  });
  const leagues = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues });
  const playerTags = useQuery({ queryKey: ['players', 'tags'], queryFn: fetchPlayerTags });
  const { data: clans = [], isPending, error } = useQuery({ queryKey: ['clans', 'all'], queryFn: () => fetchClans() });
  const details = useQueries({
    queries: clans.map(({ tag }) => ({ queryKey: ['clan-detail', tag], queryFn: () => fetchClanDetail<ClanDetail>(tag) })),
  });
  const registeredTags = playerTags.data && new Set(playerTags.data);

  const renderClans = () => {
    if (error) return <ErrorMessage error={error} />;
    if (isPending || leagues.isPending || playerTags.isPending || details.some((query) => query.isPending)) return <Loading />;

    const items = clans.map((clan, index) => ({ clan, detail: details[index].data }))
                       .filter(({ clan }) => !filter || clan.clanContent?.[filter] === 'Y');
    if (!items.length) return <Empty>해당하는 클랜이 없습니다</Empty>;
    return items.map(({ clan, detail }) => (
      <ClanCard key={clan.tag} clan={clan} detail={detail} leagues={leagues.data ?? []} registeredTags={registeredTags} />
    ));
  };

  return (
    <Page title="클랜 목록" styles={[commonCss, townhallCss, warLeagueCss, themeCss, clanCardCss]} swipe={swipe}>
      <div className="page">
        <PageHeader title="클랜 목록" isTitleHidden />
        <Segment<Filter> className="content-filter" value={filter} options={FILTERS} onChange={setFilter} />
        {leagues.isError && <p className="data-notice" role="alert">리그 아이콘을 불러오지 못했습니다</p>}
        <div className="clan-list">{renderClans()}</div>
      </div>
    </Page>
  );
}
