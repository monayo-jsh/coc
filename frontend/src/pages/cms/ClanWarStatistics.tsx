import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchClanWarRecords, fetchLeagueWarRecords, type WarRecord } from '../../api/clanWar';
import { getErrorMessage } from '../../api/client';
import { ErrorMessage, PageLoading } from '../../components/common';
import { Page, PageHeader } from '../../layout/Page';
import { writeExcelFile } from '../../lib/excel';
import { dayjs, formatMinuteSecond } from '../../lib/format';
import { getCompleteRatio, sortRecords, toStatisticsRows, type Sort, type SortKey } from '../../lib/warStatistics';
import buttonCss from '../../styles/button.css?inline';
import statisticsCss from '../../styles/cms/ClanWarStatisticsPlayer.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import commonCss from '../../styles/common.css?inline';
import sortableCss from '../../styles/sortable.css?inline';
import themeCss from '../../styles/theme.css?inline';

const ALL = 'all';
const FIRST_MONTH = '2023-01';
const HEADS: [SortKey, string, string?][] = [['ratio', '총 공격수', '(완파율)'], ['stars', '총 획득별'], ['destruction', '총 파괴율'], ['duration', '평균 완파시간']];

/** 이번 달부터 거꾸로 */
function getMonths() {
  const months: string[] = [];
  for (let month = dayjs().startOf('month'); month.format('YYYY-MM') >= FIRST_MONTH; month = month.subtract(1, 'month')) months.push(month.format('YYYY-MM'));
  return months;
}

const RecordRow = ({ record, clanColor }: { record: WarRecord; clanColor: string }) => (
  <tr className="table-tr">
    <td className="table-td name">
      <div className="td-wrap flex-colum flex-gap">
        <div className="player-name">{record.name}</div><div className="chip">{record.tag}</div><div className={`chip ${clanColor}`}>{record.clanName}</div>
      </div>
    </td>
    <td className="table-td">
      <div className="td-wrap"><div className="icon-sword" /><div className="record">{record.totalAttackCount}</div></div>
      <div className="record">({getCompleteRatio(record).toFixed(2)} %)</div>
    </td>
    <td className="table-td">
      <div className="td-wrap"><i className="fa-solid fa-star color-gold" /><div className="record">{record.totalStars.toLocaleString()}</div></div>
      <div className="td-wrap summary-box">
        <div className="inner-wrap">
          <div className="count">3별: {record.threeStars.toLocaleString()}</div>
          <div className="count">2별: {record.twoStars.toLocaleString()}</div>
          <div className="count">1별: {record.oneStars.toLocaleString()}</div>
          <div className="count">0별: {record.zeroStars.toLocaleString()}</div>
        </div>
      </div>
    </td>
    <td className="table-td"><div className="td-wrap"><div className="icon-damage" /><div className="record">{record.totalDestructionPercentage} %</div></div></td>
    <td className="table-td"><div className="td-wrap"><div className="icon-clock" /><div className="record">{formatMinuteSecond(record.avgDuration)}</div></div></td>
  </tr>
);

function Statistics({ isClanWar }: { isClanWar: boolean }) {
  const [months] = useState(getMonths);
  const [month, setMonth] = useState(months[0]);
  const [clanName, setClanName] = useState(ALL);
  const [sort, setSort] = useState<Sort | null>(null);
  const monthIndex = months.indexOf(month);
  const name = isClanWar ? '클랜전' : '리그전';

  const { data: records, error } = useQuery({
    queryKey: ['clan-war', 'statistics', name, month],
    queryFn: () => (isClanWar ? fetchClanWarRecords : fetchLeagueWarRecords)(dayjs(`${month}-01`).valueOf(), '', 'ALL'),
  });
  const clanNames = [...new Set(sortRecords(records ?? [], null).map((record) => record.clanName))];
  const visibleRecords = sortRecords(records ?? [], sort).filter((record) => clanName === ALL || record.clanName === clanName);

  const changeMonth = (value: string) => { setMonth(value); setClanName(ALL); };
  const handleSort = (key: SortKey) => setSort({ key, isDescending: !(sort?.key === key && sort.isDescending) });
  const handleDownload = async () => {
    if (!records || !confirm(`[${month}] ${name} 완파 통계를 다운로드받으시겠습니까?`)) return;
    try {
      await writeExcelFile(`${month} ${name} 완파 통계.xlsx`, toStatisticsRows(records));
    } catch (error) {
      console.error(error);
      alert(getErrorMessage(error));
    }
  };

  return (
    <div className="section-wrapper">
      <div className="section-item">
        <div className={`body ${records || error ? '' : 'opacity-01'}`}>
          <div className="container">
            <div className="inner-section">
              <div className="picker">
                <select className="input-month" aria-label="조회할 달" value={month} onChange={(event) => changeMonth(event.target.value)}>
                  {months.map((value) => <option key={value}>{value}</option>)}
                </select>
                <button className="picker-icon-wrapper cursor-pointer" type="button" aria-label="이전 달" disabled={monthIndex === months.length - 1}
                        onClick={() => changeMonth(months[monthIndex + 1])}><i className="icon-arrow-line-left" /></button>
                <button className="picker-icon-wrapper cursor-pointer" type="button" aria-label="다음 달" disabled={!monthIndex}
                        onClick={() => changeMonth(months[monthIndex - 1])}><i className="icon-arrow-line-right" /></button>
              </div>
              <div className="buttons">
                <div className="button-chip"><button className="refresh" type="button" disabled={!records} onClick={handleDownload}>엑셀 다운</button></div>
              </div>
            </div>
            <div className="inner-section">
              <div className="radio-inputs">
                {[ALL, ...clanNames].map((value) => (
                  <label key={value} className="radio item">
                    <input type="radio" name="radio-clan" checked={clanName === value} onChange={() => setClanName(value)} />
                    <span className="name">{value === ALL ? '전체' : value}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="container contents">
            {error ? <ErrorMessage error={error} /> : (
              <table className="table sortable">
                <thead className="table-thead">
                  <tr className="table-tr">
                    <th className="table-th no-sort">이름</th>
                    {HEADS.map(([key, text, subText]) => (
                      <th key={key} className="table-th" aria-sort={sort?.key === key ? (sort.isDescending ? 'descending' : 'ascending') : undefined} onClick={() => handleSort(key)}>
                        {text}{subText && <><br />{subText}</>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="table-tbody">
                  {visibleRecords.map((record) => <RecordRow key={`${record.clanTag}${record.tag}`} record={record} clanColor={isClanWar ? 'bg-green' : 'bg-crimson'} />)}
                  {!visibleRecords.length && <tr className="table-tr"><td className="table-td empty" colSpan={5}>{records ? '데이터 없음' : ''}</td></tr>}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      {!records && !error && <PageLoading />}
    </div>
  );
}

export default function ClanWarStatistics() {
  const [searchParams] = useSearchParams();
  const isClanWar = searchParams.get('type') === 'clan-war';
  return (
    <Page title="월별 완파 통계" className="theme-dark cms cms-ClanWarStatisticsPlayer" styles={[commonCss, buttonCss, statisticsCss, sortableCss, themeCss, cmsCss]}>
      <PageHeader title={`${isClanWar ? '클랜전' : '리그전'} 월별 완파 통계`} />
      <Statistics key={String(isClanWar)} isClanWar={isClanWar} />
    </Page>
  );
}
