import { enc, get, http, submit } from './client';
import type { Clan, ClanContent, CurrentWar, IconUrls, Label, Player } from './types';

/** 콘텐츠별 클랜: none(클랜전), parallel, league, capital, competition */
export const fetchClans = (type?: string) => get<Clan[]>('/api/clans', { type });

/** 게임에서 조회한 클랜 상세. 화면이 쓰는 필드는 ClanDetailResponse 를 참고해 넓힌다 */
export const fetchClanDetail = <T = Clan>(clanTag: string) => get<T>(`/api/clans/${enc(clanTag)}/external`);
export interface ClanMember {
  tag: string;
  name: string;
  role: string;
  townHallLevel: number;
  expLevel: number;
  league?: { id: number; name: string };
  trophies: number;
  clanRank: number;
  previousClanRank: number;
  donations: number;
  donationsReceived: number;
}
/** 게임에서 조회한 클랜 상세 (ClanDetailResponse) */
export interface ClanDetail extends Omit<Clan, 'order' | 'clanContent'> {
  level: number;
  points: number;
  description?: string;
  joinType?: string;
  badgeUrl?: IconUrls;
  labels?: Label[];
  members: ClanMember[];
}
export const fetchClanMembers = (clanTag: string) => get<ClanMember[]>(`/api/clans/${enc(clanTag)}/members/external`);

export const registerClan = <T = Clan>(clanTag: string) => submit(() => http.post<T>(`/api/clans/${enc(clanTag)}`), '등록 되었습니다.');
export const deleteClan = (clanTag: string) => submit(() => http.delete(`/api/clans/${enc(clanTag)}`), '삭제 되었습니다.');
export const updateClanContent = (clanTag: string, body: Partial<ClanContent>) =>
  submit(() => http.put(`/api/clans/${enc(clanTag)}/content`, body), '처리 되었습니다.');

/** 배정표: 클랜전(clan)과 리그전(league)의 주소만 다르다 */
export type AssignType = 'clan' | 'league';
export interface AssignedMembers { clanTag?: string; seasonDate?: string; players?: Player[] }
export const fetchLatestAssignedMembers = (type: AssignType) =>
  get<AssignedMembers>(`/clans/${type === 'league' ? 'league/assigned' : 'assigned'}/members/latest`);

export const fetchCurrentWar = (clanTag: string) => get<CurrentWar>(`/clans/${enc(clanTag)}/current/war`);

export interface WarLeagueClan {
  tag: string;
  name: string;
  badgeUrls?: IconUrls;
  memberList?: { tag: string; name: string; townHallLevel: number }[];
}
export interface WarLeagueGroup { state?: string; season?: string; clans?: WarLeagueClan[]; rounds?: { warTags: string[] }[] }
export const fetchWarLeagueGroup = <T = WarLeagueGroup>(clanTag: string) => get<T>(`/clans/${enc(clanTag)}/current/war/league`);
export const fetchWarLeagueRound = (warTag: string, clanTag: string, season: string) =>
  get<CurrentWar>(`/clans/war/league/${enc(warTag)}`, { clanTag, season });

export interface ClanGame { progressDate: string; completedPoint: number; records: { tag: string; name: string; point: number; achievementDate?: string }[] }
export const fetchLatestClanGame = () => get<ClanGame>('/api/clan/game/latest');
