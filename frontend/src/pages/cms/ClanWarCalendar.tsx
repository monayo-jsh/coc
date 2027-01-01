import calendarLibCss from '@toast-ui/calendar/dist/toastui-calendar.min.css?inline';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchClanWarDetail, fetchClanWars, putNecessaryAttack } from '../../api/clanWar';
import type { ClanWar, ClanWarDetail, ClanWarParticipant } from '../../api/types';
import { ErrorMessage, Loading } from '../../components/common';
import { escapeHtml, MonthCalendar } from '../../components/MonthCalendar';
import { Page, PageHeader } from '../../layout/Page';
import { formatDate, formatMinuteSecond } from '../../lib/format';
import { convertBattleTypeName, convertWarTypeName, getWarTypeColor } from '../../lib/names';
import buttonCss from '../../styles/button.css?inline';
import calendarCss from '../../styles/cms/ClanWarCalendar.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

const STATE_NAMES: Record<string, string> = { preparation: '준비중', inWar: '진행중', warEnded: '종료', warCollected: '종료' };

function renderDay(wars: ClanWar[]) {
  const rows = [...wars].sort((a, b) => a.type.localeCompare(b.type) || a.startTime - b.startTime).map(({ warId, type, startTime, clanName }) => (
    `<div class="clan" data-war-id="${warId}">
       <span>${formatDate(startTime, 'HH:mm')}</span><span class="chip ml-5 cursor-pointer ${getWarTypeColor(type)}">${escapeHtml(clanName)}</span>
     </div>`
  ));
  return `<div class="day-wrap cell-wrap flex-colum flex-nowrap">${rows.join('')}</div>`;
}

function WarInfo({ war: { clanName, type, state, startTime, endTime, battleType, teamSize } }: { war: ClanWarDetail }) {
  const rows = [
    ['클랜명', <div className="chip bg-green">{clanName}</div>],
    ['인원', teamSize],
    ['유형', <div className={`chip ${getWarTypeColor(type)}`}>{convertWarTypeName(type)}</div>],
    ['전투', <div className={`chip ${battleType?.toLowerCase() === 'hardmode' ? 'bg-orange' : ''}`}>{convertBattleTypeName(battleType)}</div>],
    ['전투 시작', formatDate(startTime, 'YYYY-MM-DD HH:mm')],
    ['전투 종료', formatDate(endTime, 'YYYY-MM-DD HH:mm')],
    ['상태', STATE_NAMES[state] ?? state],
  ] as const;
  return (
    <div className="table mt-5 clan-war-info">
      <table className="table war-info"><tbody>{rows.map(([name, value]) => <tr key={name}><th className="th-wrap">{name}</th><td>{value}</td></tr>)}</tbody></table>
    </div>
  );
}

interface MemberRowsProps { member: ClanWarParticipant; attacksPerMember: number; isSaving: boolean; onToggle: () => void }
function MemberRows({ member: { tag, name, necessaryAttackYn, attacks }, attacksPerMember, isSaving, onToggle }: MemberRowsProps) {
  const rowCount = Math.max(attacksPerMember, attacks.length);
  return Array.from({ length: rowCount }, (_, i) => {
    const attack = attacks.at(i);
    return (
      <tr key={i} className={`table-tr row ${i ? '' : 'first'}`}>
        {!i && (
          <td className="user-info" rowSpan={rowCount}>
            <div className="td-wrap flex-colum flex-gap">
              <div className="name">{name}</div>
              <div className="chip">{tag}</div>
              <button className={`chip cursor-pointer necessary-attack-${necessaryAttackYn}`} type="button" disabled={isSaving}
                      aria-label={`${name} 강참 설정`} onClick={onToggle}>강참 설정</button>
            </div>
          </td>
        )}
        {attack ? (
          <>
            <td className="attack-info"><div className="td-wrap"><i className="fa-solid fa-star color-gold" /><span className="ml-5">{attack.stars}</span></div></td>
            <td className="attack-info"><div className="td-wrap"><div className="icon-damage" /><span className="ml-5">{attack.destructionPercentage}</span></div></td>
            <td className="attack-info"><div className="td-wrap"><div className="icon-clock" /><span className="ml-5">{formatMinuteSecond(attack.duration ?? 0)}</span></div></td>
          </>
        ) : <td className="attack-info" colSpan={3}><div className="td-wrap">공격 기록 없음</div></td>}
      </tr>
    );
  });
}

function WarDetail({ warId }: { warId: number }) {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const { data: war, error } = useQuery({ queryKey: ['clan-war', 'detail', warId], queryFn: () => fetchClanWarDetail(warId), placeholderData: keepPreviousData });

  const handleToggle = async (playerTag: string) => {
    if (!confirm('클랜전 강참 처리를 변경하시겠습니까?')) return;
    setIsSaving(true);
    if (await putNecessaryAttack(warId, playerTag)) {
      // 미공 캘린더도 강참 여부로 인원을 고른다
      await Promise.all([['clan-war'], ['calendar']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    }
    setIsSaving(false);
  };

  if (error) return <ErrorMessage error={error} />;
  if (!war) return <Loading />;
  return (
    <>
      <WarInfo war={war} />
      <div className="table mt-5 member-attack">
        <table className="table">
          <thead>
            <tr className="table-tr">
              <th className="table-th">플레이어 (태그)</th>
              {['획득별', '파괴율', '공격시간'].map((head) => <th key={head} className="table-th"><div className="th-wrap">{head}</div></th>)}
            </tr>
          </thead>
          <tbody className="table-tbody">
            {war.members.map((member) => (
              <MemberRows key={member.tag} member={member} attacksPerMember={war.attacksPerMember} isSaving={isSaving || war.warId !== warId}
                          onToggle={() => void handleToggle(member.tag)} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function ClanWarCalendar() {
  const [dayWars, setDayWars] = useState<ClanWar[]>([]);
  const [warId, setWarId] = useState<number>();

  const handleDayClick = (_date: string, wars: ClanWar[], target: Element) => {
    const selected = target.closest<HTMLElement>('[data-war-id]')?.dataset.warId;
    if (!selected) return;
    setDayWars([...wars].sort((a, b) => a.type.localeCompare(b.type) || a.startTime - b.startTime));
    setWarId(Number(selected));
  };

  return (
    <Page title="클랜전 캘린더" className="theme-dark cms cms-ClanWarCalendar" styles={[commonCss, buttonCss, calendarCss, calendarLibCss, themeCss, cmsCss]}>
      <PageHeader title="클랜전 캘린더" />
      <div className="contents">
        <div className="section-wrapper">
          <MonthCalendar className="clan-war-calendar" queryKey="war" fetchItems={fetchClanWars} renderDay={renderDay} onDayClick={handleDayClick} />
          {warId !== undefined && (
            <div className="clan-war-detail-wrap">
              <div className="clan-list radio-inputs">
                {dayWars.map((war) => (
                  <label key={war.warId} className="radio item">
                    <input type="radio" name="radio-clan" checked={war.warId === warId} onChange={() => setWarId(war.warId)} />
                    <span className="name">{war.clanName}</span>
                  </label>
                ))}
              </div>
              <WarDetail warId={warId} />
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
