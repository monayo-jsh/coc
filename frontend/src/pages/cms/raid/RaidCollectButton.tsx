import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { submit } from '../../../api/client';
import { collectRaidSeason } from '../../../api/raid';

interface Props { onLoadingChange: (isLoading: boolean) => void }

/** 게임에서 최근 습격전 기록을 다시 수집한다 */
export function RaidCollectButton({ onLoadingChange }: Props) {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const change = (value: boolean) => { setIsLoading(value); onLoadingChange(value); };

  const handleClick = async () => {
    change(true);
    if (await submit(collectRaidSeason)) {
      // 미공·미달, 기록 조회, 명예의전당이 모두 수집한 기록을 보여 준다
      await Promise.all([['raid'], ['ranking', 'raid']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    }
    change(false);
  };

  return (
    <div className="button-chip">
      <button className="refresh" type="button" disabled={isLoading} onClick={handleClick}>
        최근 습격전 기록 업데이트
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z" />
          <path fillRule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z" />
        </svg>
      </button>
    </div>
  );
}
