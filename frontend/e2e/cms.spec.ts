import type { Page } from '@playwright/test';
import * as fixtures from './cmsFixtures';
import { expect, mockApi, test, type Handlers } from './mock';

/** 로그인한 상태로 운영 화면을 연다. 확인 창은 모두 수락하고 내용을 남긴다 */
async function open(page: Page, path: string, handlers: Handlers) {
  await page.clock.setFixedTime(fixtures.NOW);
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => { dialogs.push(dialog.message()); void dialog.accept(); });
  const calls = await mockApi(page, handlers, { authenticated: true });
  await page.goto(`/clan/cms${path}`);
  return { dialogs, saves: () => calls.filter(({ method }) => method !== 'GET').map(({ method, path, body }) => ({ method, path, body })), calls };
}

test.describe('습격전', () => {
  test('공격이 모자라면 미공, 점수만 모자라면 미달로 나눈다', async ({ page }) => {
    await open(page, '/raid/attack/season', fixtures.raidAttackSeason);
    const missing = page.getByRole('table', { name: '미공 목록' });
    await expect(missing.locator('tbody tr')).toHaveText([/가람/, /나래/, /마루.*정보 없음/]);
    await expect(page.getByRole('table', { name: '미달 목록' }).locator('tbody tr')).toHaveText([/다온.*15,000/]);
  });

  test('기록을 수집하면 목록을 다시 조회한다', async ({ page }) => {
    let isCollected = false;
    const { saves } = await open(page, '/raid/attack/season', {
      ...fixtures.raidAttackSeason,
      'GET /api/raid/seasons/current/attacks': () => (isCollected ? [] : [{ id: 1, tag: '#AAA', name: '가람', attacks: 1, resourceLooted: 0 }]),
      'POST /api/raid/seasons/current/collect': () => { isCollected = true; },
    });
    await expect(page.getByText('가람')).toBeVisible();
    await page.getByRole('button', { name: '최근 습격전 기록 업데이트' }).click();
    await expect(page.getByText('미공 없음')).toBeVisible();
    await expect(page.getByText('미달 없음')).toBeVisible();
    expect(saves()).toHaveLength(1);
  });

  test('기록 조회에서 수집해도 미공 목록에 바로 반영된다', async ({ page }) => {
    let isCollected = false;
    await open(page, '/raid/attack/season', {
      ...fixtures.raidAttackSeason,
      'GET /api/raid/seasons/current/attacks': () => (isCollected ? [] : [{ id: 1, tag: '#AAA', name: '가람', attacks: 1, resourceLooted: 0 }]),
      'POST /api/raid/seasons/current/collect': () => { isCollected = true; },
    });
    await expect(page.getByText('가람')).toBeVisible();
    await page.getByRole('link', { name: '기록 조회' }).click();
    const button = page.getByRole('button', { name: '최근 습격전 기록 업데이트' });
    await button.click();
    await expect.poll(() => isCollected).toBe(true);
    await expect(button).toBeEnabled();
    await page.getByRole('link', { name: '미공·미달' }).click();
    await expect(page.getByText('미공 없음')).toBeVisible();
  });

  test('상위 리그 클랜의 위반 인원만 보여 준다', async ({ page }) => {
    await open(page, '/raid', fixtures.raid);
    const card = page.locator('[data-clan-tag]');
    await expect(card).toHaveCount(1);
    await expect(card.locator('.record')).toHaveText([/가람.*12,345/]);
    await expect(page.getByText('1월 15일 ~ 1월 18일')).toBeVisible();
    await card.getByRole('button', { name: '위반 인원' }).click();
    await expect(card.getByText('가람')).toBeHidden();
  });

  test('클랜 하나를 조회하지 못하면 그 카드에만 알린다', async ({ page }) => {
    const { 'GET /api/raid/#CLAN1/seasons/current': _, ...handlers } = fixtures.raid;
    await open(page, '/raid', handlers);
    await expect(page.locator('[data-clan-tag]').getByText('조회 실패')).toBeVisible();
  });

  test('완성된 이름과 충분히 쓴 태그로만 조회한다', async ({ page }) => {
    const { calls } = await open(page, '/raid/score', fixtures.raidScore);
    const searches = () => calls.filter(({ path }) => path === '/api/raid/score').map(({ search }) => search);
    await page.getByLabel('플레이어 이름 입력').fill('가ㄹ');
    await expect(page.getByText('플레이어 정보 없음')).toBeVisible();
    await page.getByLabel('플레이어 이름 입력').fill('가람');
    await expect(page.locator('tbody tr')).toHaveCount(3);
    await expect(page.locator('td.name')).toHaveCount(2); // 같은 플레이어는 한 칸으로 묶는다
    await page.locator('.radio-label', { hasText: '태그' }).click();
    await page.getByLabel('플레이어 태그 입력').fill('#AAAA');
    await page.getByLabel('플레이어 태그 입력').fill('#AAAAA');
    await expect.poll(searches).toEqual(['?playerName=가람', '?playerTag=#AAAAA']);
  });
});

test.describe('전쟁', () => {
  test('미공 조회 결과와 실패를 표에 알린다', async ({ page }) => {
    await open(page, '/clan/war/member/missing', fixtures.missingMember);
    await page.getByLabel('플레이어 이름 입력').fill('가람');
    await expect(page.locator('tbody tr')).toHaveText([/가람#AAA아카데미2027년 01월 10일/, /아카데미 2\.02027년 01월 03일/, /가람이/]);
    await page.unrouteAll();
    await mockApi(page, {}, { authenticated: true });
    await page.getByLabel('플레이어 이름 입력').fill('나래');
    await expect(page.getByText(/불러오지 못했습니다/)).toBeVisible({ timeout: 10_000 });
  });

  test('캘린더에서 전쟁을 골라 강참을 바꾸면 다시 조회한다', async ({ page }) => {
    let isChanged = false;
    const detail = fixtures.warCalendar['GET /api/clan/war/11'] as { members: { necessaryAttackYn: string }[] };
    const { saves, dialogs } = await open(page, '/clan/war/calendar', {
      ...fixtures.warCalendar,
      'GET /api/clan/war/11': () => ({ ...detail, members: detail.members.map((member) => ({ ...member, necessaryAttackYn: isChanged ? 'N' : 'Y' })) }),
      'PUT /api/clan/war/11/#AAA/necessary': () => { isChanged = true; },
    });
    await page.locator('[data-date="2027-01-12"] [data-war-id="11"]').click();
    const info = page.locator('.war-info');
    await expect(info).toContainText('2027-01-12 10:00');
    await expect(page.locator('.member-attack tbody tr')).toHaveCount(6);
    const button = page.getByRole('button', { name: '가람 강참 설정' });
    await expect(button).toHaveClass(/necessary-attack-Y/);
    await button.click();
    await expect(button).toHaveClass(/necessary-attack-N/);
    expect(saves()).toMatchObject([{ method: 'PUT', path: '/api/clan/war/11/#AAA/necessary' }]);
    expect(dialogs).toEqual(['클랜전 강참 처리를 변경하시겠습니까?', '처리 되었습니다.']);

    await page.locator('.clan-list').getByText('아카데미 2.0').click();
    await expect(info).toContainText('병행클랜전');
    await expect(info).toContainText('하드 모드');
  });

  test('달을 옮기면 그 기간을 조회한다', async ({ page }) => {
    const { calls } = await open(page, '/clan/war/calendar', fixtures.warCalendar);
    await expect(page.getByText('2027년 01월')).toBeVisible();
    await page.getByRole('button', { name: '이전 달' }).click();
    await expect(page.getByText('2026년 12월')).toBeVisible();
    await expect.poll(() => calls.filter(({ path }) => path === '/api/clan/war/period').length).toBe(2);
  });

  test('미공 캘린더는 날짜를 누르면 필수 인원만 클랜별로 복사한다', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page, '/clan/war/calendar/missing', fixtures.missingCalendar);
    const day = page.locator('[data-date="2027-01-12"] .cell-wrap');
    await expect(day.locator('.chip')).toHaveText(['다온', '가람', '<b>나래</b>']); // 이름의 HTML 은 글자로 표시
    await day.locator('.chip').first().click();
    await expect(page.getByText('✓ 미공 목록 복사됨')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '2027-01-12 미공 (3명)\n\n[리그전] 아카데미 2.0 (1명)\n=> 다온\n\n[클랜전] 아카데미 (2명)\n=> 가람, <b>나래</b>\n');
  });

  test('통계를 정렬하고 클랜으로 거르고, 메뉴로 종류를 바꾼다', async ({ page }) => {
    const { calls } = await open(page, '/clan/war/statistics/player?type=clan-war', fixtures.statistics);
    const names = page.locator('.player-name');
    await expect(names).toHaveText(['가람', '나래', '다온']);
    const duration = page.getByRole('columnheader', { name: '평균 완파시간' });
    await duration.click();
    await expect(names).toHaveText(['나래', '가람', '다온']); // 10분이 2분보다 길다
    await duration.click();
    await expect(names).toHaveText(['다온', '가람', '나래']);
    await page.locator('.radio-inputs').getByText('아카데미 2.0').click();
    await expect(names).toHaveText(['다온']);
    await page.getByRole('link', { name: '리그전 통계' }).click();
    await expect(page.getByRole('heading', { name: '리그전 월별 완파 통계' })).toBeVisible();
    await expect(names).toHaveText(['가람', '나래']);
    await page.getByRole('button', { name: '이전 달' }).click();
    await expect.poll(() => calls.filter(({ path }) => path.endsWith('/record')).map(({ path, search }) => `${path} ${new URLSearchParams(search).get('month')}`)).toEqual([
      `/api/clan/war/record ${Date.parse('2027-01-01T00:00+09:00')}`,
      `/api/clan/war/league/record ${Date.parse('2027-01-01T00:00+09:00')}`,
      `/api/clan/war/league/record ${Date.parse('2026-12-01T00:00+09:00')}`,
    ]);
  });
});

test.describe('관리', () => {
  test('클랜을 검색해 등록하고, 메뉴 노출을 바꾸고, 삭제한다', async ({ page }) => {
    const clans = [...fixtures.CLANS];
    const { saves } = await open(page, '/clan/manager', {
      ...fixtures.clanManager,
      'GET /api/clans': () => clans,
      'POST /api/clans/#NEW': () => { clans.push({ ...fixtures.CLANS[0], tag: '#NEW', name: '새 클랜' }); return clans[2]; },
      'PUT /api/clans/#CLAN1/content': () => { clans[0] = { ...clans[0], clanContent: { ...clans[0].clanContent, clanWarYn: 'N' } }; },
      'DELETE /api/clans/#CLAN2': () => { clans.splice(1, 1); },
    });
    const list = page.locator('.clan-list .card');
    await expect(list).toHaveCount(2);
    await page.getByLabel('등록할 클랜 태그').fill('#NEW');
    await page.getByRole('button', { name: '클랜 검색' }).click();
    await page.getByRole('button', { name: '새 클랜 등록' }).click();
    await expect(list).toHaveCount(3);
    await expect(page.locator('.search-result .card')).toHaveCount(0);

    const content = list.first().getByRole('button', { name: '클랜전', exact: true });
    await expect(content).toHaveAttribute('aria-pressed', 'true');
    await content.click();
    await expect(content).toHaveAttribute('aria-pressed', 'false');
    await page.getByRole('button', { name: '아카데미 2.0 삭제' }).click();
    await expect(list).toHaveCount(2);
    expect(saves()).toEqual([
      { method: 'POST', path: '/api/clans/#NEW', body: null },
      { method: 'PUT', path: '/api/clans/#CLAN1/content', body: { clanWarYn: 'N' } },
      { method: 'DELETE', path: '/api/clans/#CLAN2', body: null },
    ]);
  });

  test('게임에서 조회하지 못한 클랜도 관리할 수 있다', async ({ page }) => {
    const { 'GET /api/clans/#CLAN2/external': _, ...handlers } = fixtures.clanManager;
    await open(page, '/clan/manager', handlers);
    const card = page.locator('[data-clan-tag="#CLAN2"]');
    await expect(card.getByText('게임에서 조회하지 못했습니다')).toBeVisible({ timeout: 10_000 });
    await expect(card.getByRole('button', { name: '아카데미 2.0 삭제' })).toBeEnabled();
  });

  test('현재 클랜원에서 미등록계정과 지원계정을 골라 본다', async ({ page }) => {
    await open(page, '/clan/manager', fixtures.clanManager);
    const card = page.locator('[data-clan-tag="#CLAN1"]');
    await card.getByRole('button', { name: '현재 클랜원' }).click();
    const names = card.locator('.player-info .name');
    await expect(names).toHaveText(['나래', '가람', '낯선이']);
    await card.getByText('미등록계정', { exact: true }).first().click();
    await expect(names).toHaveText(['낯선이']);
    await card.getByText('지원계정', { exact: true }).first().click();
    await expect(names).toHaveText(['나래']);
  });

  test('시즌 종료일을 설정하고 제거한다', async ({ page }) => {
    const { saves } = await open(page, '/season/manager', {
      ...fixtures.seasons,
      [`POST /api/season/${Date.parse('2027-01-17T15:00:00+09:00')}`]: undefined,
      [`DELETE /api/season/${Date.parse('2027-01-25T00:00:00+09:00')}`]: undefined,
    });
    await page.getByLabel('남은 일수').fill('2');
    await page.getByLabel('남은 시간').fill('3');
    await page.getByRole('button', { name: '설정' }).click();
    await expect.poll(() => saves().length).toBe(1);
    await page.getByRole('button', { name: '2027-01-25 제거' }).click();
    await expect.poll(() => saves().map(({ method }) => method)).toEqual(['POST', 'DELETE']);
  });

  test('지원계정을 엑셀로 일괄 등록하고, 잘못된 파일은 보내지 않는다', async ({ page }) => {
    const XLSX = await import('xlsx');
    const toFile = (rows: object[]) => {
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Sheet');
      return { name: '지원계정.xlsx', mimeType: 'application/octet-stream', buffer: XLSX.write(workbook, { type: 'buffer' }) as Buffer };
    };
    const { saves, dialogs } = await open(page, '/member/support/manager', { ...fixtures.supports, 'PUT /api/players/support/bulk': undefined, 'PUT /api/players/#AAA/support': undefined });
    await page.getByRole('button', { name: '가람 지원계정 제외' }).click();
    await expect.poll(saves).toEqual([{ method: 'PUT', path: '/api/players/#AAA/support', body: { support_yn: 'N' } }]);

    await page.getByRole('button', { name: '일괄 등록' }).click();
    const submit = page.locator('.button-wrapper').getByRole('button', { name: '일괄 등록' });
    await page.getByLabel('지원계정 엑셀 파일').setInputFiles(toFile([{ 태그: '#X' }]));
    await submit.click();
    await expect.poll(() => dialogs.at(-1)).toContain("'지원계정태그' 값이 없습니다");
    await page.getByLabel('지원계정 엑셀 파일').setInputFiles(toFile([{ 지원계정태그: '#X' }, { 지원계정태그: '#Y' }, { 지원계정태그: '#X' }]));
    await submit.click();
    await expect.poll(() => saves().slice(1)).toEqual([{ method: 'PUT', path: '/api/players/support/bulk', body: { player_tags: ['#X', '#Y'] } }]);
  });

  test('공지를 등록하고 노출을 바꾼다', async ({ page }) => {
    const { saves } = await open(page, '/notice/manager', { ...fixtures.notices, 'POST /api/notices': undefined, 'PUT /api/notices/1/visible': undefined });
    await page.getByRole('button', { name: '공지 등록' }).click();
    await page.getByLabel('한줄 공지').fill('새 공지');
    await page.getByLabel('게시 시작').fill('2027-01-16T09:00');
    await page.getByLabel('게시 종료').fill('2027-01-17T09:00');
    await page.getByRole('button', { name: '등록', exact: true }).click();
    await expect.poll(saves).toMatchObject([{ method: 'POST', path: '/api/notices', body: {
      type: 'NOTICE', oneLine: '새 공지', startDateTime: Date.parse('2027-01-16T09:00+09:00'), endDateTime: Date.parse('2027-01-17T09:00+09:00'), shutdownTimer: false, isVisible: false,
    } }]);
    await expect(page.getByLabel('한줄 공지')).toBeHidden();
  });

  test('스케줄러 상태와 실행 이력을 본다', async ({ page }) => {
    await open(page, '/scheduler', fixtures.schedulers);
    await expect(page.getByText('3회 연속 실패 · 마지막 성공')).toBeVisible();
    await page.getByRole('button', { name: /클랜전 수집/ }).click();
    await expect(page.locator('.history')).toHaveText([/5건 중 2건 실패/]);
  });

  test('대회를 등록하고, 클랜을 참가시키고, 로스터를 바꾼다', async ({ page }) => {
    const base = '/api/competitions/7/participate/#CLAN';
    const { saves } = await open(page, '/competition', {
      ...fixtures.competitions, 'POST /api/competitions': undefined, [`POST ${base}2`]: 1, [`DELETE ${base}1/#AAA`]: undefined, [`POST ${base}1/#BBB`]: undefined,
    });
    await page.getByRole('button', { name: '대회 등록' }).click();
    await page.getByLabel('대회명').fill('새 대회');
    await page.getByRole('button', { name: '등록하기' }).click();
    await expect.poll(saves).toMatchObject([{ method: 'POST', path: '/api/competitions', body: { name: '새 대회', startDate: '2027-01-15', endDate: '2027-01-15', roasterSize: '0' } }]);

    const row = page.locator('tbody.competition').first();
    await row.getByRole('button', { name: '대회', exact: true }).click();
    await row.getByRole('button', { name: '아카데미 2.0' }).click();
    await expect.poll(() => saves().length).toBe(2);
    await row.getByRole('button', { name: '로스터' }).click();
    await expect(row.getByRole('button', { name: '가람' })).toHaveAttribute('aria-pressed', 'true');
    await row.getByRole('button', { name: '가람' }).click();
    await expect.poll(() => saves().length).toBe(3);
    await row.getByRole('button', { name: '나래' }).click();
    await expect.poll(() => saves().slice(1).map(({ method, path }) => `${method} ${path}`)).toEqual([`POST ${base}2`, `DELETE ${base}1/#AAA`, `POST ${base}1/#BBB`]);
  });

  test('운영 홈의 메뉴는 모두 열리는 화면으로 이어진다', async ({ page }) => {
    await open(page, '', {});
    await expect(page.locator('.cms-menu a').first()).toBeVisible();
    const links = await page.locator('.cms-menu a').evaluateAll((items) => items.map((item) => item.getAttribute('href')!));
    expect(links.length).toBeGreaterThan(10);
    for (const link of links) {
      await page.goto(link);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByText('페이지를 찾을 수 없습니다')).toHaveCount(0);
    }
  });
});
