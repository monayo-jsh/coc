import { useState, type ReactNode } from 'react';
import type { CurrentWar, WarAttack, WarMember, WarTeam } from '../api/types';
import { formatMinuteSecond } from '../lib/format';
import { convertBattleTypeName, convertWarState } from '../lib/names';
import { countRemainHalls, getAttacks, getAverageDuration, getMissingMembers, getRemainText, getWinner, sortByMapPosition } from '../lib/war';
import { Segment, Stars } from './common';

const Team = ({ team }: { team: WarTeam }) => (
  <div className="team">
    <img className="badge" alt="" src={team.badge?.small} />
    <div className="team-name">{team.name}</div>
  </div>
);

const CompareRow = ({ label, values: [clan, opponent] }: { label: string; values: [ReactNode, ReactNode] }) => (
  <div className="compare-row"><b>{clan}</b><span>{label}</span><b>{opponent}</b></div>
);

interface MemberRowProps {
  no: number;
  member: Pick<WarMember, 'name' | 'townHallLevel'>;
  /** 이름 오른쪽에 표시할 내용 */
  title: ReactNode;
  children?: ReactNode;
}
export const WarMemberRow = ({ no, member: { name, townHallLevel }, title, children }: MemberRowProps) => (
  <div className="war-member">
    <div className="member-title">
      <span className="no">{no}</span>
      <span className={`town-hall th${townHallLevel}`} role="img" aria-label={`홀 ${townHallLevel}`} />
      <span className="name">{name}</span>
      {title}
    </div>
    {children}
  </div>
);

const AttackLine = ({ target, attack }: { target?: WarMember; attack: WarAttack }) => (
  <div className="attack-line">
    <span className="name">{target ? `${target.mapPosition}. ${target.name}` : '알 수 없음'}</span>
    <span className="percentage">{attack.destructionPercentage}%</span>
    <Stars stars={attack.stars} />
    {!!attack.duration && <span className="duration">{formatMinuteSecond(attack.duration)}</span>}
  </div>
);

interface RowProps { member: WarMember; enemy: WarTeam }

function AttackRow({ member, enemy, attacksPerMember }: RowProps & { attacksPerMember: number }) {
  const attacks = member.attacks ?? [];
  const unusedCount = Math.max(0, attacksPerMember - attacks.length);
  return (
    <WarMemberRow no={member.mapPosition} member={member}
                  title={<span className="total">★ {attacks.reduce((sum, { stars }) => sum + stars, 0)}</span>}>
      {attacks.map((attack) => <AttackLine key={attack.order} attack={attack} target={enemy.members.find(({ tag }) => tag === attack.defenderTag)} />)}
      {Array.from({ length: unusedCount }, (_, index) => attacks.length + index + 1).map((no) => (
        <div key={`unused-${no}`} className="attack-line unused"><span className="name">공격 {no}</span><span>사용 안 함</span></div>
      ))}
    </WarMemberRow>
  );
}

function DefenseRow({ member, enemy }: RowProps) {
  const received = getAttacks(enemy).filter(({ defenderTag }) => defenderTag === member.tag);
  const best = [...received].sort((a, b) => b.stars - a.stars || b.destructionPercentage - a.destructionPercentage).at(0);
  return (
    <WarMemberRow no={member.mapPosition} member={member}
                  title={<span className="total">3별 막음 {received.filter(({ stars }) => stars < 3).length}/{received.length}</span>}>
      {best ? (
        <>
          <div className="line-label">적의 최고 공격</div>
          <AttackLine attack={best} target={enemy.members.find(({ tag }) => tag === best.attackerTag)} />
        </>
      ) : <div className="attack-line unused"><span className="name">공격받지 않음</span></div>}
    </WarMemberRow>
  );
}

interface WarCardProps {
  clanTag: string;
  war: CurrentWar;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

/** 전쟁 카드: 클랜전·리그전 화면에서 함께 사용 (warBoard.css 필요) */
export function WarCard({ clanTag, war, onRefresh, isRefreshing }: WarCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [teamSide, setTeamSide] = useState<'clan' | 'opponent'>('clan');
  const [view, setView] = useState<'attack' | 'defense'>('attack');

  const { clan, opponent, state, teamSize, attacksPerMember, battleModifier } = war;
  const winner = getWinner(war);
  const maxAttacks = teamSize * attacksPerMember;
  const [team, enemy] = teamSide === 'clan' ? [clan, opponent] : [opponent, clan];

  return (
    <article className={`war-card panel ${state}`} data-tag={clanTag}>
      <div className="war-header">
        <Team team={clan} />
        <div className="versus">
          <div className="state">{convertWarState(state)}</div>
          <div className="remain">{getRemainText(war)}</div>
          <div className="size">{teamSize} vs {teamSize}</div>
          {battleModifier && battleModifier !== 'none' && <div className="size">{convertBattleTypeName(battleModifier)}</div>}
        </div>
        <Team team={opponent} />
      </div>

      {state !== 'preparation' && (
        <>
          <div className="score">
            {([['clan', clan], ['opponent', opponent]] as const).map(([side, { stars, destructionPercentage }]) => (
              <div key={side} className={`score-value ${side === winner ? 'win' : ''}`}>
                <strong>★ {stars}</strong>
                <span>{destructionPercentage.toFixed(2)}%</span>
              </div>
            ))}
          </div>
          <div className="compare">
            <CompareRow label="공격" values={[`${clan.attacks}/${maxAttacks}`, `${opponent.attacks}/${maxAttacks}`]} />
            <CompareRow label="남은 홀" values={[countRemainHalls(clan, opponent), countRemainHalls(opponent, clan)]} />
            <CompareRow label="평균 시간" values={[getAverageDuration(clan), getAverageDuration(opponent)]} />
          </div>
        </>
      )}

      {isOpen && (
        <div className="war-detail">
          <Segment options={[['clan', '내 팀'], ['opponent', '적 팀']]} value={teamSide} onChange={setTeamSide} />
          <Segment options={[['attack', '공격'], ['defense', '방어']]} value={view} onChange={setView} />
          <div className="war-members">
            {sortByMapPosition(team.members).map((member) => (view === 'attack'
              ? <AttackRow key={member.tag} member={member} enemy={enemy} attacksPerMember={attacksPerMember} />
              : <DefenseRow key={member.tag} member={member} enemy={enemy} />))}
          </div>
        </div>
      )}
      <div className="war-actions">
        <button className="ghost-button" type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{isOpen ? '접기' : '세부 정보'}</button>
        {onRefresh && <button className="ghost-button" type="button" disabled={isRefreshing} onClick={onRefresh}>새로고침</button>}
      </div>
    </article>
  );
}

/** 남은 공격 (미공) */
export function MissingAttacks({ war, optionalTags }: { war: CurrentWar; optionalTags?: Set<string> }) {
  const members = getMissingMembers(war);
  return (
    <section className="missing panel">
      <h2>
        <span>{war.clan.name} {members.length}명</span>
        <span className="remain">{war.state === 'warEnded' ? '전쟁 종료' : getRemainText(war)}</span>
      </h2>
      {members.map((member) => (
        <WarMemberRow key={member.tag} no={member.mapPosition} member={member} title={(
          <>
            {optionalTags?.has(member.tag) && <span className="chip">강참</span>}
            <span className="total">{war.attacksPerMember - (member.attacks ?? []).length}회 남음</span>
          </>
        )} />
      ))}
    </section>
  );
}

/** 표시할 전쟁이 없는 클랜을 한 줄씩 표시 */
export const IdleClans = ({ clans }: { clans: { tag: string; name: string; reason: string }[] }) => (
  <div className="idle-clans panel">
    {clans.map(({ tag, name, reason }) => (
      <div key={tag} className="idle-clan"><span className="name">{name}</span><span className="state">{reason}</span></div>
    ))}
  </div>
);
