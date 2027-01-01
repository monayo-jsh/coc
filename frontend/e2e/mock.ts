import { expect, test as base, type Page } from '@playwright/test';

/** 주소(경로)별 응답. 함수면 요청한 주소와 본문을 받아 응답을 만든다 */
export type Handlers = Record<string, unknown | ((url: URL, body: unknown) => unknown)>;
export interface ApiCall { method: string; path: string; search: string; body: unknown }

/**
 * 서버 없이 화면을 확인하도록 API 를 가짜 응답으로 바꾼다.
 * key 는 'GET /api/clans' 형식이고 경로는 디코딩한 값(#태그 그대로)으로 비교한다. 정의하지 않은 API 는 500 을 돌려준다.
 * 모든 화면의 메뉴가 쓰는 로그인 여부와 전쟁·리그전 검색 목록은 기본 응답이 있다.
 */
export async function mockApi(page: Page, handlers: Handlers, { authenticated = false } = {}) {
  const calls: ApiCall[] = [];
  const all: Handlers = { 'GET /api/auth/me': { authenticated }, 'GET /api/clan/war/period': [], 'GET /api/clan/war/league/matching': [], ...handlers };
  await page.route(/^https?:\/\/[^/]+\/(api|clans|clan\/cms\/api)\//, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = decodeURIComponent(url.pathname);
    const key = `${request.method()} ${path}`;
    let body: unknown = null;
    try { body = request.postDataJSON(); } catch { body = request.postData(); }
    calls.push({ method: request.method(), path, search: decodeURIComponent(url.search), body });
    if (!(key in all)) return route.fulfill({ status: 500, body: `가짜 응답 없음: ${key}` });
    const handler = all[key];
    const response = typeof handler === 'function' ? handler(url, body) : handler;
    return response === undefined ? route.fulfill({ status: 200 }) : route.fulfill({ json: response });
  });
  return calls;
}

/** 웹폰트가 늦게 도착하면 글자 높이가 달라져 요소가 1~4px 움직인다. 내용이 보인 뒤, 위치를 재기 전에 부른다 */
export const waitForFonts = (page: Page) => page.evaluate(async () => { await document.fonts.ready; });

/** 화면 오류(예외)가 나면 실패하는 test */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await use(page);
    expect(errors).toEqual([]);
  },
});
export { expect };
