import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState, type FormEvent } from 'react';
import tippyCss from 'tippy.js/dist/tippy.css?inline';
import { deleteClan, fetchClanDetail, fetchClans, registerClan, updateClanContent, type ClanDetail } from '../../api/clan';
import { ErrorMessage, PageLoading } from '../../components/common';
import { Page, PageHeader } from '../../layout/Page';
import buttonCss from '../../styles/button.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import managerCss from '../../styles/cms/manager.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';
import townhallCss from '../../styles/townhall.css?inline';
import warLeagueCss from '../../styles/warLeague.css?inline';
import { ClanCard } from './clan/ClanCard';

const clanDetailQuery = (tag: string) => ({ queryKey: ['clan-detail', tag], queryFn: () => fetchClanDetail<ClanDetail>(tag) });

/** 저장이 성공하면 모든 화면의 클랜 목록을 다시 조회한다 */
function useSave() {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const save = async (request: () => Promise<unknown>) => {
    setIsSaving(true);
    const result = await request();
    if (result) await queryClient.invalidateQueries({ queryKey: ['clans'] });
    setIsSaving(false);
    return !!result;
  };
  return { isSaving, save };
}

function RegisterClan({ registeredTags }: { registeredTags: Set<string> }) {
  const { isSaving, save } = useSave();
  const [searchTag, setSearchTag] = useState('');
  const { data: clan, error, isFetching } = useQuery({ ...clanDetailQuery(searchTag), enabled: !!searchTag });

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tag = String(new FormData(event.currentTarget).get('tag')).trim();
    if (!tag) return alert('클랜 태그를 입력해주세요.');
    setSearchTag(tag);
  };
  const handleRegister = async ({ tag, name }: ClanDetail) => {
    if (!confirm(`${name}(${tag})를 등록하시겠습니까?\n`)) return;
    if (await save(() => registerClan(tag))) setSearchTag('');
  };

  const renderResult = () => {
    if (isFetching) return <div className="loading-text">불러오는 중</div>;
    if (error) {
      const isNotFound = axios.isAxiosError(error) && error.response?.status === 404;
      return isNotFound ? <div className="card empty"><div className="card-info"><div className="text-title"><span>클랜 정보 없음</span></div></div></div>
                        : <ErrorMessage error={error} />;
    }
    if (!clan) return null;
    return (
      <ClanCard tag={clan.tag} name={clan.name} detail={clan} isSaving={isSaving} action={registeredTags.has(clan.tag) ? null : (
        <button className="card-button color-green btn-add" type="button" aria-label={`${clan.name} 등록`} disabled={isSaving} onClick={() => void handleRegister(clan)}>
          <i className="fa-regular fa-square-plus" />
        </button>
      )} />
    );
  };

  return (
    <div className="form-register-clan">
      <form className="search w270" onSubmit={handleSearch}>
        <div className="search-box">
          <div className="search-field">
            <input name="tag" className="input" type="text" placeholder="등록하실 클랜 태그를 입력해주세요" aria-label="등록할 클랜 태그" />
            <div className="search-box-icon">
              <button className="btn-icon-content" type="submit" aria-label="클랜 검색">
                <i className="search-icon">
                  <svg className="icon-search" aria-hidden="true" viewBox="0 0 24 24"><path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" /></svg>
                </i>
              </button>
            </div>
          </div>
        </div>
      </form>
      <div className="search-result">{searchTag && renderResult()}</div>
    </div>
  );
}

export default function ClanManager() {
  const { isSaving, save } = useSave();
  const { data: clans, error } = useQuery({ queryKey: ['clans', 'all'], queryFn: () => fetchClans() });
  const details = useQueries({ queries: (clans ?? []).map(({ tag }) => clanDetailQuery(tag)) });

  const handleRemove = (tag: string, name: string) => {
    if (confirm(`[클랜] ${name}(${tag})를 삭제하시겠습니까?\n`)) void save(() => deleteClan(tag));
  };

  return (
    <Page title="클랜 관리" className="theme-dark cms cms-ClanManager" styles={[tippyCss, commonCss, buttonCss, townhallCss, warLeagueCss, managerCss, themeCss, cmsCss]}>
      <PageHeader title="클랜 관리" />
      <div className="clan-manager">
        <RegisterClan registeredTags={new Set(clans?.map(({ tag }) => tag))} />
        {error && <ErrorMessage error={error} />}
        <div className="clan-list">
          {clans?.map(({ tag, name, clanContent }, i) => (
            <ClanCard key={tag} tag={tag} name={name} detail={details[i].data} message={details[i].isError ? '게임에서 조회하지 못했습니다' : '불러오는 중'}
                      content={clanContent} isSaving={isSaving} onContentChange={(body) => void save(() => updateClanContent(tag, body))}
                      action={(
                        <button className="card-button color-red btn-remove" type="button" aria-label={`${name} 삭제`} disabled={isSaving} onClick={() => handleRemove(tag, name)}>
                          <i className="fa-regular fa-rectangle-xmark" />
                        </button>
                      )} />
          ))}
        </div>
      </div>
      {!clans && !error && <PageLoading />}
    </Page>
  );
}
