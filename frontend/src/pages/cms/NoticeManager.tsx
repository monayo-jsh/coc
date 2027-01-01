import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { createNotice, fetchNotices, toggleNoticeTimer, toggleNoticeVisible } from '../../api/notice';
import type { Notice } from '../../api/types';
import { ErrorMessage, Loading } from '../../components/common';
import { LinkedText } from '../../components/LinkedText';
import { Page, PageHeader } from '../../layout/Page';
import { dayjs, formatDate } from '../../lib/format';
import { convertNoticeName } from '../../lib/names';
import buttonCss from '../../styles/button.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import noticeManagerCss from '../../styles/cms/noticeManager.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

const NOTICES_KEY = ['notices'];
const TYPES = ['NOTICE', 'EVENT', 'COUPON'] as const;

interface SwitchProps { label: string; on: string; off: string; name?: string; checked?: boolean; disabled?: boolean; onChange?: () => void }
const Switch = ({ label, on, off, ...props }: SwitchProps) => (
  <div className="toggle-switch-button">
    <input type="checkbox" className="toggle-switch" aria-label={label} {...props} />
    <label className="switch-label" data-toggle-on={on} data-toggle-off={off} />
  </div>
);

function NoticeForm({ onCreated }: { onCreated: () => void }) {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSaving(true);
    const result = await createNotice({
      type: form.get('type'),
      oneLine: form.get('oneLine'),
      content: form.get('content'),
      startDateTime: dayjs(String(form.get('startDateTime'))).valueOf(),
      endDateTime: dayjs(String(form.get('endDateTime'))).valueOf(),
      shutdownTimer: form.has('shutdownTimer'),
      isVisible: form.has('isVisible'),
    });
    setIsSaving(false);
    if (!result) return;
    await queryClient.invalidateQueries({ queryKey: NOTICES_KEY });
    onCreated();
  };

  const today = dayjs().startOf('day');
  return (
    <div className="notice-registration-wrapper">
      <form className="notice-registration-form" onSubmit={handleSubmit}>
        <table className="table mt-5">
          <caption className="table-caption">공지 등록</caption>
          <colgroup><col width="20%" /><col width="*" /></colgroup>
          <tbody className="table-tbody">
            <tr className="table-tr">
              <th className="table-th">공지 유형</th>
              <td className="table-td">
                <div className="radio-inputs">
                  {TYPES.map((type) => (
                    <label key={type} className="radio item">
                      <input type="radio" name="type" className="type" value={type} defaultChecked={type === 'NOTICE'} />
                      <span className={`name ${type}`}>{convertNoticeName(type)}</span>
                    </label>
                  ))}
                </div>
              </td>
            </tr>
            <tr className="table-tr">
              <th className="table-th">한줄 공지</th>
              <td className="table-td"><input className="input" name="oneLine" type="text" maxLength={20} aria-label="한줄 공지" required /></td>
            </tr>
            <tr className="table-tr">
              <th className="table-th">상세 내용</th>
              <td className="table-td"><textarea className="input" name="content" rows={5} maxLength={2000} aria-label="상세 내용" /></td>
            </tr>
            <tr className="table-tr">
              <th className="table-th">게시 일정</th>
              <td className="table-td">
                <div className="td-wrap display-flex justify-content-left align-items-center flex-gap">
                  <div className="picker">
                    <input type="datetime-local" name="startDateTime" className="input-date start" aria-label="게시 시작" required
                           defaultValue={today.format('YYYY-MM-DDTHH:mm')} />
                  </div>
                  ~
                  <div className="picker">
                    <input type="datetime-local" name="endDateTime" className="input-date end" aria-label="게시 종료" required
                           defaultValue={today.add(1, 'day').format('YYYY-MM-DDTHH:mm')} />
                  </div>
                </div>
              </td>
            </tr>
            <tr className="table-tr">
              <th className="table-th">종료 타이머 유무</th>
              <td className="table-td">
                <div className="td-wrap shutdown-timer">
                  <Switch name="shutdownTimer" label="종료 타이머" on="표시" off="표시 안함" />
                  <span className="color-orange">* 한줄 공지에 종료 타이머가 표시됩니다.</span>
                </div>
              </td>
            </tr>
            <tr className="table-tr">
              <th className="table-th">노출 설정</th>
              <td className="table-td">
                <div className="td-wrap is-visible">
                  <Switch name="isVisible" label="노출" on="노출" off="비노출" />
                  <span className="color-orange">* 노출 설정 시 게시 일정이 유효한 경우 노출됩니다.</span>
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot className="table-tfoot">
            <tr className="table-tr">
              <td className="table-td" colSpan={2}>
                <div className="td-wrap justify-content-center"><button className="button-chip" type="submit" disabled={isSaving}>등록</button></div>
              </td>
            </tr>
          </tfoot>
        </table>
      </form>
    </div>
  );
}

function NoticeRow({ notice }: { notice: Notice }) {
  const { id, type, oneLine, content, postingStartDate, postingEndDate, timerEnabled, isVisible } = notice;
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleToggle = async (toggle: (id: number) => Promise<unknown>) => {
    setIsSaving(true);
    if (await toggle(id)) await queryClient.invalidateQueries({ queryKey: NOTICES_KEY });
    setIsSaving(false);
  };

  return (
    <div className="notice">
      <div className="row">
        <div className="dynamic"><div className={`label ${type}`}>{convertNoticeName(type)}</div></div>
        <div className="dynamic"><div className="text cursor-pointer" onClick={() => setIsOpen(!isOpen)}>{oneLine}</div></div>
        <div className="dynamic">
          <div className="posting-date">{formatDate(postingStartDate, 'YY-MM-DD HH:mm')} ~ {formatDate(postingEndDate, 'YY-MM-DD HH:mm')}</div>
          <div className="shutdown-timer">
            <Switch label={`${oneLine} 종료 타이머`} on="종료 타이머" off="종료 타이머" checked={timerEnabled} disabled={isSaving}
                    onChange={() => void handleToggle(toggleNoticeTimer)} />
          </div>
          <div className="is-visible">
            <Switch label={`${oneLine} 노출`} on="노출" off="비노출" checked={isVisible} disabled={isSaving}
                    onChange={() => void handleToggle(toggleNoticeVisible)} />
          </div>
        </div>
      </div>
      {isOpen && <div className="detail">{content && <LinkedText text={content} />}</div>}
    </div>
  );
}

export default function NoticeManager() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { data: notices, error } = useQuery({ queryKey: [...NOTICES_KEY, 'all'], queryFn: fetchNotices });

  return (
    <Page title="공지 관리" className="theme-dark cms cms-NoticeManager" styles={[commonCss, buttonCss, noticeManagerCss, themeCss, cmsCss]}>
      <PageHeader title="공지 관리" />
      <div className="support-area">
        <div className="buttons">
          <button className="button-chip" type="button" aria-expanded={isFormOpen} onClick={() => setIsFormOpen(!isFormOpen)}>공지 등록</button>
        </div>
        {isFormOpen && <NoticeForm onCreated={() => setIsFormOpen(false)} />}
      </div>
      <div className="notice-wrapper">
        {error && !notices && <ErrorMessage error={error} />}
        {!notices && !error && <Loading />}
        {notices?.map((notice) => <NoticeRow key={notice.id} notice={notice} />)}
      </div>
    </Page>
  );
}
