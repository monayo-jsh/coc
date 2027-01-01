import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { AdminLayout, PublicLayout } from './layout/layouts';
import { NotFound, RouteError } from './pages/RouteError';

const page = (path: string, load: () => Promise<{ default: ComponentType }>): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load()).default }),
});

/** 주소를 추가하면 서버의 SpaViewController 에도 추가한다 */
export const routes: RouteObject[] = [
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <></>,
    children: [
      {
        element: <PublicLayout />,
        children: [
          {
            errorElement: <RouteError />,
            children: [
              page('/', () => import('./pages/Home')),
              page('/hall-of-fame', () => import('./pages/HallOfFame')),
              page('/notice', () => import('./pages/Notice')),
              page('/event/team/legend', () => import('./pages/TeamLegend')),
              page('/clan/member', () => import('./pages/Member')),
              page('/find/member', () => import('./pages/Member')),
              page('/lab/links', () => import('./pages/LabLinks')),
              page('/clan', () => import('./pages/Clan')),
              page('/player/record', () => import('./pages/PlayerRecord')),
              page('/assigned-member', () => import('./pages/AssignedMember')),
              page('/hero/equipments', () => import('./pages/HeroEquipments')),
              page('/capital/raid', () => import('./pages/Raid')),
              page('/clan/war', () => import('./pages/War')),
              page('/clan/league/new', () => import('./pages/League')),
              page('/clan-game', () => import('./pages/ClanGame')),
              // 더 이상 없는 API 를 쓰던 이전 리그전 화면
              { path: '/clan/league', element: <Navigate to="/clan/league/new" replace /> },
              { path: '*', element: <NotFound /> },
            ],
          },
        ],
      },
      page('/clan/cms/login', () => import('./pages/cms/Login')),
      {
        element: <AdminLayout />,
        children: [
          {
            errorElement: <RouteError />,
            children: [
              page('/clan/cms', () => import('./pages/cms/Admin')),
              page('/clan/cms/notice/manager', () => import('./pages/cms/NoticeManager')),
              page('/clan/cms/scheduler', () => import('./pages/cms/Scheduler')),
              page('/clan/cms/season/manager', () => import('./pages/cms/SeasonManager')),
              page('/clan/cms/member/manager', () => import('./pages/Member')),
              page('/clan/cms/member/support/manager', () => import('./pages/cms/MemberSupportManager')),
              page('/clan/cms/clan/manager', () => import('./pages/cms/ClanManager')),
              page('/clan/cms/clan/war/calendar', () => import('./pages/cms/ClanWarCalendar')),
              page('/clan/cms/clan/war/statistics/player', () => import('./pages/cms/ClanWarStatistics')),
              page('/clan/cms/clan/war/calendar/missing', () => import('./pages/cms/ClanWarMissingCalendar')),
              page('/clan/cms/clan/war/member/missing', () => import('./pages/cms/ClanWarMissingMember')),
              page('/clan/cms/raid/attack/season', () => import('./pages/cms/RaidAttackSeason')),
              page('/clan/cms/raid', () => import('./pages/cms/Raid')),
              page('/clan/cms/raid/score', () => import('./pages/cms/RaidScore')),
              page('/clan/cms/competition', () => import('./pages/cms/Competition')),
              page('/clan/cms/competition/round/entry', () => import('./pages/cms/CompetitionRoundEntry')),
            ],
          },
        ],
      },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
