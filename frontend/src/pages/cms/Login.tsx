import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { AUTH_KEY, login } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import logo from '/images/logo-dark.png';
import { Page } from '../../layout/Page';
import cmsCss from '../../styles/cms/cms.css?inline';
import commonCss from '../../styles/common.css?inline';
import themeCss from '../../styles/theme.css?inline';

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    let savedPath: string | undefined;
    try {
      savedPath = await login(event.currentTarget);
    } catch (error) {
      const isWrong = axios.isAxiosError(error) && error.response?.status === 401;
      setMessage(isWrong ? '아이디 또는 비밀번호를 확인해주세요' : getErrorMessage(error));
      return;
    }
    queryClient.setQueryData(AUTH_KEY, { authenticated: true });
    // 서버가 로그인 화면으로 돌려보낸 주소. API 문서처럼 React 밖의 화면일 수 있어 새로 연다
    if (savedPath && !state?.from) return location.replace(savedPath);
    await navigate(state?.from ?? '/clan/cms', { replace: true });
  };

  return (
    <Page title="운영 로그인" className="theme-dark cms cms-Login" styles={[commonCss, themeCss, cmsCss]}>
      <form className="login panel" onSubmit={handleSubmit}>
        <img src={logo} alt="Academy" />
        <h1>운영 로그인</h1>
        <input type="text" name="username" placeholder="아이디" aria-label="아이디" autoComplete="username" required />
        <input type="password" name="password" placeholder="비밀번호" aria-label="비밀번호" autoComplete="current-password" required />
        <label><input type="checkbox" name="academy-cms-remember-me" value="true" /> 로그인 유지</label>
        <button type="submit">로그인</button>
        <div className="login-message" role="alert">{message}</div>
      </form>
    </Page>
  );
}
