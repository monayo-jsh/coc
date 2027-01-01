import { useQueries, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchClans, fetchCurrentWar } from '../api/clan';
import { fetchClanWarParticipants } from '../api/clanWar';
import type { CurrentWar } from '../api/types';
import { ClanLoadingCard, Empty, ErrorMessage, Loading, Segment } from '../components/common';
import { IdleClans, MissingAttacks, WarCard } from '../components/WarCard';
import { Page, PageHeader } from '../layout/Page';
import { toastMessage } from '../lib/browser';
import { getMissingMembers } from '../lib/war';
import warBoardCss from '../styles/clan/warBoard.css?inline';
import commonCss from '../styles/common.css?inline';
import themeCss from '../styles/theme.css?inline';
import townhallCss from '../styles/townhall.css?inline';

type PageType = 'none' | 'parallel';
const STATE_ORDER = ['inWar', 'preparation', 'warEnded'];

const isActive = (war: CurrentWar) => STATE_ORDER.includes(war.state) && !!war.opponent?.name;

/** 새로고침에 실패하면 보던 전쟁 정보를 그대로 두고 알린다 */
async function refresh(refetch: () => Promise<{ isError: boolean }>) {
  if ((await refetch()).isError) toastMessage('새로고침하지 못했습니다');
}

async function loadWar(clanTag: string) {
  const war = await fetchCurrentWar(clanTag);
  if (!['inWar', 'warEnded'].includes(war.state)) return { war };
  try {
    const players = await fetchClanWarParticipants(clanTag, war.startTime, 'N');
    return { war, optionalTags: new Set(players.map(({ tag }) => tag)) };
  } catch (error) {
    // 강참 표시만 빠지므로 전쟁 정보는 그대로 보여 준다
    console.error(error);
    return { war, isOptionalFailed: true };
  }
}

function WarBoard({ type }: { type: PageType }) {
  const [tab, setTab] = useState<'progress' | 'missing'>('progress');
  const { data: clans = [], isPending, error } = useQuery({ queryKey: ['clans', type], queryFn: () => fetchClans(type) });
  const results = useQueries({
    queries: clans.map(({ tag }) => ({
      queryKey: ['current-war', type, tag],
      queryFn: () => loadWar(tag),
      // 실시간 정보이므로 남겨 두지 않고 들어올 때마다 새로 조회한다
      staleTime: 0,
      gcTime: 0,
    })),
  });

  const items = clans.map((clan, index) => ({ ...clan, query: results[index] }));
  const pendingClans = items.filter(({ query }) => query.isPending);
  const activeClans = items
    .flatMap(({ tag, query }) => (query.data && isActive(query.data.war) ? [{ tag, query, ...query.data }] : []))
    .sort((a, b) => STATE_ORDER.indexOf(a.war.state) - STATE_ORDER.indexOf(b.war.state));
  const idleClans = items
    .filter(({ query }) => query.isLoadingError || (query.data && !isActive(query.data.war)))
    .map(({ tag, name, query }) => ({ tag, name, reason: query.isLoadingError ? '정보를 불러오지 못함' : '전쟁 중이 아님' }));
  const missingClans = activeClans.filter(({ war }) => war.state !== 'preparation' && getMissingMembers(war).length);
  const isFailed = results.some((query) => query.isLoadingError);

  const renderProgress = () => {
    if (isPending) return <Loading />;
    if (error) return <ErrorMessage error={error} />;
    if (!clans.length) return <Empty>등록된 클랜이 없습니다</Empty>;
    return (
      <>
        {activeClans.map(({ tag, war, query }) => (
          <WarCard key={tag} clanTag={tag} war={war} onRefresh={() => void refresh(query.refetch)} isRefreshing={query.isFetching} />
        ))}
        {pendingClans.map(({ tag, name }) => <ClanLoadingCard key={tag} name={name} />)}
        {!!idleClans.length && <IdleClans clans={idleClans} />}
      </>
    );
  };

  const renderMissing = () => {
    if (error) return <ErrorMessage error={error} />;
    if (!missingClans.length) {
      if (isPending || pendingClans.length) return <Loading />;
      return <Empty>{isFailed ? '일부 클랜의 전쟁 정보를 불러오지 못했습니다' : '남은 공격이 없습니다'}</Empty>;
    }
    return (
      <>
        {isFailed && <p className="data-notice" role="alert">일부 클랜의 전쟁 정보를 불러오지 못했습니다</p>}
        {missingClans.some(({ isOptionalFailed }) => isOptionalFailed) && <p className="data-notice" role="alert">강참 여부를 불러오지 못했습니다</p>}
        {missingClans.map(({ tag, war, optionalTags }) => <MissingAttacks key={tag} war={war} optionalTags={optionalTags} />)}
      </>
    );
  };

  return (
    <>
      <Segment className="tabs" options={[['progress', '진행 현황'], ['missing', '남은 공격']]} value={tab} onChange={setTab} />
      <div hidden={tab !== 'progress'}>{renderProgress()}</div>
      <div hidden={tab !== 'missing'}>{renderMissing()}</div>
    </>
  );
}

export default function War() {
  const [searchParams] = useSearchParams();
  const type: PageType = searchParams.get('type') === 'parallel' ? 'parallel' : 'none';
  const title = type === 'parallel' ? '병행클랜전' : '클랜전';
  return (
    <Page title={`${title} 현황`} styles={[commonCss, townhallCss, themeCss, warBoardCss]}>
      <div className="page war-page">
        <PageHeader title={title} isTitleHidden />
        <WarBoard key={type} type={type} />
      </div>
    </Page>
  );
}
