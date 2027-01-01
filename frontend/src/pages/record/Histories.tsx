import type { LeagueHistory } from '../../api/player';
import { Empty, LeagueEffect } from '../../components/common';
import { dayjs } from '../../lib/format';
import { convertLeagueName } from '../../lib/names';
import { BattleCount, getLeagueIcon, PagedList } from './common';

function getResult({ placement, promotePercentage, demotePercentage = 0 }: LeagueHistory) {
  if (promotePercentage === undefined || !placement) return { className: '', text: '' };
  if (placement <= promotePercentage) return { className: 'promote', text: '▲ 승급' };
  if (placement > 100 - demotePercentage) return { className: 'demote', text: '▼ 강등' };
  return { className: '', text: '유지' };
}

/** 리그 이력 */
export function Histories({ histories }: { histories: LeagueHistory[] }) {
  if (!histories.length) return <Empty>수집된 리그 이력이 없습니다</Empty>;
  return (
    <PagedList items={histories}>
      {(history) => {
        const { league, endAt, placement, trophies = 0, attackCount, defenseCount, maxBattles } = history;
        const result = getResult(history);
        return (
          <article key={endAt} className={`history-row panel ${result.className}`}>
            <LeagueEffect league={league}><img className="tier-icon" alt="" src={getLeagueIcon(league)} /></LeagueEffect>
            <div className="identity">
              <div className="name">{league ? convertLeagueName(league.name) : '알 수 없는 리그'}</div>
              <div className="placement">
                {placement ? `${placement.toLocaleString()}위` : '순위 없음'}
                {result.text && <span className="result">{result.text}</span>}
              </div>
              <div className="meta">{dayjs(endAt).format('YYYY년 M월 D일')} 종료</div>
            </div>
            <div className="counts">
              <BattleCount label="공격" count={attackCount} max={maxBattles} />
              <BattleCount label="방어" count={defenseCount} max={maxBattles} />
            </div>
            <div className="trophy">{trophies.toLocaleString()}</div>
          </article>
        );
      }}
    </PagedList>
  );
}
