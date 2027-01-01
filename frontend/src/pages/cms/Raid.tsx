import { useQueries, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import tippyCss from 'tippy.js/dist/tippy.css?inline';
import { fetchClans } from '../../api/clan';
import { fetchLeagues } from '../../api/player';
import { fetchRaidSeason, fetchRaidViolations, type RaidMember, type RaidSeason } from '../../api/raid';
import type { Clan } from '../../api/types';
import { Empty, ErrorMessage, Loading, useTooltip } from '../../components/common';
import { Page, PageHeader } from '../../layout/Page';
import { openClanProfile } from '../../lib/browser';
import { formatDate } from '../../lib/format';
import { convertLeagueName } from '../../lib/names';
import buttonCss from '../../styles/button.css?inline';
import raidCss from '../../styles/clan/raid.css?inline';
import cmsCss from '../../styles/cms/cms.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

function getRemainColor(remainAttacks: number) {
  if (remainAttacks > 20) return 'green';
  return remainAttacks < 10 ? 'red' : 'yellow';
}

function LeagueIcon({ name, src }: { name: string; src: string }) {
  const koreanName = convertLeagueName(name);
  const ref = useTooltip<HTMLImageElement>(koreanName);
  return <img ref={ref} className="league-icon" src={src} alt={koreanName} />;
}

const MemberRecord = ({ member: { name, tag, attacks, capitalResourcesLooted } }: { member: RaidMember }) => (
  <div className="record Warning">
    <div className="item"><span className="regular-text">{name}</span><br /><span className="small-text chip color-black">{tag}</span></div>
    <div className="item"><span className="regular-text">{attacks}</span></div>
    <div className="item"><span className="regular-text">{capitalResourcesLooted.toLocaleString()}</span></div>
  </div>
);

function Violations({ members }: { members: RaidMember[] }) {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className={`footer-section ${isOpen ? 'expand' : ''}`}>
      <div className="sub-title">
        <button className="text-button" type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>위반 인원</button>
        <i className="fa-solid fa-caret-up" aria-hidden="true" />
      </div>
      <div className="row content">
        <div className={`item members ${members.length ? '' : 'justify-content-center'}`}>
          {members.length ? members.map((member) => <MemberRecord key={member.tag} member={member} />)
                          : <div className="record empty-violation"><span className="regular-text">위반 인원 없음</span></div>}
        </div>
      </div>
    </div>
  );
}

interface CapitalCardProps { clan: Clan; leagueIcon?: string; season?: RaidSeason; isFailed: boolean; violationTags: Set<string> }
function CapitalCard({ clan, leagueIcon, season, isFailed, violationTags }: CapitalCardProps) {
  const members = season?.members ?? [];
  const attackLimit = season?.totalAttackLimit ?? 0;
  const remainAttacks = attackLimit - members.length;
  const isEnded = !!season && (season.state === 'ended' || remainAttacks === 0);

  return (
    <div className={`card ${isEnded ? 'dim' : ''}`} data-clan-tag={clan.tag}>
      <div className="bottom-section">
        <div className="row header">
          <span className="title">{clan.name}</span>
          <div className="layout-right">
            {season && <span className={`button-chip state ${isEnded ? 'bg-crimson' : ''}`}>{season.state === 'ended' ? '종료' : '진행중'}</span>}
            <button className="button-chip cursor-pointer" type="button" onClick={() => openClanProfile(clan.tag)}>visit</button>
          </div>
        </div>
        {isFailed && <div className="row error"><span className="sub-title color-red">조회 실패</span></div>}
        {!season && !isFailed && <div className="row loader"><div className="loading-text">불러오는 중</div></div>}
        {season && (
          <div className="row content">
            <div className="item">{leagueIcon && <LeagueIcon name={clan.capitalLeague?.name ?? ''} src={leagueIcon} />}</div>
            <div className="item"><span className="big-text color">{(clan.clanCapitalPoints ?? 0).toLocaleString()}</span><span className="regular-text">트로피</span></div>
            <div className="item"><span className="big-text color">{attackLimit}</span><span className="regular-text">공격 가능</span></div>
            <div className="item"><span className={`big-text color-${getRemainColor(remainAttacks)}`}>{remainAttacks}</span><span className="regular-text">남은 공격</span></div>
          </div>
        )}
      </div>
      {season && <Violations members={members.filter(({ tag }) => violationTags.has(tag))} />}
    </div>
  );
}

export default function Raid() {
  const clans = useQuery({ queryKey: ['clans', 'capital'], queryFn: () => fetchClans('capital') });
  const violations = useQuery({ queryKey: ['raid', 'violations'], queryFn: () => fetchRaidViolations() });
  const leagues = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues });
  const highTierClans = clans.data?.filter(({ clanCapital }) => clanCapital?.tier === 1) ?? [];
  const seasons = useQueries({
    queries: highTierClans.map(({ tag }) => ({ queryKey: ['raid', 'season', tag], queryFn: () => fetchRaidSeason(tag) })),
  });

  // 위반 목록을 모르면 '위반 인원 없음'으로 잘못 보이므로 함께 기다린다
  const error = clans.error ?? violations.error;
  const isReady = clans.data && violations.data;
  const violationTags = new Set(violations.data?.map(({ tag }) => tag));
  const period = seasons.find(({ data }) => data?.startTime)?.data;
  const getLeagueIcon = (name?: string) => leagues.data?.find((league) => league.name === name)?.iconUrls?.small;

  return (
    <Page title="습격전 위반 현황" className="theme-dark cms cms-Raid" styles={[tippyCss, commonCss, buttonCss, raidCss, themeCss, cmsCss]}>
      <PageHeader title="습격전 위반 현황" />
      <div className="capital-raid">
        <div className="card caption">
          <div className="bottom-section">
            <span className="title">습격전 위반 현황</span>
            {period && <span className="sub-title">{formatDate(period.startTime, 'M월 D일')} ~ {formatDate(period.endTime, 'M월 D일')}</span>}
          </div>
        </div>
        {error ? <ErrorMessage error={error} /> : !isReady && <Loading />}
        {isReady && !highTierClans.length && <Empty>표시할 상위 리그 클랜이 없습니다</Empty>}
        {isReady && highTierClans.map((clan, i) => (
          <CapitalCard key={clan.tag} clan={clan} leagueIcon={getLeagueIcon(clan.capitalLeague?.name)} violationTags={violationTags}
                       season={seasons[i].data} isFailed={seasons[i].isError} />
        ))}
      </div>
    </Page>
  );
}
