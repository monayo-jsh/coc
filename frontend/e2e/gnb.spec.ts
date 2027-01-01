import { expect, mockApi, test } from './mock';

const home = { 'GET /api/notices/posting': [], 'GET /api/clan/war/period': [] };

test('메뉴는 홈, 클랜원, 명예의전당, 컨텐츠, 클랜 순서이고, 로그인해도 운영 메뉴를 보여 주지 않는다', async ({ page }) => {
  await mockApi(page, home, { authenticated: true });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: '주 메뉴' });
  await expect(nav.locator('.gnb-item')).toHaveText(['홈', '클랜원', '명예의전당', '컨텐츠', '클랜']);
  await expect(nav.getByRole('link', { name: '홈' })).toHaveAttribute('aria-current', 'page');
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
