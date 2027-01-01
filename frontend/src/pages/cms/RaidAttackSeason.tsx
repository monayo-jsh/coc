import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchClans } from '../../api/clan';
import { fetchRaidAttacks, type RaidScore } from '../../api/raid';
import { ErrorMessage, PageLoading } from '../../components/common';
import { Page, PageHeader } from '../../layout/Page';
import { isDemotedScore, isMissingAttack } from '../../lib/raidRule';
import buttonCss from '../../styles/button.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import raidAttackSeasonCss from '../../styles/cms/raidAttackSeason.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';
import { RaidCollectButton } from './raid/RaidCollectButton';

const Row = ({ record: { tag, name, clan, resourceLooted = 0, attacks } }: { record: RaidScore }) => (
  <tr className="table-tr start">
    <td className="table-td name">{name}<br /><span className="chip">{tag}</span></td>
    <td className="table-td">{clan ? <span className="chip bg-green">{clan.name}</span> : '정보 없음'}</td>
    <td className="table-td"><span className="span-score">{resourceLooted.toLocaleString()}</span></td>
    <td className="table-td"><span className="span-attacks">{attacks}</span></td>
  </tr>
);

interface RecordTableProps { title: string; className: string; captionClassName?: string; records: RaidScore[]; highTierTags: Set<string> }
function RecordTable({ title, className, captionClassName = '', records, highTierTags }: RecordTableProps) {
  const isHighTier = ({ clan }: RaidScore) => !!clan && highTierTags.has(clan.tag);
  const groups = [
    { name: 'high-tier', records: records.filter(isHighTier) },
    { name: 'free-tier', records: records.filter((record) => !isHighTier(record)) },
  ];
  return (
    <div className="container contents">
      <table className={`table ${className}`}>
        <caption className={`table-caption ${captionClassName}`}>{title} 목록</caption>
        <thead className="table-thead">
          <tr className="table-tr">{['플레이어', '진행 클랜', '점수', '공격수'].map((head) => <th key={head} className="table-th">{head}</th>)}</tr>
        </thead>
        {records.length ? groups.map((group) => (
          <tbody key={group.name} className={`table-tbody ${group.name}`}>
            {group.records.map((record) => <Row key={record.id ?? record.tag} record={record} />)}
          </tbody>
        )) : (
          <tbody className="table-tbody"><tr className="table-tr"><td className="table-td" colSpan={4}>{title} 없음</td></tr></tbody>
        )}
      </table>
    </div>
  );
}

export default function RaidAttackSeason() {
  const [isCollecting, setIsCollecting] = useState(false);
  const clans = useQuery({ queryKey: ['clans', 'capital'], queryFn: () => fetchClans('capital') });
  const attacks = useQuery({ queryKey: ['raid', 'attacks'], queryFn: () => fetchRaidAttacks() });

  const error = clans.error ?? attacks.error;
  const isLoading = isCollecting || (!error && !(clans.data && attacks.data));
  const highTierTags = new Set(clans.data?.filter(({ clanCapital }) => clanCapital?.tier === 1).map(({ tag }) => tag));
  const missing = attacks.data?.filter((record) => isMissingAttack(record.attacks)) ?? [];
  const demoted = attacks.data?.filter((record) => !isMissingAttack(record.attacks) && isDemotedScore(record.resourceLooted)) ?? [];

  return (
    <Page title="습격전 미공/미달 조회" className="theme-dark cms cms-RaidAttackSeason" styles={[commonCss, buttonCss, raidAttackSeasonCss, themeCss, cmsCss]}>
      <PageHeader title="이번 시즌 미공·미달" />
      <div className="capital-raid">
        <div className="container">
          <div className="buttons"><RaidCollectButton onCollected={attacks.refetch} onLoadingChange={setIsCollecting} /></div>
        </div>
        {error ? <ErrorMessage error={error} /> : (
          <div className={`body ${isLoading ? 'opacity-01' : ''}`}>
            <RecordTable title="미공" className="missing-attack" records={missing} highTierTags={highTierTags} />
            <RecordTable title="미달" className="demoted-attacked" captionClassName="bg-gold" records={demoted} highTierTags={highTierTags} />
          </div>
        )}
      </div>
      {isLoading && <PageLoading />}
    </Page>
  );
}
