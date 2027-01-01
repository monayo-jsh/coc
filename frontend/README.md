# 프론트 (React SPA)

```bash
npm ci
npm run dev                                   # http://localhost:5173, API 는 8080 으로 전달 (BACKEND_URL 로 변경)
npm test                                      # 단위 테스트
npx playwright test                           # 화면 테스트 (API 는 가짜 응답)
```
운영 빌드는 `./gradlew bootJar` 가 함께 수행한다.

## 구조
- `src/routes.tsx`: 주소별 화면. 주소를 추가하면 서버의 `SpaViewController` 에도 추가한다.
- `src/layout/menus.ts`: GNB 메뉴.
- `src/pages`: 화면. 운영 화면은 `pages/cms`.
- `src/api`: API 호출과 응답 타입.
- `src/styles`: 화면 CSS.

## 규칙
- 화면 CSS 는 `import css from '...css?inline'` 로 읽어 `<Page styles={[...]}>` 에 넘긴다. 화면을 떠나면 CSS 도 사라지므로 화면끼리 섞이지 않는다.
- 이미지는 `images` 에 두고 CSS 의 `url(/images/...)` 나 `import` 로 참조한다. 빌드할 때 파일 이름에 해시가 붙어 오래 캐시해도 된다. 주소가 바뀌면 안 되는 파일(favicon, 공유 미리보기 로고)만 `public` 에 둔다.
- 운영 화면 공용 CSS(`cms/cms.css`)는 `div.cms` 선택자를 쓴다. `.page-body.cms` 로 바꾸면 우선순위가 높아져 화면별 CSS 를 덮는다.
- 조회는 `useQuery`, 저장은 `api/client.ts` 의 `submit` 을 쓴다.
- 조회 실패는 빈 목록으로 숨기지 않고 `ErrorMessage` 로 알린다.
