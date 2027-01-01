import { get } from './client';

export interface LabLink { id: number; name: string; link: string }
export const fetchLabLinks = () => get<LabLink[]>('/api/lab/links');
