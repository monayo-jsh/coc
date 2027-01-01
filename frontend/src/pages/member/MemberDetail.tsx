import { useQuery } from '@tanstack/react-query';
import { fetchPlayer } from '../../api/player';
import type { HeroEquipment, Player, Troop, UpgradeProgress } from '../../api/types';
import { convertHeroName, toImageClass } from '../../lib/names';
import { getHomeHeroes, ImgIcon, isHome, Level } from './icons';
import type { CardState } from './MemberCard';

const UPGRADE_NAMES: Record<string, string> = {
  HERO: '영웅', HERO_EQUIPMENT: '장비', UNIT: '유닛', SQUAD: '스쿼드', PET: '펫', SIEGE_MACHINE: '시즈머신', SPELL: '마법',
};
const SPELL_TYPE_NAMES: Record<string, string> = { ELIXIR: '일반', DARK_ELIXIR: '암흑' };

function groupBy<T>(values: T[], getKey: (value: T) => string) {
  const groups = new Map<string, T[]>();
  for (const value of values) {
    const key = getKey(value);
    const group = groups.get(key);
    if (group) group.push(value);
    else groups.set(key, [value]);
  }
  return [...groups];
}

const sortByOrder = (troops: Troop[] = []) => [...troops].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const filterByType = (troops: Troop[] = [], type: string) => sortByOrder(troops.filter((troop) => troop.type === type));

function Units({ title, units }: { title?: string; units: (HeroEquipment | Troop)[] }) {
  const homeUnits = units.filter(isHome);
  if (!homeUnits.length) return null;
  return (
    <section>
      {title && <h3>{title}</h3>}
      <div className="units">
        {homeUnits.map((unit) => <div key={unit.name} className="unit"><ImgIcon item={unit} /><Level {...unit} /></div>)}
      </div>
    </section>
  );
}

function Equipments({ equipments = [] }: { equipments?: HeroEquipment[] }) {
  const sorted = [...equipments].sort((a, b) => (a.heroCode ?? 0) - (b.heroCode ?? 0) || b.code - a.code);
  return groupBy(sorted, ({ heroName = '' }) => heroName).map(([heroName, values]) => (
    <Units key={heroName} title={convertHeroName(heroName)} units={values} />
  ));
}

/** 영웅은 카드 위쪽에 레벨이 있으므로 최고 레벨까지 남은 레벨을 보여준다 */
function HeroLevels({ heroes }: Pick<Player, 'heroes'>) {
  const homeHeroes = getHomeHeroes(heroes);
  if (!homeHeroes.length) return null;
  return (
    <div className="hero-levels">
      {homeHeroes.map(({ name, koreanName, level, maxLevel }) => (
        <div key={name} className="hero-level">
          <span className={`hero ${toImageClass(name)}`} />
          <span className="name">{koreanName ?? name}</span>
          <span className="levels">{level} / {maxLevel}</span>
          <strong className={`remain ${level >= maxLevel ? 'complete' : ''}`}>{level >= maxLevel ? '최고 레벨' : `${maxLevel - level} 남음`}</strong>
        </div>
      ))}
    </div>
  );
}

function DetailList({ type, player }: { type: string; player: Player }) {
  switch (type) {
    case 'HERO': return <HeroLevels heroes={player.heroes} />;
    case 'HERO_EQUIPMENT': return <Equipments equipments={player.heroEquipments} />;
    case 'UNIT': return (
      <>
        <Units title="일반유닛" units={filterByType(player.units, 'ELIXIR')} />
        <Units title="암흑유닛" units={filterByType(player.units, 'DARK_ELIXIR')} />
      </>
    );
    case 'SQUAD': return <Units units={filterByType(player.units, 'SQUAD')} />;
    case 'PET': return <Units units={sortByOrder(player.pets)} />;
    case 'SIEGE_MACHINE': return <Units units={sortByOrder(player.siegeMachines)} />;
    case 'SPELL': return groupBy(player.spells ?? [], ({ type: spellType = '' }) => spellType).reverse().map(([spellType, spells]) => (
      <Units key={spellType} title={`${SPELL_TYPE_NAMES[spellType] ?? spellType}마법`} units={sortByOrder(spells)} />
    ));
    default: return null;
  }
}

function Progress({ name, percent }: { name: string; percent: number }) {
  return (
    <span className={`progress ${percent >= 100 ? 'complete' : ''}`}>
      <span className="name">{name}</span>
      <strong className="percent">{percent}%</strong>
      <span className="bar" role="progressbar" aria-label={`${name} 진행률`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </span>
    </span>
  );
}

interface UpgradeSummaryProps {
  player: Player;
  progress: UpgradeProgress;
  section: string | null;
  onSelect: (section: string | null) => void;
}
function UpgradeSummary({ player, progress, section, onSelect }: UpgradeSummaryProps) {
  const selected = progress.items.find(({ type }) => type === section);
  return (
    <section className="upgrade-summary">
      <div className="total-progress"><Progress name="업그레이드 진행률" percent={progress.percent} /></div>
      <div className="type-progress">
        {progress.items.map(({ type, percent }) => (
          <button key={type} className="progress-button" type="button" aria-expanded={type === section}
                  onClick={() => onSelect(type === section ? null : type)}>
            <Progress name={UPGRADE_NAMES[type] ?? type} percent={percent} />
          </button>
        ))}
      </div>
      {selected && (
        <div className="progress-list">
          <div className="list-head">
            <strong>{UPGRADE_NAMES[selected.type] ?? selected.type}</strong>
            <span>레벨 {selected.level.toLocaleString()} / {selected.maxLevel.toLocaleString()}</span>
          </div>
          <DetailList type={selected.type} player={player} />
        </div>
      )}
      <p className="progress-note">게임 내 최고 레벨 기준 · 건물과 방어 시설 제외</p>
    </section>
  );
}

interface MemberDetailProps {
  player: Player;
  card: CardState;
  /** '장비 펼치기'로 연 카드는 목록에 있는 장비부터 보여준다 */
  isAllOpen: boolean;
  onChange: (tag: string, change: Partial<CardState>) => void;
}

/** 목록은 가볍게 받고, 진행률·유닛·펫·시즈머신·마법은 펼친 사람만 불러온다 */
export function MemberDetail({ player, card, isAllOpen, onChange }: MemberDetailProps) {
  const { tag } = player;
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ['player', tag],
    queryFn: () => fetchPlayer(tag),
    enabled: !!card.isRequested,
  });

  if (data) {
    if (!data.upgradeProgress) return data.heroEquipments?.some(isHome) ? <Equipments equipments={data.heroEquipments} /> : '보유 정보가 없습니다';
    const section = card.section === undefined && isAllOpen ? 'HERO_EQUIPMENT' : card.section ?? null;
    return <UpgradeSummary player={data} progress={data.upgradeProgress} section={section} onSelect={(next) => onChange(tag, { section: next })} />;
  }

  const handleMore = () => {
    if (isError) void refetch();
    else onChange(tag, { isRequested: true });
  };
  return (
    <>
      {isAllOpen && (player.heroEquipments?.some(isHome) ? <Equipments equipments={player.heroEquipments} /> : '보유 정보가 없습니다')}
      <button className={`more-button ${isFetching ? 'loading-text' : ''}`} type="button" disabled={isFetching} onClick={handleMore}>
        {isFetching ? '불러오는 중' : isError ? '불러오지 못했습니다. 다시 시도' : '진행률·유닛·펫·마법 더 보기'}
      </button>
    </>
  );
}
