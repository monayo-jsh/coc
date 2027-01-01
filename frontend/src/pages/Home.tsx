import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchPostingNotices } from '../api/notice';
import type { ClanWar, Notice, WarType } from '../api/types';
import { Page } from '../layout/Page';
import { useCurrentWars, useLeagueMatchingClans } from '../lib/currentWars';
import { dayjs, formatDayHourMinuteSecond } from '../lib/format';
import { getRaidStatus } from '../lib/raidSeason';
import { convertNoticeName } from '../lib/names';
import commonCss from '../styles/common.css?inline';
import homeCss from '../styles/homeMenu.css?inline';
import themeCss from '../styles/theme.css?inline';

const NOTICE_INTERVAL = 5000;

/** 일정 간격으로 현재 시각을 갱신한다 */
function useNow(interval: number) {
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}

function NoticeTimer({ endDate }: { endDate: string }) {
  const remain = dayjs(endDate).diff(useNow(1000));
  return <div className="timer">{remain > 0 && `(${formatDayHourMinuteSecond(dayjs.duration(remain))} 남음)`}</div>;
}

function Notices({ notices }: { notices: Notice[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (notices.length <= 1) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % notices.length), NOTICE_INTERVAL);
    return () => clearInterval(timer);
  }, [notices.length]);

  return (
    <div className="notices">
      {notices.map(({ id, type, oneLine, timerEnabled, postingEndDate }, i) => (
        <Link key={id} to={`/notice?id=${id}`} className={`notice ${i === index % notices.length ? 'active' : ''}`}>
          <div className="slide-animation">
            <div className={`label ${type}`}>{convertNoticeName(type)}</div>
            <div className="text">{oneLine}</div>
            {timerEnabled && <NoticeTimer endDate={postingEndDate} />}
          </div>
        </Link>
      ))}
    </div>
  );
}

interface StatusProps { kind: string; to: string; summary: string; size?: number; state?: string; isLive?: boolean; isLoading?: boolean; isMatching?: boolean }
const Status = ({ kind, to, summary, size, state, isLive, isLoading, isMatching }: StatusProps) => (
  <Link className="status" to={to}>
    <span className="kind">{kind}</span>
    {size && <span className="size">{size} vs {size}</span>}
    <span className={`summary ${isLoading ? 'loading-text' : ''}`}>{summary}</span>
    <span className={`state ${isLive ? 'live' : ''} ${isMatching ? 'loading-text' : ''}`}>{state}</span>
  </Link>
);

/** 예) 2일 5시간, 5시간 12분, 30분. 하루 이상 남으면 분은 줄인다 */
function formatRemain(time: number, now: dayjs.Dayjs) {
  const minutes = Math.max(1, dayjs(time).diff(now, 'minute'));
  if (minutes < 60) return `${minutes}분`;
  const hours = Math.floor(minutes / 60);
  if (hours >= 24) return `${Math.floor(hours / 24)}일 ${hours % 24}시간`;
  return minutes % 60 ? `${hours}시간 ${minutes % 60}분` : `${hours}시간`;
}

/** 홈에 보여 주는 순서 */
const WAR_KINDS: Record<WarType, { kind: string; to: string }> = {
  LEAGUE: { kind: '리그전', to: '/clan/league/new' },
  NONE: { kind: '클랜전', to: '/clan/war?type=none' },
  PARALLEL: { kind: '병행', to: '/clan/war?type=parallel' },
};
const WAR_ORDER = Object.keys(WAR_KINDS);

/** 준비 또는 진행 중인 전쟁. 리그전은 다음 라운드 준비가 겹치므로 클랜마다 먼저 끝나는 전쟁만 남긴다 */
function getActiveWars(wars: ClanWar[], now: dayjs.Dayjs) {
  const active = wars.filter((war) => now.isBefore(war.endTime))
    .sort((a, b) => WAR_ORDER.indexOf(a.type) - WAR_ORDER.indexOf(b.type) || a.endTime - b.endTime);
  return active.filter((war, i) => active.findIndex(({ type, clanName }) => type === war.type && clanName === war.clanName) === i);
}

/** 상대를 검색 중인 리그전과 수집된 전쟁을 클랜마다 한 줄씩 보여 준다 */
function WarStatus({ now }: { now: dayjs.Dayjs }) {
  const { data, isPending } = useCurrentWars();
  const { data: matchingClans = [] } = useLeagueMatchingClans();

  if (isPending) return <Status {...WAR_KINDS.NONE} summary="불러오는 중" isLoading />;

  const matchings = matchingClans.map(({ tag, name }) => <Status key={tag} {...WAR_KINDS.LEAGUE} summary={name} state="상대 검색 중" isMatching />);
  if (!data) return [...matchings, <Status key="failed" {...WAR_KINDS.NONE} summary="불러오지 못했습니다" />];

  const wars = getActiveWars(data, now);
  if (!wars.length && !matchings.length) return <Status {...WAR_KINDS.NONE} summary="진행 중인 전쟁 없음" />;

  const rows = wars.map(({ warId, type, clanName, teamSize, startTime, endTime }) => {
    const isStarted = !now.isBefore(startTime);
    return (
      <Status key={warId} {...WAR_KINDS[type]} size={teamSize} summary={clanName} isLive={isStarted}
              state={isStarted ? `${formatRemain(endTime, now)} 남음` : `${formatRemain(startTime, now)} 후 시작`} />
    );
  });
  return [...matchings, ...rows];
}

function RaidStatus({ now }: { now: dayjs.Dayjs }) {
  const raid = getRaidStatus(now.valueOf());
  if (!raid) return null;

  const state = { live: `${formatRemain(raid.endTime, now)} 남음`, ended: '종료', scheduled: `예정 · ${formatRemain(raid.startTime, now)} 후 시작` }[raid.state];
  return (
    <Status kind="습격전" to="/capital/raid" state={state} isLive={raid.state === 'live'}
            summary={`${dayjs(raid.startTime).format('M월 D일')} ~ ${dayjs(raid.endTime).format('M월 D일')}`} />
  );
}

export default function Home() {
  const now = useNow(60_000);
  const { data: notices } = useQuery({ queryKey: ['notices', 'posting'], queryFn: fetchPostingNotices });

  return (
    <Page title="클랜 편의기능" styles={[commonCss, themeCss, homeCss]}>
      <div className="page home">
        <div className="logo" />
        {!!notices?.length && <Notices notices={notices} />}
        <h2 className="section-title">진행 중인 컨텐츠</h2>
        <div className="status-list panel">
          <RaidStatus now={now} />
          <WarStatus now={now} />
        </div>
      </div>
    </Page>
  );
}
