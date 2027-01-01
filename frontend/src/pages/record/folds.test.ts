import { expect, it } from 'vitest';
import { getFolds } from './folds';

it.each([
  ['가운데면 위아래를 접는다', 100, 49, [[3, 47], [51, 99]]],
  ['1위면 아래만 접는다', 100, 0, [[3, 99]]],
  ['꼴찌면 위만 접는다', 100, 99, [[3, 97]]],
  ['두 명 이하는 접지 않는다', 8, 6, []],
  ['세 명부터 접는다', 9, 7, [[3, 5]]],
  ['내가 없으면 접지 않는다', 100, -1, []],
])('%s', (_, count, myIndex, expected) => {
  expect(getFolds(count, myIndex).map(({ start, end }) => [start, end])).toEqual(expected);
});
