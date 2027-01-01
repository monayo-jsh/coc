import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../api/client';
import { fetchSupportPlayers, updateSupport, updateSupportBulk } from '../../api/player';
import type { Player } from '../../api/types';
import { ErrorMessage, Loading } from '../../components/common';
import { Page } from '../../layout/Page';
import { readExcelFile } from '../../lib/excel';
import { groupBy } from '../../lib/group';
import memberSupportCss from '../../styles/cms/memberSupport.css?inline';
import commonCss from '../../styles/common.css?inline';
import lightCss from '../../styles/light.css?inline';
import townhallCss from '../../styles/townhall.css?inline';

const TAG_COLUMN = '지원계정태그';

function groupByClan(players: Player[]) {
  const sorted = [...players].sort((a, b) => (a.clan?.order ?? Infinity) - (b.clan?.order ?? Infinity) || 0);
  return [...groupBy(sorted, ({ clan }) => clan?.name ?? '')];
}

interface FormProps { isSaving: boolean; onSave: (request: () => Promise<unknown>) => Promise<void> }

function SingleForm({ isSaving, onSave }: FormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tag = String(new FormData(event.currentTarget).get('tag')).trim();
    if (!tag) return alert('플레이어 태그를 입력해주세요');
    void onSave(() => updateSupport(tag, 'Y'));
  };
  return (
    <div className="form support-player-form-wrapper">
      <form className="support-player-form" onSubmit={handleSubmit}>
        <input name="tag" className="input support-player-input" type="text" placeholder="플레이어 태그를 입력해주세요" aria-label="플레이어 태그" />
        <button className="icon-button" type="submit" aria-label="지원계정 등록" disabled={isSaving}><i className="fa-regular fa-square-plus fa-xl cursor-pointer color-green" /></button>
      </form>
    </div>
  );
}

function BulkForm({ isSaving, onSave }: FormProps) {
  const [file, setFile] = useState<File>();
  const handleClick = async () => {
    if (!file) return alert('지원계정 엑셀 파일을 선택해주세요.');
    try {
      const rows = await readExcelFile(file);
      const tags = [...new Set(rows.map((row) => String(row[TAG_COLUMN] ?? '').trim()).filter(Boolean))];
      // 기존 목록을 지우고 다시 만들기 때문에 잘못된 파일이면 보내지 않는다
      if (!tags.length) return alert(`엑셀 파일에 '${TAG_COLUMN}' 값이 없습니다.`);
      await onSave(() => updateSupportBulk(tags));
    } catch (error) {
      console.error(error);
      alert(`엑셀 파일을 읽지 못했습니다. ${getErrorMessage(error)}`);
    }
  };
  return (
    <div className="form support-player-upload-form-wrapper">
      <div className="support-player-upload-form">
        <table className="table vertical">
          <caption className="table-caption"><span className="description">기존 지원 계정 목록은 초기화되며,<br />엑셀 파일로 일괄 재설정됩니다.</span></caption>
          <tbody className="table-tbody">
            <tr className="table-tr">
              <th className="table-th">파일</th>
              <td className="table-td">
                <label className="file-upload-form">
                  <div className="icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d="M10 1C9.73478 1 9.48043 1.10536 9.29289 1.29289L3.29289 7.29289C3.10536 7.48043 3 7.73478 3 8V20C3 21.6569 4.34315 23 6 23H7C7.55228 23 8 22.5523 8 22C8 21.4477 7.55228 21 7 21H6C5.44772 21 5 20.5523 5 20V9H10C10.5523 9 11 8.55228 11 8V3H18C18.5523 3 19 3.44772 19 4V9C19 9.55228 19.4477 10 20 10C20.5523 10 21 9.55228 21 9V4C21 2.34315 19.6569 1 18 1H10ZM9 7H6.41421L9 4.41421V7ZM14 15.5C14 14.1193 15.1193 13 16.5 13C17.8807 13 19 14.1193 19 15.5V16V17H20C21.1046 17 22 17.8954 22 19C22 20.1046 21.1046 21 20 21H13C11.8954 21 11 20.1046 11 19C11 17.8954 11.8954 17 13 17H14V16V15.5ZM16.5 11C14.142 11 12.2076 12.8136 12.0156 15.122C10.2825 15.5606 9 17.1305 9 19C9 21.2091 10.7909 23 13 23H20C22.2091 23 24 21.2091 24 19C24 17.1305 22.7175 15.5606 20.9844 15.122C20.7924 12.8136 18.858 11 16.5 11Z" /></svg>
                  </div>
                  <div className="text"><span className="label">{file?.name ?? 'Click to upload excel'}</span></div>
                  <input type="file" className="support-player-excel" accept=".xlsx" aria-label="지원계정 엑셀 파일" onChange={(event) => setFile(event.target.files?.[0])} />
                </label>
              </td>
            </tr>
            <tr className="table-tr">
              <td colSpan={2} className="table-td">
                <div className="button-wrapper"><button className="button-chip" type="button" disabled={isSaving} onClick={handleClick}>일괄 등록</button></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

const PlayerRow = ({ player: { name, tag, townHallLevel, warPreference }, isSaving, onRemove }: { player: Player; isSaving: boolean; onRemove: () => void }) => (
  <tr className="table-tr row">
    <td className="table-td">
      <div className="td-wrap flex-colum"><div className="td-wrap"><div className={`town-hall th${townHallLevel}`} /><div className="name">{name}</div></div></div>
    </td>
    <td className="table-td">
      <div className="td-wrap"><div className="chip">{tag}</div>{warPreference === 'in' && <div className="chip war-preference bg-crimson">참가</div>}</div>
    </td>
    <td className="table-td">
      <button className="icon-button" type="button" aria-label={`${name} 지원계정 제외`} disabled={isSaving} onClick={onRemove}><i className="fa-solid fa-trash cursor-pointer" /></button>
    </td>
  </tr>
);

export default function MemberSupportManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<'single' | 'bulk' | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { data: players, error } = useQuery({ queryKey: ['players', 'support'], queryFn: fetchSupportPlayers });

  const save = async (request: () => Promise<unknown>) => {
    setIsSaving(true);
    if (await request()) {
      await queryClient.invalidateQueries({ queryKey: ['players'] });
      setForm(null);
    }
    setIsSaving(false);
  };
  const handleRemove = ({ name, tag }: Player) => {
    if (confirm(`${name}(${tag}) 계정을 지원계정에서 제외하시겠습니까?`)) void save(() => updateSupport(tag, 'N'));
  };

  return (
    <Page title="지원계정 관리" className="" styles={[commonCss, townhallCss, lightCss, memberSupportCss]}>
      <div className="section-wrapper">
        <div className="section-item">
          <div className="card caption"><div className="bottom-section"><span className="title">지원계정 등록/삭제</span></div></div>
          <div className="body">
            <div className="container support-area">
              <div className="buttons">
                <button className="chip bg-gray cursor-pointer" type="button" onClick={() => setForm('single')}>단건 등록</button>
                <button className="chip bg-orange cursor-pointer" type="button" onClick={() => setForm('bulk')}>일괄 등록</button>
              </div>
              {form === 'single' && <SingleForm isSaving={isSaving} onSave={save} />}
              {form === 'bulk' && <BulkForm isSaving={isSaving} onSave={save} />}
            </div>
            <div className="container">
              {error && <ErrorMessage error={error} />}
              {!players && !error && <Loading />}
              {players && (
                <table className="table support-player">
                  <colgroup><col /><col style={{ width: 80 }} /><col style={{ width: 60 }} /></colgroup>
                  {!players.length && <tbody className="table-tbody"><tr className="table-tr"><td className="table-td" colSpan={3}>지원계정 없음</td></tr></tbody>}
                  {groupByClan(players).map(([clanName, clanPlayers]) => (
                    <tbody key={clanName} className="table-tbody">
                      <tr className="table-tr tr-title"><td className="table-td" colSpan={3}><div className="td-wrap">{clanName} 지원 계정</div></td></tr>
                      {clanPlayers.map((player) => <PlayerRow key={player.tag} player={player} isSaving={isSaving} onRemove={() => handleRemove(player)} />)}
                    </tbody>
                  ))}
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
