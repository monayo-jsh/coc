import { useQuery, useQueryClient } from '@tanstack/react-query';
import { startTransition, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { delegate } from 'tippy.js';
import tippyCss from 'tippy.js/dist/tippy.css?inline';
import { deletePlayer, fetchLeagues, fetchPlayersSummary } from '../api/player';
import type { Player } from '../api/types';
import { ErrorMessage, PageLoading, Segment } from '../components/common';
import { Page, PageHeader } from '../layout/Page';
import memberCardCss from '../styles/clan/memberCard.css?inline';
import commonCss from '../styles/common.css?inline';
import effectsCss from '../styles/effects.css?inline';
import heroCss from '../styles/hero.css?inline';
import themeCss from '../styles/theme.css?inline';
import townhallCss from '../styles/townhall.css?inline';
import { ICON_STYLES } from './member/icons';
import { MemberCard, type CardState } from './member/MemberCard';
import { searchMembers, sortMembers, type MemberSort } from './member/memberList';
import { MemberRegister } from './member/MemberRegister';

const STYLES = [tippyCss, commonCss, townhallCss, heroCss, ...ICON_STYLES, themeCss, memberCardCss, effectsCss];
const SORTS = [['trophies', '트로피순'], ['hero-level-sum', '영웅합순']] as const;
const INFO = [['클랜원 정보', '5분마다']] as const;
const DEFAULT_CARD: CardState = {};

type Mode = 'list' | 'search' | 'manage';
const TITLES: Record<Mode, { title: string; heading: string }> = {
  list: { title: '클랜원 현황', heading: '클랜원' },
  search: { title: '클랜원 검색', heading: '클랜원 검색' },
  manage: { title: '클랜원 관리', heading: '클랜원 관리' },
};

/** 수백 명의 아이콘마다 만들지 않고, 가리킨 아이콘에만 설명을 만든다 */
function useTooltips() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const instance = delegate(ref.current, { target: '[data-tippy-content]', animation: 'fade', theme: 'darkgray', arrow: false });
    return () => instance.destroy();
  }, []);
  return ref;
}

function MemberPage({ mode }: { mode: Mode }) {
  const queryClient = useQueryClient();
  const pageRef = useTooltips();
  const [sort, setSort] = useState<MemberSort>('trophies');
  const [keyword, setKeyword] = useState('');
  const [isAllChecked, setIsAllChecked] = useState(false);
  const [isAllOpen, setIsAllOpen] = useState(false);
  const [cards, setCards] = useState<Record<string, CardState>>({});

  const { data: members, error, isPending } = useQuery({ queryKey: ['players', 'summary'], queryFn: fetchPlayersSummary });
  const { data: leagues } = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues });
  const unranked = leagues?.find(({ name }) => name === 'Unranked');

  // 수백 명을 다시 그리는 동안에도 입력이 밀리지 않게 한다
  const listKeyword = useDeferredValue(keyword);
  const listSort = useDeferredValue(sort);
  const visibleMembers = useMemo(() => {
    if (!members || (mode === 'search' && !listKeyword)) return [];
    return sortMembers(searchMembers(members, listKeyword), listSort);
  }, [members, mode, listKeyword, listSort]);

  const handleCardChange = useCallback((tag: string, change: Partial<CardState>) => {
    setCards((current) => ({ ...current, [tag]: { ...current[tag], ...change } }));
  }, []);

  const handleRemove = useCallback(async ({ tag, name }: Player) => {
    if (!confirm(`${name}(${tag}) 클랜원을 삭제하시겠습니까 ?`)) return;
    if (await deletePlayer(tag)) await queryClient.invalidateQueries({ queryKey: ['players'] });
  }, [queryClient]);

  const handleAllOpenChange = (isOpen: boolean) => {
    setIsAllChecked(isOpen);
    startTransition(() => {
      setIsAllOpen(isOpen);
      setCards((current) => Object.fromEntries(Object.entries(current).map(([tag, card]) => [tag, { ...card, isOpen: undefined }])));
    });
  };

  const scrollTop = () => window.scrollTo({ top: 0 });
  const { title, heading } = TITLES[mode];
  return (
    <Page title={title} styles={STYLES}>
      <div className="page" ref={pageRef}>
        <PageHeader title={heading} info={INFO} />
        {mode === 'manage' && <MemberRegister members={members ?? []} unranked={unranked} />}

        <div className="member-toolbar">
          <Segment options={SORTS} value={sort} onChange={(value) => { setSort(value); scrollTop(); }} />
          <input className="search-input" type="search" placeholder="이름·별명 검색 (초성 가능)" aria-label="클랜원 이름 또는 별명 검색"
                 autoFocus={mode === 'search'} value={keyword} onChange={(event) => { setKeyword(event.target.value); scrollTop(); }} />
          <label className="expand-all">
            <input className="switch-card" type="checkbox" checked={isAllChecked} onChange={(event) => handleAllOpenChange(event.target.checked)} />
            <span>장비 펼치기</span>
          </label>
        </div>

        <div className="member-summary">
          <div className="label total">전체 <span className="count">{visibleMembers.length.toLocaleString()}</span></div>
        </div>

        {isPending && <PageLoading />}
        {error && !members ? <ErrorMessage error={error} /> : (
          <div className="clan-members">
            {members && !visibleMembers.length && (
              <div className="empty">{mode === 'search' && !listKeyword ? '이름이나 별명을 입력하세요' : '일치하는 클랜원이 없습니다'}</div>
            )}
            {visibleMembers.map((player) => (
              <MemberCard key={player.tag} player={player} unranked={unranked} card={cards[player.tag] ?? DEFAULT_CARD} isAllOpen={isAllOpen}
                          canSetNickname={mode === 'search'} onChange={handleCardChange} onRemove={mode === 'manage' ? handleRemove : undefined} />
            ))}
          </div>
        )}
      </div>
    </Page>
  );
}

const MODES: Record<string, Mode> = { '/find/member': 'search', '/clan/cms/member/manager': 'manage' };

export default function Member() {
  const { pathname } = useLocation();
  const mode = MODES[pathname] ?? 'list';
  return <MemberPage key={mode} mode={mode} />;
}
