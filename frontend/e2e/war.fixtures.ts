import type { Handlers } from './mock';

/** 2027-01-02(토) 12시. 습격전과 전쟁이 진행 중인 시각 */
export const NOW = Date.parse('2027-01-02T12:00:00+09:00');
const HOUR = 3_600_000;

const LEAGUES = ['Unranked', 'Gold League I', 'Crystal League I', 'Master League II', 'Champion League III'];
const leagues = LEAGUES.map((name, id) => ({ id, name, iconUrls: { small: '/favicon.ico' } }));
const content = (on: string[]) => Object.fromEntries(
  ['clanWarYn', 'clanWarLeagueYn', 'clanCapitalYn', 'clanWarParallelYn'].map((key) => [key, on.includes(key) ? 'Y' : 'N']));

export const clans = [
  { tag: '#AAA', name: '아카데미', order: 1, warLeague: { name: 'Crystal League I' }, capitalLeague: { name: 'Master League II' }, clanCapitalPoints: 3210,
    clanCapital: { capitalHallLevel: 10 }, clanContent: content(['clanWarYn', 'clanWarLeagueYn', 'clanCapitalYn']) },
  { tag: '#BBB', name: '이름이 아주 아주 길어서 한 줄에 다 들어가지 않는 두 번째 클랜', order: 2, warLeague: { name: 'Champion League III' },
    capitalLeague: { name: 'Gold League I' }, clanCapitalPoints: 1500, clanContent: content(['clanWarParallelYn']) },
  { tag: '#CCC', name: '세번째', order: 3, warLeague: { name: 'Unranked' }, clanContent: content([]) },
];

const members = [
  { tag: '#P1', name: '대표님', role: 'leader', townHallLevel: 18, trophies: 5400, clanRank: 1, previousClanRank: 3, league: { id: 1, name: 'Legend League' } },
  { tag: '#P2', name: '미등록계정', role: 'member', townHallLevel: 15, trophies: 2100, clanRank: 3, previousClanRank: 2 },
  { tag: '#P3', name: '장로', role: 'admin', townHallLevel: 17, trophies: 3900, clanRank: 2, previousClanRank: 0, league: { id: 2, name: 'Titan League 25' } },
];
const detail = (index: number) => ({
  ...clans[index], clanContent: undefined, order: undefined, level: 20 + index, points: 41234, joinType: 'inviteOnly', description: '첫 줄\n둘째 줄',
  badgeUrl: { small: '/favicon.ico' }, labels: [{ id: 1, name: 'a', iconUrl: { small: '/favicon.ico' } }], members,
});

interface Attack { stars: number; percent: number; target: number; duration?: number }
const warTeam = (tag: string, name: string, enemyTag: string, attacks: Attack[][]) => {
  const all = attacks.flat();
  return {
    tag, name, badge: { small: '/favicon.ico' }, attacks: all.length, stars: all.reduce((sum, { stars }) => sum + stars, 0),
    destructionPercentage: all.reduce((sum, { percent }) => sum + percent, 0) / attacks.length,
    members: attacks.map((list, index) => ({
      tag: `${tag}-${index + 1}`, name: `${name} ${index + 1}번`, townHallLevel: 18 - index, mapPosition: index + 1,
      attacks: list.map(({ stars, percent, target, duration = 125 }, no) => ({
        attackerTag: `${tag}-${index + 1}`, defenderTag: `${enemyTag}-${target}`, stars, destructionPercentage: percent, duration, order: index * 10 + no,
      })),
    })).reverse(), // 순서를 섞어도 번호대로 보여야 한다
  };
};

const MINE: Attack[][] = [[{ stars: 3, percent: 100, target: 1 }, { stars: 2, percent: 80, target: 2 }], [{ stars: 1, percent: 55, target: 3, duration: 180 }], []];
const ENEMY: Attack[][] = [[{ stars: 2, percent: 77, target: 1 }], [{ stars: 1, percent: 60, target: 1 }], []];

export const war = (tag: string, name: string, state = 'inWar') => ({
  state, battleModifier: state === 'inWar' ? 'hardMode' : 'none', teamSize: 3, attacksPerMember: 2,
  startTime: state === 'preparation' ? NOW + 3 * HOUR : NOW - 15 * HOUR, endTime: state === 'warEnded' ? NOW - HOUR : NOW + 9 * HOUR + 22 * 60_000,
  clan: warTeam(tag, name, '#E', state === 'preparation' ? [[], [], []] : MINE),
  opponent: warTeam('#E', '상대 클랜', tag, state === 'preparation' ? [[], [], []] : ENEMY),
});

const GROUP = ['#AAA', '#G2', '#G3', '#G4'];
const PAIRS = [[[0, 1], [2, 3]], [[2, 0], [1, 3]], [[0, 3], [1, 2]]];
const leagueWar = (url: URL) => {
  const [round, index] = decodeURIComponent(url.pathname).split('#W')[1].split('-').map(Number);
  const [clan, opponent] = PAIRS[round][index].map((no) => GROUP[no]);
  const state = ['warEnded', 'warEnded', 'inWar'][round];
  return {
    state, teamSize: 3, attacksPerMember: 1, startTime: NOW - 15 * HOUR, endTime: NOW + 9 * HOUR,
    clan: warTeam(clan, `클랜${clan}`, opponent, [[{ stars: 3, percent: 100, target: 1 }], [{ stars: 2, percent: 70 + round, target: 2 }], []]),
    opponent: warTeam(opponent, `클랜${opponent}`, clan, [[{ stars: 2, percent: 90, target: 1 }], [{ stars: index, percent: 50, target: 3 }], []]),
  };
};
export const leagueGroup = {
  state: 'inWar', season: '2027-01',
  clans: GROUP.map((tag) => ({
    tag, name: tag === '#AAA' ? '아카데미' : `클랜${tag}`, badgeUrls: { small: '/favicon.ico' },
    memberList: [1, 2, 3, 4].map((no) => ({ tag: `${tag}-${no}`, name: `클랜원${no}`, townHallLevel: 19 - no })),
  })),
  rounds: [...PAIRS.map((pairs, round) => ({ warTags: pairs.map((_, index) => `#W${round}-${index}`) })), { warTags: ['#0', '#0'] }],
};

export const raidSeason = {
  state: 'ongoing', totalAttackLimit: 50, startTime: Date.parse('2027-01-01T16:00+09:00'), endTime: Date.parse('2027-01-04T16:00+09:00'),
  members: [
    { tag: '#P1', name: '부족한사람', attacks: 6, attackLimit: 5, bonusAttackLimit: 1, capitalResourcesLooted: 12345 },
    { tag: '#P2', name: '일등', attacks: 6, attackLimit: 5, bonusAttackLimit: 1, capitalResourcesLooted: 31000 },
    { tag: '#P3', name: '덜친사람', attacks: 4, attackLimit: 5, bonusAttackLimit: 0, capitalResourcesLooted: 22000 },
  ],
};

export const handlers: Handlers = {
  'GET /api/leagues': leagues,
  'GET /api/players/tags': ['#P1', '#P3'],
  'GET /api/clans': clans,
  'GET /api/clans/#AAA/external': detail(0),
  'GET /api/clans/#BBB/external': detail(1),
  // #CCC 는 조회 실패
  'GET /clans/#AAA/current/war': war('#AAA', '아카데미'),
  'GET /clans/#BBB/current/war': war('#BBB', '두번째', 'preparation'),
  'GET /clans/#CCC/current/war': { state: 'notInWar', teamSize: 0, attacksPerMember: 0, startTime: 0, endTime: 0 },
  'GET /api/clan/war/participants': [{ tag: '#AAA-3' }],
  'GET /clans/#AAA/current/war/league': leagueGroup,
  'GET /clans/#BBB/current/war/league': { state: 'groupNotFound', clans: [], rounds: [] },
  ...Object.fromEntries(PAIRS.flatMap((pairs, round) => pairs.map((_, index) => [`GET /clans/war/league/#W${round}-${index}`, leagueWar]))),
  'GET /api/raid/#AAA/seasons/current': raidSeason,
  'GET /api/raid/#BBB/seasons/current': { ...raidSeason, members: [] },
  'GET /api/clan/game/latest': {
    progressDate: '202612', completedPoint: 4000,
    records: [
      { tag: '#P1', name: '나중에 완료', point: 5000, achievementDate: '2026-12-25T10:00:00' },
      { tag: '#P2', name: '먼저 완료', point: 4000, achievementDate: '2026-12-23T10:00:00' },
      { tag: '#P3', name: '진행 중', point: 1000, achievementDate: '2026-12-24T10:00:00' },
      { tag: '#P4', name: '미참여', point: 0, achievementDate: '2026-12-22T10:00:00' },
    ],
  },
};
