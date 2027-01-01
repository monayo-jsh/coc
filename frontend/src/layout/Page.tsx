import { useId, useRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router';

interface PageProps {
  title: string;
  /** 화면 CSS (`import css from '...css?inline'`). 화면을 떠나면 함께 사라져 다른 화면과 섞이지 않는다. 뒤에 둔 것이 우선한다 */
  styles: string[];
  /** 기존 body 에 있던 class */
  className?: string;
  /** 좌우로 밀어 화면 안의 탭을 옮길 때 useSwipe 의 결과를 넘긴다 */
  swipe?: Pick<ComponentProps<'div'>, 'onTouchStart' | 'onTouchEnd' | 'onTouchCancel'>;
  children: ReactNode;
}

export function Page({ title, styles, className = 'theme-dark', swipe, children }: PageProps) {
  return (
    <>
      <title>{title}</title>
      <style>{styles.join('\n')}</style>
      <div className={`page-body ${className} ${swipe ? 'swipeable' : ''}`} {...swipe}>{children}</div>
    </>
  );
}

/** 수집 주기 안내 - [항목, 주기] */
type UpdateInfo = readonly (readonly [string, string])[];

/** 누르면 버튼 바로 아래에 수집 주기를 보여 준다 */
export function InfoButton({ info }: { info: UpdateInfo }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);

  const place = (event: MouseEvent<HTMLButtonElement>) => {
    const { bottom, right } = event.currentTarget.getBoundingClientRect();
    ref.current?.style.setProperty('top', `${bottom + 8}px`);
    ref.current?.style.setProperty('right', `${document.documentElement.clientWidth - right}px`);
    ref.current?.style.setProperty('max-width', `${right - 12}px`);
    // 화면이 움직이면 버튼과 떨어져 보이므로 닫는다
    window.addEventListener('scroll', () => ref.current?.hidePopover(), { once: true });
  };
  return (
    <>
      <button className="info-button" type="button" popoverTarget={id} aria-label="갱신 주기 안내" onClick={place}>i</button>
      <div id={id} ref={ref} className="data-info" popover="auto">
        <strong>갱신 주기</strong>
        <dl>{info.map(([name, cycle]) => <div key={name}><dt>{name}</dt><dd>{cycle}</dd></div>)}</dl>
      </div>
    </>
  );
}

interface PageHeaderProps {
  title: string;
  /** 메뉴 첫 화면에는 두지 않고, 다른 화면에서 들어온 상세 화면에만 둔다 */
  back?: { to: string; text: string };
  info?: UpdateInfo;
  /** 메뉴가 제목을 대신하므로 화면에는 숨기고 화면 낭독기에만 알린다 */
  isTitleHidden?: boolean;
}

export function PageHeader({ title, back, info, isTitleHidden }: PageHeaderProps) {
  return (
    <header className={`page-header ${isTitleHidden ? 'title-hidden' : ''}`}>
      {back && <Link className="back" to={back.to}>{back.text}</Link>}
      <h1>{title}</h1>
      {info && <InfoButton info={info} />}
    </header>
  );
}
