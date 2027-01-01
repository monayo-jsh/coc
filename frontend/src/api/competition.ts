import { enc, get, http, submit } from './client';

const BASE = '/api/competitions';
const clanPath = (id: number, clanTag: string) => `${BASE}/${id}/participate/${enc(clanTag)}`;

export interface Competition {
  id: number;
  name: string;
  startDate?: string;
  endDate?: string;
  discordUrl?: string;
  ruleBookUrl?: string;
  roasterSize?: number;
  restrictions?: string;
  bgColor?: string;
  remarks?: string;
  participantClans?: { tag: string; name: string }[];
}
export type CompetitionBody = Record<string, FormDataEntryValue>;
export interface CompetitionPlayer { playerTag: string; name: string }

export const fetchCompetitions = () => get<Competition[]>(BASE);
export const fetchCompetitionPlayers = () => get<CompetitionPlayer[]>(`${BASE}/players`);
export const createCompetition = (body: CompetitionBody) => submit(() => http.post(BASE, body), '대회 정보를 등록했습니다.');
export const updateCompetition = (id: number, body: CompetitionBody) => submit(() => http.put(`${BASE}/${id}`, body), '대회 정보를 수정했습니다.');
export const participateCompetition = (id: number, clanTag: string) => submit(() => http.post(clanPath(id, clanTag)));

export const fetchRoasters = (id: number, clanTag: string) => get<{ playerTag: string }[]>(`${clanPath(id, clanTag)}/roasters`);
export const addRoaster = (id: number, clanTag: string, playerTag: string) => submit(() => http.post(`${clanPath(id, clanTag)}/${enc(playerTag)}`));
export const removeRoaster = (id: number, clanTag: string, playerTag: string) => submit(() => http.delete(`${clanPath(id, clanTag)}/${enc(playerTag)}`));
