import { useQueryClient } from '@tanstack/react-query';
import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { enc } from '../../api/client';
import { updateNickname } from '../../api/player';
import type { HeroEquipment, League, Player } from '../../api/types';
import { LeagueEffect } from '../../components/common';
import { copyClipboard } from '../../lib/browser';
import { convertLeagueName, toImageClass } from '../../lib/names';
import { getHomeHeroes, ImgIcon, Level } from './icons';
import { MemberDetail } from './MemberDetail';

/** 정렬·검색으로 카드가 사라졌다 나타나도 유지하도록 목록이 tag 별로 들고 있는 상태 */
export interface CardState {
  /** 없으면 '장비 펼치기'를 따른다 */
  isOpen?: boolean;
  /** 상세 정보를 요청했는지 */
  isRequested?: boolean;
  /** 착용 장비를 보고 있는 영웅 */
  hero?: string;
  /** 펼친 진행률 항목. null 이면 모두 접었다 */
  section?: string | null;
}

/** 화면에 보이는 카드만 효과를 재생한다 */
function MemberArticle({ tag, children }: { tag: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver((entries) => setIsVisible(entries[entries.length - 1].isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <article ref={ref} className={`member panel ${isVisible ? '' : 'effects-paused'}`} data-tag={tag}>{children}</article>;
}

/** 처리하는 동안 다시 누를 수 없는 버튼 */
export function ActionButton({ className, onClick, children }: { className: string; onClick: () => Promise<void>; children: ReactNode }) {
  const [isPending, setIsPending] = useState(false);
  const handleClick = async () => {
    setIsPending(true);
    await onClick();
    setIsPending(false);
  };
  return <button className={className} type="button" disabled={isPending} onClick={handleClick}>{children}</button>;
}

function NicknameButton({ player: { tag, name, nickname } }: { player: Player }) {
  const queryClient = useQueryClient();
  const handleClick = async () => {
    const value = prompt(`${name}의 별명을 입력해주세요.`, nickname ?? '')?.trim();
    if (!value || value === nickname) return;
    if (await updateNickname(tag, value)) await queryClient.invalidateQueries({ queryKey: ['players'] });
  };
  return <ActionButton className="nickname-button chip" onClick={handleClick}>{nickname || '별명 설정'}</ActionButton>;
}

function WornEquipments({ equipments = [] }: { equipments?: HeroEquipment[] }) {
  return (
    <div className="worn-equipments">
      {!equipments.length && <div className="none">착용한 장비가 없습니다</div>}
      {equipments.map((equipment) => (
        <div key={equipment.name} className="worn">
          <ImgIcon item={equipment} />
          <div style={{ minWidth: 0 }}>
            <div className="title">{equipment.koreanName ?? equipment.name}</div>
            <Level {...equipment} prefix="Lv." />
          </div>
        </div>
      ))}
    </div>
  );
}

const Stat = ({ name, value }: { name: string; value?: number }) => <div><dt>{name}</dt><dd>{(value ?? 0).toLocaleString()}</dd></div>;

interface MemberCardProps {
  player: Player;
  /** 리그가 없는 클랜원에게 표시할 리그 */
  unranked?: League;
  card: CardState;
  isAllOpen?: boolean;
  /** 별명이 없어도 설정 버튼을 보여준다 */
  canSetNickname?: boolean;
  onChange: (tag: string, change: Partial<CardState>) => void;
  onRemove?: (player: Player) => Promise<void>;
  /** 기본 버튼(보유 정보, 리그 기록) 대신 보여줄 버튼 */
  actions?: ReactNode;
}

export const MemberCard = memo(function MemberCard({ player, unranked, card, isAllOpen = false, canSetNickname, onChange, onRemove, actions }: MemberCardProps) {
  const { tag, name, nickname, townHallLevel } = player;
  const league = player.league ?? unranked;
  const leagueName = convertLeagueName(league?.name ?? 'Unranked');
  const isOpen = card.isOpen ?? isAllOpen;
  const heroes = getHomeHeroes(player.heroes);
  const selectedHero = heroes.find((hero) => hero.name === card.hero);

  return (
    <MemberArticle tag={tag}>
      <div className="member-head layout-badge">
        <LeagueEffect league={player.league}>
          <img className="cell league-icon" src={(league?.iconUrls ?? league?.iconUrl)?.small} alt={league ? leagueName : ''} />
        </LeagueEffect>
        <div className="identity">
          <div className="name"><span className="nickname">{name}</span></div>
          <div className="player-labels">
            <span className="chip cursor-pointer" data-tippy-content="플레이어 태그" onClick={() => void copyClipboard(tag)}>{tag}</span>
            {(nickname || canSetNickname) && <NicknameButton player={player} />}
            <div className="league-tier-name chip">{leagueName}</div>
          </div>
        </div>
        <div className="trophies">{player.trophies.toLocaleString()}</div>
      </div>

      <dl className="member-stats member-records">
        <Stat name="최고 트로피" value={player.bestTrophies} />
        <Stat name="전쟁 별" value={player.warStars} />
        <Stat name="공격 승리" value={player.attackWins} />
        <Stat name="방어 승리" value={player.defenseWins} />
      </dl>

      <dl className="member-stats">
        <div><dt>홀</dt><dd className="hall"><span className={`town-hall th${townHallLevel}`} /><span className="hall-level">{townHallLevel}</span></dd></div>
        <Stat name="레벨" value={player.expLevel} />
        <Stat name="영웅합" value={player.heroTotalLevel} />
        <Stat name="지원" value={player.donations} />
        <Stat name="받음" value={player.donationsReceived} />
      </dl>

      <div className="heroes">
        {heroes.map((hero) => {
          const isSelected = hero === selectedHero;
          const heroName = hero.koreanName ?? hero.name;
          return (
            <button key={hero.name} className={`hero-button ${isSelected ? 'active' : ''}`} type="button" aria-expanded={isSelected}
                    aria-label={`${heroName} 레벨 ${hero.level} 착용 장비`}
                    onClick={() => onChange(tag, { hero: isSelected ? undefined : hero.name })}>
              <span className={`hero ${toImageClass(hero.name)}`} data-name={heroName} />
              <Level {...hero} />
            </button>
          );
        })}
      </div>
      {selectedHero && <WornEquipments equipments={selectedHero.equipments} />}

      {isOpen && <div className="member-detail"><MemberDetail player={player} card={card} isAllOpen={isAllOpen} onChange={onChange} /></div>}
      <div className="member-actions">
        {actions ?? (
          <>
            <button className="ghost-button detail-button" type="button" aria-expanded={isOpen}
                    onClick={() => onChange(tag, isOpen ? { isOpen: false } : { isOpen: true, isRequested: true })}>
              {isOpen ? '접기' : '보유 정보'}
            </button>
            <Link className="ghost-button record-link" to={`/player/record?tag=${enc(tag)}`}>리그 기록</Link>
            {onRemove && <ActionButton className="ghost-button remove-button" onClick={() => onRemove(player)}>삭제</ActionButton>}
          </>
        )}
      </div>
    </MemberArticle>
  );
});
