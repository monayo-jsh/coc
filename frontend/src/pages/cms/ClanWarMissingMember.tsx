import { useQuery } from '@tanstack/react-query';
import { searchMissingAttacks, type MissingAttack } from '../../api/clanWar';
import { Page, PageHeader } from '../../layout/Page';
import { formatDate } from '../../lib/format';
import { getWarTypeColor } from '../../lib/names';
import buttonCss from '../../styles/button.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import memberMissingCss from '../../styles/cms/memberMissing.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';
import { PlayerTable, SearchInput, SearchTypeRadio, usePlayerSearch } from './PlayerSearch';

const renderCells = ({ clanName, warType, startTime }: MissingAttack) => (
  <>
    <td className="table-td clan"><span className={`chip ${getWarTypeColor(warType)}`}>{clanName}</span></td>
    <td className="table-td">{formatDate(startTime, 'YYYY년 MM월 DD일')}</td>
  </>
);

export default function ClanWarMissingMember() {
  const search = usePlayerSearch();
  const { criteria } = search;
  const { data, error, isFetching } = useQuery({
    queryKey: ['clan-war', 'missing', criteria],
    queryFn: () => searchMissingAttacks(criteria?.type === 'tag' ? { tag: criteria.text } : { name: criteria?.text ?? '' }),
    enabled: !!criteria,
    staleTime: 0,
  });

  return (
    <Page title="클랜전 미공 기록 조회" className="theme-dark cms cms-ClanWarMissingMember" styles={[commonCss, buttonCss, memberMissingCss, themeCss, cmsCss]}>
      <PageHeader title="클랜전 미공 조회" />
      <div className="section-wrapper">
        <div className="capital-raid">
          <div className="container"><div className="buttons"><SearchTypeRadio search={search} /></div></div>
          <div className="body">
            <SearchInput search={search} />
            <PlayerTable heads={['플레이어', '진행 클랜', '미공 날짜']} records={data} error={error} isLoading={isFetching}
                         tagClassName="chip tag m-1" renderCells={renderCells} />
          </div>
        </div>
      </div>
    </Page>
  );
}
