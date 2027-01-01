import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchClans } from '../api/clan';
import { fetchClanWarRecords, fetchLeagueWarRecords } from '../api/clanWar';
import { fetchAttackRanking, fetchPlayersSummary, fetchTrophyRanking } from '../api/player';
import { fetchRaidAverageRanking, fetchRaidRanking } from '../api/raid';
import type { League } from '../api/types';
import { ErrorMessage, Loading, Segment } from '../components/common';
import { InfoButton, Page, PageHeader } from '../layout/Page';
import { dayjs, formatMinuteSecond } from '../lib/format';
import { useSwipe } from '../lib/swipe';
import commonCss from '../styles/common.css?inline';
import effectsCss from '../styles/effects.css?inline';
import hallOfFameCss from '../styles/hallOfFame.css?inline';
import themeCss from '../styles/theme.css?inline';
import { RankingList, type RankingEntry } from './RankingList';

const INFO = [
  ['개인 · 리그', '5분마다'],
  ['개인 · 공격', '1시간마다'],
  ['습격전', '습격전 화면을 열 때, 종료 후'],
  ['클랜전 · 리그전', '10분마다'],
] as const;

const TABS = [['personal', '개인'], ['raid', '습격전'], ['war', '클랜전'], ['league', '리그전']] as const;
type Tab = (typeof TABS)[number][0];
const TAB_VALUES = TABS.map(([value]) => value);

interface Ranking {
  key: readonly string[];
  note: string;
  emptyMessage?: string;
  load: () => Promise<RankingEntry[]>;
}

const joinParts = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

// 완파하지 못한 공격이 있으면 반올림해도 100% 로 표시하지 않는다
const getThreeStarRate = (threeStars: number, attackCount: number) =>
  (threeStars === attackCount ? 100 : Math.min(99, Math.round((threeStars / attackCount) * 100)));

const PERSONAL_RANKINGS: Record<'league' | 'attack', Ranking> = {
  league: {
    key: ['trophies'],
    note: '리그 등급이 높은 순, 같은 등급은 트로피순',
    load: async () => (await fetchTrophyRanking()).map(({ tag, name, score }) => ({ tag, name, value: score.toLocaleString() })),
  },
  attack: {
    key: ['attacks'],
    note: '최근 7일 리그 공격 5회 이상, 완파율순 · 같으면 공격이 많은 순',
    load: async () => (await fetchAttackRanking()).map(({ tag, name, threeStars, attackCount, averageDestruction }) => {
      const rate = getThreeStarRate(threeStars, attackCount);
      return {
        tag,
        name,
        rate,
        value: `${rate}%`,
        detail: `${attackCount}회 공격 · 파괴율 ${averageDestruction.toFixed(1)}%`,
        podiumDetail: `${attackCount}회 공격`,
        tooltip: `공격 ${attackCount}회 중 ${threeStars}회 완파`,
      };
    }),
  },
};

const RAID_RANKINGS: Record<'current' | 'average', Ranking> = {
  current: {
    key: ['raid', 'current'],
    note: '한 시즌 동안 획득한 자원',
    load: async () => (await fetchRaidRanking()).map(({ tag, name, score, clanName, attacks = 0, scorePerAttack = 0 }) => ({
      tag,
      name,
      value: score.toLocaleString(),
      detail: joinParts(clanName, `${attacks}회 공격`, `회당 ${scorePerAttack.toLocaleString()}`),
      podiumDetail: joinParts(clanName, `${attacks}회 공격`),
    })),
  },
  average: {
    key: ['raid', 'average'],
    note: '지난 3주 모두 참여한 클랜원의 평균 획득 자원',
    emptyMessage: '아직 집계할 시즌이 부족합니다',
    load: async () => (await fetchRaidAverageRanking()).map(({ tag, name, score, attacks = 0, scorePerAttack = 0 }) => ({
      tag,
      name,
      value: score.toLocaleString(),
      detail: `총 ${attacks}회 공격 · 회당 ${scorePerAttack.toLocaleString()}`,
      podiumDetail: `총 ${attacks}회 공격`,
    })),
  },
};

const makeWarRanking = (month: string, clanTag: string): Ranking => ({
  key: ['war', month, clanTag],
  note: '획득한 별이 많은 순, 같으면 파괴율과 평균 공격 시간순',
  emptyMessage: '이 달의 클랜전 기록이 없습니다',
  load: async () => (await fetchClanWarRecords(month, clanTag)).filter(({ totalStars }) => totalStars)
    .map(({ tag, name, clanName, totalStars, totalDestructionPercentage, avgDuration }) => {
      const details = [clanName, `${totalDestructionPercentage.toLocaleString()}%`, formatMinuteSecond(avgDuration)];
      return { tag, name, value: `★ ${totalStars}`, detail: details.join(' · '), podiumDetail: details.join('\n') };
    }),
});

const makeLeagueWarRanking = (month: string, clanTag: string): Ranking => ({
  key: ['league-war', month, clanTag],
  note: '모든 공격을 완파한 클랜원, 평균 공격 시간이 짧은 순',
  emptyMessage: '이 달에 모든 공격을 완파한 클랜원이 없습니다',
  load: async () => (await fetchLeagueWarRecords(month, clanTag, 'ALL', true)).map(({ tag, name, clanName, totalStars, avgDuration }) => ({
    tag,
    name,
    value: formatMinuteSecond(avgDuration),
    detail: `${clanName} · ★ ${totalStars}`,
  })),
});

interface RankingResultProps {
  ranking: Ranking;
  /** 탭을 처음 열 때 조회한다 */
  isActive: boolean;
  /** 개인 리그 아이콘을 표시하는 순위에만 넘긴다 */
  leagues?: Map<string, League>;
}
function RankingResult({ ranking: { key, note, emptyMessage = '아직 기록이 없습니다', load }, isActive, leagues }: RankingResultProps) {
  const { data, error } = useQuery({ queryKey: ['ranking', ...key], queryFn: load, enabled: isActive });

  const renderList = () => {
    if (error) return <ErrorMessage error={error} />;
    if (!data) return <Loading />;
    if (!data.length) return <div className="empty-message">{emptyMessage}</div>;
    return <RankingList entries={data} leagues={leagues} />;
  };
  return (
    <div className="ranking">
      <div className="note"><p>{note}</p><InfoButton info={INFO} /></div>
      {renderList()}
    </div>
  );
}

function PersonalTab({ isActive }: { isActive: boolean }) {
  const [type, setType] = useState<keyof typeof PERSONAL_RANKINGS>('league');
  const players = useQuery({ queryKey: ['players', 'summary'], queryFn: fetchPlayersSummary });
  const leagues = new Map(players.data?.flatMap(({ tag, league }) => (league ? [[tag, league] as const] : [])));

  return (
    <section data-tab="personal" hidden={!isActive}>
      <div className="filters">
        <Segment options={[['league', '리그'], ['attack', '공격']]} value={type} onChange={setType} />
        {players.error && <p className="data-notice" role="alert">리그 정보를 불러오지 못했습니다</p>}
      </div>
      {players.isPending ? <div className="ranking"><Loading /></div>
                         : <RankingResult ranking={PERSONAL_RANKINGS[type]} isActive={isActive} leagues={leagues} />}
    </section>
  );
}

function RaidTab({ isActive }: { isActive: boolean }) {
  const [type, setType] = useState<keyof typeof RAID_RANKINGS>('current');
  return (
    <section data-tab="raid" hidden={!isActive}>
      <div className="filters">
        <Segment options={[['current', '최근 시즌'], ['average', '3주 평균']]} value={type} onChange={setType} />
      </div>
      <RankingResult ranking={RAID_RANKINGS[type]} isActive={isActive} />
    </section>
  );
}

interface MonthlyTabProps {
  tab: Tab;
  clanType: string;
  isActive: boolean;
  makeRanking: (month: string, clanTag: string) => Ranking;
}
/** 월·클랜 선택이 있는 순위 (클랜전, 리그전) */
function MonthlyTab({ tab, clanType, isActive, makeRanking }: MonthlyTabProps) {
  const [months] = useState(() => {
    const thisMonth = dayjs().startOf('month');
    return [thisMonth, thisMonth.subtract(1, 'month')].map((month) => [String(month.valueOf()), month.format('YYYY년 M월')] as const);
  });
  const [selectedMonth, setMonth] = useState<string>();
  const [clanTag, setClanTag] = useState('');
  const { data: clans = [], error } = useQuery({ queryKey: ['clans', clanType], queryFn: () => fetchClans(clanType), enabled: isActive });

  // 월초처럼 이번 달 기록이 아직 없으면 지난달을 먼저 보여 준다
  const [thisMonth, lastMonth] = months.map(([value]) => value);
  const { key, load } = makeRanking(thisMonth, '');
  const { data: thisMonthEntries } = useQuery({ queryKey: ['ranking', ...key], queryFn: load, enabled: isActive });
  const month = selectedMonth ?? (thisMonthEntries?.length === 0 ? lastMonth : thisMonth);

  return (
    <section data-tab={tab} hidden={!isActive}>
      <div className="filters">
        <div className="select-row">
          <select aria-label="월" value={month} onChange={(event) => setMonth(event.target.value)}>
            {months.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
          {clans.length > 1 && (
            <select aria-label="클랜" value={clanTag} onChange={(event) => setClanTag(event.target.value)}>
              <option value="">전체 클랜</option>
              {clans.map(({ tag, name }) => <option key={tag} value={tag}>{name}</option>)}
            </select>
          )}
        </div>
        {error && <p className="data-notice" role="alert">클랜 목록을 불러오지 못했습니다</p>}
      </div>
      <RankingResult ranking={makeRanking(month, clanTag)} isActive={isActive} />
    </section>
  );
}

export default function HallOfFame() {
  const [tab, setTab] = useState<Tab>('personal');
  const swipe = useSwipe(TAB_VALUES, tab, (next) => {
    setTab(next);
    window.scrollTo(0, 0); // 목록 아래에서 밀어도 바뀐 탭과 1위부터 보이게 한다
  });
  return (
    <Page title="명예의전당" styles={[commonCss, themeCss, effectsCss, hallOfFameCss]} swipe={swipe}>
      <div className="page fame-page">
        <PageHeader title="명예의전당" isTitleHidden />
        <Segment className="tabs" options={TABS} value={tab} onChange={setTab} />
        <PersonalTab isActive={tab === 'personal'} />
        <RaidTab isActive={tab === 'raid'} />
        <MonthlyTab tab="war" clanType="none" isActive={tab === 'war'} makeRanking={makeWarRanking} />
        <MonthlyTab tab="league" clanType="league" isActive={tab === 'league'} makeRanking={makeLeagueWarRanking} />
      </div>
    </Page>
  );
}
