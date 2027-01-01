import type { Hero, HeroEquipment, Troop } from '../../api/types';
import { toImageClass } from '../../lib/names';
import heroEquipmentCss from '../../styles/heroEquipment.css?inline';
import petCss from '../../styles/pet.css?inline';
import siegeMachineCss from '../../styles/siegemachine.css?inline';
import spellCss from '../../styles/spell.css?inline';
import unitCss from '../../styles/unit.css?inline';

/** 아이콘 CSS. 뒤에 둔 것이 우선한다 */
export const ICON_STYLES = [heroEquipmentCss, unitCss, petCss, siegeMachineCss, spellCss];

const IMAGE_CLASSES = new Set([...ICON_STYLES.join('\n').matchAll(/\.img-icon\.([\w-]+)/g)].map(([, name]) => name));

export const isHome = ({ village }: { village?: string }) => village === 'home';
export const getHomeHeroes = (heroes: Hero[] = []) => heroes.filter(isHome).sort((a, b) => a.code - b.code);

export function Level({ level, maxLevel, prefix = '' }: { level: number; maxLevel: number; prefix?: string }) {
  return <div className={level === maxLevel ? 'level max-level' : 'level'}>{prefix}{level}</div>;
}

/** 이름은 이미지가 없는 아이콘에만 대신 표시한다. 설명은 목록에서 한꺼번에 연결한다(data-tippy-content) */
export function ImgIcon({ item }: { item: HeroEquipment | Troop }) {
  const { name, koreanName } = item;
  const imageClass = toImageClass(name);
  const icon = (
    <div className={`img-icon ${imageClass}`} data-tippy-content={koreanName}
         data-name={IMAGE_CLASSES.has(imageClass) ? undefined : koreanName ?? 'coming soon'} />
  );
  // 장비는 등급별 배경 위에 표시
  return 'rarity' in item && item.rarity ? <div className={`equipment-tile ${item.rarity}`}>{icon}</div> : icon;
}
