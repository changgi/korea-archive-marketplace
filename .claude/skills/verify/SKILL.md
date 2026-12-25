---
name: verify
description: "korea-archive-marketplace 변경이 실제로 동작하는지 E2E로 확인한다. 정적 카탈로그를 실제로 띄워 HTTP로 요청하고, 회귀 시험·게이트 자기시험·문서 수치 동기화·MCP 도구 등록을 레시피 그대로 실행한다. 테스트만 돌리고 통과라고 말하지 않는다."
---

# verify — 실제로 돌려서 확인한다

변경을 끝냈다고 말하기 전에 이 스킬을 쓴다. 절차와 수치는 같은 폴더의 `verify.recipe.json` 에 있다.

## 규칙

1. 레시피의 `build` → `launch` → `checks` 순서대로 **실제로 실행**한다. 단위 테스트만 돌리고 끝내지 않는다.
2. 한 번에 돌리려면: `python3 work/ai-dev-toolkit/skills/agentic-repo-standard/scripts/repo_standard.py run --project .`
3. **건너뜀(skip)은 통과가 아니다.** 서버가 안 떴거나 확인을 못 했으면 실패(fail)로 보고한다.
4. `budgets` 의 숫자 목표(`ready_ms` 3000 · `ci_p90_minutes` 3)를 넘으면 실패다. `run` 이 직접 재지 못하는 목표(`ci_p90_minutes`)는 «못 쟀다»고 적고 통과로 세지 않는다.
5. 실패하면 고치고 `checks` 를 다시 돌린다. 결과는 `verify-report.json` 에 남는다.

## 이 저장소의 레시피 메모

- **build**: CI 와 같은 순서로 `python3 -m pip install -q 'mcp<2'` → `python3 -m py_compile`(서버 2사본 + 권리장부 2사본 + harvester). 이 저장소에는 컴파일 산출물이 없다.
- **launch**: `python3 -m http.server 8097 --bind 127.0.0.1 --directory docs` → `http://127.0.0.1:8097/index.html`. GitHub Pages 가 `main` 의 `/docs` 를 그대로 내보내므로, 로컬에서 같은 폴더를 띄워 확인한다.
- **checks 9개**: `index-200` · `catalog-title`("기록관리 AI 마켓플레이스") · `guide-200` · `plugin-guide-200` · `unit-7`(unittest 7건, "Ran 7 tests") · `gate-selftest-4`(결함 주입 4케이스, "통과 4 · 실패 0 · 건너뜀 0") · `doc-sync-3`("판정: 통과") · `honest-ua`(브라우저 위장 UA 0건) · `mcp-tools-20`(도구 20종 + 24KB 가드).
- **여기서 안 하는 것**: `route.js 패리티`(자매 저장소 `korea-archive-mcp` 클론 필요 — CI 몫), `scripts/selfcheck.py`(외부 기관에 실제 요청 — 주간 점검 몫), `scripts/design_17_audit.py`(Playwright Chromium 필요).
- `ready_ms` 한도 3000 은 `http.server` 기동 실측(수백 ms)에 여유를 둔 값이다. 바꾸면 이유를 한 줄 적는다.
