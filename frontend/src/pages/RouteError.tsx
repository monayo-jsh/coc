import { Link, useRouteError } from 'react-router';
import { Page } from '../layout/Page';
import commonCss from '../styles/common.css?inline';
import themeCss from '../styles/theme.css?inline';

const styles = [commonCss, themeCss];

export const NotFound = () => (
  <Page title="화면을 찾을 수 없음" styles={styles}>
    <div className="page"><div className="empty-message">화면을 찾을 수 없습니다<Link className="ghost-button" to="/">홈으로</Link></div></div>
  </Page>
);

export function RouteError() {
  console.error(useRouteError());
  return (
    <Page title="오류" styles={styles}>
      <div className="page">
        <div className="empty-message" role="alert">
          화면을 표시하지 못했습니다
          <button className="ghost-button" type="button" onClick={() => location.reload()}>새로고침</button>
        </div>
      </div>
    </Page>
  );
}
