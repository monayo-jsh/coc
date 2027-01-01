import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchPostingNotices } from '../api/notice';
import type { Notice as NoticeData } from '../api/types';
import { ErrorMessage, Loading } from '../components/common';
import { LinkedText } from '../components/LinkedText';
import { Page, PageHeader } from '../layout/Page';
import { dayjs, formatDate, formatDayHourMinuteSecond } from '../lib/format';
import { convertNoticeName } from '../lib/names';
import commonCss from '../styles/common.css?inline';
import noticeCss from '../styles/notice.css?inline';
import themeCss from '../styles/theme.css?inline';

function Timer({ endDate }: { endDate: string }) {
  const [remain, setRemain] = useState(() => dayjs(endDate).diff(dayjs()));
  useEffect(() => {
    const timer = setInterval(() => setRemain(dayjs(endDate).diff(dayjs())), 1000);
    return () => clearInterval(timer);
  }, [endDate]);
  return <span className="timer">{remain > 0 && `(${formatDayHourMinuteSecond(dayjs.duration(remain))} 남음)`}</span>;
}

function NoticeItem({ notice, defaultOpen }: { notice: NoticeData; defaultOpen: boolean }) {
  const { type, oneLine, content, postingEndDate, timerEnabled } = notice;
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const summary = (
    <>
      <span className={`label ${type}`}>{convertNoticeName(type)}</span>
      <span className="text">{oneLine}</span>
    </>
  );

  return (
    <article className="notice panel">
      {content ? <button className="summary" type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{summary}</button>
               : <div className="summary">{summary}</div>}
      <div className="period">~ {formatDate(postingEndDate, 'YY-MM-DD HH:mm')}{timerEnabled && <Timer endDate={postingEndDate} />}</div>
      {content && isOpen && <div className="detail"><LinkedText text={content} /></div>}
    </article>
  );
}

export default function Notice() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const { data: notices, error, isPending } = useQuery({ queryKey: ['notices', 'posting'], queryFn: fetchPostingNotices });

  return (
    <Page title="공지사항" styles={[commonCss, themeCss, noticeCss]}>
      <div className="page notice-page">
        <PageHeader title="공지사항" back={{ to: '/', text: '홈' }} />
        {/* 주소의 공지가 바뀌면 그 공지만 펼친 상태로 다시 시작한다 */}
        <div key={id} className="notice-list">
          {isPending && <Loading />}
          {error && <ErrorMessage error={error} />}
          {notices?.length === 0 && <div className="empty-message">공지가 없습니다</div>}
          {notices?.map((notice) => <NoticeItem key={notice.id} notice={notice} defaultOpen={String(notice.id) === id} />)}
        </div>
      </div>
    </Page>
  );
}
