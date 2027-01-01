import type { WarRecord } from '../api/clanWar';
import { formatMinuteSecond } from './format';

/** 완파율(%): 얻을 수 있는 별(공격당 3개) 가운데 얻은 비율 */
export const getCompleteRatio = ({ totalStars, totalAttackCount }: Pick<WarRecord, 'totalStars' | 'totalAttackCount'>) =>
  (totalStars > 0 && totalAttackCount > 0 ? totalStars / (totalAttackCount * 3) * 100 : 0);

export type SortKey = 'ratio' | 'stars' | 'destruction' | 'duration';
export type Sort = { key: SortKey; isDescending: boolean };
const SORT_VALUES: Record<SortKey, (record: WarRecord) => number> = {
  ratio: getCompleteRatio,
  stars: ({ totalStars }) => totalStars,
  destruction: ({ totalDestructionPercentage }) => totalDestructionPercentage,
  duration: ({ avgDuration }) => avgDuration,
};

/** 정렬을 고르지 않으면 클랜 순서 */
export function sortRecords(records: WarRecord[], sort: Sort | null) {
  if (!sort) return [...records].sort((a, b) => a.clanOrder - b.clanOrder);
  const getValue = SORT_VALUES[sort.key];
  return [...records].sort((a, b) => (getValue(a) - getValue(b)) * (sort.isDescending ? -1 : 1));
}

const count = (value: number) => value.toLocaleString();
export const toStatisticsRows = (records: WarRecord[]) =>
  [...records].sort((a, b) => a.clanOrder - b.clanOrder || b.totalStars - a.totalStars
                              || b.totalDestructionPercentage - a.totalDestructionPercentage || b.avgDuration - a.avgDuration)
              .map((record) => ({
                이름: record.name,
                태그: record.tag,
                클랜: record.clanName,
                완파율: getCompleteRatio(record).toFixed(1),
                '총 공격수': count(record.totalAttackCount),
                '평균 파괴율': count(record.totalDestructionPercentage),
                '평균 완파시간': formatMinuteSecond(record.avgDuration),
                '총 획득별': count(record.totalStars),
                '총 3별': count(record.threeStars),
                '총 2별': count(record.twoStars),
                '총 1별': count(record.oneStars),
                '총 0별': count(record.zeroStars),
              }));
