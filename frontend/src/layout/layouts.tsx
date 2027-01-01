import { useQueryClient } from '@tanstack/react-query';
import { Navigate, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import { AUTH_KEY, logout, useAuth } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { Gnb } from './Gnb';
import { ADMIN_ENTRY, ADMIN_MENUS, PUBLIC_MENUS } from './menus';

export function PublicLayout() {
  const { data } = useAuth();
  return (
    <>
      <Gnb menus={data?.authenticated ? [...PUBLIC_MENUS, ADMIN_ENTRY] : PUBLIC_MENUS} label="주 메뉴" />
      <main className="gnb-main"><Outlet /></main>
      <ScrollRestoration />
    </>
  );
}

export function AdminLayout() {
  const { data, isPending } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (isPending) return null;
  if (!data?.authenticated) {
    return <Navigate to="/clan/cms/login" replace state={{ from: location.pathname + location.search }} />;
  }

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      alert(getErrorMessage(error));
      return;
    }
    await navigate('/');
    queryClient.setQueryData(AUTH_KEY, { authenticated: false });
  };

  return (
    <>
      <Gnb menus={ADMIN_MENUS} label="운영 메뉴" onLogout={handleLogout} />
      <main className="gnb-main"><Outlet context={{ logout: handleLogout }} /></main>
      <ScrollRestoration />
    </>
  );
}
