import { describe, expect, it } from 'vitest';
import { convertLeagueName, toImageClass } from './names';
import { getRaidStatus } from './raidSeason';

describe('습격전 일정 (한국 시간)', () => {
  it.each([
    ['2026-12-31T00:00+09:00', 'scheduled'], // 목요일
    ['2027-01-01T15:59+09:00', 'scheduled'],
    ['2027-01-01T16:00+09:00', 'live'], // 금요일
    ['2027-01-04T15:59+09:00', 'live'],
    ['2027-01-04T16:00+09:00', 'ended'], // 월요일
    ['2027-01-05T00:00+09:00', undefined], // 화요일
    ['2027-01-06T23:59+09:00', undefined],
  ])('%s', (time, state) => expect(getRaidStatus(Date.parse(time))?.state).toBe(state));
});

it('리그 이름', () => {
  expect(convertLeagueName('Electro League 33')).toBe('일렉트로 리그 33');
  expect(convertLeagueName('Legend League')).toBe('전설 리그');
  expect(convertLeagueName('Champion League II')).toBe('챔피언 리그 II');
  expect(convertLeagueName('새 리그')).toBe('새 리그');
});

it('이미지 class', () => expect(toImageClass('P.E.K.K.A Titan')).toBe('pekka_titan'));
