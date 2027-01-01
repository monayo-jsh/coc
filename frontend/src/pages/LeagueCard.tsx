import { useId, useState } from 'react';
import type { Clan } from '../api/types';
import { Empty } from '../components/common';
import { WarCard, WarMemberRow } from '../components/WarCard';
import { dayjs } from '../lib/format';
import { convertLeagueName } from '../lib/names';
import { getCriteria, getMovement, getRanks, getRoundResult, type ClanStanding, type MemberRecord, type Movement } from '../lib/warLeague';

export interface ClanLeague {
  season: string;
  ranking: ClanStanding[];
  mine: ClanStanding;
  roundSize: number;
  /** 일부 전쟁을 불러오지 못함 */
  isIncomplete: boolean;
  members: MemberRecord[];
}

const RESULT_NAMES: Record<string, string> = { win: '승', lose: '패', tie: '무', inWar: '진행', preparation: '준비' };
const MOVEMENTS: Record<Movement, string> = { promoted: '승격권', demoted: '강등권', stay: '유지' };
const PANELS = [['ranking', '조 순위'], ['rounds', '라운드'], ['members', '클랜원']] as const;

const formatRecord = ({ win, lose, tie }: ClanStanding) => `${win}승 ${lose}패${tie ? ` ${tie}무` : ''}`;
const formatDestruction = (value: number) => `${Math.round(value).toLocaleString()}%`;
const formatStarCounts = ([zero, one, two, three]: number[]) => `3별 ${three} · 2별 ${two} · 1별 ${one} · 0별 ${zero}`;

function Ranking({ leagueName, league: { ranking, mine } }: { leagueName?: string; league: ClanLeague }) {
  return (
    <div className="rank-list">
      {ranking.map((clan, index) => {
        const movement = getMovement(leagueName, index + 1, ranking.length);
        return (
          <div key={clan.tag} className={`rank-row ${movement} ${clan.tag === mine.tag ? 'mine' : ''}`}>
            <span className="no">{index + 1}</span>
            <img className="badge" alt="" src={clan.badgeUrls?.small} />
            <div className="identity">
              <div className="name">{clan.name}</div>
              <div className="meta">{formatRecord(clan)}{movement !== 'stay' && ` · ${MOVEMENTS[movement]}`}</div>
            </div>
            <div className="record">
              <b>★ {clan.totalStars}</b>
              <div className="meta">{formatDestruction(clan.totalDestruction)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Rounds({ tag, rounds }: { tag: string; rounds: ClanStanding['rounds'] }) {
  const name = useId();
  // 진행 중인 라운드, 없으면 마지막으로 끝난 라운드부터 표시
  const [selectedNo, setSelectedNo] = useState(
    () => (rounds.find(({ state }) => state === 'inWar') ?? rounds.findLast(({ state }) => state === 'warEnded') ?? rounds.at(0))?.no);
  const selected = rounds.find(({ no }) => no === selectedNo);
  if (!selected) return <div className="rounds"><Empty>진행된 라운드가 없습니다</Empty></div>;

  return (
    <div className="rounds">
      <div className="segment">
        {rounds.map(({ no }) => (
          <label key={no}>
            <input type="radio" name={name} value={no} checked={no === selectedNo} aria-label={`${no}라운드`} onChange={() => setSelectedNo(no)} />
            <span>{no}</span>
          </label>
        ))}
      </div>
      <div><WarCard key={selected.no} clanTag={tag} war={selected} /></div>
    </div>
  );
}

export function MemberRecords({ members, showClan = false }: { members: MemberRecord[]; showClan?: boolean }) {
  const ranks = getRanks(members);
  return (
    <div className="member-records">
      {members.map((member, index) => {
        const { tag, clanName, totalStars, totalAttacks, usedAttacks, totalDestruction, attackStars, defenseStars } = member;
        const summary = totalAttacks ? `공격 ${usedAttacks}/${totalAttacks} · 파괴율 ${totalDestruction}%` : '출전 기록 없음';
        return (
          <WarMemberRow key={`${clanName}-${tag}`} no={ranks[index]} member={member} title={<span className="total">★ {totalStars}</span>}>
            <div className="record-line">{showClan && `${clanName} · `}{summary}</div>
            {!!usedAttacks && <div className="record-line">공격 {formatStarCounts(attackStars)}</div>}
            {defenseStars.some(Boolean) && <div className="record-line">방어 {formatStarCounts(defenseStars)}</div>}
          </WarMemberRow>
        );
      })}
    </div>
  );
}

function RoundStrip({ league: { mine, roundSize } }: { league: ClanLeague }) {
  return (
    <div className="round-strip">
      {Array.from({ length: roundSize }, (_, index) => index + 1).map((no) => {
        const round = mine.rounds.find((item) => item.no === no);
        const result = round ? getRoundResult(round) : '';
        return <div key={no} className={`round ${result}`}><span className="round-no">{no}R</span><b>{RESULT_NAMES[result] ?? '-'}</b></div>;
      })}
    </div>
  );
}

const Stat = ({ label, value }: { label: string; value: string | number }) => <div className="stat"><b>{value}</b><span>{label}</span></div>;

export function LeagueCard({ clan: { tag, name, warLeague }, league }: { clan: Clan; league: ClanLeague }) {
  const [openPanel, setOpenPanel] = useState<(typeof PANELS)[number][0] | null>(null);
  const { season, ranking, mine, isIncomplete, members } = league;
  const rank = ranking.findIndex((clan) => clan.tag === tag) + 1;
  const movement = getMovement(warLeague?.name, rank, ranking.length);
  const criteria = getCriteria(warLeague?.name);

  return (
    <article className="league-card panel">
      <div className="league-head">
        {warLeague && criteria && <div className={`league-image img-icon ${warLeague.name.replace(/\s/g, '')}`} />}
        <div className="identity">
          <h2 className="name">{name}</h2>
          <div className="meta">{[warLeague && convertLeagueName(warLeague.name), dayjs(season).format('YYYY년 M월')].filter(Boolean).join(' · ')}</div>
        </div>
        <div className={`standing ${movement}`}><strong>{rank}위</strong><span>{MOVEMENTS[movement]}</span></div>
      </div>
      <div className="stats">
        <Stat label="전적" value={formatRecord(mine)} />
        <Stat label="별" value={mine.totalStars} />
        <Stat label="파괴율" value={formatDestruction(mine.totalDestruction)} />
        {/* 등급별 기본 인원 + 승리한 라운드 수 */}
        <Stat label="보너스 메달" value={`${(criteria?.medalBonus ?? 0) + mine.win}명`} />
      </div>
      <RoundStrip league={league} />
      {isIncomplete && <p className="notice" role="alert">일부 전쟁을 불러오지 못해 순위가 실제와 다를 수 있습니다</p>}
      <div className="war-actions">
        {PANELS.map(([panel, text]) => (
          <button key={panel} className="ghost-button" type="button" aria-expanded={openPanel === panel}
                  onClick={() => setOpenPanel(openPanel === panel ? null : panel)}>{text}</button>
        ))}
      </div>
      {openPanel && (
        <div className="league-panel">
          {openPanel === 'ranking' && <Ranking leagueName={warLeague?.name} league={league} />}
          {openPanel === 'rounds' && <Rounds tag={tag} rounds={mine.rounds} />}
          {openPanel === 'members' && <MemberRecords members={members} />}
        </div>
      )}
    </article>
  );
}
