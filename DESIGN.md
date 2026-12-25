# korea-archive-marketplace — 디자인 규칙 (DESIGN.md)

> 화면의 색 · 글꼴 · 간격 · 컴포넌트를 이 문서의 토큰만으로 정한다. 상세 점검은 `design-md` 스킬을 쓴다.
> 토큰 출처: `docs/index.html` `:root` · 정적 카탈로그(GitHub Pages, `docs/`). 최종 갱신: 2026-12-25

## 색 (Color)

종이 위 먹과 진청 — 그라디언트·그림자 없음(`--shadow:none`, `--radius:3px`).

| 토큰 | 값 | 쓰임 |
|---|---|---|
| `--paper` | `#fbfaf7` | 페이지 바탕, `theme-color` |
| `--card` | `#ffffff` | 카드·입력·버튼 바탕 |
| `--ink` | `#1a1d22` | 제목, 선택된 칩·탭 바탕 |
| `--body` | `#3b4049` | 본문 |
| `--muted` | `#5b6472` | 보조 설명·라벨 |
| `--line` / `--line-soft` | `#e7e2d8` / `#f0ece4` | 테두리·구분선 |
| `--accent` | `#1f4e79` | 링크·포커스·브랜드 바탕(진청) |
| `--accent-2` | `#8a5a14` | 키커·강조 숫자(황동) |
| `--accent-bg` / `--blue-bg` | `#f3eee2` / `#eaf0f7` | 호버·선택 바탕 |
| `--green` / `--green-bg` | `#1f7a45` / `#e6f4ea` | 복사 완료·정상 |
| `--live` | `#12805c` | 실시간 상태 점 |
| 밴드 바탕 | `#f5f2ea` · 코드 상자 `#f6f4ef` | 교차 섹션·스니펫 |

## 글꼴 (Font)

- 제목 `--serif`: `Noto Serif KR`, `AppleMyungjo`, `Nanum Myeongjo`, serif — H1 `clamp(1.9rem,4.4vw,3rem)`·굵기 900, H2 `clamp(1.4rem,3vw,1.9rem)`·굵기 800.
- 본문 `--sans`: `Noto Sans KR`, `Pretendard`, `Apple SD Gothic Neo`, `Malgun Gothic` — 17px · 줄높이 1.7 · `word-break:keep-all`.
- 코드 `--mono`: `SFMono-Regular`, `D2Coding`, `Consolas`, `Liberation Mono` — 스니펫 0.8rem, 코드 상자 0.78rem.
- 폰트는 `docs/fonts/fonts.css` 자체 호스팅. 키커는 mono 0.7rem · 자간 0.18em · 대문자.

## 간격 (Spacing)

- `.wrap` 최대 1120px · 좌우 24px. 헤더 높이 64px(스크롤 오프셋 84px).
- 히어로 `padding:64px 0 40px`, 밴드 `padding:56px 0`.
- 격자 `gap:20px`(카드)·`14px`(실시간 카드)·`16~18px`(스텝·조합), 보조 간격 6·8·10·12·14px, 카드 안쪽 22px.
- 모서리 반경은 2~3px 하나만 쓴다(`--radius:3px`).

## 컴포넌트 (Component)

- **카탈로그 카드** `.card` — 1px `--line` 테두리 · 흰 바탕 · 22px 안쪽 · `scroll-margin-top:90px`. 머리(태그·실시간 점) → H3 → 설명 → 지표 칩 → 스니펫 → 링크 순.
- **태그** `.tag`(.mcp 초록 · .res 황동) — 0.72rem 굵게 · 테두리만.
- **칩** `.chip` — 테두리 1.5px, `aria-pressed="true"` 면 먹 바탕·흰 글자.
- **탭** `.tab` — `aria-selected="true"` 면 먹 바탕·흰 글자, 판은 `#f2eee5`.
- **스니펫과 복사** `.snippet`/`.copy` — 복사 버튼 8px 모서리. 완료되면 `.done`(초록 바탕·초록 글자).
- **버튼** `.btn`(1.5px 테두리·굵게) · `.mini`(작은 보조 버튼, `aria-disabled` 면 45% 투명) · `.linkbtn`(밑줄형).
- **선택 카드** `.pick` — 1.5px 테두리, 선택 시 `--accent` 테두리와 `--blue-bg` 바탕.
- **상태 알약** `.pill`(.ok 초록 · .cors 황동 · .down 빨강) — 테두리만, 0.7rem 굵게.
- 상태는 색만으로 말하지 않는다 — `aria-pressed`·`aria-selected`·`data-cat` 로도 드러낸다.

## 접근성 (Accessibility)

- 본문 대비(실측 계산): `--body`/paper **9.98:1**, `--muted`/paper **5.73:1**, `--accent`/paper **8.30:1**, `--accent-2`/paper **5.66:1**, `--ink`/paper **16.19:1**, 흰 글자/`--accent` **8.66:1** — 모두 WCAG AA 4.5:1 이상.
- 건너뛰기 링크 `.skip`(카탈로그로 바로 가기)와 `<main>` 랜드마크, 라벨 `for` 연결.
- 초점 표시: 입력창 `outline:4px solid rgba(31,78,121,.1)` + 테두리 `--accent`, `:focus-visible` 에 2px 실선 초점 테두리.
- 모바일(≤640px) 터치 타깃 44px: 입력·셀렉트·`.mini`·`.links a`·`.pick input`·`.dist-seg`·`footer a` 모두 `min-height:44px`.
- `prefers-reduced-motion:reduce` 에서 전환·부드러운 스크롤·애니메이션 제거.
- 언어: KO/EN 자동 판별(`lang-boot`) — `<html lang>`·`data-lang` 을 첫 페인트 전에 확정하고, 영문은 번역 완료까지 본문을 감춘다. 검색어는 `textContent` 로만 출력(HTML 주입 차단, 120자 제한).
