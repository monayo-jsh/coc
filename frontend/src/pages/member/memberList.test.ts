import { describe, expect, it } from 'vitest';
import type { Player } from '../../api/types';
import { createMatcher, searchMembers, sortMembers } from './memberList';

const member = (name: string, values: Partial<Player> = {}) => ({ tag: `#${name}`, name, trophies: 0, heroTotalLevel: 0, ...values }) as Player;
const names = (members: Player[]) => members.map(({ name }) => name);

describe('이름 검색', () => {
  it.each([
    ['ㅎㄱㄷ', '홍길동', true],
    ['ㅎㄷ', '홍길동', true], // 사이에 다른 글자가 있어도 찾는다
    ['ㄷㅎ', '홍길동', false],
    ['ㅆ', '쌍둥이', true],
    ['ㅅ', '쌍둥이', false],
    ['ㅎ', '힣', true],
    ['ㄱ', 'ㄱㄱ', true],
    ['호', '홍길동', true], // 받침을 입력하기 전
    ['홍', '호랑이', false],
    ['길ㄷ', '홍길동', true],
    ['a.b', 'a.b', true],
    ['.', 'abc', false],
    ['[(*', '[(*', true],
    ['\\', 'a\\b', true],
    ['^-$', '^-$', true],
    ['🔥', '불🔥', true],
  ])('%s → %s: %s', (keyword, name, expected) => expect(createMatcher(keyword).test(name)).toBe(expected));

  it('별명으로도 찾고, 검색어가 없으면 모두 보여준다', () => {
    const members = [member('alpha', { nickname: '철수' }), member('beta')];
    expect(names(searchMembers(members, 'ㅊㅅ'))).toEqual(['alpha']);
    expect(searchMembers(members, '')).toHaveLength(2);
  });
});

describe('정렬', () => {
  const members = [
    member('a', { trophies: 10, heroTotalLevel: 300 }),
    member('b', { trophies: 30, heroTotalLevel: 100 }),
    member('c', { trophies: 20, heroTotalLevel: 300 }),
  ];
  it('트로피순', () => expect(names(sortMembers(members, 'trophies'))).toEqual(['b', 'c', 'a']));
  it('영웅합이 같으면 트로피순', () => expect(names(sortMembers(members, 'hero-level-sum'))).toEqual(['c', 'a', 'b']));
  it('조회한 목록을 바꾸지 않는다', () => {
    sortMembers(members, 'trophies');
    expect(names(members)).toEqual(['a', 'b', 'c']);
  });
});
