import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { fetchClanMembers, fetchClans, fetchLatestAssignedMembers } from '../api/clan';
import { fetchLeagues } from '../api/player';
import type { Clan, League, Player } from '../api/types';
import { ErrorMessage, PageLoading } from '../components/common';
import { Page } from '../layout/Page';
import { formatDate } from '../lib/format';
import buttonCss from '../styles/button.css?inline';
import assignedMemberCss from '../styles/clan/assignedMember.css?inline';
import commonCss from '../styles/common.css?inline';
import lightCss from '../styles/light.css?inline';
import warLeagueCss from '../styles/warLeague.css?inline';

const CAPTION_CLASS = 'table-caption font-weight-bold text-align-center bg-black';
// 리그전 15인전은 선점제로 진행한다
const LEAGUE_OCCUPY_SIZE = 15;

const getOccupyName = (isOccupy?: boolean) => (isOccupy ? '선점제' : '동번제');

function sortClans(clans: Clan[], leagues: League[]) {
  const leagueIds = new Map(leagues.map(({ name, id }) => [name, id]));
  const getLeagueId = ({ warLeague }: Clan) => leagueIds.get(warLeague?.name ?? '') ?? 0;
  return clans.toSorted((a, b) => getLeagueId(b) - getLeagueId(a) || a.order - b.order);
}

const ClanDescription = ({ clan: { warDescription, isMaxWar, isOccupy } }: { clan: Clan }) => (
  <caption className={CAPTION_CLASS}>
    <div className="description">{warDescription || '\u00a0'}</div>
    <div className="description color-yellow"><div>{isMaxWar ? '맥스쟁' : '믹스쟁'}</div> - <div>{getOccupyName(isOccupy)}</div></div>
  </caption>
);

function LeagueDescription({ clan: { warLeague, isLeagueOccupy }, size }: { clan: Clan; size: number }) {
  const leagueName = warLeague?.name ?? '';
  return (
    <caption className={CAPTION_CLASS}>
      <div className="war-league">
        <div className={`img-icon ${leagueName.replace(/\s/g, '')}`} />
        <div className="label font-small">{leagueName}</div>
      </div>
      <div className="description color-yellow">{getOccupyName(isLeagueOccupy || (size > 0 && size <= LEAGUE_OCCUPY_SIZE))}</div>
    </caption>
  );
}

function AssignedTable({ clan, players, isLeague }: { clan: Clan; players: Player[]; isLeague: boolean }) {
  const { data: members, error } = useQuery({
    queryKey: ['clan', clan.tag, 'members'],
    queryFn: () => fetchClanMembers(clan.tag),
    enabled: players.length > 0,
  });
  const joinedTags = members && new Set(members.map(({ tag }) => tag));

  return (
    <table className="table assigned">
      <caption className={CAPTION_CLASS}><div className="info"><div className="clan-name">{clan.name}</div></div></caption>
      {isLeague ? <LeagueDescription clan={clan} size={players.length} /> : <ClanDescription clan={clan} />}
      <caption className={CAPTION_CLASS}>
        <div className="assigned-size">배정인원: {players.length} 명</div>
        {error && <div className="font-small color-yellow" role="alert">가입 여부를 확인하지 못했습니다</div>}
      </caption>
      <tbody className="table-tbody">
        {players.toSorted((a, b) => a.name.localeCompare(b.name)).map(({ tag, name }) => (
          <tr key={tag} className={`table-tr row ${joinedTags && !joinedTags.has(tag) ? 'bg-crimson font-white' : ''}`}>
            <td className="table-td name">{name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function AssignedMember() {
  const [searchParams] = useSearchParams();
  const view = searchParams.get('view') ?? undefined;
  const isLeague = view === 'league';
  const type = isLeague ? 'league' : 'clan';

  const clans = useQuery({ queryKey: ['clans', view ?? 'all'], queryFn: () => fetchClans(view) });
  const leagues = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues, enabled: isLeague });
  const assigned = useQuery({ queryKey: ['assigned-members', type, 'latest'], queryFn: () => fetchLatestAssignedMembers(type) });

  const error = clans.error ?? assigned.error ?? leagues.error;
  const isLoading = clans.isLoading || assigned.isLoading || leagues.isLoading;
  const isReady = !error && !isLoading;
  const players = assigned.data?.players ?? [];

  return (
    <Page title="배정표 확인" className="" styles={[commonCss, buttonCss, lightCss, warLeagueCss, assignedMemberCss]}>
      <div className={`section ${isLoading ? 'opacity-01' : ''}`}>
        <div className="assigned-label">
          {isReady && (
            <>
              <div className="assigned-date">{assigned.data?.seasonDate && formatDate(assigned.data.seasonDate, 'YYYY년 MM월')}</div>
              <div className="view-type">{isLeague ? '리그전' : '클랜전'}</div>
            </>
          )}
          <div>배정표</div>
        </div>
        <div className="assigned-legend">
          배정된 클랜에 가입되지 않은 계정은 <div className="highlight">계정명</div> 표기
        </div>
        {error && <ErrorMessage error={error} />}
        <div className="assigned-table-wrapper">
          {isReady && sortClans(clans.data ?? [], isLeague ? leagues.data ?? [] : []).map((clan) => (
            <AssignedTable key={clan.tag} clan={clan} players={players.filter((player) => player.clan?.tag === clan.tag)} isLeague={isLeague} />
          ))}
        </div>
      </div>
      {isLoading && <PageLoading />}
    </Page>
  );
}
