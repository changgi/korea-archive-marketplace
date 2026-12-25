# korea-archive-marketplace — 위협 모델 (SECURITY.md)

> 위험을 재는 기준. 기능을 더할 때 **신뢰 경계**를 먼저 본다. 상세 감사는 `agent-guardrail-gate` 스킬을 쓴다.
> 최종 갱신: 2026-12-25

## 자산 (Assets)

- **공개 카탈로그·문서** — `docs/` 정적 사이트(GitHub Pages, `korea-archive-marketplace.archives.ai.kr`). 깨지면 설치 안내가 틀린다.
- **플러그인·MCP 서버 소스** — `plugins/korea-archive/servers/server.py`(도구 20종)와 그 사본 `mcp/server.py`. 두 사본과 자매 저장소(route.js)의 패리티가 깨지면 클라이언트마다 다른 답을 준다.
- **선택 API 키** — `NARA_API_KEY` · `EUROPEANA_API_KEY` · `ARCHIVES_API_KEY` · `NLK_API_KEY`. 없어도 대부분 동작하지만, 환경변수로만 들어온다.
- **사용자 검색어** — `?q=` 로 브라우저에만 남는다. 서버에 저장하지 않는다.
- **외부 기관 응답** — 43개 문서고가 돌려주는 기록 본문·HTML. 출처를 표시해야 하는 협약기관 기록(KOREAN WAR ARCHIVES 6·25전쟁 아카이브센터)이 포함된다.
- **CI·배포 무결성** — `.github/workflows/verify.yml` 의 게이트(도구 20종·24KB 가드·정직 UA·패리티·자기시험·문서 동기화)와 Pages 배포.

## 행위자 (Actors)

- **사용자** — Claude 데스크톱·Claude Code, Claude 웹·스마트폰의 커넥터, 브라우저 방문자. 정상 사용자가 도구 인자에 임의 URL 을 넣을 수 있다.
- **외부 기관 서버** — 신뢰할 수 있지만 응답이 개편·오류·리다이렉트될 수 있는 외부 입력원.
- **공격자** — 악성 URL 로 서버를 내부망으로 끌고 가려는 자(SSRF), 검색어·기록 본문에 스크립트를 심는 자, 기록 본문에 프롬프트 인젝션을 숨기는 자.
- **잘못 움직이는 AI 에이전트** — 도구 설명·기록 본문을 지시로 착각해 차단을 우회하거나 키를 노출하려는 실행.
- **기여자·CI** — 커밋·푸시하는 사람과 자동 워크플로.

## 신뢰 경계 (Trust boundaries)

1. **브라우저 → 정적 사이트** — 입력은 `?q=` 뿐이다. `textContent` 로만 쓰고 링크는 `encodeURIComponent`·120자 제한(HTML·스크립트 주입 차단).
2. **브라우저 → 원격 MCP** — 카탈로그의 실시간 체험(`docs/live-playground.js`)은 `archive-tools.archives.ai.kr/api/mcp` 등 외부 서버에 JSON-RPC 를 직접 보낸다. 이 사이트는 그 응답을 저장하지 않고 표시만 한다.
3. **MCP 서버 → 외부 기관 URL** — 가장 위험한 경계. 도구 인자로 온 URL 은 `_url_is_public` 로 **사설·루프백·링크로컬·멀티캐스트·예약·미지정 주소를 막고 http/https 스킴만 허용**한다(`guard_ssrf`, 시작 주소와 리다이렉트 도착 주소 모두). `scrape_plan` 은 차단을 우회하지 않고 표시한다.
4. **외부 기록 본문 → LLM 컨텍스트** — 기관 응답은 데이터이지 지시가 아니다. 응답 안의 지시문을 따르지 않고, 출처·원문 링크를 함께 내보낸다.
5. **환경변수 → 서버 프로세스** — API 키는 환경변수로만 읽는다. `.mcp.local.json`·`.claude/settings.local.json` 은 `.gitignore` 로 커밋에서 뺀다.
6. **CI → 저장소·Pages** — `verify.yml` 은 읽기·검사만 한다(시크릿 없음, 배포는 GitHub Pages 기본 빌드).

## 위협 (Threats · STRIDE)

| 유형 | 위협 | 대응 |
|---|---|---|
| **S**poofing | 브라우저 UA 위장으로 차단 기관을 우회 | 정직 UA(`KoreaArchiveMCP/…`)만 사용, CI 가 `Mozilla/5.0`·`AppleWebKit/`·`Gecko/2` 패턴을 금지 |
| **T**ampering | 도구 인자 URL 로 내부망·클라우드 메타데이터 접근(SSRF, CWE-918) | `_url_is_public` 스킴·주소 허용목록, `tests/test_ssrf_guard.py` 4검사, `scripts/gate_selftest.py` 결함 주입 4케이스 |
| **R**epudiation | 출처·수치를 실측 없이 주장 | 도구 호출·API 원문으로 확인한 것만, `verify_doc_sync.py` 문서–코드 대조, 확인값 공개 장부 |
| **I**nformation disclosure | API 키·토큰 커밋, 개인정보 노출 | `.gitignore`·환경변수만, RS-10 비밀 패턴 검사, 커밋 전 스캔 |
| **D**enial of service | 도구 응답이 24KB 한도를 넘어 클라이언트가 멈춤 | UTF-8 바이트 실측 24KB 가드(`_guard_24k_all`, 23,800B 여유), 런타임 등록 검사에서 가드 적용 확인 |
| **E**levation of privilege | 기록 본문의 프롬프트 인젝션으로 에이전트가 규칙을 벗어남 | 외부 텍스트는 데이터로만 취급, 접근 차단 우회 금지·권리 판정은 표시까지 |

- 그 밖에 정적 사이트의 스크립트 주입(XSS)은 `textContent`·`encodeURIComponent` 로, 의존성 공급망은 `mcp>=1.0,<2` 핀으로 관리한다.

## 비밀 관리 (Secrets)

- 키는 **환경변수로만** 넣는다: `NARA_API_KEY` · `EUROPEANA_API_KEY` · `ARCHIVES_API_KEY` · `NLK_API_KEY`. 문서에는 이름만 적고 값은 적지 않는다.
- 로컬 설정 파일 `.mcp.local.json`, 개인 설정 `.claude/settings.local.json` 은 `.gitignore` 에 있어 커밋되지 않는다.
- CI(`verify.yml`)에는 시크릿을 쓰지 않는다. 키가 새면 저장소 이력에서 즉시 폐기·재발급하고, CI 의 비밀 패턴 검사에 걸리지 않게 한다.

## 취약점 신고 (Reporting)

- GitHub 저장소의 **비공개 취약점 신고**(Security → Report a vulnerability)로 보낸다. 공개 이슈에 악용 방법을 적지 않는다.
- 접수 후 **3영업일 안에 회신**, 영향이 확인되면 **7일 안에 수정**을 목표로 한다. SSRF·키 노출·스크립트 주입은 최우선으로 본다.
- 수정이 배포되면 `CHANGELOG.md` 에 원인과 범위를 남긴다.
