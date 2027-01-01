import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { createSeasonEndDate, deleteSeasonEndDate, fetchLatestSeasons } from '../../api/season';
import { ErrorMessage, Loading } from '../../components/common';
import { Page } from '../../layout/Page';
import { dayjs, formatDate } from '../../lib/format';
import buttonCss from '../../styles/button.css?inline';
import seasonManagerCss from '../../styles/cms/seasonManager.css?inline';
import commonCss from '../../styles/common.css?inline';

const SEASONS_KEY = ['seasons'];

export default function SeasonManager() {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const { data: seasons, error } = useQuery({ queryKey: SEASONS_KEY, queryFn: fetchLatestSeasons });

  const save = async (request: () => Promise<unknown>) => {
    setIsSaving(true);
    if (await request()) await queryClient.invalidateQueries({ queryKey: SEASONS_KEY });
    setIsSaving(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const endDate = dayjs().add(Number(form.get('date')), 'day').add(Number(form.get('hour')), 'hour');
    if (confirm(`신규 시즌 종료일: "${formatDate(endDate)}" 로 설정하시겠습니까?`)) void save(() => createSeasonEndDate(endDate.valueOf()));
  };

  const handleRemove = (endDate: string) => {
    if (confirm(`시즌 종료일: "${endDate}" 를 제거하시겠습니까?`)) void save(() => deleteSeasonEndDate(dayjs(endDate).valueOf()));
  };

  return (
    <Page title="시즌종료일 관리" className="" styles={[commonCss, buttonCss, seasonManagerCss]}>
      <div className="title"><span className="label">시즌종료일 관리</span></div>
      <div className="support-area">
        <span className="description">* 현재 시즌 종료까지 남은 기간을 입력</span>
        <form className="register-form" onSubmit={handleSubmit}>
          <div className="row">
            <div className="cell"><input type="number" className="input" name="date" min="0" aria-label="남은 일수" required /><div className="label">일</div></div>
            <div className="cell"><input type="number" className="input" name="hour" min="0" aria-label="남은 시간" required /><div className="label">시간</div></div>
            <div className="cell"><button className="button-chip" type="submit" disabled={isSaving}>설정</button></div>
          </div>
        </form>
      </div>
      <div className="season-wrapper">
        {error && <ErrorMessage error={error} />}
        {!seasons && !error && <Loading />}
        {seasons?.map((endDate) => (
          <div key={endDate} className="season">
            <div className="row">
              <div className="cell"><div className="end-date">{endDate}</div></div>
              <div className="cell">
                <button className="icon-button" type="button" aria-label={`${endDate} 제거`} disabled={isSaving} onClick={() => handleRemove(endDate)}>
                  <i className="fa-solid fa-trash cursor-pointer" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}
