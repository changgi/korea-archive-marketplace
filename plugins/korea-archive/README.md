# korea-archive (Claude plugin) — v1.13

전 세계 **43개 문서고·채널**(8개국 + EU 집계 + 국제기구 3)에서 한국 관련 기록(1860~현대)을 발굴하는 클로드 플러그인. **도구 20종**(PlayMCP 개발가이드 준수: 서버당 ≤20) + 전문 스킬 11종.

설치: `/plugin marketplace add changgi/korea-archive-marketplace` → `/plugin install korea-archive@korea-archive-marketplace`
카탈로그·설치 명령 복사: https://changgi.github.io/korea-archive-marketplace/ · 설치·연동 가이드: https://changgi.github.io/korea-archive-marketplace/guide.html

## 도구

**해외** `tna_search` · `tna_adjacent_mine` · `nara_search` · `ia_search`(검색+identifier 메타 통합) · `gallica_search` · `europeana_search`
**국내** `nedb_search`(한국사DB) · `archives_search`(국가기록원) · `nlk_search`(국립중앙도서관 6컬렉션) · `seoul_archives_search`(서울기록원) · `foia_search`(정보공개포털+서울정보소통광장·서울교육청·경남기록원 — source 파라미터) · `warmemo_search`(전쟁기념관) · **`koreanwar_search`·`koreanwar_item`**(6·25전쟁 아카이브센터 — 협약기관, TNA식 구조화: 통합검색+생산연도·수집구분 필터+전투정보 scope, 건별 메타 NARA NAID 직결+radius 인접 채굴)
**유틸** `query_bank`(1,943+252 키워드) · `judge_rights`(A~D 권리) · `scrape_plan` · `report_template`(HTML 보고서) · `cross_search`(동시 교차수집) · `source_profile`(기관 프로파일)
**스킬** `korea-archive-discovery` — 표기 변형·RG 교차·인접 마이닝·국내 교차검증·권리판정·HTML 보고서 전략을 자동 적용.

## 자동 브라우징 (v1.9–v1.10)

국내 사이트(JS·로그인)는 서버가 직접 조회·파싱해 실제 결과를 반환한다. 키가 필요한데 없는 기관은
클로드가 웹검색으로 결과를 가져오도록 지시한다.

## 연결 방식

- 기본은 원격 MCP 서버(`.mcp.json`의 `https://korea-archive-mcp.vercel.app/api/mcp`) — 설치 즉시 동작.
- 로컬 실행을 원하면 `.mcp.local.json.example`를 참고해 `servers/server.py`를 stdio로 구동(`pip install mcp`).

## 선택 환경변수

`NARA_API_KEY` · `EUROPEANA_API_KEY` · `ARCHIVES_API_KEY`(data.go.kr 15000153) · `NLK_API_KEY`(www.nl.go.kr Open API) · `KOREANWAR_API_TOKEN`(6·25전쟁 아카이브센터 OpenAPI — Q&A 게시판 'API 문의'로 신청, 승인 시 토큰+허용 IP 등록; 승인 전에도 통합검색은 키 없이 동작). 모두 선택.

라이선스 MIT · 공업연구사 송창기.
