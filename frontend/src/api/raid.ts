import { get, http, enc } from './client';
import type { ClanSimple } from './types';

const BASE = '/api/raid';

export interface RaidMember {
  id?: string;
  tag: string;
  name: string;
  attacks: number;
  attackLimit: number;
  bonusAttackLimit: number;
  capitalResourcesLooted: number;
}
export interface RaidSeason { id?: string; state?: string; totalAttackLimit?: number; startTime?: number; endTime?: number; members?: RaidMember[] }
export const fetchRaidSeason = (clanTag: string) => get<RaidSeason>(`${BASE}/${enc(clanTag)}/seasons/current`);

export interface RaidScore {
  id: number;
  tag: string;
  name: string;
  clan?: ClanSimple;
  seasonStartDate: number;
  seasonEndDate: number;
  attacks: number;
  resourceLooted?: number;
  clanOrder?: number;
}
export const fetchRaidAttacks = <T = RaidScore>() => get<T[]>(`${BASE}/seasons/current/attacks`);
export const fetchRaidViolations = <T = RaidScore>() => get<T[]>(`${BASE}/violation/raiders`);
export const fetchRaidScores = <T = RaidScore>(params: { playerTag: string } | { playerName: string }) => get<T[]>(`${BASE}/score`, params);
export const collectRaidSeason = () => http.post(`${BASE}/seasons/current/collect`);

export interface RankingRaid {
  tag: string;
  name: string;
  score: number;
  townHallLevel: number;
  clanName?: string;
  attacks?: number;
  scorePerAttack?: number;
}
export const fetchRaidRanking = () => get<RankingRaid[]>(`${BASE}/seasons/current/ranking`);
export const fetchRaidAverageRanking = () => get<RankingRaid[]>(`${BASE}/seasons/average/ranking`);
