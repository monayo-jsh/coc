import { useState, type ReactNode } from 'react';
import type { League } from '../../api/types';

const PAGE_SIZE = 10;

export const formatSigned = (value: number) => (value > 0 ? `+${value}` : `${value}`);
export const getLeagueIcon = (league?: League) => (league?.iconUrls ?? league?.iconUrl)?.small;

export const BattleCount = ({ label, count, max }: { label: string; count: number; max?: number }) => (
  <span className="battle-count">{label} <b>{max ? `${count}/${max}` : count}</b></span>
);

/** 처음에는 일부만 보여주고 더보기를 누를 때마다 이어 붙인다 */
export function PagedList<T>({ items, children }: { items: T[]; children: (item: T, index: number) => ReactNode }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const remain = items.length - shown;
  return (
    <>
      {items.slice(0, shown).map(children)}
      {remain > 0 && (
        <button className="more-button" type="button" onClick={() => setShown(shown + PAGE_SIZE)}>더보기 ({remain}개 남음)</button>
      )}
    </>
  );
}
