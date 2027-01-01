import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchClanMembers, type ClanMember } from '../../../api/clan';
import { fetchPlayerTags, fetchSupportPlayers } from '../../../api/player';
import { ErrorMessage, Loading } from '../../../components/common';
import { convertRoleName } from '../../../lib/names';

type MemberKind = 'member' | 'unknown' | 'support';
const KIND_NAMES: Record<MemberKind, string> = { member: '', unknown: '미등록계정', support: '지원계정' };
const FILTERS = [['all', '전체'], ['unknown', '미등록계정'], ['support', '지원계정']] as const;
type Filter = (typeof FILTERS)[number][0];

function RankChange({ member: { clanRank, previousClanRank } }: { member: ClanMember }) {
  if (!previousClanRank) return null; // 이전 순위가 없는 새 클랜원
  const change = previousClanRank - clanRank;
  if (!change) return <div className="chip regular-text label-change-rank bg-lightgray">=</div>;
  return (
    <div className={`chip regular-text label-change-rank ${change > 0 ? 'bg-green' : 'bg-crimson'}`}>
      <i className={`fa-solid ${change > 0 ? 'fa-sort-up' : 'fa-sort-down'}`} />{Math.abs(change)}
    </div>
  );
}

const MemberRow = ({ member, kind }: { member: ClanMember; kind: MemberKind }) => (
  <div className={`player-info ${kind === 'member' ? '' : `${kind}-player`}`}>
    <div className="layout-left">
      <div className="player-info-item"><div className={`town-hall th${member.townHallLevel}`} /></div>
      <div className="player-info-item">
        <div className="info basic">
          <div className="chip small-text tag-hero-level bg-gold"><div className="icon trophies" />{member.trophies}</div>
          <RankChange member={member} />
          <div className="big-text name">{member.name}</div>
        </div>
        <div className="info additional">
          <div className="chip regular-text">{member.tag}</div>
          <div className={`chip regular-text ${member.role}`}>{convertRoleName(member.role)}</div>
        </div>
      </div>
    </div>
    <div className="layout-right"><div className="player-info-item joined"><div className="regular-text">{KIND_NAMES[kind]}</div></div></div>
  </div>
);

/** 게임에서 조회한 현재 클랜원. 등록하지 않은 계정과 지원계정을 구분한다 */
export function CurrentMembers({ clanTag, onClose }: { clanTag: string; onClose: () => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const members = useQuery({ queryKey: ['clan-members', clanTag], queryFn: () => fetchClanMembers(clanTag), staleTime: 0 });
  const tags = useQuery({ queryKey: ['players', 'tags'], queryFn: fetchPlayerTags, staleTime: 0 });
  const supports = useQuery({ queryKey: ['players', 'support'], queryFn: fetchSupportPlayers });
  const error = members.error ?? tags.error ?? supports.error;

  const renderBody = () => {
    if (error) return <ErrorMessage error={error} />;
    if (!members.data || !tags.data || !supports.data) return <Loading />;

    const registeredTags = new Set(tags.data);
    const supportTags = new Set(supports.data.map(({ tag }) => tag));
    const getKind = (tag: string): MemberKind => {
      if (!registeredTags.has(tag)) return 'unknown';
      return supportTags.has(tag) ? 'support' : 'member';
    };
    const rows = [...members.data].sort((a, b) => b.trophies - a.trophies || b.name.localeCompare(a.name))
                                  .map((member) => ({ member, kind: getKind(member.tag) }));
    const count = (kind: MemberKind) => rows.filter((row) => row.kind === kind).length;
    return (
      <div className="body">
        <div className="support-area">
          <div className="info">
            <span className="regular-text">가입 인원 : {rows.length} 명</span>
            <span className="regular-text">미등록 계정 : {count('unknown')} 명</span>
            <span className="regular-text">지원 계정 : {count('support')} 명</span>
          </div>
          <div className="button-area player-filter-wrapper">
            <div className="radio-inputs player-filter">
              {FILTERS.map(([value, name]) => (
                <label key={value} className="radio">
                  <input type="radio" name={`player-filter-${clanTag}`} checked={filter === value} onChange={() => setFilter(value)} />
                  <span className="name">{name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="player-list">
          {rows.filter(({ kind }) => filter === 'all' || kind === filter).map(({ member, kind }) => <MemberRow key={member.tag} member={member} kind={kind} />)}
        </div>
      </div>
    );
  };

  return (
    <div className="player-wrapper card-current-player-wrapper">
      <div className="player-card card-current-player">
        <div className="caption">
          <div className="layout-left">현재 클랜원</div>
          <div className="layout-right"><button className="button-chip btn-close" type="button" onClick={onClose}>닫기</button></div>
        </div>
        {renderBody()}
      </div>
    </div>
  );
}
