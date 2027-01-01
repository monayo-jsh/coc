import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import duration, { type Duration } from 'dayjs/plugin/duration';

dayjs.extend(duration);
dayjs.locale('ko');

export { dayjs };

export const formatMinuteSecond = (seconds: number) => dayjs.duration(seconds * 1000).format('m분 ss초');

/** 남은 시간 - 예) 5일 2시간, 9시간 22분, 3분 */
export function formatRemainTime(time: number | string) {
  const minutes = Math.max(0, dayjs(time).diff(dayjs(), 'minute'));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);

  if (days) return `${days}일 ${hours}시간`;
  if (hours) return `${hours}시간 ${minutes % 60}분`;
  return `${minutes}분`;
}

/** 예) 1일 2시간 3분 4초 */
export function formatDayHourMinuteSecond(time: Duration) {
  if (time.asDays() >= 1) return `${Math.floor(time.asDays())}일 ${time.format('H시간 m분 s초')}`;
  return time.hours() > 0 ? time.format('H시간 m분 s초') : time.format('m분 s초');
}

export const formatDate = (date: dayjs.ConfigType, format = 'YYYY-MM-DD') => dayjs(date).format(format);
