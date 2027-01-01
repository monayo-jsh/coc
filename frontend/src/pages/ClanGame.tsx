import { useQuery } from '@tanstack/react-query';
import { fetchLatestClanGame, type ClanGame as ClanGameData } from '../api/clan';
import { Empty, ErrorMessage, Loading } from '../components/common';
import { Page, PageHeader } from '../layout/Page';
import gameCss from '../styles/clan/game.css?inline';
import commonCss from '../styles/common.css?inline';
import themeCss from '../styles/theme.css?inline';

const Stat = ({ label, value }: { label: string; value: string }) => <div className="stat"><b>{value}</b><span>{label}</span></div>;

function GameBoard({ progressDate, completedPoint, records }: ClanGameData) {
  // 완료 점수를 넘은 점수는 인정되지 않는다. 점수가 같으면 먼저 달성한 순서
  const sortedRecords = records
    .map((record) => ({ ...record, point: Math.min(record.point, completedPoint) }))
    .sort((a, b) => b.point - a.point || Date.parse(a.achievementDate ?? '') - Date.parse(b.achievementDate ?? '') || 0);
  const [, year, month] = progressDate.match(/^(\d{4})-?(\d{2})/) ?? []; // yyyyMM

  return (
    <>
      <div className="summary panel">
        <div className="summary-title">
          <div className="game-logo" />
          <h2>{month ? `${year}년 ${Number(month)}월` : '최근 클랜게임'}</h2>
        </div>
        <div className="stats">
          <Stat label="참여" value={`${sortedRecords.filter(({ point }) => point > 0).length}명`} />
          <Stat label="완료" value={`${sortedRecords.filter(({ point }) => point >= completedPoint).length}명`} />
          <Stat label="완료 점수" value={completedPoint.toLocaleString()} />
          <Stat label="합계" value={sortedRecords.reduce((sum, { point }) => sum + point, 0).toLocaleString()} />
        </div>
      </div>
      <div className="panel">
        {sortedRecords.map(({ tag, name, point }, index) => {
          const isCompleted = point >= completedPoint;
          return (
            <div key={tag} className={`game-record ${isCompleted ? 'completed' : ''}`}>
              <span className="no">{index + 1}</span>
              <div className="content">
                <div className="title">
                  <span className="name">{name}</span>
                  <b>{isCompleted && '완료 '}{point.toLocaleString()}</b>
                </div>
                <div className="progress"><div style={{ width: `${Math.min(100, (point / completedPoint) * 100)}%` }} /></div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function ClanGame() {
  const { data, isPending, error } = useQuery({ queryKey: ['clan-game', 'latest'], queryFn: fetchLatestClanGame });

  const renderContent = () => {
    if (isPending) return <Loading />;
    if (error) return <ErrorMessage error={error} />;
    if (!data.records?.length) return <Empty>클랜게임 기록이 없습니다. 매월 22일부터 28일까지 집계합니다.</Empty>;
    return <GameBoard {...data} />;
  };

  return (
    <Page title="클랜게임 현황" styles={[commonCss, themeCss, gameCss]}>
      <div className="page game-page">
        <PageHeader title="클랜게임" info={[['클랜게임 점수', '5분마다']]} isTitleHidden />
        <div className="game">{renderContent()}</div>
      </div>
    </Page>
  );
}
