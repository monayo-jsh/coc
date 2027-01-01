import { Fragment, useState } from 'react';
import type { LeagueGroup } from '../../api/player';
import { BattleCount } from './common';
import { getFolds } from './folds';

/** 순위표. 내 순위가 한 화면에 보이도록 멀리 있는 순위는 접어 둔다 */
export function Ranking({ group, playerTag }: { group: LeagueGroup; playerTag: string }) {
  const [opened, setOpened] = useState<number[]>([]);
  const { members, promoteCount = 0, demoteCount = 0, maxBattles } = group;
  const demoteFrom = members.length - demoteCount;
  const folds = getFolds(members.length, members.findIndex(({ tag }) => tag === playerTag)).filter(({ start }) => !opened.includes(start));

  const getCutlines = (start: number, end: number) => {
    const isFolded = (index: number) => start <= index && index <= end;
    const cutlines: string[] = [];
    if (promoteCount && isFolded(promoteCount - 1)) cutlines.push(`승급 ${promoteCount}위까지 ${members[promoteCount - 1].trophies.toLocaleString()}`);
    if (demoteCount && isFolded(demoteFrom)) cutlines.push(`강등 ${demoteFrom + 1}위부터 ${members[demoteFrom].trophies.toLocaleString()}`);
    return cutlines.join(' · ');
  };

  return (
    <ol className="ranking">
      {members.map((member, index) => {
        const fold = folds.find(({ start, end }) => start <= index && index <= end);
        if (fold && fold.start !== index) return null;

        const zone = index < promoteCount ? 'promote' : index >= demoteFrom ? 'demote' : '';
        const cutlines = fold && getCutlines(fold.start, fold.end);
        return (
          <Fragment key={member.tag}>
            {promoteCount > 0 && index === promoteCount && <li className="zone promote">▲ 승급 구역</li>}
            {demoteCount > 0 && index === demoteFrom && <li className="zone demote">▼ 강등 구역</li>}
            {fold ? (
              <li className="fold">
                <button className="fold-button" type="button" onClick={() => setOpened([...opened, fold.start])}>
                  {fold.start + 1}위 ~ {fold.end + 1}위 펼치기{cutlines && <small>{cutlines}</small>}
                </button>
              </li>
            ) : (
              <li className={`rank-row panel ${zone} ${member.tag === playerTag ? 'me' : ''}`}>
                <div className={`no top${index + 1}`}>{index + 1}</div>
                <div className="identity">
                  <div className="name">{member.name}</div>
                  <div className="clan">{member.clanName ?? '클랜 없음'}</div>
                </div>
                <div className="counts">
                  <BattleCount label="공격" count={member.attackCount} max={maxBattles} />
                  <BattleCount label="방어" count={member.defenseCount} max={maxBattles} />
                </div>
                <div className="trophy">{member.trophies.toLocaleString()}</div>
              </li>
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}
