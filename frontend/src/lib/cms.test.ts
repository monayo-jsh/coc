import { expect, test } from 'vitest';
import type { MissingAttack } from '../api/clanWar';
import { toMissingMessage } from './missingAttack';
import { groupByPlayer, toCriteria } from './playerSearch';
import { getCompleteRatio } from './warStatistics';

test('조합 중인 한글·기호·짧은 태그로는 조회하지 않는다', () => {
  expect(toCriteria('name', ' 가람1a ')).toEqual({ type: 'name', text: '가람1a' });
  expect(toCriteria('name', '가ㄹ')).toBeNull();
  expect(toCriteria('name', '')).toBeNull();
  expect(toCriteria('tag', '#ABCD')).toBeNull();
  expect(toCriteria('tag', 'ABCDEF')).toBeNull();
  expect(toCriteria('tag', '#ABCDE')).toEqual({ type: 'tag', text: '#ABCDE' });
});

test('이어지는 같은 플레이어만 묶는다', () => {
  expect(groupByPlayer([{ tag: 'a' }, { tag: 'a' }, { tag: 'b' }, { tag: 'a' }]).map((group) => group.length)).toEqual([2, 1, 1]);
});

test('진행 중인 전쟁의 미공에는 남은 시간을 붙인다', () => {
  const player = { clanName: '아카데미', clanOrder: 1, warType: 'NONE', warState: 'inWar', endTime: 5 * 3_600_000 + 7 * 60_000, name: '가람', necessaryAttackYn: 'Y' } as MissingAttack;
  expect(toMissingMessage('2027-01-15', [player, { ...player, name: '나래', necessaryAttackYn: 'N' }], 0))
    .toBe('2027-01-15 미공 (1명)\n\n[클랜전 진행중] 아카데미 (1명)\n=> 가람\n\n남은 시간: 5시간 07분\n');
});

test('공격이 없으면 완파율은 0이다', () => {
  expect(getCompleteRatio({ totalStars: 0, totalAttackCount: 0 })).toBe(0);
  expect(getCompleteRatio({ totalStars: 9, totalAttackCount: 4 })).toBe(75);
});
