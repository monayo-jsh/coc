import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { addRoaster, fetchCompetitionPlayers, fetchRoasters, removeRoaster, type Competition, type CompetitionPlayer } from '../../../api/competition';
import { ErrorMessage, Loading } from '../../../components/common';

function ClanRoaster({ competitionId, clan }: { competitionId: number; clan: { tag: string; name: string } }) {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const queryKey = ['competitions', competitionId, 'roasters', clan.tag];
  const players = useQuery({ queryKey: ['competitions', 'players'], queryFn: fetchCompetitionPlayers });
  const roasters = useQuery({ queryKey, queryFn: () => fetchRoasters(competitionId, clan.tag), staleTime: 0 });
  const error = players.error ?? roasters.error;
  const roasterTags = new Set(roasters.data?.map(({ playerTag }) => playerTag));

  const handleClick = async ({ playerTag, name }: CompetitionPlayer) => {
    const isRoaster = roasterTags.has(playerTag);
    if (!confirm(`"${name}(${playerTag})" 계정을 로스터 ${isRoaster ? '제거' : '등록'} 하시겠습니까?`)) return;
    setIsSaving(true);
    const save = isRoaster ? removeRoaster : addRoaster;
    if (await save(competitionId, clan.tag, playerTag)) await queryClient.invalidateQueries({ queryKey });
    setIsSaving(false);
  };

  return (
    <tbody className="table-tbody">
      <tr className="table-tr"><td className="table-td"><div className="td-wrap display-flex"><div className="label">{clan.name}</div></div></td></tr>
      <tr className="table-tr">
        <td className="table-td">
          {error ? <ErrorMessage error={error} /> : !(players.data && roasters.data) ? <Loading /> : (
            <div className="td-wrap player-list display-flex flex-gap">
              {players.data.map((player) => {
                const isRoaster = roasterTags.has(player.playerTag);
                return (
                  <button key={player.playerTag} className={`button-chip cursor-pointer ${isRoaster ? 'is-roaster' : ''}`} type="button"
                          aria-pressed={isRoaster} disabled={isSaving} onClick={() => void handleClick(player)}>{player.name}</button>
                );
              })}
            </div>
          )}
        </td>
      </tr>
    </tbody>
  );
}

export const Roasters = ({ competition: { id, participantClans = [] } }: { competition: Competition }) => (
  <table className="table roaster">
    <caption className="table-caption"><span className="font-weight-bold">로스터 관리</span> <span className="font-small">(계정 이름을 클릭해서 설정/해제)</span></caption>
    {participantClans.map((clan) => <ClanRoaster key={clan.tag} competitionId={id} clan={clan} />)}
  </table>
);
