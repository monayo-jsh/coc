import { useQuery } from '@tanstack/react-query';
import { fetchClanWars, fetchLeagueMatchingClans } from '../api/clanWar';
import type { ClanWar } from '../api/types';
import { dayjs } from './format';

// 메뉴는 계속 떠 있으므로 오래 열어 두거나 다른 앱에서 돌아와도 시작과 종료를 반영한다
const KEEP_FRESH = { refetchInterval: 10 * 60_000, refetchOnWindowFocus: true };

/** 지금 전후의 전쟁. 홈과 메뉴가 같은 결과를 함께 쓴다 */
export const useCurrentWars = () => useQuery({
  queryKey: ['current-wars'],
  queryFn: () => fetchClanWars(dayjs().subtract(3, 'day').valueOf(), dayjs().add(3, 'day').valueOf()),
  ...KEEP_FRESH,
});

export const useLeagueMatchingClans = () => useQuery({ queryKey: ['league-matching-clans'], queryFn: fetchLeagueMatchingClans, ...KEEP_FRESH });

/** 준비 중인 라운드도 리그전 기간으로 본다 */
const hasLeagueWar = (wars: Pick<ClanWar, 'type' | 'endTime'>[], now: number) =>
  wars.some(({ type, endTime }) => type === 'LEAGUE' && now < endTime);

/** 상대를 검색 중이거나 대진이 정해진 클랜이 하나라도 있으면 리그전 기간이다 */
export function useIsLeagueActive() {
  const { data: wars = [] } = useCurrentWars();
  const { data: matchingClans = [] } = useLeagueMatchingClans();
  return matchingClans.length > 0 || hasLeagueWar(wars, Date.now());
}
