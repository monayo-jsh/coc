import { useQueries, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchClans } from '../api/clan';
import { fetchLeagues } from '../api/player';
import { fetchRaidSeason, type RaidMember, type RaidSeason } from '../api/raid';
import type { Clan } from '../api/types';
import { ClanLoadingCard, Empty, ErrorMessage, Loading, Segment } from '../components/common';
import { Page, PageHeader } from '../layout/Page';
import { copyClipboard, openClanProfile } from '../lib/browser';
import { dayjs, formatRemainTime } from '../lib/format';
import { convertLeagueName } from '../lib/names';
import raidBoardCss from '../styles/clan/raidBoard.css?inline';
import commonCss from '../styles/common.css?inline';
import themeCss from '../styles/theme.css?inline';

const MAX_ATTACKS = 6; // 추가 공격권을 얻기 전에는 API 가 5회로 내려주므로 고정값으로 판단
const REQUIRED_LOOT = 20000; // 획득 자원 기준

type Member = RaidMember & { clanName?: string };
type Filter = 'all' | 'unfinished' | 'short';

const isUnfinished = ({ attacks }: Member) => attacks < MAX_ATTACKS;
const isShort = ({ capitalResourcesLooted }: Member) => capitalResourcesLooted < REQUIRED_LOOT;
const FILTERS: Record<Filter, (member: Member) => boolean> = { all: () => true, unfinished: isUnfinished, short: isShort };

const Stat = ({ label, value }: { label: string; value: string }) => <div className="stat"><b>{value}</b><span>{label}</span></div>;

function RecordRow({ member, rank }: { member: Member; rank: number }) {
  const { name, tag, clanName, attacks, capitalResourcesLooted } = member;
  const average = attacks ? `평균 ${Math.round(capitalResourcesLooted / attacks).toLocaleString()}` : '';
  return (
    <div className="raid-record">
      <span className="no">{rank}</span>
      <div className="identity">
        <button className="name" type="button" aria-label={`${name} 플레이어 태그 복사`} onClick={() => void copyClipboard(tag)}>{name}</button>
        <div className="meta">{[clanName, average].filter(Boolean).join(' · ')}</div>
      </div>
      <div className="loot">
        <b className={isShort(member) ? 'short' : undefined}>{capitalResourcesLooted.toLocaleString()}</b>
        <div className={`meta ${isUnfinished(member) ? 'unfinished' : ''}`}>공격 {attacks}/{MAX_ATTACKS}</div>
      </div>
    </div>
  );
}

/** 전체·미공·미달 필터가 있는 기록 목록 */
function RaidRecords({ members }: { members: Member[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const count = (value: Filter) => members.filter(FILTERS[value]).length;
  const records = [...members]
    .sort((a, b) => b.capitalResourcesLooted - a.capitalResourcesLooted)
    .map((member, index) => ({ member, rank: index + 1 }))
    .filter(({ member }) => FILTERS[filter](member));
  return (
    <div className="raid-records">
      <Segment value={filter} onChange={setFilter}
               options={[['all', `전체 ${members.length}`], ['unfinished', `미공 ${count('unfinished')}`], ['short', `미달 ${count('short')}`]]} />
      <div>
        {records.length ? records.map(({ member, rank }) => <RecordRow key={rank} member={member} rank={rank} />)
                        : <Empty>해당하는 클랜원이 없습니다</Empty>}
      </div>
    </div>
  );
}

function RaidCard({ clan, season, leagueIcon }: { clan: Clan; season?: RaidSeason; leagueIcon?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { name, tag, capitalLeague, clanCapital, clanCapitalPoints = 0 } = clan;
  const { members, totalAttackLimit = 0 } = season ?? {};
  const meta = [capitalLeague && convertLeagueName(capitalLeague.name), clanCapital?.capitalHallLevel && `캐피탈 홀 ${clanCapital.capitalHallLevel}`];

  return (
    <article className="raid-card panel">
      <div className="raid-head">
        {leagueIcon && <img className="league-image" alt="" src={leagueIcon} />}
        <div className="identity">
          <h2 className="name">{name}</h2>
          <div className="meta">{meta.filter(Boolean).join(' · ')}</div>
        </div>
        <strong className="points">{clanCapitalPoints.toLocaleString()}</strong>
      </div>
      {!members && <p className="notice" role="alert">습격전 정보를 불러오지 못했습니다</p>}
      {members?.length === 0 && <p className="notice">이번 시즌 참여 기록이 없습니다</p>}
      {!!members?.length && (
        <div className="stats">
          <Stat label="참여" value={`${members.length}/${totalAttackLimit}명`} />
          <Stat label="남은 자리" value={`${totalAttackLimit - members.length}명`} />
          <Stat label="총 공격" value={`${members.reduce((sum, { attacks }) => sum + attacks, 0)}회`} />
          <Stat label="획득 자원" value={members.reduce((sum, { capitalResourcesLooted }) => sum + capitalResourcesLooted, 0).toLocaleString()} />
        </div>
      )}
      <div className="raid-actions">
        {!!members?.length && (
          <button className="ghost-button" type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>클랜원 기록</button>
        )}
        <button className="ghost-button" type="button" onClick={() => openClanProfile(tag)}>게임에서 열기</button>
      </div>
      {/* 접어도 고른 필터를 유지하도록 숨기기만 한다 */}
      {!!members?.length && <div className="raid-panel" hidden={!isOpen}><RaidRecords members={members} /></div>}
    </article>
  );
}

function SeasonInfo({ state, startTime, endTime }: { state?: string; startTime: number; endTime: number }) {
  const isLive = state !== 'ended';
  return (
    <div className="season panel">
      <span>{dayjs(startTime).format('M월 D일')} ~ {dayjs(endTime).format('M월 D일')}</span>
      <b className={isLive ? 'live' : undefined}>{isLive ? `진행 중 · ${formatRemainTime(endTime)} 남음` : '종료'}</b>
    </div>
  );
}

export default function Raid() {
  const [tab, setTab] = useState<'clans' | 'members'>('clans');
  const leagues = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues });
  const { data: clans = [], isPending, error } = useQuery({ queryKey: ['clans', 'capital'], queryFn: () => fetchClans('capital') });
  const results = useQueries({
    queries: clans.map(({ tag }) => ({
      queryKey: ['raid-season', tag],
      queryFn: () => fetchRaidSeason(tag),
      // 실시간 정보이므로 남겨 두지 않고 들어올 때마다 새로 조회한다
      staleTime: 0,
      gcTime: 0,
    })),
  });

  // 습격전 기간은 모든 클랜이 같다
  const season = results.find(({ data }) => data?.startTime)?.data;
  const members = clans.flatMap(({ name }, index) => (results[index].data?.members ?? []).map((member) => ({ ...member, clanName: name })));
  const isFailed = results.some((query) => query.isError);

  const renderClans = () => {
    if (isPending) return <Loading />;
    if (error) return <ErrorMessage error={error} />;
    if (!clans.length) return <Empty>등록된 클랜이 없습니다</Empty>;
    return clans.map((clan, index) => (results[index].isPending
      ? <ClanLoadingCard key={clan.tag} name={clan.name} leagueName={clan.capitalLeague?.name} />
      : <RaidCard key={clan.tag} clan={clan} season={results[index].data}
                  leagueIcon={leagues.data?.find(({ name }) => name === clan.capitalLeague?.name)?.iconUrls?.small} />));
  };

  const renderMembers = () => {
    if (error) return <ErrorMessage error={error} />;
    if (isPending || results.some((query) => query.isPending)) return <Loading />;
    if (!members.length) return <Empty>{isFailed ? '습격전 정보를 불러오지 못했습니다' : '이번 시즌 참여 기록이 없습니다'}</Empty>;
    return (
      <>
        {isFailed && <p className="data-notice" role="alert">일부 클랜의 습격전 정보를 불러오지 못했습니다</p>}
        <div className="panel"><RaidRecords members={members} /></div>
      </>
    );
  };

  return (
    <Page title="습격전 현황" styles={[commonCss, themeCss, raidBoardCss]}>
      <div className="page raid-page">
        <PageHeader title="습격전" isTitleHidden />
        {season?.startTime && season.endTime && <SeasonInfo state={season.state} startTime={season.startTime} endTime={season.endTime} />}
        <Segment className="tabs" options={[['clans', '클랜별 현황'], ['members', '전체 순위']]} value={tab} onChange={setTab} />
        {leagues.isError && <p className="data-notice" role="alert">리그 아이콘을 불러오지 못했습니다</p>}
        <div hidden={tab !== 'clans'}>{renderClans()}</div>
        <div hidden={tab !== 'members'}>{renderMembers()}</div>
      </div>
    </Page>
  );
}
