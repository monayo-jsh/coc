import { enc, get, http, submit } from './client';
import type { ClanWar, ClanWarDetail, ClanWarParticipant, WarType, Yn } from './types';

const BASE = '/api/clan/war';

export const fetchClanWars = (startDate: number, endDate: number) => get<ClanWar[]>(`${BASE}/period`, { startDate, endDate });
/** 리그전 상대를 검색 중인 클랜. 대진이 정해지기 전이라 전쟁 목록에는 없다 */
export const fetchLeagueMatchingClans = () => get<{ tag: string; name: string }[]>(`${BASE}/league/matching`);
export const fetchClanWarDetail = (warId: number | string) => get<ClanWarDetail>(`${BASE}/${warId}`);
export const fetchClanWarParticipants = (clanTag: string, startTime: number, necessaryAttackYn?: Yn) =>
  get<ClanWarParticipant[]>(`${BASE}/participants`, { clanTag, startTime, necessaryAttackYn });
export const putNecessaryAttack = (warId: number | string, playerTag: string) =>
  submit(() => http.put(`${BASE}/${warId}/${enc(playerTag)}/necessary`), '처리 되었습니다.');

export interface MissingAttack {
  clanTag?: string;
  clanName: string;
  clanOrder: number;
  warId: number;
  warType: WarType;
  warState: string;
  startTime: number;
  endTime: number;
  tag: string;
  name: string;
  necessaryAttackYn: Yn;
}
export const fetchMissingAttacks = (startDate: number, endDate: number) =>
  get<MissingAttack[]>(`${BASE}/missing/attack/period`, { startDate, endDate });
export const searchMissingAttacks = (params: { tag: string } | { name: string }) => get<MissingAttack[]>(`${BASE}/missing/attack`, params);

export interface WarRecord {
  clanTag: string;
  clanName: string;
  clanOrder: number;
  tag: string;
  name: string;
  townHallLevel: number;
  totalAttackCount: number;
  totalDestructionPercentage: number;
  avgDuration: number;
  totalStars: number;
  threeStars: number;
  twoStars: number;
  oneStars: number;
  zeroStars: number;
}
export const fetchClanWarRecords = <T = WarRecord>(month: string | number, clanTag = '', type?: string) =>
  get<T[]>(`${BASE}/record`, { month, clanTag, type: type || undefined });
export const fetchLeagueWarRecords = <T = WarRecord>(month: string | number, clanTag = '', type?: string, isPerfect?: boolean) =>
  get<T[]>(`${BASE}/league/record`, { month, clanTag, type: type || undefined, isPerfect: isPerfect || undefined });
