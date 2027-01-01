import { useQuery } from '@tanstack/react-query';
import { fetchLabLinks } from '../api/lab';
import { ErrorMessage } from '../components/common';
import { Page } from '../layout/Page';
import commonCss from '../styles/common.css?inline';
import lightCss from '../styles/light.css?inline';
import linksCss from '../styles/links.css?inline';

export default function LabLinks() {
  const { data: links, error } = useQuery({ queryKey: ['lab', 'links'], queryFn: fetchLabLinks });

  return (
    <Page title="연구소 링크" className="" styles={[commonCss, lightCss, linksCss]}>
      <div className="content-wrapper">
        <div className="logo" />
        <div className="description">
          새로운 연구소 개설 희망시 운영진DM 주세요
          <br /><br />
          <span className="small-text">입장코드: 0070</span>
        </div>
        <div className="contents">
          {error && <ErrorMessage error={error} />}
          <div className="link-list">
            {links?.map(({ id, name, link }) => (
              <div key={id} className="button"><a className="button-chip" href={link}>{name}</a></div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}
