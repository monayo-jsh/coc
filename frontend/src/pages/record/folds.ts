/** 상위 3명과 내 앞뒤 1명만 남기고 접을 구간. 한두 명은 접어도 자리가 줄지 않아 그대로 둔다 */
export function getFolds(count: number, myIndex: number) {
  const folds: { start: number; end: number }[] = [];
  if (myIndex < 0) return folds;

  const addFold = (start: number, end: number) => {
    if (end - start >= 2) folds.push({ start, end });
  };
  addFold(3, myIndex - 2);
  addFold(Math.max(3, myIndex + 2), count - 1);
  return folds;
}
