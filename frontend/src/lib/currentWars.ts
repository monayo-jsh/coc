import { useQuery } from '@tanstack/react-query';
import { fetchClanWars } from '../api/clanWar';
import type { ClanWar } from '../api/types';
import { dayjs } from './format';

/** 지금 전후의 전쟁. 홈과 메뉴가 같은 결과를 함께 쓴다 */
export const useCurrentWars = () => useQuery({
  queryKey: ['current-wars'],
  queryFn: () => fetchClanWars(dayjs().subtract(3, 'day').valueOf(), dayjs().add(3, 'day').valueOf()),
  refetchInterval: 10 * 60_000, // 메뉴는 계속 떠 있으므로 오래 열어 두어도 시작과 종료를 반영한다
  refetchOnWindowFocus: true, // 화면을 벗어난 동안에는 주기 조회가 멈춘다
});

/** 준비 중인 라운드도 리그전 기간으로 본다 */
export const isLeagueActive = (wars: Pick<ClanWar, 'type' | 'endTime'>[], now: number) =>
  wars.some(({ type, endTime }) => type === 'LEAGUE' && now < endTime);
