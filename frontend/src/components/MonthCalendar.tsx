import Calendar from '@toast-ui/calendar';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { dayjs, formatDate } from '../lib/format';
import { groupBy } from '../lib/group';
import { ErrorMessage, PageLoading } from './common';

interface Range { month: string; start: number; end: number }
function getRange(calendar: Calendar): Range {
  return {
    month: formatDate(calendar.getDate().valueOf(), 'YYYY년 MM월'),
    start: calendar.getDateRangeStart().valueOf(),
    end: calendar.getDateRangeEnd().valueOf(),
  };
}

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

interface MonthCalendarProps<T> {
  className: string;
  queryKey: string;
  /** 달력에 보이는 기간의 기록 */
  fetchItems?: (start: number, end: number) => Promise<T[]>;
  /** 하루 칸의 HTML. 사용자가 정한 이름은 escapeHtml 로 감싼다. 컴포넌트 밖에 선언한 함수를 넘긴다 */
  renderDay?: (items: T[]) => string;
  onDayClick?: (date: string, items: T[], target: Element) => void;
}

/** 날짜별로 기록을 묶어 보여 주는 월 달력. 화면 스타일은 사용하는 화면이 정한다 */
export function MonthCalendar<T extends { startTime: number }>({ className, queryKey, fetchItems, renderDay, onDayClick }: MonthCalendarProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<Calendar>(null);
  const [range, setRange] = useState<Range>();

  useEffect(() => {
    if (!containerRef.current) return;
    const calendar = new Calendar(containerRef.current, {
      defaultView: 'month',
      isReadOnly: true,
      usageStatistics: false,
      month: { dayNames: ['일', '월', '화', '수', '목', '금', '토'] },
      timezone: { zones: [{ timezoneName: 'Asia/Seoul', displayLabel: 'Seoul' }] },
      template: { allday: ({ id, raw }) => `<div data-date="${id}">${renderDay?.(raw as T[]) ?? ''}</div>` },
    });
    calendarRef.current = calendar;
    setRange(getRange(calendar));
    return () => calendar.destroy();
  }, [renderDay]);

  const { data, error, isFetching } = useQuery({
    queryKey: ['calendar', queryKey, range?.start, range?.end],
    queryFn: () => fetchItems?.(range?.start ?? 0, range?.end ?? 0) ?? [],
    enabled: !!range && !!fetchItems,
  });

  useEffect(() => {
    const calendar = calendarRef.current;
    if (!calendar) return;
    calendar.clear();
    const days = groupBy(data ?? [], ({ startTime }) => formatDate(startTime));
    calendar.createEvents([...days].map(([date, raw]) => (
      { id: date, calendarId: date, title: date, start: date, end: date, isAllday: true, category: 'allday', raw }
    )));
  }, [data]);

  const move = (offset: number) => {
    const calendar = calendarRef.current;
    if (!calendar) return;
    calendar.move(offset);
    setRange(getRange(calendar));
  };

  const handleClick = ({ target }: MouseEvent) => {
    if (!(target instanceof Element)) return;
    const date = target.closest<HTMLElement>('[data-date]')?.dataset.date;
    if (date) onDayClick?.(date, (data ?? []).filter(({ startTime }) => dayjs(startTime).isSame(date, 'day')), target);
  };

  return (
    <>
      <div className="header">
        <button className="calendar-icon cursor-pointer" type="button" aria-label="이전 달" onClick={() => move(-1)}><i className="icon-arrow-line-left" /></button>
        <div className="calendar-date" aria-live="polite">{range?.month}</div>
        <button className="calendar-icon cursor-pointer" type="button" aria-label="다음 달" onClick={() => move(1)}><i className="icon-arrow-line-right" /></button>
      </div>
      {error && <ErrorMessage error={error} />}
      <div ref={containerRef} className={`${className} ${isFetching ? 'opacity-01' : ''}`} onClick={handleClick} />
      {isFetching && <PageLoading />}
    </>
  );
}
