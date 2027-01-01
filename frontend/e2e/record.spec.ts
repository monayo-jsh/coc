import { expect, mockApi, test } from './mock';

const LEAGUES = ['Legend League I', 'Legend League III', 'Electro League 33', 'Dragon League 30', 'Titan League 25'];
const TAGS = ['#AAA', '#BBB', '#CCC', '#DDD', '#EEE'];
const NAMES = ['가람', '나래', '다온', '라온', '마루'];
const icon = (i: number) => `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><circle cx="4.5" cy="4.5" r="4" fill="hsl(${i * 70},80%,50%)"/></svg>`;

const makeRanking = <T>(make: (i: number) => T) => TAGS.map((tag, i) => ({ tag, name: NAMES[i], townHallLevel: 17, ...make(i) }));

const CLANS = [
  { tag: '#CLAN1', name: '아카데미', order: 1, isMaxWar: true, isOccupy: true, warDescription: '매주 월요일', warLeague: { name: 'Crystal League I' } },
  { tag: '#CLAN2', name: '아카데미 2.0', order: 2, warLeague: { name: 'Champion League II' } },
];
const member = (i: number, clan: number) => ({ tag: TAGS[i], name: NAMES[i], clan: { tag: CLANS[clan].tag, name: CLANS[clan].name } });
const assigned = { seasonDate: '202701', players: [member(1, 0), member(0, 0), member(2, 1)] };

const hallOfFame = {
  'GET /api/players': TAGS.map((tag, i) => ({ tag, name: NAMES[i], league: { id: i, name: LEAGUES[i], iconUrls: { small: icon(i) } } })),
  'GET /api/players/ranking/trophies': makeRanking((i) => ({ score: 5800 - i * 100 })),
  'GET /api/players/ranking/attacks': makeRanking((i) => ({ attackCount: 200, threeStars: [200, 199, 150, 100, 90][i], averageStars: 2.5, averageDestruction: 99.5 - i })),
  'GET /api/raid/seasons/current/ranking': makeRanking((i) => ({ score: 30000 - i * 1000, clanName: '아카데미', attacks: 6, scorePerAttack: 5000 })),
  'GET /api/raid/seasons/average/ranking': [],
  'GET /api/clans': CLANS,
  'GET /api/clan/war/record': makeRanking((i) => ({ clanName: '아카데미', totalStars: [12, 9, 6, 3, 0][i], totalDestructionPercentage: 1200 - i, avgDuration: 125 })),
  'GET /api/clan/war/league/record': makeRanking((i) => ({ clanName: '아카데미', totalStars: 21, avgDuration: 60 + i })),
};

const notices = {
  'GET /api/notices/posting': [
    { id: 1, type: 'NOTICE', oneLine: '정기 점검', postingStartDate: '2026-12-01T00:00:00', postingEndDate: '2099-01-05T10:00:00', timerEnabled: false, isVisible: true },
    { id: 2, type: 'EVENT', oneLine: '<b>새해</b> 이벤트', postingStartDate: '2026-12-01T00:00:00', postingEndDate: '2099-01-05T10:00:00', timerEnabled: true, isVisible: true,
      content: '신청: https://example.com/a?b=1&c=2.\njavascript:alert(1)\n<i>끝</i>' },
  ],
};

const assignedMember = {
  'GET /api/clans': CLANS,
  'GET /api/leagues': [{ id: 10, name: 'Crystal League I' }, { id: 20, name: 'Champion League II' }],
  'GET /clans/league/assigned/members/latest': assigned,
  'GET /clans/assigned/members/latest': assigned,
  'GET /api/clans/#CLAN1/members/external': [{ tag: '#AAA', name: '가람' }],
  'GET /api/clans/#CLAN2/members/external': [{ tag: '#CCC', name: '다온' }],
};

const ranking = (heroName: string, count: number, ...equipments: [string, string, string][]) =>
  ({ heroName, count, totalCount: 30, heroEquipments: equipments.map(([name, koreanName, rarity]) => ({ name, koreanName, rarity })) });
const heroEquipments = {
  'GET /api/clans': CLANS,
  'GET /api/players/ranking/hero/equipments': (url: URL) => (url.searchParams.get('clanTag') === 'all' ? [
    ranking('Barbarian King', 20, ['Giant Gauntlet', '자이언트 건틀릿', 'epic'], ['Earthquake Boots', '지진 장화', 'normal']),
    ranking('Barbarian King', 10, ['Barbarian Puppet', '바바리안 인형', 'normal'], ['Earthquake Boots', '지진 장화', 'normal']),
    ranking('Archer Queen', 15, ['Archer Puppet', '아처 인형', 'normal'], ['Frozen Arrow', '얼음 화살', 'epic']),
    ranking('New Hero', 15, ['New Item', '새 장비', 'epic']),
  ] : [ranking('Archer Queen', 3, ['Archer Puppet', '아처 인형', 'normal'])]),
};

const labLinks = { 'GET /api/lab/links': [{ id: 1, name: '1호 연구소', link: 'https://example.com/lab/1' }, { id: 2, name: '2호 연구소', link: 'https://example.com/lab/2' }] };

const team = (id: number, name: string, trophies: number) => ({
  id, name, trophies,
  members: [0, 1].map((i) => ({ teamId: id, tag: `#T${id}${i}`, name: `${name}${i + 1}`, trophies: trophies / 2, updatedAt: '2026-12-30T09:05:00' })),
});
const dailyRank = (rankingDate: string, teamId: number, teamName: string, rank: number) => ({ rankingDate, teamId, teamName, trophies: 10000, dailyRank: rank });
const teamLegend = {
  'GET /api/event/team/legend/latest': {
    id: 7, name: '팀 전설내기', type: 'TEAM_LEGEND', status: 'FINISH', startDate: '2026-12-01T14:00:00', endDate: '2026-12-28T14:00:00',
    teams: [team(1, '불', 11000), team(2, '물', 11500)],
  },
  'GET /api/event/team/legend/7/daily/ranking': [
    dailyRank('2026-12-02', 1, '불', 1), dailyRank('2026-12-02', 2, '물', 2),
    dailyRank('2026-12-03', 1, '불', 2), dailyRank('2026-12-03', 2, '물', 1),
  ],
};

test.describe('명예의전당', () => {
  test('리그 순위를 시상대와 목록으로 보여 주고 기록 화면으로 연결한다', async ({ page }) => {
    await mockApi(page, hallOfFame);
    await page.goto('/hall-of-fame');
    await expect(page.locator('.podium .rank-1')).toContainText('가람');
    await expect(page.locator('.podium .rank-1')).toContainText('전설 리그 I');
    await expect(page.locator('.rank-list .rank-item')).toHaveCount(2);
    await expect(page.getByRole('link', { name: '라온' })).toHaveAttribute('href', '/player/record?tag=%23DDD');
  });

  test('완파하지 못한 공격이 있으면 100% 로 올림하지 않고, 기록을 누르면 설명이 보인다', async ({ page }) => {
    await mockApi(page, hallOfFame);
    await page.goto('/hall-of-fame');
    await page.getByText('공격', { exact: true }).click();
    await expect(page.locator('.rank-1 .value')).toHaveText('100%');
    await expect(page.locator('.rank-2 .value')).toHaveText('99%');
    await page.locator('.rank-2 .value').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('공격 200회 중 199회 완파')).toBeVisible();
  });

  test('탭을 처음 열 때 조회하고, 고른 달과 클랜으로 다시 조회한다', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-15T12:00:00+09:00'));
    const calls = await mockApi(page, hallOfFame);
    await page.goto('/hall-of-fame');
    await expect(page.locator('.rank-1')).toBeVisible();
    expect(calls.some(({ path }) => path === '/api/clan/war/record')).toBe(false);

    await page.locator('.tabs').getByText('클랜전', { exact: true }).click();
    const war = page.locator('[data-tab=war]');
    await expect(war.locator('.rank-1')).toContainText('★ 12');
    await expect(war.getByText('마루')).toHaveCount(0); // 별이 없으면 순위에서 뺀다
    await war.getByText('2026년 12월').click();
    await war.getByText('아카데미 2.0').click();
    await expect.poll(() => calls.at(-1)?.search).toBe(`?month=${Date.parse('2026-12-01T00:00:00+09:00')}&clanTag=#CLAN2`);

    await page.locator('.tabs').getByText('개인', { exact: true }).click();
    await page.locator('.tabs').getByText('클랜전', { exact: true }).click();
    await expect(war.getByRole('radio', { name: '2026년 12월' })).toBeChecked();
  });

  test('리그전은 모두 완파한 클랜원만 조회한다', async ({ page }) => {
    const calls = await mockApi(page, hallOfFame);
    await page.goto('/hall-of-fame');
    await page.locator('.tabs').getByText('리그전', { exact: true }).click();
    await expect(page.locator('[data-tab=league] .rank-1')).toContainText('1분 00초');
    expect(calls.find(({ path }) => path === '/api/clan/war/league/record')?.search).toContain('type=ALL&isPerfect=true');
  });

  test('기록이 없는 것과 조회 실패를 구분한다', async ({ page }) => {
    const { 'GET /api/raid/seasons/current/ranking': _, ...handlers } = hallOfFame;
    await mockApi(page, handlers);
    await page.goto('/hall-of-fame');
    await page.locator('.tabs').getByText('습격전', { exact: true }).click();
    await expect(page.locator('[data-tab=raid]').getByRole('alert')).toContainText('불러오지 못했습니다');
    await page.getByText('3주 평균').click();
    await expect(page.getByText('아직 집계할 시즌이 부족합니다')).toBeVisible();
  });
});

test.describe('공지사항', () => {
  test('주소의 공지를 펼치고 http 주소만 링크로 만든다', async ({ page }) => {
    await mockApi(page, notices);
    await page.goto('/notice?id=2');
    const detail = page.locator('.detail');
    await expect(detail.getByRole('link')).toHaveCount(1);
    await expect(detail.getByRole('link')).toHaveAttribute('href', 'https://example.com/a?b=1&c=2');
    await expect(detail).toContainText('<i>끝</i>'); // 태그는 글자 그대로 보인다
    await page.getByText('이벤트', { exact: false }).last().click();
    await expect(detail).toHaveCount(0);
  });

  test('초가 0 이 되어도 타이머가 사라지지 않고, 끝나면 사라진다', async ({ page }) => {
    await page.clock.install({ time: new Date('2099-01-05T09:58:30+09:00') });
    await mockApi(page, notices);
    await page.goto('/notice');
    await expect(page.locator('.timer')).toContainText('남음');
    await page.clock.pauseAt(new Date('2099-01-05T09:59:00.500+09:00'));
    await expect(page.locator('.timer')).toHaveText(/\((59초|0분 59초|1분 0초) 남음\)/);
    await page.clock.runFor(60_000);
    await expect(page.locator('.timer')).toHaveText('');
  });

  test('조회 실패를 알린다', async ({ page }) => {
    await mockApi(page, {});
    await page.goto('/notice');
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
  });
});

test.describe('배정표', () => {
  const joined = (name: string) => `tr:has-text("${name}")`;

  test('리그전은 높은 리그부터 보여 주고 가입하지 않은 계정을 강조한다', async ({ page }) => {
    await mockApi(page, assignedMember);
    await page.goto('/assigned-member?view=league');
    await expect(page.locator('.assigned-label')).toHaveText('2027년 01월리그전배정표');
    await expect(page.locator('.clan-name')).toHaveText(['아카데미 2.0', '아카데미']);
    await expect(page.locator(joined('나래'))).toHaveClass(/bg-crimson/);
    await expect(page.locator(joined('가람'))).not.toHaveClass(/bg-crimson/);
  });

  test('클랜전은 클랜 순서대로 보여 준다', async ({ page }) => {
    const calls = await mockApi(page, assignedMember);
    await page.goto('/assigned-member?view=none');
    await expect(page.locator('.clan-name')).toHaveText(['아카데미', '아카데미 2.0']);
    await expect(page.locator('table').first()).toContainText('맥스쟁');
    expect(calls.some(({ path }) => path === '/clans/assigned/members/latest')).toBe(true);
  });

  test('클랜원 조회에 실패하면 미가입으로 강조하지 않는다', async ({ page }) => {
    const { 'GET /api/clans/#CLAN1/members/external': _, ...handlers } = assignedMember;
    await mockApi(page, handlers);
    await page.goto('/assigned-member?view=league');
    await expect(page.getByRole('alert')).toHaveText('가입 여부를 확인하지 못했습니다');
    await expect(page.locator('.bg-crimson')).toHaveCount(0);
  });

  test('배정 조회 실패를 알린다', async ({ page }) => {
    const { 'GET /clans/league/assigned/members/latest': _, ...handlers } = assignedMember;
    await mockApi(page, handlers);
    await page.goto('/assigned-member?view=league');
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
  });
});

test.describe('영웅 장비', () => {
  test('영웅별 장비 조합을 보여 주고 클랜을 고르면 다시 조회한다', async ({ page }) => {
    const calls = await mockApi(page, heroEquipments);
    await page.goto('/hero/equipments');
    const king = page.locator('.hero-wrapper.barbarian_king');
    await expect(king.locator('.row')).toHaveCount(2);
    await expect(king.locator('.row').first()).toContainText('(66.67 %)');
    await king.locator('.giant_gauntlet').hover();
    await expect(page.getByText('자이언트 건틀릿')).toBeVisible();

    await page.getByText('아카데미', { exact: true }).click();
    await expect(king.locator('.row')).toHaveCount(0);
    await expect(page.locator('.hero-wrapper.archer_queen')).toContainText('(10.00 %)');
    expect(calls.at(-1)?.search).toBe('?clanTag=#CLAN1');
  });

  test('조회 실패를 알린다', async ({ page }) => {
    await mockApi(page, { 'GET /api/clans': CLANS });
    await page.goto('/hero/equipments');
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
  });
});

test.describe('연구소 링크', () => {
  test('연구소로 연결한다', async ({ page }) => {
    await mockApi(page, labLinks);
    await page.goto('/lab/links');
    await expect(page.getByRole('link', { name: '1호 연구소' })).toHaveAttribute('href', 'https://example.com/lab/1');
    await expect(page.getByRole('link', { name: '2호 연구소' })).toBeVisible();
  });

  test('조회 실패를 알린다', async ({ page }) => {
    await mockApi(page, {});
    await page.goto('/lab/links');
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
  });
});

test.describe('팀 전설내기', () => {
  test('트로피가 많은 팀부터 격차와 함께 보여 주고, 다른 화면에 다녀와도 그래프를 다시 그린다', async ({ page }) => {
    await mockApi(page, { ...teamLegend, ...hallOfFame });
    await page.goto('/event/team/legend');
    await expect(page.locator('.rankings tbody .name')).toHaveText(['물', '불']);
    await expect(page.locator('.chip.difference')).toHaveText(['500', '500']);
    await expect(page.locator('.team-detail').first()).toContainText('12/30 09:05');
    await expect(page.locator('#daily-ranking')).toBeVisible();

    await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '명예의전당' }).click();
    await expect(page.locator('.podium .rank-1')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#daily-ranking')).toBeVisible();
  });

  test('이벤트가 없으면 서버가 알려 준 이유를 보여 준다', async ({ page }) => {
    await mockApi(page, {});
    await page.route('**/api/event/team/legend/latest', (route) => route.fulfill({ status: 404, body: '등록된 팀 전설내기 없음' }));
    await page.goto('/event/team/legend');
    await expect(page.getByRole('alert')).toContainText('등록된 팀 전설내기 없음');
  });
});
