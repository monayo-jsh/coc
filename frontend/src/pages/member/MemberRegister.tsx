import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { fetchPlayerFromGame, registerPlayer } from '../../api/player';
import type { League, Player } from '../../api/types';
import { Empty } from '../../components/common';
import { ActionButton, MemberCard, type CardState } from './MemberCard';

/** 태그로 찾아 확인한 뒤 클랜원으로 등록한다 */
export function MemberRegister({ members, unranked }: { members: Player[]; unranked?: League }) {
  const queryClient = useQueryClient();
  const [tagInput, setTagInput] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [card, setCard] = useState<CardState>({});
  const search = useMutation({ mutationFn: fetchPlayerFromGame });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const tag = `#${tagInput.trim().replace(/^#/, '').toUpperCase()}`;
    const exists = members.some((member) => member.tag === tag);
    setIsRegistered(exists);
    setCard({});
    if (exists) search.reset();
    else search.mutate(tag);
  };

  const handleRegister = async (tag: string) => {
    if (!await registerPlayer(tag)) return;
    search.reset();
    setTagInput('');
    await queryClient.invalidateQueries({ queryKey: ['players'] });
  };

  const { data: player } = search;
  return (
    <section className="member-register">
      <form className="register-form" onSubmit={handleSubmit}>
        <input name="tag" placeholder="등록할 플레이어 태그 (#ABC123)" aria-label="등록할 플레이어 태그" autoComplete="off" required
               value={tagInput} onChange={(event) => setTagInput(event.target.value)} />
        <button type="submit">찾기</button>
      </form>
      <div className="register-result">
        {isRegistered && <Empty>이미 등록된 클랜원입니다</Empty>}
        {search.isPending && <Empty>찾는 중</Empty>}
        {search.isError && <Empty>플레이어를 찾지 못했습니다. 태그를 확인해주세요</Empty>}
        {player && (
          <MemberCard player={player} unranked={unranked} card={card} onChange={(_, change) => setCard((current) => ({ ...current, ...change }))}
                      actions={<ActionButton className="ghost-button register-button" onClick={() => handleRegister(player.tag)}>클랜원으로 등록</ActionButton>} />
        )}
      </div>
    </section>
  );
}
