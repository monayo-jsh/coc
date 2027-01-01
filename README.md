# 개요

> 클래시 오브 클랜 편의/운영 기능을 반응형 웹 서비스로 제공하는데 목적<br/>
> 
> 연동 API: [Clash of Clan API](https://developer.clashofclans.com/#/)<br/>
> 
> 참조 Resources<br/>
>   . [Clash of Clans Wiki](https://clashofclans.fandom.com/wiki/Clash_of_Clans_Wiki)<br/>
>   . [Clash of Clan 나무위키](https://namu.wiki/w/%ED%81%B4%EB%9E%98%EC%8B%9C%20%EC%98%A4%EB%B8%8C%20%ED%81%B4%EB%9E%9C)
>

# 개발환경
`Oracle Cloud Free tier 서버에서 운영중`
> 운영 환경 무료 서버 spec [CPU: 1Core, RAM: 1GB]<br/>
> 
> Spring Boot 3.2.4<br/>
> JDK 17<br/>
> MySQL 8.4<br/>
> JPA + QueryDSL<br/>
> React, TypeScript, Vite (`frontend`, 실행 방법은 [frontend/README.md](frontend/README.md))<br/>

# 개발자 코멘트
> 클린 아키텍처, 객체지향 설계를 고려한 개발 및 리팩토링 작업 병행중<br/>
> 
> 안정적인 서비스를 위해 COC API 연동을 최소화 전략 구성<br/>
> 일부 실시간 데이터가 반드시 필요한 경우 COC API 실연동 진행 외 별도 스케쥴링<br/>
> ex) 배정/리그 배정 클랜 이동 확인, 클랜전 현황, 리그전 현황 등..<br/>
> 
> 스케쥴링 정보<br/>
> 매 5분마다 클랜원 계정 갱신<br/>
> 매 1분마다 클랜전 기록 수집 및 종료 처리<br/>
> 실행 결과와 수행시간은 운영 기능의 `스케줄러 현황`에서 확인하고, `.env` 의 `SLACK_WEBHOOK_URL` 을 채우면 문제와 복구를 Slack 으로 알림<br/>
> 
> API 와 화면(React SPA) 분리 구성<br/>
> UI 구성을 위한 리소스 자원은 Pre-Load & caching 전략 수립<br/>
> 
> Swagger API 연동 규격 제공 예정 (운영 기능)

# 실행

## 서버 (Docker)
가계부(household-ledger)의 MySQL 과 Cloudflare 터널을 함께 쓰므로 가계부를 먼저 켠다.
```bash
cp .env.example .env     # 값 입력
./scripts/setup-db.sh    # coc 스키마와 전용 계정 생성
docker compose up -d --build --wait
```
배포할 때는 서버의 `main` 브랜치에서 실행한다. 최신 `main` 을 받아 빌드하고, 정상 실행을 확인하면 이전 coc 이미지와 7일 넘게 쓰지 않은 빌드 캐시(가계부 포함)를 지운다. 실패하면 이전 이미지로 되돌린다.
```bash
./scripts/deploy.sh
```
Cloudflare 설정
1. `coc` 서브도메인에 Access 를 걸고 본인 이메일만 허용한다. (조회 화면은 로그인 없이 열리므로 터널 연결보다 먼저 한다)
2. 기존 터널에 `coc` 서브도메인을 추가하고 서비스를 `http://coc-app:8080` 으로 지정한다.

## 로컬
MySQL 8.4 를 `127.0.0.1:3308` 에 `coc` 스키마로 띄운 뒤 실행한다. 다른 주소는 `DB_URL` 로 지정한다.
```bash
./gradlew clean bootJar
COC_API_KEY=... DB_USERNAME=... DB_PASSWORD=... ADMIN_ID=... ADMIN_PASSWORD=... java -jar build/libs/clash-of-clan.jar
```
> COC_API_KEY: Clash of Clan API 연동 발급 키 (등록한 공인 IP 에서만 동작)<br/>
> ADMIN_ID, ADMIN_PASSWORD: 운영 기능 로그인 계정

# 편의 기능 목록
![img.png](sample/img.png)

## 기록
- 공지 배너
	>  공지, 이벤트, 쿠폰로 등록된 공지를 한 줄로 제공<br/>
	>  클릭 시 공지 상세 화면으로 이동
- 클랜 규칙
	> 각 규칙 및 링크는 운영중인 구글 시트로 포워딩
1. 명예의전당
	>개인 기록, 클랜전 기록, 리그전 기록, 습격전 기록 등을 제공

	![img_1.png](sample/img_1.png)
2. 유튜브 링크
	> 클랜 유튜브 이동
## 정보
1. 연구소
	> 클랜에서 제공하는 연구소 입장 링크 
2. 클랜 목록
	> 인게임에서 관리되는 클랜 목록 
	> . 컨텐츠 별 클랜 필터링 기능 제공 
	> . 현재 클랜원,배정클랜원 확인 기능
	> . 인게임 클랜 프로필 확인 기능
	> 
   
	![img_2.png](sample/img_2.png)
	![img_3.png](sample/img_3.png)
## 클랜원
1. 전체 클랜원
	> 클랜에서 관리되는 계정 목록
	> . 계정 이름, 태그, 현재 트로피, 지원 현황, 리그, 홀, 레벨, 영웅 레벨합, 영웅별 레벨, 영웅 장비, 배정 클랜, 리그 배정 클랜 확인 기능
	> . 계정 이름 필터링 기능
	> . 전체 클랜원 기준 트로피, 영웅 레벨합 순 정렬 기능

	![img_4.png](sample/img_4.png)
	![img_5.png](sample/img_5.png)
2. 클랜원 검색
   > 클랜에서 관리되는 계정 목록 중 검색 기능 제공
   > . 제공 기능은 전체 클랜원과 동일
3. 영웅 장비 현황
	> 클랜 별 영웅 장비 사용 통계 현황 기능
   
	![img_6.png](sample/img_6.png)
## 컨텐츠
1. 클랜전 현황
	> 클랜전 진행 결과 확인 기능
	> . 완파 홀, 획득 별, 사용 공격수, 평균 파괴량, 평균 완파 시간 확인 기능
	> . 클랜원 공격 현황 및 남은 공권 확인 기능
   
	![img_7.png](sample/img_7.png)
	![img_8.png](sample/img_8.png)
2. 습격전 현황
	> 현재 시즌 습격전 진행 현황 확인 기능
	> . 습격전 남은 공격 확인 기능
	> . 습격전 리그, 현재 트로피, 습격전 기록 확인 기능
	> . 전체, 미공, 미달 확인 기능

	![img_9.png](sample/img_9.png)
3. 리그전 현황
	> 리그전 진행 결과 확인 기능
	> . 기본 제공 기능은 클랜전 현황과 동일
	> . 리그전 리그 순위, 리그전 라운드 결과, 클랜원 기록 확인 기능
	> . 조 순위, 라운드 기록, 클랜원 기록, 클랜원 공격 현황 및 남은 공권 확인

	![img_10.png](sample/img_10.png)
	![img_11.png](sample/img_11.png)
	![img_12.png](sample/img_12.png)
	![img_13.png](sample/img_13.png)
4. 병행클랜전 현황
	> 클랜전 현황과 동일 

# 운영 기능

## 클랜 관리
1. 클랜원 관리
	> 클랜원 등록/삭제 기능
	> . 지원계정 설정 기능
	
	![img_14.png](sample/img_14.png)
2. 클랜 관리
	> 클랜 등록/삭제 기능
	> . 배정 클랜 일괄 등록 기능
	> . 배정 클랜 단건 등록/삭제 기능
	> . 리그 배정 일괄 등록 기능
	> . 리그 배정 단건 등록/삭제 기능
	> . 현재 클랜원 확인
	> . 클랜/리그 배정 클랜원 확인 및 인게임 가입 상태 확인

	![img_15.png](sample/img_15.png)
	![img_16.png](sample/img_16.png)
	![img_17.png](sample/img_17.png)
3. 전체 클랜원 엑셀 다운로드 기능
	> 클랜원 기본 정보 엑셀 파일 제공

## 컨텐츠 관리
### 클랜전 관리
1. 월 캘린더
	> 클랜전, 리그전, 병행 클랜전 진행 결과 확인
	
	![img_18.png](sample/img_18.png)
2. 월 완파 통계
	> 월별 클랜원 클랜전 진행 결과 통계 제공
	> . 엑셀 다운로드 기능 제공
	> . 클랜 별 필터링 기능 제공
3. 미공 캘린더
	> 클랜전 미공 클랜원 확인 기능
	> . 목록 선택 시 클립보드 복사 기능 제공
4. 미공 이력 조회
	> 클랜원 별 클랜전 미공 이력 조회 기능 제공

	![img_19.png](sample/img_19.png)
3. 미공 캘린더
	> 클랜전 미공 클랜원 확인 기능
	> . 목록 선택 시 클립보드 복사 기능 제공

	![img_20.png](sample/img_20.png)
4. 미공 이력 조회
	> 클랜원 별 클랜전 미공 이력 조회 기능 제공

	![img_21.png](sample/img_21.png)
### 습격전 관리
1. 미공/미달 현황
	> 현재 시즌 미공 계정, 미달 계정 확인 기능
	> . 최근 습격전 기록 업데이트 기능 제공
2. 위반 현황
	> 지난주 특정 점수 이하 기록 후 특정 클랜에서 진행한 클랜원 확인 기능
3. 기록 조회
	> 특정 클랜원 최근 4주간 습격전 기록 조회 기능
	> . 이름 및 태그 조회 가능

	![img_22.png](sample/img_22.png)
2. 위반 현황
	> 지난주 특정 점수 이하 기록 후 특정 클랜에서 진행한 클랜원 확인 기능

	![img_23.png](sample/img_23.png)
3. 기록 조회
	> 특정 클랜원 최근 4주간 습격전 기록 조회 기능
	> . 이름 및 태그 조회 가능

	![img_24.png](sample/img_24.png)

# 파일 공유

배포 없이 `https://coc.monayo.app/files/<파일명>` 으로 파일을 공개한다. 누구나 볼 수 있으므로 개인정보는 올리지 않는다.

```bash
docker exec coc-coc-app-1 mkdir -p /data/public
docker cp <파일> coc-coc-app-1:/data/public/
```
