import { Fragment, useState, type ReactNode } from 'react';
import { enc } from '../../api/client';
import type { BattleLog, LeagueBattle, LeagueGroup } from '../../api/player';
import { Empty, Stars } from '../../components/common';
import { dayjs, formatMinuteSecond } from '../../lib/format';
import { BattleCount, formatSigned, PagedList } from './common';

export type BattleType = 'tournament' | 'league' | 'normal';
type BattleView = 'list' | 'grid';

const TYPES = [['tournament', '이번 토너먼트'], ['league', '리그전 (3일)'], ['normal', '일반전 (3일)']] as const;
const VIEWS = [['list', '목록으로 보기'], ['grid', '격자로 보기']] as const;
const BATTLE_TYPE_NAMES: Record<string, string> = { ranked: '랭크전', legend: '전설', homeVillage: '일반전' };
const NO_OPPONENT = '공격받지 않음';

// 보기 형태는 다음 방문에도 유지한다. 저장소를 쓸 수 없는 브라우저에서는 저장하지 않는다
const BATTLE_VIEW_KEY = 'battle-view';
function loadBattleView(): BattleView {
  try {
    return localStorage.getItem(BATTLE_VIEW_KEY) === 'grid' ? 'grid' : 'list';
  } catch {
    return 'list';
  }
}
function saveBattleView(view: BattleView) {
  try {
    localStorage.setItem(BATTLE_VIEW_KEY, view);
  } catch (error) {
    console.warn(error);
  }
}

/** 공격에 실패했거나 완파당한 전투 */
const isBadBattle = ({ stars }: LeagueBattle, isAttack: boolean) => stars === (isAttack ? 0 : 3);

interface LogsProps { logs: LeagueBattle[]; isAttack: boolean; maxBattles: number }

/** 격자형: 남은 전투까지 한눈에 보여주고, 칸을 누르면 상대와 파괴율을 표시한다 */
function LogGrid({ logs, isAttack, maxBattles }: LogsProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const selected = selectedIndex === undefined ? undefined : logs[selectedIndex];
  return (
    <div>
      <div className="log-grid">
        {logs.map((log, index) => (
          <button key={index} type="button" className={`log-cell ${isBadBattle(log, isAttack) ? 'bad' : ''} ${index === selectedIndex ? 'selected' : ''}`}
                  aria-label={`${log.opponentName ?? NO_OPPONENT} ${log.destructionPercentage}% 별 ${log.stars}개 트로피 ${formatSigned(log.trophies)}`}
                  onClick={() => setSelectedIndex(index)}>
            <b>{formatSigned(log.trophies)}</b><Stars stars={log.stars} />
          </button>
        ))}
        {Array.from({ length: Math.max(0, maxBattles - logs.length) }, (_, index) => <div key={index} className="log-cell empty" />)}
      </div>
      <div className="log-detail">
        {selected ? <><b>{selected.opponentName ?? NO_OPPONENT}</b> {selected.destructionPercentage}%</>
                  : logs.length > 0 && '칸을 누르면 상대와 파괴율이 표시됩니다'}
      </div>
    </div>
  );
}

function LogList({ title, logs, isAttack, maxBattles }: LogsProps & { title: string }) {
  const remain = maxBattles - logs.length;
  return (
    <>
      <PagedList items={[...logs].sort((a, b) => b.battleAt - a.battleAt)}>
        {(log, index) => (
          <div key={index} className={`log-row panel ${isBadBattle(log, isAttack) ? 'bad' : ''}`}>
            <div className="name">{log.opponentName ?? NO_OPPONENT}</div>
            <span className="percentage">{log.destructionPercentage}%</span>
            <Stars stars={log.stars} />
            <span className="trophy">{formatSigned(log.trophies)}</span>
          </div>
        )}
      </PagedList>
      {remain > 0 && <div className="remain-battles">남은 {title} {remain}회</div>}
    </>
  );
}

function TournamentLogs({ title, logs, view, ...props }: LogsProps & { title: string; view: BattleView }) {
  return (
    <section>
      <h2 className="log-title">
        <BattleCount label={title} count={logs.length} max={props.maxBattles} />
        <span className="trophy">{formatSigned(logs.reduce((sum, { trophies }) => sum + trophies, 0))}</span>
      </h2>
      {view === 'grid' ? <LogGrid logs={logs} {...props} /> : <LogList title={title} logs={logs} {...props} />}
    </section>
  );
}

const formatBattleDate = ({ battleAt }: BattleLog) => dayjs(battleAt).format('M월 D일');

/** 서버에 수집된 전투 기록 */
function CollectedLogs({ logs, emptyMessage }: { logs: BattleLog[]; emptyMessage: string }) {
  return (
    <section className="collected">
      {!logs.length && <Empty>{emptyMessage}</Empty>}
      <PagedList items={logs}>
        {(log, index) => {
          const date = formatBattleDate(log);
          const meta = [dayjs(log.battleAt).format('HH:mm'), BATTLE_TYPE_NAMES[log.battleType] ?? log.battleType,
                        log.durationSeconds && formatMinuteSecond(log.durationSeconds)];
          return (
            <Fragment key={index}>
              {(index === 0 || formatBattleDate(logs[index - 1]) !== date) && <h2 className="log-title">{date}</h2>}
              <div className="log-row panel">
                <span className={`side ${log.attack ? 'attack' : ''}`}>{log.attack ? '공격' : '방어'}</span>
                <div className="identity">
                  <div className="name">{log.opponentName ?? NO_OPPONENT}</div>
                  <div className="meta">{meta.filter(Boolean).join(' · ')}</div>
                </div>
                <span className="percentage">{log.destructionPercentage ?? 0}%</span>
                <Stars stars={log.stars ?? 0} />
                {log.armyShareCode && (
                  <a className="army-link" target="_blank" rel="noopener" aria-label="게임에서 군대 복사"
                     href={`https://link.clashofclans.com/en?action=CopyArmy&army=${enc(log.armyShareCode)}`}>군대</a>
                )}
              </div>
            </Fragment>
          );
        }}
      </PagedList>
    </section>
  );
}

interface BattlesProps {
  group: LeagueGroup | null;
  logs?: BattleLog[];
  /** 수집된 기록이 없을 때(조회 중이거나 실패) 대신 보여줄 내용 */
  fallback: ReactNode;
  type: BattleType;
  onTypeChange: (type: BattleType) => void;
}
export function Battles({ group, logs, fallback, type, onTypeChange }: BattlesProps) {
  const [view, setView] = useState(loadBattleView);
  const handleViewChange = (value: BattleView) => {
    saveBattleView(value);
    setView(value);
  };
  const maxBattles = group?.maxBattles ?? 0;

  return (
    <>
      <div className="battle-type">
        {TYPES.filter(([value]) => group || value !== 'tournament').map(([value, text]) => (
          <label key={value}>
            <input type="radio" name="battle-type" value={value} checked={value === type} onChange={() => onTypeChange(value)} /><span>{text}</span>
          </label>
        ))}
        {type === 'tournament' && (
          <div className="view-switch">
            {VIEWS.map(([value, label]) => (
              <button key={value} type="button" aria-label={label} aria-pressed={value === view} onClick={() => handleViewChange(value)}>
                <i className={`${value}-icon`} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="battle-logs">
        {group && type === 'tournament' ? (
          <div className="log-columns">
            <TournamentLogs title="공격" logs={group.attackLogs} isAttack maxBattles={maxBattles} view={view} />
            <TournamentLogs title="방어" logs={group.defenseLogs} isAttack={false} maxBattles={maxBattles} view={view} />
          </div>
        ) : !logs ? fallback : (
          <CollectedLogs key={type} logs={logs.filter(({ battleType }) => (battleType === 'homeVillage') === (type === 'normal'))}
                         emptyMessage={`최근 3일 동안 ${type === 'normal' ? '일반전' : '리그전'} 기록이 없습니다`} />
        )}
      </div>
    </>
  );
}
