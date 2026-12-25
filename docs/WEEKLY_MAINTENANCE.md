# 주간 유지보수 (WEEKLY_MAINTENANCE.md)

> 매주 한 번, 사람이 아니라 **에이전트가 돌려도 되는** 점검 목록. 결과는 숫자로 적는다(예: "95 → 88 KB").
> 규칙: 읽고 재는 것만 자동으로 한다. **커밋 · 푸시 · 배포 · 삭제는 사람의 승인 뒤에** 한다.
> 최종 갱신: 2026-12-25

## 체크리스트

- [ ] **죽은 코드(dead code)** — 아무도 부르지 않는 함수·파일 목록과 줄 수. `grep -rn` 으로 호출 0인 `scripts/*.py`·`collector/`·`harvester/` 함수를 세고, `mcp/server.py` 가 `scripts/splice_mcp.py` 로 재생성된 사본임을 확인한다.
- [ ] **안 쓰는 의존성** — `plugins/korea-archive/servers/requirements.txt`·`mcp/requirements.txt` 는 `mcp>=1.0,<2` 뿐이다. `python3 -m pip install -q -r plugins/korea-archive/servers/requirements.txt` 뒤 서버가 import 하는 패키지와 대조한다.
- [ ] **불안정 테스트(flaky)** — `python3 -m unittest discover -s tests` 와 `python3 scripts/gate_selftest.py` 를 3번 돌려 결과가 바뀌는 시험을 표시하고 원인 한 줄. 네트워크가 필요한 시험(SSRF 공인 주소 확인)은 실패 시 DNS 를 먼저 본다.
- [ ] **CI 시간** — `gh run list -R changgi/korea-archive-marketplace --workflow=verify.yml --limit 3` 으로 최근 `verify`·`pages` 실행 시간을 적는다(2026-12-21 실측 verify 60초 · pages 56초). 예산 `ci_p90_minutes` 3분을 넘으면 원인을 찾는다.
- [ ] **번들 · 저장소 용량** — `du -sh .git docs plugins mcp harvester collector` 와 `du -sh .` 합계, 큰 파일 TOP 5(`find . -path ./.git -prune -o -type f -printf "%s %p\n" | sort -rn | head -5`). 2026-12-25 실측 저장소 40MB(docs 14MB · .git 20MB).
- [ ] **문서 최신화** — `python3 scripts/verify_doc_sync.py --gate`(검색 도구 20종 · 전문 스킬 11종 · 소개 카드 19장) 통과, README·`docs/PRODUCT.md`·`DESIGN.md`·`docs/SECURITY.md` 의 숫자와 명령이 코드와 맞는지 확인.
- [ ] **의존성 · 보안** — `python3 -m pip list --outdated` 로 `mcp` 메이저 변경 여부, 알려진 취약점, 새 파일에 비밀 키·휴대전화·주민등록번호 패턴이 섞였는지 확인(RS-10 패턴과 같은 검사), `git grep -nE "Mozilla/5[.]0|Apple[W]ebKit/|Gecko/2[0]" -- ':!*.md' ':!*.html'` 가 0건인지 본다.
- [ ] **남겨 둔 표시** — 코드의 TODO · FIXME · 임시 주석 개수와 늘어난 것: `grep -rnE "TODO|FIXME" --include=*.py --include=*.js --include=*.html . | wc -l` (2026-12-25 실측 2건 — 모두 정상 문자열 검사 목록 안).
- [ ] **크래시 · 오류 로그** — `gh run list -R changgi/korea-archive-marketplace --workflow=verify.yml --status failure --limit 5` 로 지난주 실패한 실행과 반복된 오류 상위 3개.
- [ ] **도구 · 사본 패리티** — `python3 scripts/splice_mcp.py --check`(또는 `diff` 로 `plugins/korea-archive/servers/server.py` 와 `mcp/server.py`), CI 가 `korea-archive-mcp` 와 route.js 도구명을 대조한 결과가 초록인지 확인.
- [ ] **자동 워크플로** — `verify.yml` 의 단계(도구 20종 런타임 등록 · 정직 UA · 패리티 · 게이트 자기시험 · 문서 동기화)가 모두 살아 있는지 최근 실행 로그에서 확인.

## 보고 형식

| 항목 | 지난주 | 이번 주 | 조치(했나 / 사람이 정할 것) |
|---|---|---|---|
| 예: 저장소 MB | 40 | 40 | 유지 |
| 예: CI verify 초 | 60 | 58 | 유지 |
| 예: 회귀 시험 | 7/7 | 7/7 | 유지 |
