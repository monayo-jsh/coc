import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchClans, fetchWarLeagueGroup, fetchWarLeagueRound } from '../api/clan';
import { fetchLeagues } from '../api/player';
import { ClanLoadingCard, ClanStateCard, Empty, ErrorMessage, Loading, Segment } from '../components/common';
import { MissingAttacks } from '../components/WarCard';
import { Page, PageHeader } from '../layout/Page';
import { getMissingMembers } from '../lib/war';
import { rankClans, sortByRecord, summarizeMembers, type Round } from '../lib/warLeague';
import leagueBoardCss from '../styles/clan/leagueBoard.css?inline';
import warBoardCss from '../styles/clan/warBoard.css?inline';
import commonCss from '../styles/common.css?inline';
import themeCss from '../styles/theme.css?inline';
import townhallCss from '../styles/townhall.css?inline';
import warLeagueCss from '../styles/warLeague.css?inline';
import { LeagueCard, MemberRecords, type ClanLeague } from './LeagueCard';

const FAILED = '정보를 불러오지 못함';
const MATCHING = '상대 클랜 검색 중';
const EMPTY_REASONS: Record<string, string> = { groupNotFound: '이번 달 리그전 미참가', notInWar: MATCHING };

async function fetchRoundWars(warTags: string[], clanTag: string, season: string) {
  try {
    const wars = await Promise.all(warTags.map((warTag) => fetchWarLeagueRound(warTag, clanTag, season)));
    return wars.filter(({ clan, opponent }) => clan && opponent);
  } catch (error) {
    // 나머지 라운드로 집계하고 화면에 일부가 빠졌다고 알린다
    console.error(error);
    return [];
  }
}

async function loadLeague(tag: string, signal: AbortSignal): Promise<ClanLeague | { reason: string }> {
  const { state = '', season = '', clans = [], rounds: groupRounds = [] } = await fetchWarLeagueGroup(tag);
  if (!clans.length) return { reason: EMPTY_REASONS[state] ?? FAILED };

  const rounds: Round[] = [];
  let isIncomplete = false;
  for (const [index, { warTags }] of groupRounds.entries()) {
    if (warTags.includes('#0')) continue; // 아직 대진이 정해지지 않은 라운드
    signal.throwIfAborted(); // 화면을 떠나면 남은 라운드를 조회하지 않는다
    const wars = await fetchRoundWars(warTags, tag, season);
    if (wars.length < warTags.length) isIncomplete = true;
    rounds.push({ no: index + 1, wars });
  }

  const ranking = rankClans(clans, rounds);
  const mine = ranking.find((clan) => clan.tag === tag);
  if (!mine) return { reason: FAILED };
  return { season, ranking, mine, roundSize: groupRounds.length, isIncomplete, members: summarizeMembers(mine) };
}

const getLeagueKey = (tag: string) => ['war-league', tag];

export default function League() {
  const [tab, setTab] = useState<'progress' | 'missing' | 'members'>('progress');
  const queryClient = useQueryClient();
  const leagues = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues });
  const warClans = useQuery({ queryKey: ['clans', 'league'], queryFn: () => fetchClans('league') });
  const { error } = warClans;
  const isPending = leagues.isPending || warClans.isPending;

  // 높은 리그부터 표시
  const leagueIds = new Map(leagues.data?.map(({ name, id }) => [name, id]));
  const getLeagueId = (name = '') => leagueIds.get(name) ?? 0;
  const clans = isPending ? [] : [...(warClans.data ?? [])].sort(
    (a, b) => getLeagueId(b.warLeague?.name) - getLeagueId(a.warLeague?.name) || a.order - b.order);

  // 클랜마다 전쟁을 최대 28건 조회하므로 앞 클랜이 끝나면 다음 클랜을 조회한다
  const isSettled = (tag: string) => (queryClient.getQueryState(getLeagueKey(tag))?.status ?? 'pending') !== 'pending';
  const results = useQueries({
    queries: clans.map(({ tag }, index) => ({
      queryKey: getLeagueKey(tag),
      queryFn: ({ signal }: { signal: AbortSignal }) => loadLeague(tag, signal),
      enabled: clans.slice(0, index).every((clan) => isSettled(clan.tag)),
      // 실시간 정보이므로 남겨 두지 않고 들어올 때마다 새로 조회한다
      staleTime: 0,
      gcTime: 0,
      refetchOnReconnect: false, // 모든 클랜을 한꺼번에 다시 조회하지 않도록 한다
    })),
  });

  const items = clans.map((clan, index) => ({ clan, query: results[index] }));
  const active = items.flatMap(({ clan, query: { data } }) => (data && 'mine' in data ? [{ clan, league: data }] : []));
  const pendingClans = items.filter(({ query }) => query.isPending);
  const isFailed = items.some(({ query: { data, isError } }) => isError || (data && 'reason' in data && data.reason === FAILED)) || active.some(({ league }) => league.isIncomplete);
  const failedNotice = isFailed && <p className="data-notice" role="alert">일부 전쟁을 불러오지 못해 빠진 기록이 있을 수 있습니다</p>;

  const renderProgress = () => {
    if (error) return <ErrorMessage error={error} />;
    if (isPending) return <Loading />;
    if (!clans.length) return <Empty>등록된 클랜이 없습니다</Empty>;
    // 조회가 끝나는 대로 같은 자리에서 내용만 바꿔 카드 순서가 바뀌지 않게 한다
    return items.map(({ clan, query: { data, isPending: isClanPending } }) => {
      const { tag, name, warLeague } = clan;
      if (isClanPending) return <ClanLoadingCard key={tag} name={name} leagueName={warLeague?.name} />;
      if (data && 'mine' in data) return <LeagueCard key={tag} clan={clan} league={data} />;
      const reason = data?.reason ?? FAILED;
      return <ClanStateCard key={tag} name={name} leagueName={warLeague?.name} text={reason} isSpinning={reason === MATCHING} />;
    });
  };

  // 나머지 탭은 모든 클랜을 합쳐 보여주므로 다 받은 뒤 그린다
  const isCollecting = isPending || !!pendingClans.length;

  const renderMissing = () => {
    if (error) return <ErrorMessage error={error} />;
    if (isCollecting) return <Loading />;
    const rounds = active.flatMap(({ league }) => league.mine.rounds)
                         .filter((round) => round.state === 'inWar' && getMissingMembers(round).length);
    return (
      <>
        {failedNotice}
        {rounds.length ? rounds.map((round) => <MissingAttacks key={`${round.clan.tag}-${round.no}`} war={round} />)
                       : <Empty>진행 중인 라운드에 남은 공격이 없습니다</Empty>}
      </>
    );
  };

  const renderMembers = () => {
    if (error) return <ErrorMessage error={error} />;
    if (isCollecting) return <Loading />;
    const members = sortByRecord(active.flatMap(({ league }) => league.members).filter(({ totalAttacks }) => totalAttacks));
    return (
      <>
        {failedNotice}
        {members.length ? <div className="panel"><MemberRecords members={members} showClan /></div> : <Empty>클랜원 기록이 없습니다</Empty>}
      </>
    );
  };

  return (
    <Page title="리그전 현황" styles={[commonCss, townhallCss, themeCss, warLeagueCss, warBoardCss, leagueBoardCss]}>
      <div className="page war-page">
        <PageHeader title="리그전" isTitleHidden />
        <Segment className="tabs" options={[['progress', '현황'], ['missing', '남은 공격'], ['members', '클랜원 기록']]} value={tab} onChange={setTab} />
        {leagues.isError && <p className="data-notice" role="alert">리그 정보를 불러오지 못해 등급 순서로 표시하지 못했습니다</p>}
        <div hidden={tab !== 'progress'}>{renderProgress()}</div>
        <div hidden={tab !== 'missing'}>{renderMissing()}</div>
        <div hidden={tab !== 'members'}>{renderMembers()}</div>
      </div>
    </Page>
  );
}
