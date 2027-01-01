import { useQuery } from '@tanstack/react-query';
import { get, http } from './client';

export const AUTH_KEY = ['auth'];

export function useAuth() {
  return useQuery({ queryKey: AUTH_KEY, queryFn: () => get<{ authenticated: boolean }>('/api/auth/me'), staleTime: 5 * 60_000 });
}

/** 로그인하지 않고 서버 주소를 바로 열었다면 원래 열려던 주소를 돌려준다 */
export async function login(form: HTMLFormElement): Promise<string | undefined> {
  const { headers } = await http.post('/clan/cms/login', new URLSearchParams(new FormData(form) as unknown as Record<string, string>));
  const location: unknown = headers.location;
  return typeof location === 'string' ? location : undefined;
}

export const logout = () => http.post('/clan/cms/logout');
