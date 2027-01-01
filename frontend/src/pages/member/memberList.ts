import type { Player } from '../../api/types';

export type MemberSort = 'trophies' | 'hero-level-sum';

const escapeRegExp = (text: string) => text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');

const GA = '가'.charCodeAt(0);
const SYLLABLES_PER_INITIAL = 588;
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

function toPattern(char: string) {
  if (/[가-힣]/.test(char)) {
    const code = char.charCodeAt(0);
    // 받침이 없으면 받침을 입력하는 중일 수 있어 받침이 있는 글자도 찾는다
    return (code - GA) % 28 ? char : `[${char}-${String.fromCharCode(code + 27)}]`;
  }
  const initial = INITIALS.indexOf(char);
  if (initial < 0) return escapeRegExp(char);

  const begin = GA + initial * SYLLABLES_PER_INITIAL;
  return `[${char}${String.fromCharCode(begin)}-${String.fromCharCode(begin + SYLLABLES_PER_INITIAL - 1)}]`;
}

/** 입력한 글자가 순서대로 들어 있으면 찾는다. 초성만 입력해도 된다 */
export const createMatcher = (keyword: string) => new RegExp(keyword.split('').map(toPattern).join('.*?'));

export function searchMembers(members: Player[], keyword: string) {
  if (!keyword) return members;
  const matcher = createMatcher(keyword);
  return members.filter(({ name, nickname }) => matcher.test(name) || (!!nickname && matcher.test(nickname)));
}

export function sortMembers(members: Player[], sort: MemberSort) {
  return [...members].sort(sort === 'trophies'
    ? (a, b) => b.trophies - a.trophies || b.name.localeCompare(a.name)
    : (a, b) => b.heroTotalLevel - a.heroTotalLevel || b.trophies - a.trophies);
}
