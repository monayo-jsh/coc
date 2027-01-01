import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const BACKEND = process.env.BACKEND_URL ?? 'http://127.0.0.1:8080';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // CSS 의 /images/... 를 소스로 읽어 파일 이름에 해시를 붙인다 (1년 캐시)
    alias: [{ find: /^\/images\//, replacement: fileURLToPath(new URL('../src/main/resources/static/images/', import.meta.url)) }],
  },
  build: { outDir: 'dist', assetsInlineLimit: 0 },
  server: {
    fs: { allow: ['..'] },
    proxy: {
      '/api': BACKEND,
      '/clans': BACKEND,
      '/clan/cms/api': BACKEND,
      '/clan/cms/docs': BACKEND,
      '/clan/cms/logout': BACKEND,
      // 로그인은 화면(GET)과 요청(POST)의 주소가 같다
      '/clan/cms/login': { target: BACKEND, bypass: (request) => (request.method === 'GET' ? '/index.html' : undefined) },
    },
  },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] },
});
