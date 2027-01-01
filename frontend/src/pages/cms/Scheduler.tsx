import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchJobHistories, fetchSchedulers, sendSlackTest, type Job, type JobHistory, type JobResult } from '../../api/scheduler';
import { ErrorMessage, Loading } from '../../components/common';
import { Page, PageHeader } from '../../layout/Page';
import { toastMessage } from '../../lib/browser';
import { dayjs } from '../../lib/format';
import cmsCss from '../../styles/cms/cms.css?inline';
import schedulerCss from '../../styles/cms/scheduler.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

const RESULTS: Record<JobResult, { name: string; className: string }> = {
  SUCCESS: { name: '정상', className: 'success' },
  PARTIAL: { name: '일부 실패', className: 'partial' },
  FAILED: { name: '실패', className: 'failed' },
  SKIPPED: { name: '쉬는 시간', className: 'skipped' },
};
const NOT_EXECUTED = { name: '실행 전', className: 'skipped' };

const formatElapsed = (millis = 0) => `${(millis / 1000).toFixed(1)}초`;

function formatExecutedAt(date?: string) {
  const executedAt = dayjs(date);
  return executedAt.format(executedAt.isSame(dayjs(), 'day') ? 'HH:mm:ss' : 'MM.DD HH:mm');
}

function formatCount({ totalCount, failedCount }: Partial<JobHistory>) {
  if (!totalCount) return '대상 없음';
  return failedCount ? `${totalCount}건 중 ${failedCount}건 실패` : `${totalCount}건`;
}

function Result({ result }: { result?: JobResult }) {
  const { name, className } = result ? RESULTS[result] : NOT_EXECUTED;
  return <span className={`result ${className}`}>{name}</span>;
}

function Histories({ job }: { job: Job }) {
  const { data, error } = useQuery({ queryKey: ['schedulers', job.id, 'histories'], queryFn: () => fetchJobHistories(job.id), staleTime: 0 });
  if (error) return <p className="history-guide">이력을 불러오지 못했습니다.</p>;
  if (!data) return <div className="loading-text">불러오는 중</div>;

  const guide = job.frequent ? '결과가 바뀌거나 5초 이상 걸린 실행만 남깁니다.' : '최근 20회';
  return (
    <>
      <p className="history-guide">{data.length ? guide : '남은 이력이 없습니다.'}</p>
      <ul>
        {data.map((history) => (
          <li key={history.startedAt} className="history">
            <time>{dayjs(history.startedAt).format('MM.DD HH:mm:ss')}</time>
            <span className="elapsed">{formatElapsed(history.elapsedMillis)}</span>
            <span className="count">{formatCount(history)}</span>
            <Result result={history.result} />
            {history.error && <span className="job-error">{history.error}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

function JobItem({ job }: { job: Job }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <li className="job panel">
      <button className="job-summary" type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span className="job-head"><b>{job.title}</b><Result result={job.result} /></span>
        <span className="job-cycle">{job.cycle}</span>
        {job.result && <span className="job-last">{formatExecutedAt(job.startedAt)} · {formatElapsed(job.elapsedMillis)} · {formatCount(job)}</span>}
        {!!job.consecutiveFailures && (
          <span className="job-failure">
            {job.consecutiveFailures}회 연속 실패 · {job.succeededAt ? `마지막 성공 ${formatExecutedAt(job.succeededAt)}` : '성공한 적 없음'}
          </span>
        )}
        {job.error && <span className="job-error">{job.error}</span>}
      </button>
      {isOpen && <div className="histories"><Histories job={job} /></div>}
    </li>
  );
}

export default function Scheduler() {
  const { data, error, isFetching, refetch } = useQuery({ queryKey: ['schedulers'], queryFn: fetchSchedulers, staleTime: 0 });
  const slackTest = useMutation({
    mutationFn: sendSlackTest,
    onSuccess: () => toastMessage('✓ 테스트 알림을 보냈습니다'),
    onError: () => toastMessage('전송하지 못했습니다. Webhook 주소를 확인하세요'),
  });

  return (
    <Page title="스케줄러 현황" className="theme-dark cms cms-Scheduler" styles={[commonCss, themeCss, cmsCss, schedulerCss]}>
      <div className="page">
        <PageHeader title="스케줄러 현황" />
        <div className="toolbar">
          <span className="slack-state">
            {data && (data.slackEnabled ? 'Slack 알림 켜짐' : 'Slack 알림 꺼짐 · 서버 .env에 SLACK_WEBHOOK_URL을 넣으면 켜집니다')}
          </span>
          {data?.slackEnabled && (
            <button className="slack-test" type="button" disabled={slackTest.isPending} onClick={() => slackTest.mutate()}>테스트 전송</button>
          )}
          <button type="button" disabled={isFetching} onClick={() => void refetch()}>새로고침</button>
        </div>
        {error && <ErrorMessage error={error} />}
        {!data && !error && <Loading />}
        {data && (
          <div className="monitor">
            <div className="alerts" role="status">
              {data.alerts.map(({ title, description, openedAt }) => (
                <div key={title + openedAt} className="alert panel"><b>{title}</b><span>{description}</span><time>{formatExecutedAt(openedAt)}부터</time></div>
              ))}
            </div>
            <ul className="jobs">{data.jobs.map((job) => <JobItem key={job.id} job={job} />)}</ul>
          </div>
        )}
      </div>
    </Page>
  );
}
