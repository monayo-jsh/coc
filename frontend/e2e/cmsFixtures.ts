import type { Handlers } from './mock';

export const NOW = '2027-01-15T12:00:00+09:00';
const at = (date: string) => new Date(`${date}+09:00`).getTime();

const CONTENT = { clanWarYn: 'Y', clanWarLeagueYn: 'N', clanCapitalYn: 'Y', clanWarParallelYn: 'N' };
export const CLANS = [
  { tag: '#CLAN1', name: '아카데미', order: 1, warLeague: { name: 'Crystal League I' }, capitalLeague: { name: 'Master League II' }, clanCapitalPoints: 4321, clanCapital: { tier: 1 }, clanContent: CONTENT },
  { tag: '#CLAN2', name: '아카데미 2.0', order: 2, warLeague: { name: 'Champion League II' }, capitalLeague: { name: 'Gold League I' }, clanCapitalPoints: 2100, clanCapital: { tier: 2 }, clanContent: CONTENT },
];
const clan = (i: number) => ({ tag: CLANS[i].tag, name: CLANS[i].name, order: CLANS[i].order });
const LEAGUES = [{ id: 1, name: 'Master League II', iconUrls: { small: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><circle cx="4.5" cy="4.5" r="4" fill="orange"/></svg>' } }];

const score = (id: number, tag: string, name: string, clanIndex: number | null, attacks: number, resourceLooted: number, start = '2027-01-08T16:00:00') => ({
  id, tag, name, attacks, resourceLooted, clan: clanIndex === null ? undefined : clan(clanIndex),
  seasonStartDate: at(start), seasonEndDate: at(start) + 3 * 86_400_000,
});
export const raidAttackSeason: Handlers = {
  'GET /api/clans': CLANS,
  'GET /api/raid/seasons/current/attacks': [
    score(1, '#AAA', '가람', 0, 5, 21000), score(2, '#BBB', '나래', 1, 3, 9000), score(3, '#CCC', '다온', 0, 6, 15000),
    score(4, '#DDD', '라온', 1, 6, 30000), score(5, '#EEE', '마루', null, 2, 100),
  ],
};
export const raid: Handlers = {
  'GET /api/clans': CLANS,
  'GET /api/leagues': LEAGUES,
  'GET /api/raid/violation/raiders': [score(1, '#AAA', '가람', 0, 5, 1000)],
  'GET /api/raid/#CLAN1/seasons/current': {
    state: 'ongoing', totalAttackLimit: 50, startTime: at('2027-01-15T16:00:00'), endTime: at('2027-01-18T16:00:00'),
    members: [
      { tag: '#AAA', name: '가람', attacks: 4, attackLimit: 5, bonusAttackLimit: 1, capitalResourcesLooted: 12345 },
      { tag: '#BBB', name: '나래', attacks: 6, attackLimit: 5, bonusAttackLimit: 1, capitalResourcesLooted: 25000 },
    ],
  },
};
export const raidScore: Handlers = {
  'GET /api/raid/score': [
    score(1, '#AAA', '가람', 0, 6, 25000), score(2, '#AAA', '가람', 1, 4, 12000, '2027-01-01T16:00:00'), score(3, '#ABB', '가람이', null, 6, 30000),
  ],
};

const missing = (date: string, tag: string, name: string, warType: string, clanIndex: number, necessaryAttackYn = 'Y', warState = 'warEnded') => ({
  clanTag: CLANS[clanIndex].tag, clanName: CLANS[clanIndex].name, clanOrder: clanIndex + 1, warId: clanIndex + 1, warType, warState,
  startTime: at(`${date}T10:00:00`), endTime: at(`${date}T10:00:00`) + 86_400_000, tag, name, necessaryAttackYn,
});
export const missingMember: Handlers = {
  'GET /api/clan/war/missing/attack': [missing('2027-01-10', '#AAA', '가람', 'NONE', 0), missing('2027-01-03', '#AAA', '가람', 'LEAGUE', 1), missing('2027-01-02', '#BBB', '가람이', 'PARALLEL', 0)],
};
export const missingCalendar: Handlers = {
  'GET /api/clan/war/missing/attack/period': [
    missing('2027-01-12', '#AAA', '가람', 'NONE', 0), missing('2027-01-12', '#BBB', '<b>나래</b>', 'NONE', 0), missing('2027-01-12', '#CCC', '다온', 'LEAGUE', 1),
    missing('2027-01-12', '#DDD', '라온', 'NONE', 0, 'N'), missing('2027-01-15', '#EEE', '마루', 'PARALLEL', 1, 'Y', 'inWar'),
  ],
};

const war = (warId: number, clanIndex: number, type: string, date: string) => ({
  warId, type, startTime: at(date), endTime: at(date) + 86_400_000, clanTag: CLANS[clanIndex].tag, clanName: CLANS[clanIndex].name,
  state: 'warCollected', battleType: 'none', teamSize: 15, attacksPerMember: 2,
});
const WARS = [war(11, 0, 'NONE', '2027-01-12T10:00:00'), war(12, 1, 'PARALLEL', '2027-01-12T21:30:00'), war(13, 0, 'LEAGUE', '2027-01-05T09:00:00')];
const participant = (tag: string, name: string, necessaryAttackYn: string, stars: number[]) => ({
  warId: 11, mapPosition: 1, tag, name, necessaryAttackYn,
  attacks: stars.map((star, order) => ({ warId: 11, tag, stars: star, destructionPercentage: 70 + star * 10, duration: 125, order })),
});
export const warCalendar: Handlers = {
  'GET /api/clan/war/period': WARS,
  'GET /api/clan/war/11': { ...WARS[0], members: [participant('#AAA', '가람', 'Y', [3, 2]), participant('#BBB', '나래', 'N', [1]), participant('#CCC', '다온', 'Y', [])] },
  'GET /api/clan/war/12': { ...WARS[1], battleType: 'hardMode', members: [participant('#DDD', '라온', 'Y', [3, 3])] },
};

const record = (tag: string, name: string, clanIndex: number, totalAttackCount: number, totalStars: number, avgDuration: number) => ({
  clanTag: CLANS[clanIndex].tag, clanName: CLANS[clanIndex].name, clanOrder: clanIndex + 1, tag, name, townHallLevel: 17, totalAttackCount, totalStars, avgDuration,
  totalDestructionPercentage: totalStars * 33, threeStars: 2, twoStars: 1, oneStars: 0, zeroStars: 0,
});
const RECORDS = [record('#CCC', '다온', 1, 4, 12, 65), record('#AAA', '가람', 0, 10, 20, 130), record('#BBB', '나래', 0, 4, 10, 605)];
export const statistics: Handlers = { 'GET /api/clan/war/record': RECORDS, 'GET /api/clan/war/league/record': RECORDS.slice(1) };

export const seasons: Handlers = { 'GET /api/season/latest': ['2027-01-25', '2026-12-28'] };
const player = (tag: string, name: string, townHallLevel: number, clanIndex: number | null, warPreference: string) => ({
  tag, name, townHallLevel, warPreference, clan: clanIndex === null ? undefined : clan(clanIndex),
});
export const supports: Handlers = { 'GET /api/players': [player('#CCC', '다온', 15, null, 'out'), player('#BBB', '나래', 16, 1, 'in'), player('#AAA', '가람', 17, 0, 'out')] };

export const competitions: Handlers = {
  'GET /api/clans': CLANS,
  'GET /api/competitions/players': [{ playerTag: '#AAA', name: '가람' }, { playerTag: '#BBB', name: '나래' }],
  'GET /api/competitions/7/participate/#CLAN1/roasters': [{ playerTag: '#AAA' }],
  'GET /api/competitions': [
    { id: 7, name: '겨울 대회', startDate: '2027-01-10', endDate: '2027-02-10', discordUrl: 'https://discord.com/x', roasterSize: 10, bgColor: '#ff0000', participantClans: [{ tag: '#CLAN1', name: '아카데미' }] },
    { id: 8, name: '봄 대회', startDate: '2027-03-01', endDate: '2027-03-31' },
  ],
};

const member = (tag: string, name: string, role: string, trophies: number, clanRank: number, previousClanRank: number) => ({ tag, name, role, trophies, clanRank, previousClanRank, townHallLevel: 17 });
const detail = (i: number) => ({
  ...CLANS[i], joinType: 'inviteOnly', points: 45000, level: 20, labels: [], badgeUrl: LEAGUES[0].iconUrls,
  members: [member('#AAA', '가람', 'leader', 5000, 1, 3), member('#BBB', '나래', 'admin', 5500, 2, 1), member('#ZZZ', '낯선이', 'member', 4000, 3, 0)],
});
export const clanManager: Handlers = {
  'GET /api/clans': CLANS,
  'GET /api/leagues': LEAGUES,
  'GET /api/clans/#CLAN1/external': detail(0),
  'GET /api/clans/#CLAN2/external': detail(1),
  'GET /api/clans/#NEW/external': { ...detail(0), tag: '#NEW', name: '새 클랜' },
  'GET /api/clans/#CLAN1/members/external': detail(0).members,
  'GET /api/players/tags': ['#AAA', '#BBB'],
  'GET /api/players': [player('#BBB', '나래', 16, 0, 'in')],
};

export const schedulers: Handlers = {
  'GET /clan/cms/api/schedulers': {
    slackEnabled: true,
    alerts: [{ title: '클랜전 수집 실패', description: '3회 연속 실패', openedAt: '2027-01-15T10:00:00' }],
    jobs: [
      { id: 'war', title: '클랜전 수집', cycle: '10분마다', frequent: true, result: 'FAILED', startedAt: '2027-01-15T11:50:00', elapsedMillis: 1234, totalCount: 5, failedCount: 2, consecutiveFailures: 3, succeededAt: '2027-01-14T09:00:00', error: '시간 초과' },
      { id: 'raid', title: '습격전 수집', cycle: '매시간', frequent: false },
    ],
  },
  'GET /clan/cms/api/schedulers/war/histories': [{ startedAt: '2027-01-15T11:50:00', elapsedMillis: 1234, totalCount: 5, failedCount: 2, result: 'FAILED', error: '시간 초과' }],
};
export const notices: Handlers = {
  'GET /api/notices': [
    { id: 1, type: 'NOTICE', oneLine: '정기 점검', content: '자세히 https://example.com', postingStartDate: '2027-01-01T00:00:00', postingEndDate: '2027-02-01T00:00:00', timerEnabled: true, isVisible: false },
  ],
};
