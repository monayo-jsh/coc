import type { BattleLog, LeagueBattle, LeagueGroup, LeagueHistory } from '../src/api/player';
import type { Hero, HeroEquipment, League, Player, Troop } from '../src/api/types';

const icon = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="22" cy="22" r="20" fill="${color}"/></svg>`)}`;
const league = (id: number, name: string, color: string): League => ({ id, name, iconUrl: { small: icon(color) } });
export const LEAGUES = [league(1, 'Unranked', 'gray'), league(2, 'Legend League I', 'purple'), league(3, 'Electro League 33', 'teal'), league(4, 'Titan League 27', 'orange')];
const [, LEGEND, ELECTRO, TITAN] = LEAGUES;

const equipment = (code: number, name: string, koreanName: string, heroCode: number, heroName: string, rarity: string, level: number): HeroEquipment =>
  ({ code, name, koreanName, heroCode, heroName, rarity, level, maxLevel: 18, village: 'home' });
const EQUIPMENTS = [
  equipment(1, 'Barbarian Puppet', '바바리안 인형', 1, 'Barbarian King', 'normal', 18),
  equipment(2, 'Giant Gauntlet', '자이언트 건틀릿', 1, 'Barbarian King', 'epic', 12),
  equipment(3, 'Archer Puppet', '아처 인형', 2, 'Archer Queen', 'normal', 9),
  equipment(4, 'Brand New Bow', '새로운 활', 2, 'Archer Queen', 'legendary', 3),
];
const hero = (code: number, name: string, koreanName: string, level: number, equipments?: HeroEquipment[]): Hero =>
  ({ code, name, koreanName, level, maxLevel: 95, village: 'home', equipments });
const HEROES = [
  hero(2, 'Archer Queen', '아처 퀸', 95),
  hero(1, 'Barbarian King', '바바리안 킹', 80, EQUIPMENTS.slice(0, 2)),
  { ...hero(9, 'Battle Machine', '배틀 머신', 30), village: 'builderBase' },
];
const troop = (order: number, name: string, koreanName: string, type?: string): Troop => ({ order, name, koreanName, type, level: order, maxLevel: 3, village: 'home' });

export const createPlayer = (tag: string, name: string, values: Partial<Player> = {}): Player => ({
  tag, name, expLevel: 200, townHallLevel: 16, trophies: 5000, bestTrophies: 6000, attackWins: 10, defenseWins: 2, warStars: 1500,
  donations: 1234, donationsReceived: 567, heroes: HEROES, heroEquipments: EQUIPMENTS, heroTotalLevel: 175, heroTotalMaxLevel: 190, ...values,
});
export const PLAYERS = [
  createPlayer('#AAA', '홍길동', { trophies: 5400, league: LEGEND, heroTotalLevel: 300 }),
  createPlayer('#BBB', '김철수', { trophies: 5200, league: ELECTRO, nickname: '철이', heroTotalLevel: 400 }),
  createPlayer('#CCC', 'Archer.X', { trophies: 5100, league: TITAN, heroTotalLevel: 350 }),
  createPlayer('#DDD', '신입', { trophies: 0, heroes: undefined, heroEquipments: undefined, heroTotalLevel: 0 }),
];
export const withDetail = (player: Player): Player => ({
  ...player,
  units: [troop(2, 'Archer', '아처', 'ELIXIR'), troop(1, 'Barbarian', '바바리안', 'ELIXIR'), troop(3, 'Minion', '미니언', 'DARK_ELIXIR')],
  pets: [troop(1, 'L.A.S.S.I', '라씨')],
  siegeMachines: [troop(3, 'Wall Wrecker', '월 레커')],
  spells: [troop(1, 'Rage Spell', '분노 마법', 'ELIXIR'), troop(2, 'Bat Spell', '박쥐 마법', 'DARK_ELIXIR')],
  upgradeProgress: {
    percent: 71.5, level: 1430, maxLevel: 2000,
    items: [
      { type: 'HERO', percent: 92.1, level: 175, maxLevel: 190 },
      { type: 'HERO_EQUIPMENT', percent: 58.3, level: 42, maxLevel: 72 },
      { type: 'UNIT', percent: 66.7, level: 6, maxLevel: 9 },
      { type: 'SPELL', percent: 50, level: 3, maxLevel: 6 },
      { type: 'PET', percent: 100, level: 1, maxLevel: 1 },
    ],
  },
});

const DAY = 86_400_000;
const time = (date: string) => Date.parse(`${date}+09:00`);
const battle = (index: number, stars: number): LeagueBattle =>
  ({ opponentTag: `#O${index}`, opponentName: `상대${index}`, stars, destructionPercentage: 50 + index, trophies: stars * 10, battleAt: time('2026-12-30T10:00') + index * 60_000 });
/** 30명 중 내(#AAA)가 15위인 토너먼트 */
export const createGroup = (myTrophies = 285): LeagueGroup => ({
  league: TITAN, endAt: Date.now() + 2 * DAY + 3_600_000 * 5 + 30_000, maxBattles: 14, promoteCount: 5, demoteCount: 5,
  members: Array.from({ length: 30 }, (_, index) => ({
    tag: index === 14 ? '#AAA' : `#M${index}`, name: index === 14 ? '홍길동' : `참가자${index + 1}`, clanName: index % 4 ? '우리 클랜' : undefined,
    trophies: index === 14 ? myTrophies : 300 - index, attackCount: 10, defenseCount: 9,
  })),
  attackLogs: Array.from({ length: 12 }, (_, index) => battle(index, index % 4)),
  defenseLogs: [battle(20, 3), { ...battle(21, 0), opponentName: undefined, destructionPercentage: 0 }],
});
export const BATTLE_LOGS: BattleLog[] = [
  { battleType: 'ranked', attack: true, opponentName: '랭크상대', stars: 3, destructionPercentage: 100, durationSeconds: 125, armyShareCode: 'u1x2-s3x4', battleAt: time('2026-12-31T21:30') },
  { battleType: 'legend', attack: false, opponentName: '전설상대', stars: 1, destructionPercentage: 62, battleAt: time('2026-12-30T09:05') },
  { battleType: 'homeVillage', attack: true, opponentName: '일반상대', stars: 2, destructionPercentage: 88, battleAt: time('2026-12-30T08:00') },
];
export const HISTORIES: LeagueHistory[] = Array.from({ length: 12 }, (_, index) => ({
  league: index === 2 ? LEGEND : TITAN, endAt: time('2026-12-28T14:00') - index * 7 * DAY, placement: [3, 97, 50][index % 3], trophies: 400 - index,
  attackCount: 14, defenseCount: 13, maxBattles: 14, promotePercentage: 10, demotePercentage: 10,
}));
