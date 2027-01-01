import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { findActiveMenu, type MenuItem } from './menus';
import './gnb.css';

interface GnbProps {
  menus: MenuItem[];
  label: string;
  /** 보조 탭을 같은 너비로 나누고, 스크롤해도 위에 고정한다 */
  isSubFixed?: boolean;
  onLogout?: () => void;
}
/** PC 는 상단 바, 모바일은 하단 탭. 하위 메뉴가 있으면 본문 위에 보조 탭을 둔다 */
export function Gnb({ menus, label, isSubFixed, onLogout }: GnbProps) {
  const { pathname, search } = useLocation();
  const { menu: activeMenu, child: activeChild } = findActiveMenu(menus, pathname, search);
  const subRef = useRef<HTMLElement>(null);

  // 좁은 화면에서 선택한 보조 탭이 가려지지 않게 한다
  useEffect(() => {
    const nav = subRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current]');
    if (nav && active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [activeChild]);

  return (
    <>
      <nav className="gnb" aria-label={label}>
        <div className="gnb-inner">
          {menus.map((menu) => (
            <div key={menu.label} className="gnb-group">
              <Link className={`gnb-item ${menu === activeMenu ? 'active' : ''}`} to={menu.to}
                    aria-current={menu === activeMenu ? (menu.children ? 'true' : 'page') : undefined}>
                <i className={`fa-solid ${menu.icon}`} aria-hidden="true" />
                <span>{menu.label}</span>
              </Link>
              {menu.children && (
                <div className="gnb-dropdown">
                  {menu.children.map((child) => <Link key={child.to} to={child.to}>{child.label}</Link>)}
                </div>
              )}
            </div>
          ))}
          {onLogout && <button className="gnb-logout" type="button" onClick={onLogout}>로그아웃</button>}
        </div>
      </nav>
      {activeMenu?.children && (
        <nav className={`gnb-sub ${isSubFixed ? 'gnb-sub-fixed' : ''}`} aria-label={`${activeMenu.label} 메뉴`} ref={subRef}>
          {activeMenu.children.map((child) => (
            <Link key={child.to} to={child.to} className={child === activeChild ? 'active' : ''}
                  aria-current={child === activeChild ? 'page' : undefined}>{child.label}</Link>
          ))}
        </nav>
      )}
    </>
  );
}
