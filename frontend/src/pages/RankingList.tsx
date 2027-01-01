import { useEffect, useId, useRef, useState, type ToggleEvent } from 'react';
import { Link } from 'react-router';
import type { League } from '../api/types';
import { LeagueEffect } from '../components/common';
import { convertLeagueName } from '../lib/names';

export interface RankingEntry {
  tag: string;
  name: string;
  /** 기록 */
  value: string;
  /** 보조 설명. 없으면 리그 이름을 쓴다 */
  detail?: string;
  /** 1~3위 보조 설명 */
  podiumDetail?: string;
  /** 막대로 표시할 비율(%) */
  rate?: number;
  /** 기록을 누르면 보이는 설명 */
  tooltip?: string;
}

const TOOLTIP_HALF_WIDTH = 90;

// 좁은 시상대에서 항목 중간이 아니라 구분점에서 줄이 바뀌도록 한다
const keepParts = (text: string) => text.split(' · ').map((part) => part.replaceAll(' ', '\u00a0')).join(' · ');

/** 기록에 마우스를 올리거나 누르면 설명을 보여준다 */
function TooltipValue({ value, tooltip }: { value: string; tooltip: string }) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; bottom: number }>();
  const isOpen = position !== undefined;

  useEffect(() => {
    if (!isOpen) return;
    const hide = () => tooltipRef.current?.hidePopover();
    window.addEventListener('scroll', hide, { once: true });
    return () => window.removeEventListener('scroll', hide);
  }, [isOpen]);

  const handleBeforeToggle = ({ newState }: ToggleEvent) => {
    if (newState !== 'open' || !buttonRef.current) return setPosition(undefined);
    const { left, width, top } = buttonRef.current.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const edge = TOOLTIP_HALF_WIDTH + 12;
    const center = Math.min(Math.max(left + width / 2, edge), clientWidth - edge);
    setPosition({ left: center - TOOLTIP_HALF_WIDTH, bottom: clientHeight - top + 8 });
  };

  return (
    <>
      <button ref={buttonRef} className="value" type="button" popoverTarget={id}
              onPointerEnter={({ pointerType }) => pointerType === 'mouse' && tooltipRef.current?.togglePopover(true)}
              onPointerLeave={({ pointerType }) => pointerType === 'mouse' && tooltipRef.current?.togglePopover(false)}>
        {value}
      </button>
      <div ref={tooltipRef} id={id} className="value-tooltip" popover="auto" style={position} onBeforeToggle={handleBeforeToggle}>{tooltip}</div>
    </>
  );
}

function LeagueIcon({ league }: { league?: League }) {
  const icon = (league?.iconUrls ?? league?.iconUrl)?.small;
  return (
    <LeagueEffect league={league}>
      {icon ? <img className="league-icon" src={icon} alt={convertLeagueName(league?.name)} /> : <span className="league-icon" />}
    </LeagueEffect>
  );
}

function Entry({ entry, rank, leagues }: { entry: RankingEntry; rank: number; leagues?: Map<string, League> }) {
  const { tag, name, value, rate, tooltip } = entry;
  const league = leagues?.get(tag);
  const isPodium = rank <= 3;
  const detail = entry.detail ?? convertLeagueName(league?.name);

  return (
    <div className={isPodium ? `podium-item rank-${rank}` : 'rank-item'}>
      <span className="rank">{isPodium ? `${rank}위` : rank}</span>
      {leagues && <LeagueIcon league={league} />}
      <div className="identity">
        <div className="name"><Link className="entry-link" to={`/player/record?tag=${encodeURIComponent(tag)}`}>{name}</Link></div>
        {rate !== undefined && <div className={`rate-bar ${rate === 100 ? 'perfect' : ''}`} aria-hidden><span style={{ width: `${rate}%` }} /></div>}
        <div className="detail">{keepParts(isPodium ? entry.podiumDetail ?? detail : detail)}</div>
      </div>
      {tooltip ? <TooltipValue value={value} tooltip={tooltip} /> : <strong className="value">{value}</strong>}
    </div>
  );
}

/** 1~3위는 시상대, 나머지는 목록으로 표시한다. leagues 를 넘기면 개인 리그 아이콘을 함께 보여 준다 */
export function RankingList({ entries, leagues }: { entries: RankingEntry[]; leagues?: Map<string, League> }) {
  // 여러 클랜에서 뛴 클랜원은 같은 태그로 여러 번 나온다
  const items = entries.map((entry, i) => <Entry key={`${entry.tag}-${i}`} entry={entry} rank={i + 1} leagues={leagues} />);
  return (
    <>
      <div className={`podium ${leagues ? '' : 'compact'}`}>{items.slice(0, 3)}</div>
      {items.length > 3 && <div className="rank-list panel">{items.slice(3)}</div>}
    </>
  );
}
