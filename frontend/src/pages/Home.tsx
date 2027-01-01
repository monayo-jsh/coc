import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchClanWars } from '../api/clanWar';
import { fetchPostingNotices } from '../api/notice';
import type { Notice } from '../api/types';
import { Page } from '../layout/Page';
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

interface StatusProps { kind: string; to: string; summary: string; state?: string; isLive?: boolean; isLoading?: boolean }
const Status = ({ kind, to, summary, state, isLive, isLoading }: StatusProps) => (
  <Link className="status" to={to}>
    <span className="kind">{kind}</span>
    <span className={`summary ${isLoading ? 'loading-text' : ''}`}>{summary}</span>
    <span className={`state ${isLive ? 'live' : ''}`}>{state}</span>
  </Link>
);

function formatRemain(time: number, now: dayjs.Dayjs) {
  const minutes = Math.max(1, dayjs(time).diff(now, 'minute'));
  return minutes < 60 ? `${minutes}분` : `${Math.floor(minutes / 60)}시간`;
}

/** 수집된 클랜전 중 준비 또는 진행 중인 전쟁 */
function WarStatus({ now }: { now: dayjs.Dayjs }) {
  const { data, isPending } = useQuery({
    queryKey: ['home', 'wars'],
    queryFn: () => fetchClanWars(dayjs().subtract(3, 'day').valueOf(), dayjs().add(3, 'day').valueOf()),
  });
  const props = { kind: '클랜전', to: '/clan/war?type=none' };

  if (isPending) return <Status {...props} summary="불러오는 중" isLoading />;
  if (!data) return <Status {...props} summary="불러오지 못했습니다" />;

  const wars = data.filter((war) => now.isBefore(war.endTime)).sort((a, b) => a.endTime - b.endTime);
  if (!wars.length) return <Status {...props} summary="진행 중인 전쟁 없음" />;

  const { clanName, teamSize, startTime, endTime } = wars[0];
  const others = wars.length > 1 ? ` 외 ${wars.length - 1}` : '';
  const isStarted = !now.isBefore(startTime);
  return (
    <Status {...props} summary={`${clanName} ${teamSize} vs ${teamSize}${others}`} isLive={isStarted}
            state={isStarted ? `${formatRemain(endTime, now)} 남음` : `${formatRemain(startTime, now)} 후 시작`} />
  );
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
        <h2 className="section-title">지금</h2>
        <div className="status-list panel">
          <WarStatus now={now} />
          <RaidStatus now={now} />
        </div>
      </div>
    </Page>
  );
}
