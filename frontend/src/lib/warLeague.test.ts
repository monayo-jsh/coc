import { describe, expect, it } from 'vitest';
import type { CurrentWar, WarMember, WarState, WarTeam } from '../api/types';
import { getMovement, getRanks, getRoundResult, rankClans, sortByRecord, summarizeMembers } from './warLeague';

const team = (tag: string, stars: number, destruction: number, member: Partial<WarMember> = {}): WarTeam => ({
  tag, name: tag, stars, destructionPercentage: destruction, attacks: 1,
  members: [{
    tag: `${tag}-1`, name: `${tag} 1번`, townHallLevel: 17, mapPosition: 1,
    attacks: [{ attackerTag: `${tag}-1`, defenderTag: 'x', stars, destructionPercentage: destruction, order: 1 }], ...member,
  }],
});
const war = (clan: WarTeam, opponent: WarTeam, state: WarState = 'warEnded'): CurrentWar =>
  ({ state, clan, opponent, teamSize: 1, attacksPerMember: 1, startTime: 0, endTime: 0 });
const clan = (tag: string) => ({ tag, name: tag, memberList: [{ tag: `${tag}-1`, name: `${tag} 1번`, townHallLevel: 17 }] });

describe('승강급', () => {
  it.each([
    ['Crystal League I', 2, 8, 'promoted'],
    ['Crystal League I', 3, 8, 'stay'],
    ['Crystal League I', 6, 8, 'stay'],
    ['Crystal League I', 7, 8, 'demoted'],
    ['Master League I', 2, 8, 'stay'], // 마스터 I 부터는 1팀만 승격
    ['Bronze League III', 8, 8, 'stay'], // 가장 낮은 리그는 강등이 없다
    ['Legend League', 1, 8, 'stay'], // 가장 높은 리그는 승격이 없다
    ['Crystal League I', 5, 6, 'stay'], // 6팀이면 1팀만 강등
    ['Crystal League I', 6, 6, 'demoted'],
    ['Unranked', 1, 8, 'stay'],
    [undefined, 8, 8, 'stay'],
  ])('%s %i위 / %i팀 → %s', (league, rank, count, expected) => expect(getMovement(league, rank, count)).toBe(expected));
});

describe('라운드 결과', () => {
  it.each([
    [war(team('A', 3, 90), team('B', 2, 100)), 'win'],
    [war(team('A', 2, 80), team('B', 2, 81)), 'lose'], // 별이 같으면 파괴율
    [war(team('A', 2, 80), team('B', 2, 80)), 'tie'],
    [war(team('A', 3, 90), team('B', 2, 100), 'inWar'), 'inWar'],
  ])('%#', (round, expected) => expect(getRoundResult(round)).toBe(expected));
});

describe('조 순위', () => {
  const rounds = [
    { no: 1, wars: [war(team('A', 1, 50), team('B', 2, 60)), war(team('C', 3, 100), team('D', 3, 100))] },
    { no: 2, wars: [war(team('C', 3, 95), team('A', 2, 70), 'inWar')] },
  ];
  const ranking = rankClans(['A', 'B', 'C', 'D'].map(clan), rounds);

  it('끝난 라운드를 이기면 별 10개를 더한다', () => {
    expect(ranking.map(({ tag, totalStars, win, lose, tie }) => [tag, totalStars, win, lose, tie])).toEqual([
      ['B', 12, 1, 0, 0], ['C', 6, 0, 0, 1], ['A', 3, 0, 1, 0], ['D', 3, 0, 0, 1],
    ]);
  });
  it('별이 같으면 파괴율 합계가 높은 클랜이 앞선다', () => {
    expect(ranking.slice(2).map(({ tag, totalDestruction }) => [tag, totalDestruction])).toEqual([['A', 120], ['D', 100]]);
  });
  it('상대 쪽으로 온 라운드도 해당 클랜이 앞에 오도록 맞춘다', () => {
    const round = ranking.find(({ tag }) => tag === 'A')?.rounds[1];
    expect([round?.no, round?.clan.tag, round?.opponent.tag]).toEqual([2, 'A', 'C']);
  });
});

it('클랜원 기록은 준비 중인 라운드를 세지 않는다', () => {
  const best = { attackerTag: 'x', defenderTag: 'A-1', stars: 2, destructionPercentage: 70, order: 2 };
  const [mine] = rankClans([clan('A')], [
    { no: 1, wars: [war(team('A', 3, 100, { bestOpponentAttack: best }), team('B', 0, 0))] },
    { no: 2, wars: [war(team('A', 0, 0, { attacks: [] }), team('C', 0, 0), 'inWar')] },
    { no: 3, wars: [war(team('A', 0, 0, { attacks: undefined }), team('D', 0, 0), 'preparation')] },
  ]);
  expect(summarizeMembers(mine)).toMatchObject([
    { tag: 'A-1', clanName: 'A', usedAttacks: 1, totalAttacks: 2, totalStars: 3, totalDestruction: 100, attackStars: [0, 0, 0, 1], defenseStars: [0, 0, 1, 0] },
  ]);
});

it('기록이 같으면 같은 순위이고 다음 순위는 건너뛴다', () => {
  const records = sortByRecord([[3, 90], [6, 100], [3, 90], [3, 80]].map(([totalStars, totalDestruction]) => ({ totalStars, totalDestruction })));
  expect(getRanks(records)).toEqual([1, 2, 2, 4]);
});
