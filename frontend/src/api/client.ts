import axios from 'axios';

export const http = axios.create();

let onUnauthorized = () => {};
/** 로그인이 만료된 요청을 화면 이동으로 연결한다 (main.tsx 에서 등록) */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

http.interceptors.response.use(undefined, (error) => {
  const isLogin = error.config?.url === '/clan/cms/login';
  if (error.response?.status === 401 && !isLogin) onUnauthorized();
  return Promise.reject(error);
});

/** 태그의 # 이 주소에서 잘리지 않도록 한다 */
export const enc = encodeURIComponent;

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await http.get<T>(url, { params });
  return data;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return '로그인이 필요합니다. 다시 로그인해주세요';
    if (typeof error.response?.data === 'string' && error.response.data) return error.response.data;
  }
  return error instanceof Error ? error.message : String(error);
}

/** 저장 요청을 보내고 결과를 알린다. 실패하면 null 을 돌려준다 */
export async function submit<T>(request: () => Promise<{ data: T }>, successMessage?: string): Promise<{ data: T } | null> {
  try {
    const { data } = await request();
    if (successMessage) alert(successMessage);
    return { data };
  } catch (error) {
    console.error(error);
    alert(getErrorMessage(error));
    return null;
  }
}
