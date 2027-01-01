const HOUR = 60 * 60 * 1000;
const WEEK = 7 * 24 * HOUR;
const FIRST_START = Date.UTC(2026, 11, 25, 7); // 금요일 16시(한국 시간)
const NOTICE = 40 * HOUR; // 시작 전날(목요일) 0시부터

/** 습격전은 매주 금요일 16시 ~ 월요일 16시(한국 시간). 목요일부터 예정으로 알리고 화·수요일에는 숨긴다 */
export function getRaidStatus(now: number) {
  const week = Math.floor((now + NOTICE - FIRST_START) / WEEK);
  const startTime = FIRST_START + week * WEEK;
  const endTime = startTime + 72 * HOUR;
  if (now >= endTime + 8 * HOUR) return null; // 화요일 0시부터 숨김

  const state = now < startTime ? 'scheduled' : now < endTime ? 'live' : 'ended';
  return { startTime, endTime, state } as const;
}
