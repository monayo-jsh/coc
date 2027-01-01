import { expect, mockApi, test } from './mock';

const HOUR = 3_600_000;
const NOW = new Date('2027-01-02T12:00:00+09:00').getTime(); // 습격전이 열려 있는 토요일
const war = (warId: number, type: string, clanName: string, teamSize: number, startsIn: number) => {
  const startTime = NOW + startsIn * HOUR + 60_000;
  return { warId, type, clanName, teamSize, startTime, endTime: startTime + 24 * HOUR, state: 'inWar', attacksPerMember: 2 };
};
const open = (wars: unknown[]) => ({ 'GET /api/notices/posting': [], 'GET /api/clan/war/period': wars });

test.describe('홈', () => {
  test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

  test('전쟁 중인 클랜을 한 줄씩 보여 주고 종류에 맞는 화면으로 연결한다', async ({ page }) => {
    await mockApi(page, open([
      war(1, 'LEAGUE', '아카데미 2.0', 15, 12), // 준비 중인 다음 라운드
      war(2, 'LEAGUE', '아카데미 2.0', 15, -12),
      war(3, 'PARALLEL', 'Academe', 35, 4),
      war(4, 'NONE', '아카데미 3.0', 30, -3),
      war(5, 'NONE', '아카데미', 45, -21),
      war(6, 'NONE', '끝난 클랜', 10, -30),
    ]));
    await page.goto('/');
    await expect(page.getByRole('heading', { name: '진행 중인 컨텐츠' })).toBeVisible();
    const rows = page.locator('.status');
    await expect(rows).toHaveText([
      '습격전1월 1일 ~ 1월 4일2일 4시간 남음', '리그전15 vs 15아카데미 2.012시간 1분 남음',
      '클랜전45 vs 45아카데미3시간 1분 남음', '클랜전30 vs 30아카데미 3.021시간 1분 남음',
      '병행35 vs 35Academe4시간 1분 후 시작',
    ]);
    await page.evaluate(() => document.fonts.ready);
    const nameLefts = await page.locator('.size + .summary').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left));
    expect(new Set(nameLefts).size).toBe(1);
    await rows.nth(4).click();
    await expect(page).toHaveURL('/clan/war?type=parallel');
    await page.goBack();
    await rows.nth(1).click();
    await expect(page).toHaveURL('/clan/league/new');
  });

  test('좁은 휴대폰에서도 클랜명이 잘리지 않는다', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await mockApi(page, open([war(1, 'LEAGUE', '아카데미 2.0', 50, 23.85)]));
    await page.goto('/');
    const row = page.locator('.status').last();
    await expect(row).toContainText('23시간 52분 후 시작');
    await page.evaluate(() => document.fonts.ready);
    expect(await row.locator('.summary').evaluate((item) => item.scrollWidth - item.clientWidth)).toBe(0);
  });

  test('리그전 상대를 검색 중인 클랜을 먼저 보여 준다', async ({ page }) => {
    const matching = { 'GET /api/clan/war/league/matching': [{ tag: '#A', name: '아카데미' }, { tag: '#C', name: '아카데미 3.0' }] };
    await mockApi(page, { ...open([war(3, 'PARALLEL', 'Academe', 35, 4)]), ...matching });
    await page.goto('/');
    const rows = page.locator('.status');
    await expect(rows).toHaveText([/^습격전/, '리그전아카데미상대 검색 중', '리그전아카데미 3.0상대 검색 중', '병행35 vs 35Academe4시간 1분 후 시작']);
    await rows.nth(1).click();
    await expect(page).toHaveURL('/clan/league/new');

    await mockApi(page, { ...open([]), ...matching });
    await page.goto('/');
    await expect(rows).toHaveText([/^습격전/, '리그전아카데미상대 검색 중', '리그전아카데미 3.0상대 검색 중']);
  });

  test('전쟁이 없으면 없다고 알린다', async ({ page }) => {
    await mockApi(page, open([war(1, 'NONE', '끝난 클랜', 10, -30)]));
    await page.goto('/');
    await expect(page.locator('.status').last()).toHaveText('클랜전진행 중인 전쟁 없음');
  });
});
