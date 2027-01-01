import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import tippyCss from 'tippy.js/dist/tippy.css?inline';
import { fetchClans } from '../../api/clan';
import {
  createCompetition, fetchCompetitions, participateCompetition, updateCompetition, type Competition as CompetitionData, type CompetitionBody,
} from '../../api/competition';
import type { Clan } from '../../api/types';
import { ErrorMessage, Loading, useTooltip } from '../../components/common';
import { Page } from '../../layout/Page';
import { formatDate } from '../../lib/format';
import competitionCss from '../../styles/cms/competition/competition.css?inline';
import commonCss from '../../styles/common.css?inline';
import lightCss from '../../styles/light.css?inline';
import { CompetitionFields } from './competition/CompetitionFields';
import { Roasters } from './competition/Roasters';

const COMPETITIONS_KEY = ['competitions'];
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/18Uaf6juWbZJKOgZ72_rFM-gQwe0ReUi0l2XJBIBUloA/edit?gid=0#gid=0';
const DISCORD_ICON = 'M524.5 69.8a1.5 1.5 0 0 0 -.8-.7A485.1 485.1 0 0 0 404.1 32a1.8 1.8 0 0 0 -1.9 .9 337.5 337.5 0 0 0 -14.9 30.6 447.8 447.8 0 0 0 -134.4 0 309.5 309.5 0 0 0 -15.1-30.6 1.9 1.9 0 0 0 -1.9-.9A483.7 483.7 0 0 0 116.1 69.1a1.7 1.7 0 0 0 -.8 .7C39.1 183.7 18.2 294.7 28.4 404.4a2 2 0 0 0 .8 1.4A487.7 487.7 0 0 0 176 479.9a1.9 1.9 0 0 0 2.1-.7A348.2 348.2 0 0 0 208.1 430.4a1.9 1.9 0 0 0 -1-2.6 321.2 321.2 0 0 1 -45.9-21.9 1.9 1.9 0 0 1 -.2-3.1c3.1-2.3 6.2-4.7 9.1-7.1a1.8 1.8 0 0 1 1.9-.3c96.2 43.9 200.4 43.9 295.5 0a1.8 1.8 0 0 1 1.9 .2c2.9 2.4 6 4.9 9.1 7.2a1.9 1.9 0 0 1 -.2 3.1 301.4 301.4 0 0 1 -45.9 21.8 1.9 1.9 0 0 0 -1 2.6 391.1 391.1 0 0 0 30 48.8 1.9 1.9 0 0 0 2.1 .7A486 486 0 0 0 610.7 405.7a1.9 1.9 0 0 0 .8-1.4C623.7 277.6 590.9 167.5 524.5 69.8zM222.5 337.6c-29 0-52.8-26.6-52.8-59.2S193.1 219.1 222.5 219.1c29.7 0 53.3 26.8 52.8 59.2C275.3 311 251.9 337.6 222.5 337.6zm195.4 0c-29 0-52.8-26.6-52.8-59.2S388.4 219.1 417.9 219.1c29.7 0 53.3 26.8 52.8 59.2C470.7 311 447.5 337.6 417.9 337.6z';
const RULEBOOK_ICON = 'M96 0C43 0 0 43 0 96L0 416c0 53 43 96 96 96l288 0 32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-64c17.7 0 32-14.3 32-32l0-320c0-17.7-14.3-32-32-32L384 0 96 0zm0 384l256 0 0 64L96 448c-17.7 0-32-14.3-32-32s14.3-32 32-32zm32-240c0-8.8 7.2-16 16-16l192 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-192 0c-8.8 0-16-7.2-16-16zm16 48l192 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-192 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z';

/** 저장이 성공하면 대회 목록을 다시 조회한다 */
function useSave() {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const save = async (request: () => Promise<unknown>) => {
    setIsSaving(true);
    const result = await request();
    if (result) await queryClient.invalidateQueries({ queryKey: COMPETITIONS_KEY });
    setIsSaving(false);
    return !!result;
  };
  return { isSaving, save };
}

const getFormBody = (event: FormEvent<HTMLFormElement>): CompetitionBody => {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
};

function RegisterForm({ onCreated }: { onCreated: () => void }) {
  const { isSaving, save } = useSave();
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    const body = getFormBody(event);
    if (await save(() => createCompetition(body))) onCreated();
  };
  return (
    <div className="support-register-form-wrapper">
      <form className="register-form" onSubmit={handleSubmit}>
        <table className="table">
          <caption className="table-caption">대회 등록 양식</caption>
          <tbody className="table-tbody"><CompetitionFields today={formatDate(Date.now())} /></tbody>
          <tfoot>
            <tr className="table-tr">
              <td className="table-td" colSpan={2}><div className="td-wrap justify-content-center"><button className="button-chip" type="submit" disabled={isSaving}>등록하기</button></div></td>
            </tr>
          </tfoot>
        </table>
      </form>
    </div>
  );
}

function IconLink({ href, name, viewBox, path }: { href: string; name: string; viewBox: string; path: string }) {
  const ref = useTooltip<HTMLAnchorElement>(name);
  return (
    <a ref={ref} target="_blank" rel="noreferrer" href={href} aria-label={name}>
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox={viewBox} aria-hidden="true"><path d={path} /></svg>
    </a>
  );
}

function DetailForm({ competition, clans }: { competition: CompetitionData; clans: Clan[] }) {
  const { isSaving, save } = useSave();
  const participantTags = new Set(competition.participantClans?.map(({ tag }) => tag));
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const body = getFormBody(event);
    void save(() => updateCompetition(competition.id, body));
  };
  const handleParticipate = ({ tag, name }: Clan) => {
    if (confirm(`"${name}" 클랜을 대회 참가 등록하시겠습니까?`)) void save(() => participateCompetition(competition.id, tag));
  };
  return (
    <form className="update-form" onSubmit={handleSubmit}>
      <table className="table">
        <caption className="table-caption">
          <span className="font-weight-bold">대회 정보 관리</span> <span className="font-small">(대회 정보 수정한 경우 하단의 수정하기 버튼 클릭해서 적용)</span>
        </caption>
        <colgroup><col width="20%" /></colgroup>
        <tbody className="table-tbody">
          <CompetitionFields competition={competition} today={formatDate(Date.now())} />
          <tr className="table-tr">
            <th className="table-th">미참여 클랜<br /><div className="font-small">(클릭 시 대회 참가)</div></th>
            <td className="table-td un-participant-clan">
              <div className="display-flex flex-gap clans">
                {clans.filter(({ tag }) => !participantTags.has(tag)).map((clan) => (
                  <button key={clan.tag} className="chip cursor-pointer" type="button" disabled={isSaving} onClick={() => handleParticipate(clan)}>{clan.name}</button>
                ))}
              </div>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr className="table-tr">
            <td className="table-td" colSpan={6}><div className="display-flex justify-content-center"><button className="button-chip bg-green" type="submit" disabled={isSaving}>수정하기</button></div></td>
          </tr>
        </tfoot>
      </table>
    </form>
  );
}

const PANELS = [['detail', '대회'], ['roaster', '로스터'], ['schedule', '일정']] as const;
type Panel = (typeof PANELS)[number][0];

function CompetitionRow({ competition, clans }: { competition: CompetitionData; clans: Clan[] }) {
  const [openPanels, setOpenPanels] = useState<Panel[]>([]);
  const { name, startDate = '', endDate = '', roasterSize = 0, discordUrl, ruleBookUrl, participantClans = [] } = competition;
  const toggle = (panel: Panel) => setOpenPanels((prev) => (prev.includes(panel) ? prev.filter((open) => open !== panel) : [...prev, panel]));

  const renderPanel = (panel: Panel) => {
    if (panel === 'detail') return <DetailForm competition={competition} clans={clans} />;
    if (panel === 'roaster') return <Roasters competition={competition} />;
    return <div className="info-label"><span className="font-weight-bold">일정 관리</span> <span className="font-small">(대회 세부 일정 등록 및 출전 로스터 관리)</span></div>;
  };

  return (
    <tbody className="table-tbody competition">
      <tr className="table-tr row info">
        <td className="table-td"><div className="td-wrap">{name}</div></td>
        <td className="table-td"><div className="td-wrap">{startDate} ~ {endDate}</div></td>
        <td className="table-td"><div className="td-wrap">{roasterSize}</div></td>
        <td className="table-td participant-clan">
          <div className="td-wrap clans display-flex justify-content-center">
            {participantClans.length ? participantClans.map((clan) => <div key={clan.tag} className="chip">{clan.name}</div>) : '없음'}
          </div>
        </td>
        <td className="table-td">
          <div className="td-wrap share">
            {discordUrl && <IconLink href={discordUrl} name="디스코드" viewBox="0 0 640 512" path={DISCORD_ICON} />}
            {ruleBookUrl && <IconLink href={ruleBookUrl} name="룰북" viewBox="0 0 448 512" path={RULEBOOK_ICON} />}
          </div>
        </td>
        <td className="table-td">
          <div className="td-wrap display-flex flex-gap justify-content-center">
            {PANELS.map(([panel, text]) => (
              <button key={panel} className="button-chip font-small" type="button" aria-expanded={openPanels.includes(panel)} onClick={() => toggle(panel)}>{text}</button>
            ))}
          </div>
        </td>
      </tr>
      {PANELS.filter(([panel]) => openPanels.includes(panel)).map(([panel]) => (
        <tr key={panel} className={`table-tr row ${panel}`}>
          <td className="table-td" colSpan={6}><div className="td-wrap"><div className="info-wrapper">{renderPanel(panel)}</div></div></td>
        </tr>
      ))}
    </tbody>
  );
}

export default function Competition() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const competitions = useQuery({ queryKey: [...COMPETITIONS_KEY, 'all'], queryFn: fetchCompetitions });
  const clans = useQuery({ queryKey: ['clans', 'competition'], queryFn: () => fetchClans('competition') });
  const error = competitions.error ?? clans.error;

  return (
    <Page title="대회 관리" className="" styles={[tippyCss, commonCss, lightCss, competitionCss]}>
      <div className="content-wrapper">
        <div className="header-card caption"><div className="bottom-section"><span className="title">대회 관리</span></div></div>
        <div className="support-area">
          <div className="buttons">
            <button className="chip bg-gray cursor-pointer" type="button" aria-expanded={isFormOpen} onClick={() => setIsFormOpen(!isFormOpen)}>대회 등록</button>
            <a target="_blank" rel="noreferrer" href={SHEET_URL} className="chip bg-green cursor-pointer">구글시트 바로가기</a>
          </div>
          {isFormOpen && <RegisterForm onCreated={() => setIsFormOpen(false)} />}
        </div>
        <div className="container">
          <table className="table competitions">
            <thead><tr className="table-tr">{['대회명', '대회기간', '엔트리 인원', '참여 클랜', '관련 링크', '관리'].map((head) => <th key={head} className="table-th">{head}</th>)}</tr></thead>
            {competitions.data?.map((competition) => <CompetitionRow key={competition.id} competition={competition} clans={clans.data ?? []} />)}
          </table>
          {error ? <ErrorMessage error={error} /> : !competitions.data && <Loading />}
        </div>
      </div>
    </Page>
  );
}
