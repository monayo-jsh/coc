import { get, http, submit } from './client';
import type { Notice } from './types';

const BASE = '/api/notices';

export const fetchNotices = () => get<Notice[]>(BASE);
export const fetchPostingNotices = () => get<Notice[]>(`${BASE}/posting`);
export const createNotice = (body: unknown) => submit(() => http.post(BASE, body), '등록 되었습니다.');
export const toggleNoticeTimer = (id: number) => submit(() => http.put(`${BASE}/${id}/shutdown-timer`), '적용 되었습니다.');
export const toggleNoticeVisible = (id: number) => submit(() => http.put(`${BASE}/${id}/visible`), '적용 되었습니다.');
