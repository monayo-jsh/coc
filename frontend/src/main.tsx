import '@fortawesome/fontawesome-free/css/all.min.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { AUTH_KEY } from './api/auth';
import { setUnauthorizedHandler } from './api/client';
import { syncSpinners } from './lib/browser';
import { createRouter } from './routes';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
});
const router = createRouter();

// 로그인 여부만 바꾸면 운영 화면이 스스로 로그인 화면으로 이동하고, 로그인하면 보던 화면으로 돌아온다
setUnauthorizedHandler(() => queryClient.setQueryData(AUTH_KEY, { authenticated: false }));

// 배포로 이전 파일이 사라지면 새 화면을 한 번만 다시 받는다
const RELOAD_KEY = 'chunk-reloaded-at';
window.addEventListener('vite:preloadError', (event) => {
  if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY)) < 10_000) return;
  event.preventDefault();
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  location.reload();
});

syncSpinners();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
