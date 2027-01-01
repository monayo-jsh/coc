import { expect, mockApi, test } from './mock';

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

  const top = (await tabs.boundingBox())?.y;
  await page.evaluate(() => { document.querySelector<HTMLElement>('.page-body')!.style.minHeight = '3000px'; window.scrollTo(0, 1000); });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1000);
  expect((await tabs.boundingBox())?.y).toBe(top);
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
