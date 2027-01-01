import type { WarLeagueClan } from '../api/clan';
import type { CurrentWar } from '../api/types';
import { getAttacks, getWinner } from './war';

/** 리그전 등급별 기준 - promotion: 승격 클랜 수, demotion: 강등 클랜 수, medalBonus: 기본 추가 메달 인원 */
const WAR_LEAGUE_CRITERIA: Record<string, { promotion: number; demotion: number; medalBonus: number }> = {
  'Bronze League III': { promotion: 3, demotion: 0, medalBonus: 1 },
  'Bronze League II': { promotion: 3, demotion: 1, medalBonus: 1 },
  'Bronze League I': { promotion: 3, demotion: 1, medalBonus: 1 },
  'Silver League III': { promotion: 2, demotion: 1, medalBonus: 1 },
  'Silver League II': { promotion: 2, demotion: 2, medalBonus: 1 },
  'Silver League I': { promotion: 2, demotion: 2, medalBonus: 1 },
  'Gold League III': { promotion: 2, demotion: 2, medalBonus: 2 },
  'Gold League II': { promotion: 2, demotion: 2, medalBonus: 2 },
  'Gold League I': { promotion: 2, demotion: 2, medalBonus: 2 },
  'Crystal League III': { promotion: 2, demotion: 2, medalBonus: 2 },
  'Crystal League II': { promotion: 2, demotion: 2, medalBonus: 2 },
  'Crystal League I': { promotion: 2, demotion: 2, medalBonus: 2 },
  'Master League III': { promotion: 2, demotion: 2, medalBonus: 3 },
  'Master League II': { promotion: 2, demotion: 2, medalBonus: 3 },
  'Master League I': { promotion: 1, demotion: 2, medalBonus: 3 },
  'Champion League III': { promotion: 1, demotion: 2, medalBonus: 4 },
  'Champion League II': { promotion: 1, demotion: 2, medalBonus: 4 },
  'Champion League I': { promotion: 1, demotion: 2, medalBonus: 4 },
  'Titan League III': { promotion: 1, demotion: 2, medalBonus: 5 },
  'Titan League II': { promotion: 1, demotion: 2, medalBonus: 5 },
  'Titan League I': { promotion: 1, demotion: 2, medalBonus: 5 },
  'Legend League': { promotion: 0, demotion: 2, medalBonus: 6 },
};
export const getCriteria = (leagueName = '') => WAR_LEAGUE_CRITERIA[leagueName];

export type Movement = 'promoted' | 'demoted' | 'stay';
export function getMovement(leagueName: string | undefined, rank: number, clanCount: number): Movement {
  const criteria = getCriteria(leagueName);
  if (!criteria) return 'stay';
  if (rank <= criteria.promotion) return 'promoted';

  // 리그 클랜이 6팀인 경우 하위 1개팀만 강등
  const demotion = clanCount === 6 ? Math.min(criteria.demotion, 1) : criteria.demotion;
  return rank > clanCount - demotion ? 'demoted' : 'stay';
}

export interface Round { no: number; wars: CurrentWar[] }
export interface ClanRound extends CurrentWar { no: number }

interface Score { totalStars: number; totalDestruction: number }
export const sortByRecord = <T extends Score>(records: T[]) =>
  [...records].sort((a, b) => b.totalStars - a.totalStars || b.totalDestruction - a.totalDestruction);

export function getRoundResult(war: CurrentWar) {
  if (war.state !== 'warEnded') return war.state;
  const winner = getWinner(war);
  if (!winner) return 'tie';
  return winner === 'clan' ? 'win' : 'lose';
}

/** 해당 클랜이 clan 쪽에 오도록 맞춘 라운드 목록 */
function getClanRounds(rounds: Round[], clanTag: string): ClanRound[] {
  return rounds.flatMap(({ no, wars }) => {
    const war = wars.find(({ clan, opponent }) => [clan.tag, opponent.tag].includes(clanTag));
    if (!war) return [];
    return [war.clan.tag === clanTag ? { ...war, no } : { ...war, no, clan: war.opponent, opponent: war.clan }];
  });
}

function summarizeClan(clan: WarLeagueClan, rounds: Round[]) {
  const clanRounds = getClanRounds(rounds, clan.tag);
  const results = clanRounds.map(getRoundResult);
  const count = (result: string) => results.filter((value) => value === result).length;
  const win = count('win');
  return {
    ...clan, rounds: clanRounds, win, lose: count('lose'), tie: count('tie'),
    // 승리한 라운드는 별 10개 보너스
    totalStars: clanRounds.reduce((sum, round) => sum + round.clan.stars, 0) + win * 10,
    totalDestruction: clanRounds.flatMap((round) => getAttacks(round.clan)).reduce((sum, attack) => sum + attack.destructionPercentage, 0),
  };
}
export type ClanStanding = ReturnType<typeof summarizeClan>;

/** 조에 속한 클랜을 순위대로 집계한다 */
export const rankClans = (clans: WarLeagueClan[], rounds: Round[]) => sortByRecord(clans.map((clan) => summarizeClan(clan, rounds)));

export interface MemberRecord extends Score {
  tag: string;
  name: string;
  townHallLevel: number;
  clanName: string;
  usedAttacks: number;
  totalAttacks: number;
  /** 별 0~3개별 횟수 */
  attackStars: number[];
  defenseStars: number[];
}

/** 준비 중인 라운드를 제외한 클랜원별 공격·방어 집계 */
export function summarizeMembers({ name: clanName, memberList = [], rounds }: ClanStanding): MemberRecord[] {
  const records = new Map<string, MemberRecord>(memberList.map(({ tag, name, townHallLevel }) => [tag, {
    tag, name, townHallLevel, clanName, totalStars: 0, totalDestruction: 0, usedAttacks: 0, totalAttacks: 0,
    attackStars: [0, 0, 0, 0], defenseStars: [0, 0, 0, 0],
  }]));

  for (const { state, clan } of rounds) {
    if (state === 'preparation') continue;
    for (const { tag, attacks, bestOpponentAttack } of clan.members) {
      const record = records.get(tag);
      if (!record) continue;
      record.totalAttacks++;
      for (const { stars, destructionPercentage } of attacks ?? []) {
        record.usedAttacks++;
        record.totalStars += stars;
        record.totalDestruction += destructionPercentage;
        record.attackStars[stars]++;
      }
      if (bestOpponentAttack) record.defenseStars[bestOpponentAttack.stars]++;
    }
  }
  return sortByRecord([...records.values()]);
}

/** 정렬된 기록의 순위. 기록이 같으면 같은 순위 */
export function getRanks(records: Score[]) {
  const ranks: number[] = [];
  records.forEach(({ totalStars, totalDestruction }, index) => {
    const previous = records[index - 1];
    const isTied = previous?.totalStars === totalStars && previous.totalDestruction === totalDestruction;
    ranks.push(isTied ? ranks[index - 1] : index + 1);
  });
  return ranks;
}
