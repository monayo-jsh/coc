import { enc, get, http, submit } from './client';
import type { HeroEquipment, League, Player, Yn } from './types';

const BASE = '/api/players';

export const fetchPlayersSummary = () => get<Player[]>(BASE, { viewMode: 'summary' });
export const fetchPlayersSummaryByName = (name: string) => get<Player[]>(BASE, { viewMode: 'summary', name });
export const fetchSupportPlayers = () => get<Player[]>(BASE, { accountType: 'support', viewMode: 'summary' });
export const fetchAllPlayers = () => get<Player[]>(BASE);
export const fetchPlayerTags = () => get<string[]>(`${BASE}/tags`);
/** 펫·시즈머신·마법까지 포함한 한 명의 정보 */
export const fetchPlayer = (tag: string) => get<Player>(`${BASE}/${enc(tag)}`);
export const fetchPlayerFromGame = (tag: string) => get<Player>(`${BASE}/${enc(tag)}/external`);

export const registerPlayer = (tag: string) => submit(() => http.post<Player>(`${BASE}/${enc(tag)}`), '등록 되었습니다.');
export const deletePlayer = (tag: string) => submit(() => http.delete(`${BASE}/${enc(tag)}`), '삭제 되었습니다.');
export const updateNickname = (tag: string, nickname: string) =>
  submit(() => http.put(`${BASE}/${enc(tag)}/nickname`, { nickname }), '닉네임을 변경했습니다.');
export const updateSupport = (tag: string, supportYn: Yn) =>
  submit(() => http.put(`${BASE}/${enc(tag)}/support`, { support_yn: supportYn }), `지원계정 ${supportYn === 'Y' ? '등록' : '해제'} 되었습니다.`);
export const updateSupportBulk = (tags: string[]) =>
  submit(() => http.put(`${BASE}/support/bulk`, { player_tags: tags }), '지원계정 일괄 등록 되었습니다.');

export interface RankingScore { tag: string; name: string; score: number; townHallLevel: number }
export const fetchTrophyRanking = () => get<RankingScore[]>(`${BASE}/ranking/trophies`);
export const fetchAttackWinRanking = () => get<RankingScore[]>(`${BASE}/ranking/attack/wins`);
export interface RankingAttack {
  tag: string;
  name: string;
  townHallLevel: number;
  attackCount: number;
  averageStars: number;
  averageDestruction: number;
  threeStars: number;
}
export const fetchAttackRanking = () => get<RankingAttack[]>(`${BASE}/ranking/attacks`);
export interface RankingHeroEquipment { heroName: string; heroEquipments: HeroEquipment[]; count: number; totalCount: number }
export const fetchHeroEquipmentRanking = (clanTag: string) => get<RankingHeroEquipment[]>(`${BASE}/ranking/hero/equipments`, { clanTag });

export const fetchLeagues = () => get<League[]>('/api/leagues');
