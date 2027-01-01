import { expect, mockApi, test, type Handlers } from './mock';
import { clans, handlers, leagueGroup, NOW, war } from './war.fixtures';

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));
const without = (...keys: string[]): Handlers => Object.fromEntries(Object.entries(handlers).filter(([key]) => !keys.includes(key)));

test.describe('클랜전', () => {
  test('상태별로 카드를 보여 주고, 전쟁이 없는 클랜은 한 줄로 보여 준다', async ({ page }) => {
    const calls = await mockApi(page, handlers);
    await page.goto('/clan/war');
    const card = page.locator('.war-card[data-tag="#AAA"]');
    await expect(card).toContainText('9시간 22분 남음');
    await expect(card.locator('.score-value.win')).toContainText('★ 6');
    await expect(card.locator('.compare-row').filter({ hasText: '남은 홀' })).toHaveText('2남은 홀3');
    await expect(page.locator('.war-card[data-tag="#BBB"]')).toContainText('3시간 0분 후 시작');
    await expect(page.locator('.idle-clan')).toHaveText('세번째전쟁 중이 아님');
    expect(calls.find(({ path }) => path === '/api/clans')?.search).toBe('?type=none');
    expect(calls.find(({ path }) => path.endsWith('/participants'))?.search).toContain('necessaryAttackYn=N');
  });

  test('공격과 방어를 번호순으로 보여 준다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan/war');
    const card = page.locator('.war-card[data-tag="#AAA"]');
    await card.getByRole('button', { name: '세부 정보' }).click();
    await expect(card.locator('.member-title .name')).toHaveText(['아카데미 1번', '아카데미 2번', '아카데미 3번']);
    await expect(card.locator('.war-member').nth(1)).toContainText('공격 2사용 안 함');
    await card.getByText('방어', { exact: true }).click();
    await expect(card.locator('.war-member').first()).toContainText('3별 막음 2/2');
    await expect(card.locator('.war-member').first()).toContainText('1. 상대 클랜 1번77%');
    await card.getByText('적 팀', { exact: true }).click();
    await expect(card.locator('.war-member').first()).toContainText('3별 막음 0/1');
  });

  test('먼저 도착한 클랜부터 보여 주고, 나머지가 도착해도 펼친 카드를 유지한다', async ({ page }) => {
    await mockApi(page, handlers);
    let release = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route('**/clans/%23AAA/current/war', async (route) => { await gate; await route.fallback(); });
    await page.goto('/clan/war');
    const card = page.locator('.war-card[data-tag="#BBB"]');
    await card.getByRole('button', { name: '세부 정보' }).click();
    await card.getByText('적 팀', { exact: true }).click();
    await expect(page.locator('.clan-state', { hasText: '불러오는 중' })).toHaveCount(1);
    release();
    await expect(page.locator('.war-card')).toHaveCount(2);
    await expect(page.locator('.war-card').first()).toHaveAttribute('data-tag', '#AAA'); // 전쟁 중인 클랜이 앞으로 온다
    await expect(card.locator('.member-title .name').first()).toHaveText('상대 클랜 1번');
  });

  test('남은 공격에 강참과 남은 횟수를 표시한다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan/war');
    await page.getByText('남은 공격', { exact: true }).click();
    const missing = page.locator('.missing');
    await expect(missing.locator('h2')).toContainText('아카데미 2명');
    await expect(missing.locator('.member-title')).toHaveText(['2아카데미 2번1회 남음', '3아카데미 3번강참2회 남음']);
  });

  test('새로고침은 그 클랜만 다시 조회한다', async ({ page }) => {
    let count = 0;
    const calls = await mockApi(page, {
      ...handlers, 'GET /clans/#AAA/current/war': () => war('#AAA', '아카데미', count++ ? 'warEnded' : 'inWar'),
    });
    await page.goto('/clan/war');
    const card = page.locator('.war-card[data-tag="#AAA"]');
    await expect(card).toContainText('전쟁 중');
    const before = calls.filter(({ path }) => path === '/clans/#BBB/current/war').length;
    await card.getByRole('button', { name: '새로고침' }).click();
    await expect(card).toContainText('전쟁 종료');
    expect(calls.filter(({ path }) => path === '/clans/#BBB/current/war')).toHaveLength(before);
  });

  test('새로고침에 실패하면 보던 카드를 남기고 다시 시도할 수 있다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan/war');
    const card = page.locator('.war-card[data-tag="#AAA"]');
    await expect(card).toContainText('전쟁 중');
    await page.route(/current\/war$/, (route) => route.fulfill({ status: 500 }));
    const button = card.getByRole('button', { name: '새로고침' });
    await button.click();
    await expect(page.getByRole('status')).toHaveText('새로고침하지 못했습니다');
    await expect(card).toContainText('전쟁 중');
    await expect(button).toBeEnabled();
  });

  test('병행클랜전으로 옮기면 다시 조회하고, 돌아와도 새로 조회한다', async ({ page }) => {
    const calls = await mockApi(page, {
      ...handlers, 'GET /api/clans': (url: URL) => (url.searchParams.get('type') === 'parallel' ? [clans[1]] : [clans[0]]),
    });
    const countWars = () => calls.filter(({ path }) => path === '/clans/#AAA/current/war').length;
    await page.goto('/clan/war?type=none');
    await expect(page.locator('.war-card')).toHaveAttribute('data-tag', '#AAA');
    const before = countWars();
    await page.evaluate(() => { history.pushState(null, '', '/clan/war?type=parallel'); dispatchEvent(new PopStateEvent('popstate')); });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('병행클랜전');
    await expect(page.locator('.war-card')).toHaveAttribute('data-tag', '#BBB');
    await page.goBack();
    await expect(page.locator('.war-card')).toHaveAttribute('data-tag', '#AAA');
    expect(countWars()).toBeGreaterThan(before);
  });

  test('조회 실패를 알린다', async ({ page }) => {
    await mockApi(page, without('GET /clans/#AAA/current/war'));
    await page.goto('/clan/war');
    await expect(page.locator('.idle-clan').filter({ hasText: '아카데미' })).toContainText('정보를 불러오지 못함');
    await page.unrouteAll();
    await mockApi(page, {});
    await page.reload();
    await expect(page.getByRole('alert').first()).toContainText('불러오지 못했습니다');
  });
});

test.describe('리그전', () => {
  test('순위와 라운드 결과, 조 순위를 보여 준다', async ({ page }) => {
    const calls = await mockApi(page, handlers);
    await page.goto('/clan/league/new');
    const card = page.locator('.league-card');
    await expect(card).toContainText('크리스탈 리그 I · 2027년 1월');
    await expect(card.locator('.round')).toHaveText(['1R승', '2R패', '3R진행', '4R-']);
    await expect(card.locator('.stats')).toContainText('1승 1패');
    await expect(card.locator('.stats')).toContainText('3명'); // 기본 2명 + 1승
    await card.getByRole('button', { name: '조 순위' }).click();
    await expect(card.locator('.rank-row')).toHaveCount(4);
    await expect(card.locator('.rank-row.mine .name')).toHaveText('아카데미');
    await expect(page.locator('.clan-state').first()).toContainText('이번 달 리그전 미참가');
    expect(calls.find(({ path }) => path === '/clans/war/league/#W0-0')?.search).toBe('?clanTag=#AAA&season=2027-01');
    expect(calls.some(({ path }) => path.includes('#0'))).toBe(false);
  });

  test('라운드는 진행 중인 라운드부터 보여 주고 고를 수 있다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan/league/new');
    await page.getByRole('button', { name: '라운드' }).click();
    await expect(page.getByRole('radio', { name: '3라운드' })).toBeChecked();
    await expect(page.locator('.war-card .state')).toHaveText('전쟁 중');
    await page.locator('.rounds label').nth(1).click();
    await expect(page.locator('.war-card .team-name')).toHaveText(['클랜#AAA', '클랜#G3']); // 상대 쪽으로 와도 우리 클랜이 왼쪽
  });

  test('남은 공격과 클랜원 기록을 모아 보여 준다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan/league/new');
    await page.getByText('남은 공격', { exact: true }).click();
    await expect(page.locator('.missing .member-title')).toHaveText(['3클랜#AAA 3번1회 남음']);
    await page.getByText('클랜원 기록', { exact: true }).click();
    await expect(page.locator('.member-records .war-member')).toHaveCount(3); // 출전하지 않은 클랜원은 뺀다
    await expect(page.locator('.member-records .war-member').first()).toContainText('아카데미 · 공격 3/3');
  });

  test('높은 리그부터 자리를 잡고, 조회가 끝나도 순서가 바뀌지 않는다', async ({ page }) => {
    await mockApi(page, { ...handlers, 'GET /clans/#BBB/current/war/league': { state: 'notInWar', season: '2027-01', clans: [], rounds: [] } });
    let release = () => {};
    const isReleased = new Promise<void>((resolve) => { release = resolve; });
    await page.route((url) => decodeURIComponent(url.pathname) === '/clans/#AAA/current/war/league', async (route) => {
      await isReleased;
      await route.fallback();
    });
    await page.goto('/clan/league/new');
    const names = page.locator(':is(.league-card, .clan-state) h2');
    const order = [/두 번째 클랜$/, '아카데미', '세번째']; // 챔피언, 크리스탈, 언랭크
    const matching = page.locator('.clan-state', { hasText: '상대 클랜 검색 중' });
    await expect(matching.locator('.loading-text')).toBeVisible();
    await expect(matching.locator('.loading-text')).toBeInViewport({ ratio: 1 }); // 이름이 길어도 가려지지 않는다
    await expect(names).toHaveText(order);
    // 늦게 나타난 회전 아이콘도 같은 각도로 돈다
    const getAngles = () => page.locator('.clan-state .loading-text').evaluateAll((items) => items.map((item) => getComputedStyle(item, '::before').transform));
    await expect.poll(async () => new Set(await getAngles()).size).toBe(1);
    expect(await getAngles()).toHaveLength(3); // 검색 중 1, 조회 중 2
    release();
    await expect(page.locator('.league-card')).toBeVisible();
    await expect(page.locator('.clan-state', { hasText: '불러오는 중' })).toHaveCount(0);
    await expect(names).toHaveText(order);
  });

  test('한 클랜씩 조회하고, 실패한 전쟁이 있으면 알린다', async ({ page }) => {
    const calls = await mockApi(page, { ...without('GET /clans/war/league/#W1-1'), 'GET /clans/#BBB/current/war/league': leagueGroup });
    await page.goto('/clan/league/new');
    await expect(page.locator('.league-card .notice')).toContainText('순위가 실제와 다를 수 있습니다');
    await expect(page.locator('.clan-state', { hasText: '불러오는 중' })).toHaveCount(0);
    const paths = calls.map(({ path }) => path);
    // 챔피언 리그인 #BBB 가 먼저이고, #BBB 의 마지막 라운드 뒤에 #AAA 를 조회한다
    expect(paths.lastIndexOf('/clans/#BBB/current/war/league')).toBeLessThan(paths.indexOf('/clans/#AAA/current/war/league'));
    expect(paths.indexOf('/clans/war/league/#W2-1')).toBeLessThan(paths.indexOf('/clans/#AAA/current/war/league'));
  });
});

test.describe('습격전', () => {
  test('현황과 클랜원 기록을 보여 주고 거를 수 있다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/capital/raid');
    await expect(page.locator('.season')).toHaveText('1월 1일 ~ 1월 4일진행 중 · 2일 4시간 남음');
    const card = page.locator('.raid-card').first();
    await expect(card.locator('.stats')).toHaveText('3/50명참여47명남은 자리16회총 공격65,345획득 자원');
    await card.getByRole('button', { name: '클랜원 기록' }).click();
    await expect(card.locator('.raid-record .name')).toHaveText(['일등', '덜친사람', '부족한사람']);
    await card.getByText('미달 1').click();
    await expect(card.locator('.raid-record')).toHaveText([/^3부족한사람/]); // 거른 뒤에도 전체 순위를 유지한다
    await expect(page.locator('.raid-card').nth(1)).toContainText('이번 시즌 참여 기록이 없습니다');
  });

  test('전체 순위에 클랜 이름을 표시하고, 실패한 클랜을 알린다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/capital/raid');
    await expect(page.locator('.raid-card').nth(2)).toContainText('습격전 정보를 불러오지 못했습니다');
    await page.getByText('전체 순위', { exact: true }).click();
    await expect(page.locator('.raid-record:visible').first()).toContainText('아카데미 · 평균 5,167');
    await expect(page.getByText('일부 클랜의 습격전 정보를 불러오지 못했습니다')).toBeVisible();
  });
});

test.describe('클랜 목록', () => {
  test('컨텐츠로 거르고, 상세 조회에 실패한 클랜도 보여 준다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan');
    await expect(page.locator('.clan-card')).toHaveCount(3);
    await expect(page.locator('.clan-card').first()).toContainText('참여 중 · 습격전, 리그전, 클랜전');
    await expect(page.locator('.clan-card').nth(2)).toContainText('상세 정보를 불러오지 못했습니다');
    await page.getByRole('main').getByText('병행', { exact: true }).click();
    await expect(page.locator('.clan-card')).toHaveCount(1);
  });

  test('클랜원과 클랜 정보는 하나만 펼치고, 등록된 클랜원만 기록으로 이동한다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan');
    const card = page.locator('.clan-card').first();
    await card.getByRole('button', { name: '클랜원' }).click();
    await expect(card.locator('.clan-member .name')).toHaveText(['대표님', '장로', '미등록계정']);
    await expect(card.getByText('서버에 등록되지 않은 계정 1명')).toBeVisible();
    await expect(card.getByRole('link')).toHaveCount(2);
    await expect(card.getByRole('link').first()).toHaveAttribute('href', '/player/record?tag=%23P1');
    await card.getByRole('button', { name: '클랜 정보' }).click();
    await expect(card.locator('.clan-members')).toHaveCount(0);
    await expect(card.locator('.clan-info')).toContainText('대표대표님');
  });

  test('목록 조회 실패를 알린다', async ({ page }) => {
    await mockApi(page, without('GET /api/clans'));
    await page.goto('/clan');
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
  });
});

test.describe('클랜게임', () => {
  test('완료 점수까지만 인정하고, 먼저 완료한 순서로 보여 준다', async ({ page }) => {
    await mockApi(page, handlers);
    await page.goto('/clan-game');
    await expect(page.locator('.summary')).toContainText('2026년 12월');
    await expect(page.locator('.stats')).toHaveText('3명참여2명완료4,000완료 점수9,000합계');
    await expect(page.locator('.game-record .name')).toHaveText(['먼저 완료', '나중에 완료', '진행 중', '미참여']);
  });

  test('기록이 없을 때와 조회하지 못했을 때를 구분한다', async ({ page }) => {
    await mockApi(page, { 'GET /api/clan/game/latest': { progressDate: '202701', completedPoint: 4000, records: [] } });
    await page.goto('/clan-game');
    await expect(page.locator('.empty-message')).toContainText('클랜게임 기록이 없습니다');
    await page.unrouteAll();
    await mockApi(page, {});
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('불러오지 못했습니다');
  });
});
