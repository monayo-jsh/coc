import { useQuery } from '@tanstack/react-query';
import { get, http } from './client';

export const AUTH_KEY = ['auth'];

export function useAuth() {
  return useQuery({ queryKey: AUTH_KEY, queryFn: () => get<{ authenticated: boolean }>('/api/auth/me'), staleTime: 5 * 60_000 });
}

export const login = (form: HTMLFormElement) =>
  http.post('/clan/cms/login', new URLSearchParams(new FormData(form) as unknown as Record<string, string>));

export const logout = () => http.post('/clan/cms/logout');
