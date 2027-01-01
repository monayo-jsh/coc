import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import type { ClanDetail } from '../../../api/clan';
import { fetchLeagues } from '../../../api/player';
import type { ClanContent, Yn } from '../../../api/types';
import { useTooltip } from '../../../components/common';
import { convertJoinTypeName, convertLeagueName } from '../../../lib/names';
import { CurrentMembers } from './CurrentMembers';

type ContentKey = Exclude<keyof ClanContent, 'tag'>;
const CONTENTS: [ContentKey, string, string][] = [
  ['clanWarYn', '클랜전', 'icon-clan-war'],
  ['clanWarLeagueYn', '리그전', 'icon-clan-war-league'],
  ['clanCapitalYn', '습격전', 'icon-clan-capital'],
  ['clanWarParallelYn', '병행클랜전', 'icon-clan-war'],
];

function InfoChip({ className, tooltip, children }: { className: string; tooltip: string; children: ReactNode }) {
  const ref = useTooltip<HTMLDivElement>(tooltip);
  return <div ref={ref} className={`chip ${className}`}>{children}</div>;
}

function ClanInfo({ detail }: { detail: ClanDetail }) {
  const { tag, joinType, members, points, clanCapitalPoints = 0, warLeague, capitalLeague, labels = [] } = detail;
  const { data: leagues } = useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues });
  const getLeagueIcon = (name?: string) => leagues?.find((league) => league.name === name)?.iconUrls?.small;
  const leader = members.find(({ role }) => role === 'leader');
  const warLeagueIcon = warLeague?.name === 'Unranked' ? getLeagueIcon(warLeague.name) : undefined;
  const capitalLeagueIcon = getLeagueIcon(capitalLeague?.name);

  return (
    <div className="card-info">
      <div className="text-body">
        <InfoChip className="clan-tag" tooltip="클랜 태그">{tag}</InfoChip>
        <InfoChip className="bg-orange clan-type" tooltip="가입 유형">{convertJoinTypeName(joinType)}</InfoChip>
        {leader && <InfoChip className="bg-blue clan-leader" tooltip="대표 계정">{leader.name}</InfoChip>}
        <InfoChip className="bg-green clan-members" tooltip="클랜 인원"><i className="fa-solid fa-user color-white" /><span className="chip-label">{members.length}</span></InfoChip>
        <InfoChip className="bg-gold clan-trophies" tooltip="클랜 트로피"><div className="icon trophies" /><span className="chip-label">{points.toLocaleString()}</span></InfoChip>
        <InfoChip className="bg-pink clan-capital-points" tooltip="습격전 포인트"><div className="icon icon-clan-capital" /><span className="chip-label">{clanCapitalPoints.toLocaleString()}</span></InfoChip>
        {warLeague && (
          <InfoChip className="bg-crimson clan-war-league" tooltip="클랜 리그전">
            {warLeagueIcon ? <img className="clan-war-league-badge icon" src={warLeagueIcon} alt="" />
                           : <div className={`clan-war-league-badge img-icon icon ${warLeague.name.replace(/\s/g, '')}`} />}
            <span className="chip-label">{convertLeagueName(warLeague.name)}</span>
          </InfoChip>
        )}
        {capitalLeague && (
          <InfoChip className="bg-forestgreen clan-capital" tooltip="습격전 리그">
            {capitalLeagueIcon && <img className="capital-league-badge icon" src={capitalLeagueIcon} alt="" />}
            <span className="chip-label">{convertLeagueName(capitalLeague.name)}</span>
          </InfoChip>
        )}
        {labels.map(({ id, name, iconUrl }) => <div key={id} className="chip clan-label"><img className="icon label-icon" src={iconUrl?.small} alt={name} /></div>)}
      </div>
    </div>
  );
}

interface ClanCardProps {
  tag: string;
  name: string;
  /** 게임에서 조회하는 동안이나 조회하지 못하면 없다 */
  detail?: ClanDetail;
  /** 상세 정보 자리에 대신 표시할 내용 */
  message?: string;
  /** 오른쪽 위의 등록·삭제 버튼 */
  action: ReactNode;
  /** 등록한 클랜만 메뉴 노출과 클랜원을 관리한다 */
  content?: ClanContent;
  isSaving: boolean;
  onContentChange?: (body: Partial<Record<ContentKey, Yn>>) => void;
}
export function ClanCard({ tag, name, detail, message, action, content, isSaving, onContentChange }: ClanCardProps) {
  const [isMembersOpen, setIsMembersOpen] = useState(false);

  const handleContentClick = (key: ContentKey, contentName: string) => {
    const isShown = content?.[key] === 'Y';
    if (confirm(`${contentName} 현황 메뉴에서 ${isShown ? '비노출' : '노출'}하시겠습니까?`)) onContentChange?.({ [key]: isShown ? 'N' : 'Y' });
  };

  return (
    <div className="card" data-clan-tag={tag}>
      {action}
      <div className="text-title">
        {detail?.badgeUrl?.small && <img className="clan-badge icon" src={detail.badgeUrl.small} alt="" />}
        <span className="title">{name}</span>
      </div>
      {isMembersOpen ? <CurrentMembers clanTag={tag} onClose={() => setIsMembersOpen(false)} /> : (
        <div className="card-basic">
          {detail ? <ClanInfo detail={detail} /> : <div className="card-info"><div className="text-body">{message}</div></div>}
          {onContentChange && (
            <>
              <div className="card-footer">
                {CONTENTS.map(([key, contentName, icon]) => (
                  <button key={key} className={`card-button ${content?.[key] === 'N' ? 'disabled' : ''}`} type="button" disabled={isSaving}
                          aria-pressed={content?.[key] === 'Y'} style={key === 'clanWarParallelYn' ? { filter: 'hue-rotate(45deg)' } : undefined}
                          onClick={() => handleContentClick(key, contentName)}>
                    <i className={icon} /><span className="chip">{contentName}</span>
                  </button>
                ))}
              </div>
              <div className="card-footer support">
                <button className="card-button" type="button" onClick={() => setIsMembersOpen(true)}><span className="button-chip bg-black">현재 클랜원</span></button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
