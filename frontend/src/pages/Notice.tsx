import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { fetchPostingNotices } from '../api/notice';
import type { Notice as NoticeData } from '../api/types';
import { ErrorMessage, Loading } from '../components/common';
import { Page } from '../layout/Page';
import { dayjs, formatDate, formatDayHourMinuteSecond } from '../lib/format';
import { convertNoticeName } from '../lib/names';
import buttonCss from '../styles/button.css?inline';
import noticeManagerCss from '../styles/cms/noticeManager.css?inline';
import commonCss from '../styles/common.css?inline';
import lightCss from '../styles/light.css?inline';
import noticeCss from '../styles/notice.css?inline';

const URL_PATTERN = /(\bhttps?:\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/gi;

/** 글 안의 http(s) 주소를 링크로 바꾼다. 괄호로 묶어 나누면 홀수 번째가 주소이다 */
const LinkedText = ({ text }: { text: string }) =>
  text.split(URL_PATTERN).map((part, i) => (i % 2 ? <a key={i} className="link" href={part}>{part}</a> : part));

function Timer({ endDate }: { endDate: string }) {
  const [remain, setRemain] = useState(() => dayjs(endDate).diff(dayjs()));
  useEffect(() => {
    const timer = setInterval(() => setRemain(dayjs(endDate).diff(dayjs())), 1000);
    return () => clearInterval(timer);
  }, [endDate]);
  return <div className="timer">{remain > 0 && `(${formatDayHourMinuteSecond(dayjs.duration(remain))} 남음)`}</div>;
}

function NoticeRow({ notice, defaultOpen }: { notice: NoticeData; defaultOpen: boolean }) {
  const { type, oneLine, content, postingEndDate, timerEnabled } = notice;
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`notice ${content ? 'cursor-pointer' : ''}`}>
      <div className="row">
        <div className="dynamic"><div className={`label ${type}`}>{convertNoticeName(type)}</div></div>
        <div className="dynamic">
          <div className="text display-flex" onClick={() => setIsOpen(!isOpen)}>
            {oneLine}
            {timerEnabled && <Timer endDate={postingEndDate} />}
          </div>
          <div className="posting-date">~ {formatDate(postingEndDate, 'YY-MM-DD HH:mm')}</div>
        </div>
      </div>
      {content && isOpen && <div className="detail"><LinkedText text={content} /></div>}
    </div>
  );
}

export default function Notice() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const { data: notices, error, isPending } = useQuery({ queryKey: ['notices', 'posting'], queryFn: fetchPostingNotices });

  return (
    <Page title="공지사항" className="" styles={[commonCss, buttonCss, lightCss, noticeManagerCss, noticeCss]}>
      <Link className="back" to="/">홈</Link>
      <div className="title"><span className="label">공지사항</span></div>
      {/* 주소의 공지가 바뀌면 그 공지만 펼친 상태로 다시 시작한다 */}
      <div key={id} className="notice-wrapper">
        {isPending && <Loading />}
        {error && <ErrorMessage error={error} />}
        {notices?.map((notice) => <NoticeRow key={notice.id} notice={notice} defaultOpen={String(notice.id) === id} />)}
      </div>
    </Page>
  );
}
