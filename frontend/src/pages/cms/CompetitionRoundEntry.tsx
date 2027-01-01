import calendarLibCss from '@toast-ui/calendar/dist/toastui-calendar.min.css?inline';
import { MonthCalendar } from '../../components/MonthCalendar';
import { Page } from '../../layout/Page';
import roundEntryCss from '../../styles/cms/competition/competitionRoundEntry.css?inline';
import commonCss from '../../styles/common.css?inline';
import lightCss from '../../styles/light.css?inline';

/** 라운드 일정을 조회하는 기능은 아직 서버에 없어 달력만 표시한다 */
export default function CompetitionRoundEntry() {
  return (
    <Page title="대회 라운드 엔트리 관리" className="" styles={[commonCss, roundEntryCss, calendarLibCss, lightCss]}>
      <div className="content-wrapper">
        <div className="header-card caption"><div className="bottom-section"><span className="title">대회 라운드 엔트리 관리</span></div></div>
        <div className="section-wrapper"><MonthCalendar className="competition-round-calendar" queryKey="round" /></div>
      </div>
    </Page>
  );
}
