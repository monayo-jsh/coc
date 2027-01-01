import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import tippyCss from 'tippy.js/dist/tippy.css?inline';
import { fetchClans } from '../api/clan';
import { fetchHeroEquipmentRanking, type RankingHeroEquipment } from '../api/player';
import type { HeroEquipment } from '../api/types';
import { ErrorMessage, PageLoading, useTooltip } from '../components/common';
import { Page } from '../layout/Page';
import { toImageClass } from '../lib/names';
import buttonCss from '../styles/button.css?inline';
import commonCss from '../styles/common.css?inline';
import heroCss from '../styles/hero.css?inline';
import heroEquipmentCss from '../styles/heroEquipment.css?inline';
import lightCss from '../styles/light.css?inline';
import rankingCss from '../styles/ranking/heroEquipments.css?inline';

const HERO_ROWS = [['barbarian_king', 'archer_queen'], ['grand_warden', 'royal_champion'], ['minion_prince', 'dragon_duke']];

function EquipmentIcon({ equipment: { name, rarity = '', koreanName } }: { equipment: HeroEquipment }) {
  const ref = useTooltip<HTMLDivElement>(koreanName);
  return <div ref={ref} className={`img-icon ${toImageClass(name)} ${rarity}`} />;
}

const RankingRow = ({ ranking: { heroEquipments, count, totalCount } }: { ranking: RankingHeroEquipment }) => (
  <div className="row">
    <div className="equipments">
      {heroEquipments.map((equipment) => <EquipmentIcon key={equipment.name} equipment={equipment} />)}
    </div>
    <div className="count">
      <div>{count}</div>
      <div>({(count / totalCount * 100).toFixed(2)} %)</div>
    </div>
  </div>
);

export default function HeroEquipments() {
  const [clanTag, setClanTag] = useState('all');
  const clans = useQuery({ queryKey: ['clans', 'none'], queryFn: () => fetchClans('none') });
  const rankings = useQuery({ queryKey: ['ranking', 'hero-equipments', clanTag], queryFn: () => fetchHeroEquipmentRanking(clanTag) });
  const error = clans.error ?? rankings.error;

  return (
    <Page title="영웅 장비 랭킹" className="" styles={[tippyCss, commonCss, buttonCss, lightCss, rankingCss, heroCss, heroEquipmentCss]}>
      <div className="content-wrapper">
        <div className="title">영웅 장비 사용 현황</div>
        <div className="clans-wrapper">
          <div className="radio-inputs">
            {[{ tag: 'all', name: '전체' }, ...(clans.data ?? [])].map(({ tag, name }) => (
              <label key={tag} className="radio item">
                <input type="radio" name="radio-clan" checked={tag === clanTag} onChange={() => setClanTag(tag)} />
                <span className="name">{name}</span>
              </label>
            ))}
          </div>
        </div>
        {error && <ErrorMessage error={error} />}
        {HERO_ROWS.map((heroes) => (
          <div key={heroes[0]} className="heroes-wrapper">
            {heroes.map((hero) => (
              <div key={hero} className={`hero-wrapper ${hero}`}>
                <div className={`hero ${hero}`} />
                <div className="rankings">
                  {rankings.data?.filter(({ heroName }) => toImageClass(heroName) === hero)
                                 .map((ranking, i) => <RankingRow key={i} ranking={ranking} />)}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      {rankings.isPending && <PageLoading />}
    </Page>
  );
}
