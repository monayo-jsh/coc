import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchBattleLogs, fetchLeagueGroup, fetchLeagueHistories, fetchPlayer, type LeagueGroup } from '../api/player';
import type { Player } from '../api/types';
import { Empty, ErrorMessage, LeagueEffect, Loading, Segment } from '../components/common';
import { Page, PageHeader } from '../layout/Page';
import { dayjs, formatRemainTime } from '../lib/format';
import { convertLeagueName } from '../lib/names';
import commonCss from '../styles/common.css?inline';
import effectsCss from '../styles/effects.css?inline';
import recordCss from '../styles/player/record.css?inline';
import themeCss from '../styles/theme.css?inline';
import townhallCss from '../styles/townhall.css?inline';
import { Battles, type BattleType } from './record/Battles';
import { getLeagueIcon } from './record/common';
import { Histories } from './record/Histories';
import { Ranking } from './record/Ranking';

const STYLES = [commonCss, townhallCss, themeCss, effectsCss, recordCss];
const TABS = [['ranking', '순위표'], ['battle', '전투 기록'], ['history', '리그 이력']] as const;
type Tab = (typeof TABS)[number][0];
const BACK = { to: '/clan/member', text: '클랜원' };
const INFO = [['순위표', '10분마다, 버튼으로 실시간 조회'], ['전투 기록', '1시간마다'], ['리그 이력', '6시간마다']] as const;

function Banner({ tag, player, group }: { tag: string; player?: Player; group: LeagueGroup | null }) {
  const league = group?.league ?? player?.league;
  const rank = group ? group.members.findIndex((member) => member.tag === tag) + 1 : 0;
  return (
    <div className="banner panel">
      {player && league && <LeagueEffect league={league}><img className="tier-icon" alt="" src={getLeagueIcon(league)} /></LeagueEffect>}
      <div className="identity">
        <div className={`player-name ${player ? '' : 'loading-text'}`}>{player?.name ?? '불러오는 중'}</div>
        <div className="tier">{player && (league ? convertLeagueName(league.name) : '리그 없음')}</div>
        <div className="remain">{player && group && `종료까지 ${formatRemainTime(group.endAt)}`}</div>
      </div>
      <div className="score">
        <div className="trophies trophy">{player?.trophies.toLocaleString()}</div>
        <div className="rank">{player && rank > 0 && `${rank}위`}</div>
      </div>
    </div>
  );
}

function formatCollectedAt(collectedAt?: string) {
  if (!collectedAt) return '';
  const time = dayjs(collectedAt);
  return `${time.format(time.isSame(dayjs(), 'day') ? 'HH:mm' : 'M월 D일 HH:mm')} 기준`;
}

function Record({ tag }: { tag: string }) {
  const queryClient = useQueryClient();
  // 고르기 전에는 조회 결과에 맞는 탭을 보여준다
  const [selectedTab, setSelectedTab] = useState<Tab>();
  const [selectedType, setSelectedType] = useState<BattleType>();

  const playerQuery = useQuery({ queryKey: ['player', tag], queryFn: () => fetchPlayer(tag) });
  const logsQuery = useQuery({ queryKey: ['player', tag, 'battle-logs'], queryFn: () => fetchBattleLogs(tag) });
  const historiesQuery = useQuery({ queryKey: ['player', tag, 'league-histories'], queryFn: () => fetchLeagueHistories(tag) });
  // 아직 수집되지 않은 순위표는 실시간으로 받아 느리므로, 다른 정보를 먼저 보여준다
  const groupKey = ['player', tag, 'league-group'];
  const groupQuery = useQuery({ queryKey: groupKey, queryFn: () => fetchLeagueGroup(tag) });
  const refresh = useMutation({
    mutationFn: () => fetchLeagueGroup(tag, true),
    onSuccess: (result) => {
      queryClient.setQueryData(groupKey, result);
      setSelectedType(undefined);
    },
  });

  const { data: player } = playerQuery;
  if (playerQuery.error && !player) return <div className="record"><ErrorMessage error={playerQuery.error} /></div>;

  const group = groupQuery.data?.group ?? null;
  // 전설 리그 I 은 그룹 없이 진행되어 API 가 순위표를 제공하지 않는다
  const isRankingUnsupported = player?.league?.name === 'Legend League I';
  const hasNoRanking = isRankingUnsupported || (groupQuery.isSuccess && !group);
  const tab = selectedTab ?? (hasNoRanking ? 'battle' : 'ranking');
  const defaultType = group && !isRankingUnsupported ? 'tournament' : 'league';
  const type = selectedType === 'tournament' && !group ? 'league' : selectedType ?? defaultType;

  const handleTabChange = (value: Tab) => {
    setSelectedTab(value);
    // 전투 기록을 보는 중에 순위표를 받아도 보던 목록을 바꾸지 않는다
    if (value === 'battle' && groupQuery.isPending) setSelectedType(type);
  };
  const handleRefresh = () => {
    setSelectedTab('ranking');
    refresh.mutate();
  };

  return (
    <div className={`record ${player ? '' : 'loading'}`}>
      <Banner tag={tag} player={player} group={group} />
      <Segment className="tabs" options={TABS} value={tab} onChange={handleTabChange} />

      <div data-tab="ranking" hidden={tab !== 'ranking'}>
        {!groupQuery.isPending && !isRankingUnsupported && (
          <div className="ranking-refresh">
            <p className="data-notice">{refresh.isError ? '실시간으로 조회하지 못했습니다' : formatCollectedAt(groupQuery.data?.collectedAt)}</p>
            <button className={`refresh-button ${refresh.isPending ? 'loading-text' : ''}`} type="button" disabled={refresh.isPending} onClick={handleRefresh}>
              {refresh.isPending ? '불러오는 중' : '실시간 조회'}
            </button>
          </div>
        )}
        {group ? <Ranking key={groupQuery.dataUpdatedAt} group={group} playerTag={tag} />
          : isRankingUnsupported ? <Empty>전설 리그 I은 순위표가 제공되지 않습니다</Empty>
          : groupQuery.isPending ? <Loading />
          : groupQuery.error ? <ErrorMessage error={groupQuery.error} />
          : <Empty>참여 중인 토너먼트가 없습니다</Empty>}
      </div>

      <div data-tab="battle" hidden={tab !== 'battle'}>
        <Battles group={group} type={type} onTypeChange={setSelectedType} logs={logsQuery.data}
                 fallback={logsQuery.error ? <ErrorMessage error={logsQuery.error} /> : <Loading />} />
      </div>

      <div data-tab="history" hidden={tab !== 'history'}>
        {historiesQuery.data ? <Histories histories={historiesQuery.data} />
          : historiesQuery.error ? <ErrorMessage error={historiesQuery.error} /> : <Loading />}
      </div>
    </div>
  );
}

export default function PlayerRecord() {
  const [searchParams] = useSearchParams();
  const tag = searchParams.get('tag');
  return (
    <Page title="리그 기록" styles={STYLES}>
      <div className="page record-page">
        <PageHeader title="리그 기록" back={BACK} info={INFO} />
        {tag ? <Record key={tag} tag={tag} /> : <div className="record"><Empty>플레이어 태그가 없습니다</Empty></div>}
      </div>
    </Page>
  );
}
