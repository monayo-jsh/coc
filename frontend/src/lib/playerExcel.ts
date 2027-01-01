import type { Player } from '../api/types';

interface Item { code?: number; name: string; koreanName?: string; level: number; village?: string }

/** 마을 항목의 이름별 레벨 */
const toLevels = (items: Item[] = []) => Object.fromEntries(
  items.filter(({ village }) => village === 'home')
       .sort((a, b) => (a.code ?? 0) - (b.code ?? 0))
       .map(({ koreanName, name, level }) => [koreanName ?? name, level]));

/** 전체 클랜원 엑셀의 행. 이름순 */
export const toPlayerRows = (players: Player[]) =>
  [...players].sort((a, b) => a.name.localeCompare(b.name) || b.heroTotalLevel - a.heroTotalLevel).map((player) => ({
    클랜: player.clan?.name ?? '',
    이름: player.name,
    태그: player.tag,
    타운홀: player.townHallLevel,
    경험치레벨: player.expLevel,
    '현재 트로피': player.trophies,
    '최고 트로피': player.bestTrophies,
    전쟁획득별: player.warStars,
    지원수: player.donations,
    지원받은수: player.donationsReceived,
    '시즌 공격수': player.attackWins,
    '시즌 방어수': player.defenseWins,
    영웅합: player.heroTotalLevel,
    ...toLevels(player.heroes),
    ...toLevels(player.heroEquipments),
    ...toLevels(player.pets),
  }));
