import { expect, mockApi, test, waitForFonts } from './mock';

const home = { 'GET /api/notices/posting': [], 'GET /api/clan/war/period': [] };

test('메뉴는 홈, 클랜원, 명예의전당, 컨텐츠, 클랜 순서이고, 로그인해도 운영 메뉴를 보여 주지 않는다', async ({ page }) => {
  await mockApi(page, home, { authenticated: true });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: '주 메뉴' });
  await expect(nav.locator('.gnb-item')).toHaveText(['홈', '클랜원', '명예의전당', '컨텐츠', '클랜']);
  await expect(nav.getByRole('link', { name: '홈' })).toHaveAttribute('aria-current', 'page');
});

test('컨텐츠 탭은 홈과 같은 순서로 같은 너비이고, 스크롤해도 위에 고정된다', async ({ page }) => {
  await mockApi(page, {});
  await page.goto('/clan-game');
  const tabs = page.getByRole('navigation', { name: '컨텐츠 메뉴' });
  await expect(tabs.getByRole('link')).toHaveText(['습격전', '리그전', '클랜전', '병행', '클랜게임']);
  await expect(tabs.getByRole('link', { name: '클랜게임' })).toHaveAttribute('aria-current', 'page');
  const widths = await tabs.getByRole('link').evaluateAll((links) => links.map((link) => link.getBoundingClientRect().width));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);

  await expect(page.getByRole('alert')).toBeVisible(); // 조회가 끝나 본문 높이가 더 바뀌지 않는다
  await waitForFonts(page);
  const top = (await tabs.boundingBox())?.y;
  await page.evaluate(() => { document.querySelector<HTMLElement>('.page-body')!.style.minHeight = '3000px'; window.scrollTo(0, 1000); });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1000);
  expect((await tabs.boundingBox())?.y).toBe(top);
});

test('컨텐츠를 누르면 리그전 기간에는 리그전을, 아니면 클랜전을 먼저 연다', async ({ page }) => {
  const HOUR = 3_600_000;
  const now = Date.parse('2027-01-02T12:00:00+09:00');
  await page.clock.setFixedTime(now);
  const war = (type: string, startsIn: number) =>
    ({ warId: startsIn, type, clanName: '아카데미', teamSize: 15, startTime: now + startsIn * HOUR, endTime: now + (startsIn + 24) * HOUR });
  const content = page.getByRole('navigation', { name: '주 메뉴' }).locator('.gnb-item', { hasText: '컨텐츠' });

  for (const [wars, url, matching = []] of [
    [[war('NONE', -3), war('LEAGUE', -12)], '/clan/league/new'],
    [[war('LEAGUE', 12)], '/clan/league/new'], // 첫 라운드 준비 중
    [[war('NONE', -3), war('LEAGUE', -30)], '/clan/war?type=none'], // 끝난 리그전
    [[war('NONE', -3)], '/clan/league/new', [{ tag: '#A', name: '아카데미' }]], // 상대 검색 중
  ] as const) {
    await mockApi(page, { ...home, 'GET /api/clans': [], 'GET /api/leagues': [], 'GET /api/clan/war/period': wars, 'GET /api/clan/war/league/matching': matching });
    await page.goto('/');
    await expect(content).toHaveAttribute('href', url);
    await content.click();
    await expect(page).toHaveURL(url);
    await expect(content).toHaveAttribute('aria-current', 'true');
  }
});

test('메뉴를 눌러도 새로고침하지 않는다', async ({ page }) => {
  await mockApi(page, home);
  await page.goto('/');
  await page.evaluate(() => { (window as never as { kept: boolean }).kept = true; });
  await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '명예의전당' }).click();
  await expect(page).toHaveURL('/hall-of-fame');
  expect(await page.evaluate(() => (window as never as { kept?: boolean }).kept)).toBe(true);
});

test('주소를 바로 열어 서버가 로그인 화면으로 보낸 경우에도 원래 화면으로 돌아온다', async ({ page }) => {
  await mockApi(page, { 'GET /clan/cms/api/schedulers': { slackEnabled: false, alerts: [], jobs: [] } }, { authenticated: true });
  await page.route('**/clan/cms/login', (route) => (
    route.request().method() === 'POST' ? route.fulfill({ status: 204, headers: { Location: '/clan/cms/scheduler' } }) : route.fallback()));
  await page.goto('/clan/cms/login');
  await page.getByLabel('아이디').fill('admin');
  await page.getByLabel('비밀번호').fill('password');
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page).toHaveURL('/clan/cms/scheduler');
});

test('로그인하지 않고 운영 화면을 열면 로그인 뒤 보던 화면으로 돌아온다', async ({ page }) => {
  await mockApi(page, { 'GET /clan/cms/api/schedulers': { slackEnabled: false, alerts: [], jobs: [] } });
  await page.route('**/clan/cms/login', (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 204 }) : route.fallback()));
  await page.goto('/clan/cms/scheduler');
  await expect(page).toHaveURL('/clan/cms/login');
  await page.getByLabel('아이디').fill('admin');
  await page.getByLabel('비밀번호').fill('password');
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page).toHaveURL('/clan/cms/scheduler');
});

test('로그인 화면은 테두리 없이 화면 가운데에 놓인다', async ({ page }) => {
  await mockApi(page, {});
  await page.goto('/clan/cms/login');
  const form = page.locator('form.login');
  await expect(form).toBeVisible();
  await expect(form).toHaveCSS('border-top-width', '0px');
  await expect.poll(async () => {
    const box = (await form.boundingBox())!;
    // PC 는 스크롤바 자리를 비워 두므로 그만큼 뺀 너비를 기준으로 한다
    const { width, height } = await page.evaluate(() => ({ width: document.body.clientWidth, height: innerHeight }));
    return Math.max(Math.abs(box.x + box.width / 2 - width / 2), Math.abs(box.y + box.height / 2 - height / 2));
  }).toBeLessThanOrEqual(1);
});
