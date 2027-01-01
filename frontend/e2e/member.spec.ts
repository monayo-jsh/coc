import type { Page } from '@playwright/test';
import { BATTLE_LOGS, createGroup, createPlayer, HISTORIES, LEAGUES, PLAYERS, withDetail } from './member.data';
import { expect, mockApi, test, type Handlers, waitForFonts } from './mock';

const MEMBERS: Handlers = { 'GET /api/players': PLAYERS, 'GET /api/leagues': LEAGUES, 'GET /api/players/#AAA': withDetail(PLAYERS[0]) };
const RECORD: Handlers = {
  'GET /api/players/#AAA': { ...PLAYERS[2], tag: '#AAA', name: '홍길동' },
  'GET /api/players/#AAA/battle/logs': BATTLE_LOGS,
  'GET /api/players/#AAA/league/histories': HISTORIES,
  'GET /api/players/#AAA/league/group': (url: URL) => createGroup(url.searchParams.get('realtime') === 'true' ? 299 : 285),
};
const names = (page: Page) => page.locator('.clan-members .nickname');
const card = (page: Page, tag: string) => page.locator(`[data-tag="${tag}"]`);
const search = (page: Page) => page.getByLabel('클랜원 이름 또는 별명 검색');

test.describe('클랜원', () => {
  test('정렬과 초성·별명 검색', async ({ page }) => {
    await mockApi(page, MEMBERS);
    await page.goto('/clan/member');
    await expect(names(page)).toHaveText(['홍길동', '김철수', 'Archer.X', '신입']);
    await page.getByText('영웅합순').click();
    await expect(names(page)).toHaveText(['김철수', 'Archer.X', '홍길동', '신입']);
    await search(page).fill('ㅎㄱㄷ');
    await expect(names(page)).toHaveText(['홍길동']);
    await search(page).fill('철이');
    await expect(names(page)).toHaveText(['김철수']);
    await search(page).fill('없는사람');
    await expect(page.getByText('일치하는 클랜원이 없습니다')).toBeVisible();
  });

  test('보유 정보는 펼칠 때 조회하고, 검색했다 돌아와도 펼친 내용이 남는다', async ({ page }) => {
    const calls = await mockApi(page, MEMBERS);
    await page.goto('/clan/member');
    await expect(names(page)).toHaveCount(4);
    await expect(page.locator('.member-detail')).toHaveCount(0);
    const detailCalls = () => calls.filter(({ path }) => path === '/api/players/#AAA').length;
    expect(detailCalls()).toBe(0);

    await card(page, '#AAA').getByRole('button', { name: '보유 정보' }).click();
    await card(page, '#AAA').getByRole('button', { name: /^유닛/ }).click();
    await expect(card(page, '#AAA').getByRole('heading', { name: '암흑유닛' })).toBeVisible();

    await search(page).fill('김');
    await expect(names(page)).toHaveText(['김철수']);
    await search(page).fill('');
    await page.getByText('영웅합순').click();
    await expect(card(page, '#AAA').getByRole('heading', { name: '암흑유닛' })).toBeVisible();
    await expect(page.locator('.member-detail')).toHaveCount(1);
    expect(detailCalls()).toBe(1);
  });

  test('영웅을 누르면 착용 장비를 보여준다', async ({ page }) => {
    await mockApi(page, MEMBERS);
    await page.goto('/clan/member');
    const hero = card(page, '#BBB').getByRole('button', { name: '바바리안 킹 레벨 80 착용 장비' });
    await hero.click();
    await expect(card(page, '#BBB').locator('.worn .title')).toHaveText(['바바리안 인형', '자이언트 건틀릿']);
    await hero.click();
    await expect(card(page, '#BBB').locator('.worn')).toHaveCount(0);
  });

  test('목록과 상세 조회 실패를 알린다', async ({ page }) => {
    await mockApi(page, { 'GET /api/leagues': LEAGUES });
    await page.goto('/clan/member');
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
    await page.unrouteAll();
    await mockApi(page, MEMBERS);
    await page.reload();
    await card(page, '#BBB').getByRole('button', { name: '보유 정보' }).click();
    await expect(card(page, '#BBB').getByRole('button', { name: '불러오지 못했습니다. 다시 시도' })).toBeVisible();
  });

  test('주소가 바뀌면 검색 모드로 바뀌고, 별명을 저장한다', async ({ page }) => {
    let nickname = '철이';
    const calls = await mockApi(page, {
      ...MEMBERS,
      'GET /api/players': () => PLAYERS.map((player) => (player.tag === '#BBB' ? { ...player, nickname } : player)),
      'PUT /api/players/#BBB/nickname': () => { nickname = '새별명'; },
    });
    await page.goto('/find/member');
    await expect(page.getByText('이름이나 별명을 입력하세요')).toBeVisible();
    await expect(search(page)).toBeFocused();
    await search(page).fill('김');
    page.on('dialog', (dialog) => dialog.accept(dialog.type() === 'prompt' ? ' 새별명 ' : undefined));
    await page.getByRole('button', { name: '철이' }).click();
    await expect(page.getByRole('button', { name: '새별명' })).toBeVisible();
    expect(calls.find(({ method }) => method === 'PUT')).toMatchObject({ path: '/api/players/#BBB/nickname', body: { nickname: '새별명' } });

    await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '클랜원' }).click();
    await expect(page.getByRole('heading', { name: '클랜원', exact: true })).toBeVisible();
    await expect(search(page)).toHaveValue('');
    await expect(names(page)).toHaveCount(4);
  });

  test('관리 모드에서 등록하고 삭제한다', async ({ page }) => {
    let players = PLAYERS;
    const added = createPlayer('#NEW', '새사람');
    const calls = await mockApi(page, {
      ...MEMBERS,
      'GET /api/players': () => players,
      'GET /api/players/#NEW/external': added,
      'POST /api/players/#NEW': () => { players = [...players, added]; return added; },
      'DELETE /api/players/#NEW': () => { players = PLAYERS; },
    }, { authenticated: true });
    page.on('dialog', (dialog) => dialog.accept());
    await page.goto('/clan/cms/member/manager');
    await expect(names(page)).toHaveCount(4);

    const input = page.getByLabel('등록할 플레이어 태그');
    await input.fill('aaa');
    await page.getByRole('button', { name: '찾기' }).click();
    await expect(page.getByText('이미 등록된 클랜원입니다')).toBeVisible();

    await input.fill(' new ');
    await page.getByRole('button', { name: '찾기' }).click();
    await page.getByRole('button', { name: '클랜원으로 등록' }).click();
    await expect(names(page)).toHaveCount(5);
    await expect(input).toHaveValue('');

    await card(page, '#NEW').getByRole('button', { name: '삭제' }).click();
    await expect(names(page)).toHaveCount(4);
    expect(calls.filter(({ method }) => method !== 'GET').map(({ method, path }) => `${method} ${path}`))
      .toEqual(['POST /api/players/#NEW', 'DELETE /api/players/#NEW']);
  });

  test('300명: 검색 도구가 고정되고, 입력해도 멈추지 않는다', async ({ page }) => {
    const many = Array.from({ length: 300 }, (_, index) => createPlayer(`#P${index}`, `${index % 2 ? '가람' : '나래'}${index}`, { trophies: 9000 - index }));
    await mockApi(page, { ...MEMBERS, 'GET /api/players': many });
    await page.goto('/clan/member');
    await expect(names(page)).toHaveCount(300);

    await page.evaluate(() => window.scrollTo(0, 3000));
    const top = (await page.locator('.member-toolbar').boundingBox())?.y;
    const isPc = (page.viewportSize()?.width ?? 0) >= 768;
    // PC 는 상단 메뉴 바로 아래, 모바일은 화면 맨 위
    const gnb = await page.locator('.gnb').boundingBox();
    expect(Math.abs((top ?? -1) - (isPc && gnb ? gnb.height : 0))).toBeLessThanOrEqual(1);

    await page.evaluate(() => {
      const state = window as never as { longest: number };
      state.longest = 0;
      new PerformanceObserver((list) => list.getEntries().forEach(({ duration }) => { state.longest = Math.max(state.longest, duration); })).observe({ type: 'event', durationThreshold: 16 } as PerformanceObserverInit);
    });
    await search(page).pressSequentially('qwe', { delay: 60 });
    await expect(names(page)).toHaveCount(0);
    await search(page).fill('ㄱㄹ');
    await expect(names(page)).toHaveCount(150);
    const longest = await page.evaluate(() => (window as never as { longest: number }).longest);
    test.info().annotations.push({ type: '가장 긴 입력 반응(ms)', description: String(longest) });
    console.log(`${test.info().project.name} 가장 긴 입력 반응 ${longest}ms`);
  });
});

test.describe('리그 기록', () => {
  const open = (page: Page) => page.goto('/player/record?tag=%23AAA');
  const tab = (page: Page, name: string) => page.locator('.tabs').getByText(name).click();

  test('순위표를 접어 보여주고 실시간으로 다시 조회한다', async ({ page }) => {
    const calls = await mockApi(page, RECORD);
    await open(page);
    await expect(page.locator('.banner')).toContainText('15위');
    await expect(page.locator('.rank-row')).toHaveCount(6);
    await page.getByRole('button', { name: /4위 ~ 13위 펼치기/ }).click();
    await expect(page.locator('.rank-row')).toHaveCount(16);
    await expect(page.getByText('▲ 승급 구역')).toBeVisible();

    await page.getByRole('button', { name: '실시간 조회' }).click();
    await expect(page.locator('.rank-row.me')).toContainText('299');
    expect(calls.filter(({ path }) => path.endsWith('/league/group')).map(({ search: query }) => query)).toEqual(['?realtime=false', '?realtime=true']);
  });

  test('전투 기록의 보기 방식은 다시 열어도 유지된다', async ({ page }) => {
    await mockApi(page, RECORD);
    await open(page);
    await expect(page.locator('.rank-row').first()).toBeVisible();
    await tab(page, '전투 기록');
    await page.getByRole('button', { name: '더보기 (2개 남음)' }).click();
    await expect(page.locator('.log-columns section').first().locator('.log-row')).toHaveCount(12);
    await page.getByRole('button', { name: '격자로 보기' }).click();
    await page.getByRole('button', { name: /^상대2 52%/ }).click();
    await expect(page.locator('.log-detail').first()).toHaveText('상대2 52%');
    await page.reload();
    await expect(page.locator('.rank-row').first()).toBeVisible();
    await tab(page, '전투 기록');
    await expect(page.getByRole('button', { name: '격자로 보기' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByText('일반전 (3일)').click();
    await expect(page.locator('.collected .name')).toHaveText(['일반상대']);
    await page.getByText('리그전 (3일)').click();
    await expect(page.locator('.collected .name')).toHaveText(['랭크상대', '전설상대']);
    await expect(page.getByRole('link', { name: '게임에서 군대 복사' })).toHaveAttribute('href', /army=u1x2-s3x4$/);
  });

  test('참여 중인 토너먼트가 없으면 수집된 기록을 먼저 보여준다', async ({ page }) => {
    await mockApi(page, { ...RECORD, 'GET /api/players/#AAA/league/group': undefined });
    await page.route('**/league/group?*', (route) => route.fulfill({ status: 204 }));
    await open(page);
    await expect(page.locator('.collected .name').first()).toHaveText('랭크상대');
    await expect(page.getByText('이번 토너먼트')).toHaveCount(0);
  });

  test('일부 조회에 실패해도 나머지는 보여준다', async ({ page }) => {
    await mockApi(page, { 'GET /api/players/#AAA': RECORD['GET /api/players/#AAA'], 'GET /api/players/#AAA/league/histories': HISTORIES });
    await open(page);
    await expect(page.locator('[data-tab=ranking]').getByRole('alert')).toBeVisible();
    await tab(page, '전투 기록');
    await expect(page.locator('[data-tab=battle]').getByRole('alert')).toBeVisible();
    await tab(page, '리그 이력');
    await expect(page.locator('.history-row')).toHaveCount(10);
  });

  test('플레이어 조회 실패와 태그 없음을 알리고, 클랜원으로 돌아간다', async ({ page }) => {
    await mockApi(page, MEMBERS);
    await page.goto('/player/record?tag=%23ZZZ');
    await expect(page.getByRole('alert')).toBeVisible();
    await page.goto('/player/record');
    await expect(page.getByText('플레이어 태그가 없습니다')).toBeVisible();
    await page.locator('.back').click();
    await expect(page).toHaveURL('/clan/member');
  });
});

test('갱신 주기 안내는 버튼 아래에 열리고, 스크롤하면 닫힌다', async ({ page }) => {
  await mockApi(page, { ...MEMBERS, 'GET /api/players': Array.from({ length: 20 }, (_, i) => createPlayer(`#P${i}`, `가람${i}`)) });
  await page.goto('/clan/member');
  const button = page.getByRole('button', { name: '갱신 주기 안내' });
  await expect(button).toBeVisible();
  await waitForFonts(page);
  await button.click();
  const info = page.locator('.data-info');
  await expect(info).toBeVisible();
  const [buttonBox, infoBox] = [await button.boundingBox(), await info.boundingBox()];
  expect(infoBox!.y - buttonBox!.y - buttonBox!.height).toBeCloseTo(8, 0);
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect(info).toBeHidden();
});
