import tippy from 'tippy.js';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { getErrorMessage } from '../api/client';
import type { League } from '../api/types';
import { convertLeagueName } from '../lib/names';

export const Loading = ({ text = '불러오는 중' }: { text?: string }) => <div className="empty-message loading-text">{text}</div>;
export const Empty = ({ children }: { children: ReactNode }) => <div className="empty-message">{children}</div>;
export const ErrorMessage = ({ error }: { error: unknown }) => (
  <div className="empty-message" role="alert">불러오지 못했습니다<br />{getErrorMessage(error)}</div>
);

/** 화면 가운데에 표시하는 조회 표시 */
export const PageLoading = () => <div id="page-loading" className="loading-text">불러오는 중</div>;

interface SegmentProps<T extends string> {
  options: readonly (readonly [value: T, text: ReactNode])[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}
/** 라디오 탭 */
export function Segment<T extends string>({ options, value, onChange, className = '' }: SegmentProps<T>) {
  const name = useId();
  return (
    <div className={`segment ${className}`}>
      {options.map(([option, text]) => (
        <label key={option}>
          <input type="radio" name={name} value={option} checked={option === value} onChange={() => onChange(option)} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  );
}

export const Stars = ({ stars }: { stars: number }) => (
  <span className="stars" role="img" aria-label={`별 ${stars}개`}>
    {[0, 1, 2].map((i) => <i key={i} className={i < stars ? 'on' : undefined}>★</i>)}
  </span>
);

interface ClanStateCardProps { name: string; leagueName?: string; text: string; isSpinning?: boolean }
/** 보여 줄 내용 대신 상태만 한 줄로 알리는 클랜 카드 */
export const ClanStateCard = ({ name, leagueName, text, isSpinning }: ClanStateCardProps) => (
  <article className="clan-state panel">
    <div className="identity">
      <h2 className="name">{name}</h2>
      {leagueName && <div className="meta">{convertLeagueName(leagueName)}</div>}
    </div>
    <span className={`state ${isSpinning ? 'loading-text' : ''}`}>{text}</span>
  </article>
);

/** 게임에서 조회하는 동안 자리를 잡아 두는 클랜 카드 */
export const ClanLoadingCard = (props: Pick<ClanStateCardProps, 'name' | 'leagueName'>) => <ClanStateCard {...props} text="불러오는 중" isSpinning />;

/** 누르거나 가리키면 설명을 보여 준다. 대상 요소에 ref 로 연결한다 */
export function useTooltip<T extends Element>(content?: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!ref.current || !content) return;
    const instance = tippy(ref.current, { content, animation: 'fade', theme: 'darkgray', arrow: false });
    return () => instance.destroy();
  }, [content]);
  return ref;
}

const SPARKS = [[20, 60, 0], [36, 74, -0.9], [58, 66, -1.5], [76, 34, -0.4], [84, 62, -2]];
const MISTS = [[2, 40, 0], [38, 78, -1.3], [74, 38, -2.6]];
const Particles = ({ className, positions }: { className: string; positions: number[][] }) =>
  positions.map(([x, y, delay]) => (
    <i key={x} className={className} style={{ '--x': `${x}%`, '--y': `${y}%`, '--delay': `${delay}s` } as React.CSSProperties} />
  ));

function getLeagueEffect(name = '') {
  if (name === 'Legend League I') return 'flame';
  if (name.startsWith('Legend League')) return 'ember';
  if (name.startsWith('Electro')) return 'electro';
  return null;
}

/** 게임처럼 움직이는 리그 아이콘 (effects.css 필요). 아이콘 img 는 호출하는 쪽에서 넘긴다 */
export function LeagueEffect({ league, children }: { league?: Pick<League, 'name'>; children: ReactNode }) {
  const effect = getLeagueEffect(league?.name);
  if (!effect) return children;
  return (
    <span className={`league-flame ${effect}`}>
      <i className="glow" />
      {children}
      {effect === 'flame' && <i className="fire" />}
      {effect === 'electro' ? <><i className="eyes" /><Particles className="mist" positions={MISTS} /></>
                            : <Particles className="spark" positions={SPARKS} />}
    </span>
  );
}
