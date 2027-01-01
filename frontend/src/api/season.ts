import { get, http, submit } from './client';

const BASE = '/api/season';

/** 최근 시즌 종료일 (YYYY-MM-DD) */
export const fetchLatestSeasons = () => get<string[]>(`${BASE}/latest`);
export const createSeasonEndDate = (endDate: number) => submit(() => http.post(`${BASE}/${endDate}`), '신규 시즌 종료일을 설정하였습니다.');
export const deleteSeasonEndDate = (endDate: number) => submit(() => http.delete(`${BASE}/${endDate}`), '제거되었습니다.');
