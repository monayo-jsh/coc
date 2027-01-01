import { useQuery } from '@tanstack/react-query';
import Chart from 'chart.js/auto';
import { useEffect, useRef } from 'react';
import {
  fetchLatestTeamLegend, fetchTeamLegendDailyRanking, type EventTeam, type EventTeamRank, type TeamLegendEvent,
} from '../api/event';
import { ErrorMessage, Loading } from '../components/common';
import { Page } from '../layout/Page';
import { dayjs, formatDate } from '../lib/format';
import buttonCss from '../styles/button.css?inline';
import commonCss from '../styles/common.css?inline';
import teamLegendCss from '../styles/event/teamLegend.css?inline';
import lightCss from '../styles/light.css?inline';

const MEDALS = ['first-place', 'second-place', 'third-place'];
const TEAM_COLORS: Record<number, string> = { 1: 'rgb(255,0,0)', 2: 'rgb(255,221,0)', 3: 'rgb(0,81,255)', 4: 'rgb(72,157,0)' };
const RANKING_HOUR = 14; // 일자별 순위가 바뀌는 시각

/** 1위는 2위와의 차이, 2위부터는 앞 팀과의 차이 */
function getDifference(teams: EventTeam[], index: number) {
  if (teams.length < 2) return 0;
  const front = Math.max(index - 1, 0);
  return teams[front].trophies - teams[front + 1].trophies;
}

function RankingTable({ event, teams }: { event: TeamLegendEvent; teams: EventTeam[] }) {
  return (
    <table className="table">
      <caption className="table-caption text-align-center">
        {formatDate(event.startDate, 'YYYY-MM-DD HH:mm')} ~ {formatDate(event.endDate, 'YYYY-MM-DD HH:mm')}
      </caption>
      <thead>
        <tr className="table-tr">
          {['순위', '팀 이름', '팀 트로피', '격차'].map((name) => <th key={name} className="table-th">{name}</th>)}
        </tr>
      </thead>
      {teams.map(({ id, name, trophies }, i) => (
        <tbody key={id} className="table-tbody team">
          <tr className={`table-tr rank-${i + 1}`}>
            <td className="table-td rank">{MEDALS[i] ? <i className={`fa-solid fa-medal ${MEDALS[i]}`} role="img" aria-label={`${i + 1}위`} /> : i + 1}</td>
            <td className="table-td name">{name}</td>
            <td className="table-td"><div className="td-wrap"><div className="icon trophies" />{trophies.toLocaleString()}</div></td>
            <td className="table-td">
              <div className="td-wrap">
                <div className={`chip difference ${i ? 'bg-lightcoral' : ''}`}>
                  <i className={`fa-solid ${i ? 'fa-sort-down' : 'fa-sort-up'}`} />{getDifference(teams, i).toLocaleString()}
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      ))}
    </table>
  );
}

const TeamDetail = ({ team: { name, trophies, members } }: { team: EventTeam }) => (
  <table className="table team-detail">
    <caption className="table-caption font-weight-bold text-align-center">{name}</caption>
    <tbody className="table-tbody">
      {members.map((member) => (
        <tr key={member.tag} className="table-tr">
          <td className="table-td name">{member.name}</td>
          <td className="table-td"><div className="td-wrap"><div className="icon trophies" />{member.trophies}</div></td>
          <td className="table-td"><div className="td-wrap">{member.updatedAt && formatDate(member.updatedAt, 'MM/DD HH:mm')}</div></td>
        </tr>
      ))}
    </tbody>
    <tfoot className="table-tfoot text-align-center">
      <tr className="table-tr bg-lightgoldenrodyellow">
        <td className="table-td font-weight-bold" colSpan={3}>
          <div className="td-wrap"><div className="icon trophies" />{trophies.toLocaleString()}</div>
        </td>
      </tr>
    </tfoot>
  </table>
);

interface ChartPoint { x: string; y: number; record: EventTeamRank }

function makeDatasets(event: TeamLegendEvent, teams: EventTeam[], rankings: EventTeamRank[]) {
  const now = dayjs();
  const currentDate = formatDate(now.hour() < RANKING_HOUR ? now : now.add(1, 'day'));
  return teams.map(({ id, name, trophies }, i) => {
    const records = rankings.filter(({ teamId }) => teamId === id).sort((a, b) => a.rankingDate.localeCompare(b.rankingDate));
    // 진행 중이면 지금 순위를 이어서 보여 준다
    if (event.status === 'ING') records.push({ rankingDate: currentDate, teamId: id, teamName: name, trophies, dailyRank: i + 1 });
    return {
      label: name,
      data: records.map((record): ChartPoint => ({
        x: formatDate(dayjs(record.rankingDate).subtract(1, 'day'), 'MM-DD'),
        y: record.dailyRank,
        record,
      })),
      fill: false,
      borderColor: TEAM_COLORS[id] ?? '',
      backgroundColor: TEAM_COLORS[id] ?? '',
      tension: 0.1,
    };
  });
}

function RankingChart({ event, teams, rankings }: { event: TeamLegendEvent; teams: EventTeam[]; rankings: EventTeamRank[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const chart = new Chart<'line', ChartPoint[]>(ref.current, {
      type: 'line',
      data: { datasets: makeDatasets(event, teams, rankings) },
      options: {
        plugins: {
          title: { display: true, text: '일자별 순위 그래프' },
          subtitle: { display: true, text: '아래의 팀명을 선택해서 팀별 그래프를 확인할 수 있습니다' },
          legend: { display: true, position: 'top' },
          tooltip: {
            callbacks: {
              label: ({ dataset, raw }) => {
                const { record } = raw as ChartPoint;
                return `${record.dailyRank}. ${dataset.label} (${record.trophies.toLocaleString()})`;
              },
            },
            itemSort: (a, b) => (a.raw as ChartPoint).y - (b.raw as ChartPoint).y,
          },
        },
        interaction: { mode: 'index' },
        scales: { y: { reverse: true, ticks: { stepSize: 1 } } },
      },
    });
    return () => chart.destroy();
  }, [event, teams, rankings]);
  return <canvas ref={ref} id="daily-ranking" role="img" aria-label="일자별 순위 그래프" />;
}

const NO_TEAMS: EventTeam[] = [];
/** 트로피순, 같으면 이름 역순 */
const sortTeams = (event: TeamLegendEvent) => ({
  event,
  teams: event.teams?.toSorted((a, b) => b.trophies - a.trophies || b.name.localeCompare(a.name)) ?? NO_TEAMS,
});

function EventContents({ event, teams }: { event: TeamLegendEvent; teams: EventTeam[] }) {
  const { data: rankings, error } = useQuery({
    queryKey: ['event', 'team-legend', event.id, 'daily-ranking'],
    queryFn: () => fetchTeamLegendDailyRanking(event.id),
  });

  return (
    <div className="section-contents">
      <div className="section team-legend">
        <div className="sub-title"><span className="decorate-title">{event.name}</span></div>
        <div className="rankings"><RankingTable event={event} teams={teams} /></div>
        <div className="teams">{teams.map((team) => <TeamDetail key={team.id} team={team} />)}</div>
        <div className="ranking-chart">
          {error && <ErrorMessage error={error} />}
          {!!rankings?.length && <RankingChart event={event} teams={teams} rankings={rankings} />}
        </div>
      </div>
    </div>
  );
}

export default function TeamLegend() {
  const { data, error, isPending } = useQuery({
    queryKey: ['event', 'team-legend', 'latest'],
    queryFn: fetchLatestTeamLegend,
    select: sortTeams,
  });

  return (
    <Page title="이벤트" className="" styles={[commonCss, buttonCss, lightCss, teamLegendCss]}>
      <div className="title event"><i className="fa-solid fa-star" /> 이벤트 <i className="fa-solid fa-star" /></div>
      <div className="flip-cards">
        <div className="section-wrapper sections">
          <div className="section-wrapper event-team-legend">
            {isPending && <Loading />}
            {error && <ErrorMessage error={error} />}
            {data && <EventContents {...data} />}
          </div>
        </div>
      </div>
    </Page>
  );
}
