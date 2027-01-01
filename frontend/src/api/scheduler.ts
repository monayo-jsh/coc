import { get, http } from './client';

const BASE = '/clan/cms/api/schedulers';

export type JobResult = 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'SKIPPED';
export interface JobHistory { result: JobResult; startedAt: string; elapsedMillis: number; totalCount: number; failedCount: number; error?: string }
export interface Job extends Partial<JobHistory> {
  id: string;
  title: string;
  cycle: string;
  /** 자주 실행해 이력을 골라 남기는 작업 */
  frequent: boolean;
  succeededAt?: string;
  consecutiveFailures?: number;
}
export interface SchedulerMonitor {
  slackEnabled: boolean;
  alerts: { title: string; description: string; openedAt: string }[];
  jobs: Job[];
}

export const fetchSchedulers = () => get<SchedulerMonitor>(BASE);
export const fetchJobHistories = (id: string) => get<JobHistory[]>(`${BASE}/${id}/histories`);
export const sendSlackTest = () => http.post(`${BASE}/slack-test`);
