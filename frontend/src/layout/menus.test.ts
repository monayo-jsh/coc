import { describe, expect, it } from 'vitest';
import { ADMIN_MENUS, findActiveMenu, PUBLIC_MENUS } from './menus';

const find = (menus: typeof PUBLIC_MENUS, url: string) => {
  const { pathname, search } = new URL(url, 'http://localhost');
  const { menu, child } = findActiveMenu(menus, pathname, search);
  return [menu?.label, child?.label];
};

describe('현재 메뉴', () => {
  it.each([
    ['/', '홈', undefined],
    ['/notice?id=1', '홈', undefined],
    ['/clan/war', '컨텐츠', '클랜전'],
    ['/clan/war?type=none', '컨텐츠', '클랜전'],
    ['/clan/war?type=parallel', '컨텐츠', '병행클랜전'],
    ['/player/record?tag=%23A', '클랜원', undefined],
    ['/find/member', '클랜원', undefined],
    ['/clan', '클랜', undefined],
    ['/lab/links', undefined, undefined],
  ])('%s', (url, menu, child) => expect(find(PUBLIC_MENUS, url)).toEqual([menu, child]));

  it.each([
    ['/clan/cms', '운영', undefined],
    ['/clan/cms/clan/war/statistics/player?type=league-war', '전쟁', '리그전 통계'],
    ['/clan/cms/clan/war/calendar/missing', '전쟁', '미공 캘린더'],
    ['/clan/cms/raid', '습격전', '위반'],
  ])('운영 %s', (url, menu, child) => expect(find(ADMIN_MENUS, url)).toEqual([menu, child]));
});
