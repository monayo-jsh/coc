import { useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { getErrorMessage } from '../../api/client';
import { fetchAllPlayers } from '../../api/player';
import { Page, PageHeader } from '../../layout/Page';
import { writeExcelFile } from '../../lib/excel';
import { dayjs } from '../../lib/format';
import { toPlayerRows } from '../../lib/playerExcel';
import cmsCss from '../../styles/cms/cms.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

const MenuCard = ({ to, title, description }: { to: string; title: string; description: string }) => (
  <Link className="menu-card panel" to={`/clan/cms${to}`}><b>{title}</b><span>{description}</span></Link>
);

function DownloadButton() {
  const [isLoading, setIsLoading] = useState(false);
  const handleClick = async () => {
    if (!confirm('전체 클랜원 정보를 다운받으시겠습니까?')) return;
    setIsLoading(true);
    try {
      await writeExcelFile(`클랜원_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`, toPlayerRows(await fetchAllPlayers()));
    } catch (error) {
      console.error(error);
      alert(getErrorMessage(error));
    }
    setIsLoading(false);
  };
  return (
    <button className="menu-card panel" type="button" disabled={isLoading} onClick={handleClick}>
      <b>전체 클랜원</b><span>{isLoading ? '내려받는 중' : '엑셀 내려받기'}</span>
    </button>
  );
}

export default function Admin() {
  const { logout } = useOutletContext<{ logout: () => Promise<void> }>();
  return (
    <Page title="클랜 운영기능" className="theme-dark cms cms-Admin" styles={[commonCss, themeCss, cmsCss]}>
      <div className="page">
        <PageHeader title="운영 관리" />
        <section>
          <h2>클랜 관리</h2>
          <div className="cms-menu">
            <MenuCard to="/clan/manager" title="클랜 관리" description="클랜 등록·삭제, 메뉴 노출" />
            <MenuCard to="/member/manager" title="클랜원 관리" description="클랜원 등록·삭제" />
            <DownloadButton />
            <MenuCard to="/notice/manager" title="공지 관리" description="홈 화면 공지 등록" />
            <MenuCard to="/scheduler" title="스케줄러 현황" description="자동 수집 상태·수행시간" />
          </div>
        </section>
        <section>
          <h2>클랜전·리그전</h2>
          <div className="cms-menu">
            <MenuCard to="/clan/war/calendar" title="월 캘린더" description="전쟁 기록, 필참 설정" />
            <MenuCard to="/clan/war/calendar/missing" title="미공 캘린더" description="날짜별 미공 인원" />
            <MenuCard to="/clan/war/member/missing" title="미공 조회" description="클랜원별 미공 기록" />
            <MenuCard to="/clan/war/statistics/player?type=clan-war" title="클랜전 통계" description="월별 완파" />
            <MenuCard to="/clan/war/statistics/player?type=league-war" title="리그전 통계" description="월별 완파" />
          </div>
        </section>
        <section>
          <h2>습격전</h2>
          <div className="cms-menu">
            <MenuCard to="/raid/attack/season" title="미공·미달 현황" description="이번 시즌" />
            <MenuCard to="/raid" title="위반 현황" description="지난주 2만점 이하" />
            <MenuCard to="/raid/score" title="기록 조회" description="클랜원별 점수" />
          </div>
        </section>
        {/* 모바일 하단 탭에는 로그아웃을 둘 자리가 없다 */}
        <section><button className="ghost-button" type="button" onClick={() => void logout()}>로그아웃</button></section>
      </div>
    </Page>
  );
}
