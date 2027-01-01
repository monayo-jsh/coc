import calendarLibCss from '@toast-ui/calendar/dist/toastui-calendar.min.css?inline';
import { fetchMissingAttacks, type MissingAttack } from '../../api/clanWar';
import { escapeHtml, MonthCalendar } from '../../components/MonthCalendar';
import { Page, PageHeader } from '../../layout/Page';
import { copyClipboard } from '../../lib/browser';
import { toMissingMessage } from '../../lib/missingAttack';
import { getWarTypeColor } from '../../lib/names';
import calendarCss from '../../styles/cms/ClanWarCalendar.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

function renderDay(players: MissingAttack[]) {
  const chips = players.filter(({ necessaryAttackYn }) => necessaryAttackYn === 'Y')
                       .sort((a, b) => a.warType.localeCompare(b.warType) || a.name.length - b.name.length)
                       .map(({ warType, name }) => `<span class="chip m-1 ${getWarTypeColor(warType)}">${escapeHtml(name)}</span>`);
  return `<div class="cell-wrap cursor-pointer">${chips.join('')}</div>`;
}

const handleDayClick = (date: string, players: MissingAttack[]) => void copyClipboard(toMissingMessage(date, players), '미공 목록');

export default function ClanWarMissingCalendar() {
  return (
    <Page title="미공 캘린더" className="theme-dark cms cms-ClanWarMissingCalendar" styles={[commonCss, calendarCss, calendarLibCss, themeCss, cmsCss]}>
      <PageHeader title="미공 캘린더" />
      <div className="contents">
        <div className="section-wrapper">
          <MonthCalendar className="clan-war-calendar" queryKey="missing" fetchItems={fetchMissingAttacks} renderDay={renderDay} onDayClick={handleDayClick} />
        </div>
      </div>
    </Page>
  );
}
