import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchRaidScores, type RaidScore as Score } from '../../api/raid';
import { PageLoading } from '../../components/common';
import { Page, PageHeader } from '../../layout/Page';
import { formatDate } from '../../lib/format';
import { isDemotedScore, isMissingAttack } from '../../lib/raidRule';
import buttonCss from '../../styles/button.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import raidScoreCss from '../../styles/cms/raidScore.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';
import { PlayerTable, SearchInput, SearchTypeRadio, usePlayerSearch } from './PlayerSearch';
import { RaidCollectButton } from './raid/RaidCollectButton';

const renderCells = ({ seasonStartDate, seasonEndDate, clan, resourceLooted = 0, attacks }: Score) => (
  <>
    <td className="table-td">{formatDate(seasonStartDate, 'YY-MM-DD')} ~ {formatDate(seasonEndDate, 'DD')}</td>
    <td className="table-td"><span className="chip bg-green">{clan?.name ?? '정보 없음'}</span></td>
    <td className="table-td"><span className={`span-score ${isDemotedScore(resourceLooted) ? 'color-red' : ''}`}>{resourceLooted.toLocaleString()}</span></td>
    <td className="table-td"><span className={`span-attacks ${isMissingAttack(attacks) ? 'color-red' : ''}`}>{attacks}</span></td>
  </>
);

export default function RaidScore() {
  const search = usePlayerSearch();
  const { criteria } = search;
  const [isCollecting, setIsCollecting] = useState(false);
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['raid', 'scores', criteria],
    queryFn: () => fetchRaidScores(criteria?.type === 'tag' ? { playerTag: criteria.text } : { playerName: criteria?.text ?? '' }),
    enabled: !!criteria,
    staleTime: 0,
  });

  return (
    <Page title="습격전 기록 조회" className="theme-dark cms cms-RaidScore" styles={[commonCss, buttonCss, raidScoreCss, themeCss, cmsCss]}>
      <PageHeader title="습격전 기록 조회" />
      <div className="capital-raid">
        <div className="container">
          <div className="buttons">
            <SearchTypeRadio search={search} />
            <RaidCollectButton onCollected={async () => criteria && refetch()} onLoadingChange={setIsCollecting} />
          </div>
        </div>
        <div className={`body ${isCollecting ? 'opacity-01' : ''}`}>
          <SearchInput search={search} />
          <PlayerTable heads={['플레이어', '시즌', '진행 클랜', '점수', '공격수']} records={data} error={error} isLoading={isFetching} renderCells={renderCells} />
        </div>
      </div>
      {isCollecting && <PageLoading />}
    </Page>
  );
}
