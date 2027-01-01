import type { Page } from '@playwright/test';
import { expect, mockApi, test } from './mock';

test.use({ hasTouch: true });

/** 실제 터치 입력으로 화면을 민다 */
async function swipe(page: Page, from: [number, number], to: [number, number]) {
  const client = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: [number, number][]) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
  await send('touchStart', [from]);
  for (let i = 1; i <= 5; i++) await send('touchMove', [[from[0] + ((to[0] - from[0]) * i) / 5, from[1] + ((to[1] - from[1]) * i) / 5]]);
  await send('touchEnd', []);
  await client.detach();
}
const swipeLeft = (page: Page) => swipe(page, [300, 400], [120, 410]);
const swipeRight = (page: Page) => swipe(page, [120, 400], [300, 410]);

test('컨텐츠 화면을 좌우로 밀면 옆 탭으로 옮기고, 양 끝에서는 그대로 있다', async ({ page }) => {
  await mockApi(page, { 'GET /api/clans': [], 'GET /api/leagues': [] });
  await page.goto('/capital/raid');
  const active = page.getByRole('navigation', { name: '컨텐츠 메뉴' }).locator('[aria-current]');
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('습격전');
  await swipeRight(page);
  await expect(active).toHaveText('습격전');
  for (const [tab, title] of [['리그전', '리그전'], ['클랜전', '클랜전'], ['병행', '병행클랜전'], ['클랜게임', '클랜게임']]) {
    await swipeLeft(page);
    await expect(active).toHaveText(tab);
    await expect(heading).toHaveText(title);
  }
  await swipeLeft(page);
  await expect(page).toHaveURL('/clan-game');
  await swipeRight(page);
  await expect(page).toHaveURL('/clan/war?type=parallel');
});

test('확대한 동안에는 밀어도 탭을 옮기지 않고 화면을 움직일 수 있다', async ({ page }) => {
  await mockApi(page, { 'GET /api/clans': [], 'GET /api/leagues': [] });
  await page.goto('/capital/raid');
  const main = page.locator('.gnb-main');
  await expect(main).toHaveCSS('touch-action', 'pan-y pinch-zoom');
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
  await expect(main).toHaveCSS('touch-action', 'auto');
  await swipeLeft(page);
  await expect(page).toHaveURL('/capital/raid');
  await client.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
  await expect(main).toHaveCSS('touch-action', 'pan-y pinch-zoom');
});

test('명예의전당을 좌우로 밀면 탭을 옮기고 위에서부터 보여 준다', async ({ page }) => {
  await mockApi(page, {
    'GET /api/players': [],
    'GET /api/clans': [],
    'GET /api/players/ranking/trophies': Array.from({ length: 50 }, (_, i) => ({ tag: `#${i}`, name: `클랜원${i}`, score: 5000 - i })),
    'GET /api/raid/seasons/current/ranking': Array.from({ length: 50 }, (_, i) => ({ tag: `#${i}`, name: `클랜원${i}`, score: 5000 - i })),
  });
  await page.goto('/hall-of-fame');
  const tabs = page.locator('.tabs');
  await expect(page.locator('[data-tab=personal] .rank-1')).toBeVisible();

  // 위아래로 밀면 스크롤만 한다
  await swipe(page, [200, 600], [230, 200]);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect(tabs.getByLabel('개인')).toBeChecked();

  // 순위의 링크 위에서 밀어도 기록 화면으로 가지 않는다
  await swipeLeft(page);
  await expect(tabs.getByLabel('습격전')).toBeChecked();
  await expect(page.locator('[data-tab=raid] .rank-1')).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page).toHaveURL('/hall-of-fame');
  await swipeRight(page);
  await expect(tabs.getByLabel('개인')).toBeChecked();
});

test('클랜 화면을 좌우로 밀면 컨텐츠별로 거른다', async ({ page }) => {
  const clans = [['#A', '아카데미', 'Y', 'Y'], ['#C', '아카데미 3.0', 'N', 'Y']].map(([tag, name, clanCapitalYn, clanWarLeagueYn], order) =>
    ({ tag, name, order, clanContent: { clanCapitalYn, clanWarLeagueYn, clanWarYn: 'N', clanWarParallelYn: 'N' } }));
  const detail = { level: 1, points: 0, members: [] };
  await mockApi(page, {
    'GET /api/clans': clans, 'GET /api/leagues': [], 'GET /api/players/tags': [],
    'GET /api/clans/#A/external': { ...detail, tag: '#A', name: '아카데미' }, 'GET /api/clans/#C/external': { ...detail, tag: '#C', name: '아카데미 3.0' },
  });
  await page.goto('/clan');
  const names = page.locator('.clan-card .name');
  const filter = page.locator('.content-filter');
  await expect(names).toHaveText(['아카데미', '아카데미 3.0']);
  await swipeRight(page);
  await expect(filter.getByLabel('전체')).toBeChecked();
  await swipeLeft(page);
  await expect(filter.getByLabel('습격전')).toBeChecked();
  await expect(names).toHaveText(['아카데미']);
  await swipeLeft(page);
  await expect(filter.getByLabel('리그전')).toBeChecked();
  await expect(names).toHaveText(['아카데미', '아카데미 3.0']);
  await swipeRight(page);
  await expect(filter.getByLabel('습격전')).toBeChecked();
});
