import { Fragment, useState, type ReactNode } from 'react';
import { getErrorMessage } from '../../api/client';
import { groupByPlayer, toCriteria, type PlayerCriteria, type SearchType } from '../../lib/playerSearch';

const TYPES = [['name', '이름'], ['tag', '태그']] as const;

/** 플레이어 이름·태그 검색 조건. 마지막으로 조회한 조건은 입력을 지워도 남는다 */
export function usePlayerSearch() {
  const [type, setType] = useState<SearchType>('name');
  const [text, setText] = useState('');
  const [criteria, setCriteria] = useState<PlayerCriteria | null>(null);
  const change = (nextType: SearchType, nextText: string) => {
    setType(nextType);
    setText(nextText);
    setCriteria((prev) => toCriteria(nextType, nextText) ?? prev);
  };
  return { type, text, criteria, change };
}
type Search = ReturnType<typeof usePlayerSearch>;

export const SearchTypeRadio = ({ search: { type, text, change } }: { search: Search }) => (
  <div className="radio-container">
    {TYPES.map(([value, name]) => (
      <label key={value} className="radio-label">
        <input type="radio" name="options" checked={type === value} onChange={() => change(value, text)} />
        <span>{name}</span>
      </label>
    ))}
  </div>
);

export function SearchInput({ search: { type, text, change } }: { search: Search }) {
  const placeholder = type === 'name' ? '플레이어 이름 입력' : '플레이어 태그 입력';
  return (
    <div className="container">
      <div className="search">
        <div className="search-box">
          <div className="search-field">
            <input className="input player-search-input" type="text" placeholder={placeholder} aria-label={placeholder}
                   value={text} onChange={(event) => change(type, event.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}

interface PlayerTableProps<T> {
  heads: string[];
  records?: T[];
  error: unknown;
  isLoading: boolean;
  tagClassName?: string;
  /** 플레이어 칸 다음의 칸들 */
  renderCells: (record: T) => ReactNode;
}
export function PlayerTable<T extends { tag: string; name: string }>({ heads, records, error, isLoading, tagClassName = 'chip', renderCells }: PlayerTableProps<T>) {
  const renderMessage = (message: string) => <tr className="table-tr"><td className="table-td" colSpan={heads.length}>{message}</td></tr>;
  const renderBody = () => {
    if (isLoading) return <tr className="loading-row"><td colSpan={heads.length}><div className="loading-text">불러오는 중</div></td></tr>;
    if (error) return renderMessage(`불러오지 못했습니다. ${getErrorMessage(error)}`);
    if (!records?.length) return renderMessage('플레이어 정보 없음');
    return groupByPlayer(records).map((group, groupIndex) => (
      <Fragment key={groupIndex}>
        {group.map((record, i) => (
          <tr key={i} className={`table-tr ${i ? '' : 'start'}`}>
            {!i && (
              <td className="table-td name" rowSpan={group.length}>
                <div className="td-wrap flex-colum justify-content-center"><span>{record.name}</span><span className={tagClassName}>{record.tag}</span></div>
              </td>
            )}
            {renderCells(record)}
          </tr>
        ))}
      </Fragment>
    ));
  };
  return (
    <div className="container contents">
      <table className="table">
        <thead className="table-thead"><tr className="table-tr">{heads.map((head) => <th key={head} className="table-th">{head}</th>)}</tr></thead>
        <tbody className="table-tbody">{renderBody()}</tbody>
      </table>
    </div>
  );
}
