export type SearchType = 'name' | 'tag';
export type PlayerCriteria = { type: SearchType; text: string };

const COMPLETE_NAME = /^[가-힣A-Za-z0-9]+$/;
const MIN_TAG_LENGTH = 6;

/** 입력할 때마다 조회하므로, 조합 중인 한글이나 덜 쓴 태그로는 조회하지 않는다 */
export function toCriteria(type: SearchType, input: string): PlayerCriteria | null {
  const text = input.trim();
  const isReady = type === 'name' ? COMPLETE_NAME.test(text) : text.startsWith('#') && text.length >= MIN_TAG_LENGTH;
  return isReady ? { type, text } : null;
}

/** 이어지는 같은 플레이어의 기록을 한 칸으로 묶는다 */
export function groupByPlayer<T extends { tag: string }>(records: T[]) {
  const groups: T[][] = [];
  for (const record of records) {
    const last = groups.at(-1);
    if (last?.[0].tag === record.tag) last.push(record);
    else groups.push([record]);
  }
  return groups;
}
