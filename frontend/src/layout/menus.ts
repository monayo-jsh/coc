export interface MenuItem {
  label: string;
  to: string;
  icon?: string;
  /** 이 메뉴에 속하지만 메뉴에 없는 주소 */
  aliases?: string[];
  children?: MenuItem[];
}

export const PUBLIC_MENUS: MenuItem[] = [
  { label: '홈', to: '/', icon: 'fa-house', aliases: ['/notice'] },
  { label: '클랜원', to: '/clan/member', icon: 'fa-users', aliases: ['/find/member', '/player/record'] },
  { label: '명예의전당', to: '/hall-of-fame', icon: 'fa-trophy' },
  {
    label: '컨텐츠', to: '/clan/war?type=none', icon: 'fa-khanda',
    children: [
      { label: '습격전', to: '/capital/raid' },
      { label: '리그전', to: '/clan/league/new' },
      { label: '클랜전', to: '/clan/war?type=none' },
      { label: '병행', to: '/clan/war?type=parallel' },
      { label: '클랜게임', to: '/clan-game' },
    ],
  },
  { label: '클랜', to: '/clan', icon: 'fa-shield-halved' },
];

/** 리그전 기간에는 컨텐츠를 누르면 리그전을 먼저 연다 */
export const getPublicMenus = (isLeagueActive: boolean) =>
  (isLeagueActive ? PUBLIC_MENUS.map((menu) => (menu.label === '컨텐츠' ? { ...menu, to: '/clan/league/new' } : menu)) : PUBLIC_MENUS);

export const ADMIN_MENUS: MenuItem[] = [
  { label: '운영', to: '/clan/cms', icon: 'fa-gear' },
  {
    label: '관리', to: '/clan/cms/clan/manager', icon: 'fa-shield-halved',
    children: [
      { label: '클랜', to: '/clan/cms/clan/manager' },
      { label: '클랜원', to: '/clan/cms/member/manager' },
      { label: '공지', to: '/clan/cms/notice/manager' },
      { label: '스케줄러', to: '/clan/cms/scheduler' },
    ],
  },
  {
    label: '전쟁', to: '/clan/cms/clan/war/calendar', icon: 'fa-khanda',
    children: [
      { label: '월 캘린더', to: '/clan/cms/clan/war/calendar' },
      { label: '미공 캘린더', to: '/clan/cms/clan/war/calendar/missing' },
      { label: '미공 조회', to: '/clan/cms/clan/war/member/missing' },
      { label: '클랜전 통계', to: '/clan/cms/clan/war/statistics/player?type=clan-war' },
      { label: '리그전 통계', to: '/clan/cms/clan/war/statistics/player?type=league-war' },
    ],
  },
  {
    label: '습격전', to: '/clan/cms/raid/attack/season', icon: 'fa-chess-rook',
    children: [
      { label: '미공·미달', to: '/clan/cms/raid/attack/season' },
      { label: '위반', to: '/clan/cms/raid' },
      { label: '기록 조회', to: '/clan/cms/raid/score' },
    ],
  },
  { label: '사이트', to: '/', icon: 'fa-house' },
];

/** 주소의 조회 조건까지 맞는 메뉴를 먼저 고르고, 없으면 같은 화면의 첫 메뉴를 고른다 */
function findItem(items: MenuItem[], pathname: string, search: string): MenuItem | undefined {
  const samePath = items.filter(({ to, aliases }) => to.split('?')[0] === pathname || aliases?.includes(pathname));
  const type = new URLSearchParams(search).get('type');
  return samePath.find(({ to }) => type !== null && new URLSearchParams(to.split('?')[1]).get('type') === type) ?? samePath[0];
}

export function findActiveMenu(menus: MenuItem[], pathname: string, search: string) {
  for (const menu of menus) {
    const child = menu.children && findItem(menu.children, pathname, search);
    if (child) return { menu, child };
  }
  return { menu: findItem(menus, pathname, search), child: undefined };
}
