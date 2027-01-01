import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface PageProps {
  title: string;
  /** 화면 CSS (`import css from '...css?inline'`). 화면을 떠나면 함께 사라져 다른 화면과 섞이지 않는다. 뒤에 둔 것이 우선한다 */
  styles: string[];
  /** 기존 body 에 있던 class */
  className?: string;
  children: ReactNode;
}

export function Page({ title, styles, className = 'theme-dark', children }: PageProps) {
  return (
    <>
      <title>{title}</title>
      <style>{styles.join('\n')}</style>
      <div className={`page-body ${className}`}>{children}</div>
    </>
  );
}

interface PageHeaderProps {
  title: string;
  /** 메뉴 첫 화면에는 두지 않고, 다른 화면에서 들어온 상세 화면에만 둔다 */
  back?: { to: string; text: string };
  /** 수집 주기 안내 - [항목, 주기] */
  info?: readonly (readonly [string, string])[];
  /** 바로 위 컨텐츠 탭이 제목을 대신하므로 화면에는 숨기고 화면 낭독기에만 알린다 */
  isTab?: boolean;
}

export function PageHeader({ title, back, info, isTab }: PageHeaderProps) {
  return (
    <header className={`page-header ${isTab ? 'tab-header' : ''}`}>
      {back && <Link className="back" to={back.to}>{back.text}</Link>}
      <h1>{title}</h1>
      {info && (
        <>
          <button className="info-button" type="button" popoverTarget="data-info" aria-label="갱신 주기 안내">i</button>
          <div id="data-info" className="data-info" popover="auto">
            <strong>갱신 주기</strong>
            <dl>{info.map(([name, cycle]) => <div key={name}><dt>{name}</dt><dd>{cycle}</dd></div>)}</dl>
          </div>
        </>
      )}
    </header>
  );
}
