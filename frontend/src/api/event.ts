import { get } from './client';

const BASE = '/api/event';

export interface EventTeamMember { teamId: number; tag: string; name: string; trophies: number; updatedAt?: string }
export interface EventTeam { id: number; name: string; trophies: number; members: EventTeamMember[] }
export interface TeamLegendEvent {
  id: number;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'READY' | 'ING' | 'FINISH';
  teams?: EventTeam[];
}
export const fetchLatestTeamLegend = () => get<TeamLegendEvent>(`${BASE}/team/legend/latest`);

export interface EventTeamRank { rankingDate: string; teamId: number; teamName: string; trophies: number; dailyRank: number }
export const fetchTeamLegendDailyRanking = (eventId: number) => get<EventTeamRank[]>(`${BASE}/team/legend/${eventId}/daily/ranking`);
