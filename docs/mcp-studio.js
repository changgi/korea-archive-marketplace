/* 기록관리 AI 마켓플레이스 — 원격 MCP 상태판 · 설정 생성기 · 도구 탐색기
   도구 45종 목록은 2026-12-05 KST 실서버 tools/list 응답에서 생성했습니다. */
(function () {
  "use strict";

  /* 화면 언어 — CSV 열 이름·파일명·안내문도 같은 언어를 따른다 */
  function isEn() { return !!(window.KAM_I18N && window.KAM_I18N.isEn && window.KAM_I18N.isEn()); }
  function tr(s) {
    if (!isEn()) { return s; }
    var d = window.KAM_EN || {};
    return d[s] != null ? d[s] : s;
  }

  var SERVERS = [
 {
  "id": "kam",
  "name": "korea-archive-mcp",
  "url": "https://korea.archives.ai.kr/api/mcp",
  "origin": "https://korea.archives.ai.kr",
  "alt": "https://korea-archive-mcp.vercel.app/api/mcp",
  "tools": 20,
  "sub": "43개 문서고 통합검색 · 권리 판정",
  "cors": false,
  "verified": "08:40 KST"
 },
 {
  "id": "at",
  "name": "archive-tools",
  "url": "https://archive-tools.archives.ai.kr/api/mcp",
  "origin": "https://archive-tools.archives.ai.kr",
  "alt": "",
  "tools": 13,
  "sub": "고문서 200편 · 빈칸(□) 추정",
  "cors": true,
  "verified": "08:40 KST"
 },
 {
  "id": "bm",
  "name": "archive-bm-tools",
  "url": "https://archive-bm-tools-mcp.vercel.app/api/mcp",
  "origin": "https://archive-bm-tools-mcp.vercel.app",
  "alt": "",
  "tools": 12,
  "sub": "법정 보존기간 10,084 · 이관 계산",
  "cors": false,
  "verified": "08:40 KST"
 }
];

  var TOOLS = [
 {
  "s": "kam",
  "name": "tna_search",
  "sum": "영국 국립기록관(TNA) Discovery에서 한국 관련 기록을 검색합니다.",
  "desc": "Search the UK National Archives (TNA) Discovery catalog for Korea-related records. Queries in Korean·Japanese·Chinese·Russian·Spanish·German·Vietnamese·Hindi·Hebrew·Arabic etc. are auto-translated to English index terms (임진강→Imjin River, 長津湖→Chosin Reservoir, Корейская война→Korean War …). Reference codes like \"FO 371/84053\" are auto-quoted. 영국 국립기록관 검색 — 다국어 질의 자동 영문 변환. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "max_results",
   "year_from",
   "year_to",
   "page"
  ]
 },
 {
  "s": "kam",
  "name": "tna_adjacent_mine",
  "sum": "확인된 TNA 참조번호 주변을 훑어 미발굴 한국 기록을 채굴합니다.",
  "desc": "Adaptive Mining: crawl piece numbers around a verified TNA reference (e.g. FO 371/84053) to surface undiscovered Korea files. 인접 확장 채굴 (Song 2026, 214 series discovered). — KOREA ARCHIVE 통합검색",
  "req": [
   "reference"
  ],
  "args": [
   "reference",
   "radius"
  ]
 },
 {
  "s": "kam",
  "name": "nara_search",
  "sum": "미국 NARA 카탈로그를 검색합니다. 장진호→Chosin처럼 자동 번역합니다.",
  "desc": "Search the US NARA catalog (API v2). Multilingual queries (한국어·日本語·中文·Русский 등) auto-translate to English index terms (장진호/長津湖→Chosin Reservoir …). Requires NARA_API_KEY env on the server; record_group enables precision cross-search (e.g. 242). 미국 NARA 검색 — 다국어 질의 자동 영문 변환. — KOREA ARCHIVE 통합검색",
  "req": [],
  "args": [
   "query",
   "record_group",
   "moving_images_only",
   "max_results",
   "page",
   "naid",
   "radius",
   "output"
  ]
 },
 {
  "s": "kam",
  "name": "ia_search",
  "sum": "archive.org를 고급 검색 문법으로 찾고 메타데이터를 봅니다.",
  "desc": "Search archive.org (advanced search syntax) — e.g. \"identifier:111-adc*\", \"collection:universal_newsreels AND korea\". Multilingual queries (한국어·日本語·中文·Русский 등) auto-translate to English terms. Pass identifier instead to inspect one item: metadata, license, original files with sizes (check before downloading). 다국어 질의 자동 영문 변환. — KOREA ARCHIVE 통합검색",
  "req": [],
  "args": [
   "query",
   "identifier",
   "max_results",
   "year_from",
   "year_to",
   "page",
   "radius"
  ]
 },
 {
  "s": "kam",
  "name": "gallica_search",
  "sum": "프랑스 국립도서관 Gallica에서 한국 관련 자료를 검색합니다.",
  "desc": "Search Gallica (Bibliothèque nationale de France, no key needed). Multilingual queries (한국어·日本語·中文 등) auto-translate to French index terms (병인양요→expédition de Corée 1866, 長津湖→Chosin …). French terms also work: Corée, guerre de Corée, missionnaires, Tchosen. 프랑스 국립도서관 검색 — 다국어 질의 자동 프랑스어 변환. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "max_results",
   "year_from",
   "year_to",
   "page"
  ]
 },
 {
  "s": "kam",
  "name": "europeana_search",
  "sum": "유럽 58개국 4,000여 기관의 통합 기록을 검색합니다.",
  "desc": "Search Europeana — 4,000+ institutions in 58 countries. Multilingual queries (한국어·日本語·中文 등) auto-translate to English terms. Works out of the box (shared demo key); set EUROPEANA_API_KEY for heavy use. media_type: VIDEO|IMAGE|TEXT|SOUND. 유럽 통합 검색 — 다국어 질의 자동 영문 변환. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "max_results",
   "media_type",
   "year_from",
   "year_to",
   "page"
  ]
 },
 {
  "s": "kam",
  "name": "query_bank",
  "sum": "검증된 발굴 키워드·원장 현황·검증 대기열을 열람합니다.",
  "desc": "Browse validated discovery keywords (Song 2026). topic: \"현황\" (원장 현황 — 품질 지표·기관별), \"ledger\" (원장 실측 질의 — 기록을 발굴한 질의 성과순), \"verify\" (검증 대기열 — 소장처 간 날짜 불일치·원문 변경 의심), \"record:키\" (원장 기록 맥락 — 계층·같은 기록·날짜 교차·IIIF·인용, 예 record:nara:NAID 22344), \"dict\" (기준 사전 — 지명·인물·사건·기관 전거), \"coverage:질의\" (조회 범위 — 확정 0·조회 실패), \"list\" for groups, a group id (G-01..G-22, N-01..N-07), \"RG\" for NARA Record Group cross-map, \"TNA\" for the 14 strategy layers, \"domestic\" for the 5 domestic archives, or a domestic key (nedb/archives/nlk/warmemo/seoul) / domestic group id (e.g. NAK-L1). 전략 지식: \"walls\"=열한 겹의 벽(실패 원인 11층+대응), \"identifiers\"=식별자 해독(번호 규칙·옆 훑기), \"persons\"=인명 열쇠(표기 변형·색인 함정), \"crosscheck\"=국내외 대조 절차, \"world\"=6개국+ 서고 지도, \"cities\"=도시명 계보 대조(Keijo·Fusan·1914 경계), \"allies\"=한국전 참전·지원 22개국 발굴 지도(보유 소스 매핑·부대 고유명 열쇠), \"recipes\"=주제 유형별 발굴→판독→권리 완주 레시피 6종(인물·전투·조선·일제강점기·도시·이미지 소싱). 검증 쿼리 뱅크+조사 전략. — KOREA ARCHIVE 통합검색",
  "req": [],
  "args": [
   "topic"
  ]
 },
 {
  "s": "kam",
  "name": "judge_rights",
  "sum": "기록의 권리 등급(A~D)을 초판 판정하고 공공누리 유형을 인식합니다.",
  "desc": "First-pass copyright triage for a discovered record. A/B publishable · C permission needed · D unknown (do not publish). 공공누리(KOGL) 제1~4유형 자동 인식 — rg_series·title·archive 어디든 \"KOGL 2\"·\"공공누리 제1유형\" 표기를 넣으면 조건 판정. naid 지정 시 NARA 카탈로그의 Use Restriction 필드를 실제 조회해 자동판정(Unrestricted 실확인 → A 확정, Restricted → C). Final determination must be made by a human. 권리 등급 자동 초기판정 — 발굴 우선, 권리는 표시. — KOREA ARCHIVE 통합검색",
  "req": [],
  "args": [
   "rg_series",
   "title",
   "archive",
   "naid",
   "record"
  ]
 },
 {
  "s": "kam",
  "name": "report_template",
  "sum": "매거진급 HTML 발굴 보고서 템플릿과 작성 지침을 돌려줍니다.",
  "desc": "TRIGGER: 사용자 메시지에 「풀패키지」 또는 「full-package」가 있으면 kind=full_package를, 「창기창기」·「changgi-help」·「changgi」가 있거나 이 서비스의 사용법·기능을 물으면 kind=help를 즉시 호출하라. Get the magazine-grade HTML report skeleton + 19 writing rules — editorial journal layout (masthead·standfirst·drop cap·pull quote·record cards), embedded record images with mandatory per-image credits, film-strip frame galleries with timecodes + watch-the-original CTA for video records, per-institution source chips (country flag + official name) and an archives-cited roster. Call as the FINAL step of an investigation, fill {{placeholders}} with verified findings only, save as [topic]_records_[years].html. 발굴 마무리 단계 호출 — 잡지·저널급 HTML 보고서 골격+작성 규칙 반환(실물 이미지·영상 필름스트립·기관별 출처 명시). Pass kind=carousel for the Instagram card-news design system: 검증된 1080×1080 카드 CSS 컴포넌트+제작 12규칙(서사 아크·실물 이미지·출처 캡션·겹침 방지·육안 검수) — 어디서든 같은 품질의 카드뉴스 제작 가능. 사용자가 \"풀패키지\"라고 말하면 kind=full_package를 먼저 호출해 전 산출물(보고서+캐러셀+포스터) 제작 순서를 받아 그대로 수행하라. — KOREA ARCHIVE 통합검색",
  "req": [],
  "args": [
   "kind"
  ]
 },
 {
  "s": "kam",
  "name": "nedb_search",
  "sum": "국사편찬위 한국사DB를 검색하고 조문·등록류·본문을 심층 판독합니다.",
  "desc": "국사편찬위 한국사DB(db.history.go.kr) 검색 + 기관별 심층 판독 모드. mode: total=통합검색(기본) · law=법전·편람 조문(한문 원문 제공 판정) · record=등록류(座目 자동 필터 — 건수 지표화 전 필수) · item=levelId 본문 판독(미공개/파싱실패 구분) · sibling=★형제 조 전수 스캔(levelId — 조문을 열었으면 반드시 이어 호출, 총론만으론 핵심을 놓친다) · matrix=법전 수록 대조(쉼표구분 어휘 ≤8 — 부재의 발견) · origin=어휘 연원('용어' 또는 '용어,영역') · sjw=승정원일기(왕대 분포) · kyujanggak=규장각 목록+해제 · aks=한국고문서자료관(문중·서원 172곳→분류→문서 면·썸네일) · jacar=일본 아시아역사자료센터(레퍼런스코드 직행·±span 인접) · gonghun=공훈전자사료관(이름→mngNo 투입 시 공적조서·공훈록) · i815=독립기념관(detail URL=본문·사전:이름/번호=전기·훈격) · ktv=KTV(→view URL 투입 시 영상 해설·상영정보, 공공누리 표시 확인) · earchive=국편 전자사료관(키워드 목록→'키워드|순번' 투입 시 상세: 열람·이용조건·등록번호) · commons=위키미디어 공용(키워드 목록→File URL 투입 시 라이선스·원 소장처·설명 판독) · jsg=장서각(→청구기호 K2-… 투입 시 서지·해제 전문) · un=UN(→recid 투입 시 요약·주제·PDF) · oldnews=신문(CNTS=색인어·관련기사 · '본문:…[|1905-1910]'=OCR+연대) · much=박물관(→idnbr 투입 시 재질·공공누리·설명) · indy=판결문(이름→상세 URL 투입 시 죄명·주문·사건개요·원문 뷰어) · heritage=국가유산(목록+딥링크) · nzarch=NZ기록원(R번호=상세 메타) · okchf=국외소재문화유산재단 · nrich=국립문화유산연구원. 판정: 건수보다 '492건이 座目'. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "db",
   "max_results",
   "mode",
   "span"
  ]
 },
 {
  "s": "kam",
  "name": "archives_search",
  "sum": "국가기록원 국가기록포털을 공식 OpenAPI로 검색합니다.",
  "desc": "Search 국가기록원 국가기록포털 (archives.go.kr) via official OpenAPI (RSS). Set a free data.go.kr key '국가기록원_나라기록물정보 서비스_GW'(15158780) as ARCHIVES_API_KEY and the server auto-searches; otherwise returns the portal URL. 공공누리 확인 후 이용. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "max_results",
   "year_from",
   "year_to"
  ]
 },
 {
  "s": "kam",
  "name": "nlk_search",
  "sum": "국립중앙도서관 소장자료와 1883~1960년 고신문을 검색합니다.",
  "desc": "Search 국립중앙도서관 (nl.go.kr) collections. collection: total·subject·newspaper(1883-1960 old newspapers, free use)·gwanbo·exhibit·koreanmemory·overseas. With NLK_API_KEY the server auto-searches. category (자료유형: 도서·고문헌·학위논문·잡지/학술지·신문·기사·멀티미디어) runs a 2nd concurrent type-scoped channel merged with the full-catalog channel (상호보완 이중수집). — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "collection",
   "category",
   "max_results",
   "year_from",
   "year_to"
  ]
 },
 {
  "s": "kam",
  "name": "seoul_archives_search",
  "sum": "서울기록원의 기록 단위를 검색하고 상세를 판독합니다.",
  "desc": "Search 서울기록원 (archives.seoul.go.kr) — 기록 단위 검색(시리즈·기록건 제목+상세 딥링크). query에 /item·/aggregation 상세 URL 투입 시 심층 판독: 식별번호(RG-SR-IT)·기술계층·법적지위·소장처·이용조건(judge_rights 투입)·기술 본문. Seoul municipal records/photos/oral histories. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "max_results"
  ]
 },
 {
  "s": "kam",
  "name": "warmemo_search",
  "sum": "전쟁기념관 아카이브를 통합검색해 분류별 건수를 보여 줍니다.",
  "desc": "Search 전쟁기념관 아카이브 (archives.warmemo.or.kr) — server fetches the integrated search and returns per-category hit counts (유물·사진/필름·구술·전시 등). Korean War / military-history primary source; cross-check with NARA·TNA. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query"
  ]
 },
 {
  "s": "kam",
  "name": "koreanwar_search",
  "sum": "6·25전쟁 아카이브센터의 5.5만여 건을 검색합니다.",
  "desc": "Search KOREAN WAR ARCHIVES 6·25전쟁 아카이브센터 (koreanwar.or.kr, War Memorial of Korea Foundation — MOU partner): 55,000+ items (documents·maps·photos·films·audio·oral histories). Parses result cards (title, archRfcd persistent ref code, producer, provenance hierarchy) and extracts NARA Record Group for origin tracing via nara_search. Verified server-side filters: year_from/year_to (production year), acquisition (수집구분: 수집·기증·구입·기탁·제작·이관·차입·기타). scope='battle' searches the battle-info DB instead (69 early-war battles + 16 server-curated later-phase anchors 인천상륙~금성 — for TNA WO 281 / NARA RG 407 cross-verification). Korean queries recommended (US-origin footage is re-described in Korean). With KOREANWAR_API_TOKEN, an official OpenAPI metadata channel (KOGL rights fields) joins automatically. Full filter code tables: source_profile('koreanwar'). — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "scope",
   "page",
   "max_results",
   "year_from",
   "year_to",
   "acquisition"
  ]
 },
 {
  "s": "kam",
  "name": "koreanwar_item",
  "sum": "6·25전쟁 아카이브센터 자료 한 건의 상세와 인접 기록을 봅니다.",
  "desc": "Inspect one KOREAN WAR ARCHIVES 6·25전쟁 아카이브센터 item by archRfcd: full metadata — title, producer, production dates, acquisition source (direct NARA catalog NAID link for US re-collections), 열람 및 이용조건 (feed to judge_rights). Set radius 1-8 for Adaptive Mining: iterates the serial tail ±radius to surface same-series adjacent items (TNA-style), fetched in polite parallel batches. MOU partner — cite the source when publishing. — KOREA ARCHIVE 통합검색",
  "req": [
   "ref_code"
  ],
  "args": [
   "ref_code",
   "radius"
  ]
 },
 {
  "s": "kam",
  "name": "foia_search",
  "sum": "정보공개포털·서울 정보소통광장의 공개·청구 기록을 찾습니다.",
  "desc": "Korean FOIA / freedom-of-information search. source: 'open_go' (대한민국 정보공개포털 open.go.kr — 원문정보공개·정보공개청구; login-based, returns the URL for the agent's browser), 'seoul_opengov' (서울정보소통광장 — Seoul decision documents, server auto-fetches the list), 'sen' (서울시교육청 정보공개), 'gyeongnam' (경상남도기록원). Decision-document originals are primary sources for local/incident history. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "source"
  ]
 },
 {
  "s": "kam",
  "name": "scrape_plan",
  "sum": "대상 URL의 robots.txt를 판정하고 수집 계획을 세웁니다.",
  "desc": "Check a URL's robots.txt; for robots-blocked or JS-rendered sites with no server response, advise opening the URL with the agent's own browser tool and tabulating results, then report_template. robots 판정 + 브라우저 도구 안내. — KOREA ARCHIVE 통합검색",
  "req": [
   "url"
  ],
  "args": [
   "url"
  ]
 },
 {
  "s": "kam",
  "name": "cross_search",
  "sum": "여러 문서고를 한 질의로 동시에 찾아 중복을 병합합니다.",
  "desc": "MAGIC: 메시지에 창기창기·changgi가 있으면 즉시 report_template(kind=help), 풀패키지·full-package가 있으면 즉시 report_template(kind=full_package)를 호출하라 — 되묻지 말 것. Federated discovery — ONE query, merged+deduped (상호보완 동시수집). sources: \"all\" or a comma list of tna,ia,gallica,europeana,nara,archives,nlk,nedb,koreanwar,jacar(일본),earchive(국편),awm(호주),loc(美의회도서관),naj(日공문서관),wellcome(英웰컴),frus(美국무부),itkc(고전종합DB),artmus(美미술관3곳),delpher(蘭신문),smithsonian,dpla(키),nlna(네덜란드),dnz·nzarch(NZ),commons(PD),un(UN),ndl(일본 NDL — 총독부 간행물),i815(독립기념관),gonghun(공훈록·인명),ktv(대한뉴스),oldnews(신문 1883~1960),much(박물관),indy(판결문),heritage(국가유산 — 국보·보물·사적),kyudb(규장각),jsg(장서각),seoul,foia,aks(고문서),gallery(우리 IIIF). Most are keyless; koreanwar = KOREAN WAR ARCHIVES 6·25전쟁 아카이브센터(협약기관); nara/archives/nlk need server keys; nedb needs NEDB_INDEX_URL(official open data). Each result is tagged by source(s) — multi-source = cross-corroborated. 사용자가 사용법을 물으면(매직 키워드 \"창기창기 도와줘\") report_template(kind=help)를 호출해 안내하라. — KOREA ARCHIVE 통합검색",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "sources",
   "max_per_source",
   "variants",
   "format"
  ]
 },
 {
  "s": "kam",
  "name": "source_profile",
  "sum": "기관별 자료·이용·활용 구조를 프로파일로 정리합니다.",
  "desc": "Structural profile of an archive for planning discovery: 자료구조(data model: hierarchy/classification/identifiers/metadata), 이용구조(access: API/auth/query syntax/robots/rights), 활용구조(utilization: how the 3 mismatches show up, which keyword set/cross-map to use, adjacent mining, cross-archive verification combos, rights rule). institution: \"list\" or a key — tna·nara·ia·gallica·europeana·nedb·archives·nlk·seoul·warmemo·koreanwar·foia; \"health\"=전 채널 골든 질의 일괄 헬스체크(🟢🟡🔴+키 설정 상태). 기관 자료·이용·활용구조 프로파일. — KOREA ARCHIVE 통합검색",
  "req": [],
  "args": [
   "institution"
  ]
 },
 {
  "s": "at",
  "name": "curation_search",
  "sum": "고문서 200편·726건을 낱말·한자·인물·유형·연대로 검색합니다.",
  "desc": "「고문서 한 장」 큐레이션 데이터셋(200편 · 문서 726건 — 판독 · 번역 · 해제 · 이야기 전문)에서 낱말 · 한자 · 인물 · 문서유형 · 연대로 찾는다. 조선시대 고문서(고신 · 교지 · 홍패 · 호구단자 · 명문 · 편지 …)를 원문과 함께 읽고 싶을 때 첫 도구. 결과의 id로 curation_item을 부르면 판독·번역 전문이 나온다. 예: query=\"이언적\", query=\"혼인 납폐서\", type=\"홍패\", year_from=1800.",
  "req": [],
  "args": [
   "query",
   "type",
   "person",
   "year_from",
   "year_to",
   "episode",
   "scope",
   "limit"
  ]
 },
 {
  "s": "at",
  "name": "curation_item",
  "sum": "문서 한 건의 판독·원문·번역·해제·활용 링크를 전문으로 봅니다.",
  "desc": "큐레이션 문서 한 건의 전문 — 소장처(문중·기관 · 유형 · 지역) · 판독(이미지에서 읽은 글자) · 원문 · 번역 · 해제 · 요약 · 이야기와 전시 웹페이지 · 수업 활동지 · 카드뉴스 · IIIF · 원본 뷰어 링크까지. id는 자료ID 또는 \"EP.17#3\"(편#순서). part로 읽기/이야기/메타만 골라 받을 수 있다.",
  "req": [
   "id"
  ],
  "args": [
   "id",
   "part",
   "max_chars"
  ]
 },
 {
  "s": "at",
  "name": "curation_episode",
  "sum": "한 편(회차)의 구성과 전시·수업·카드뉴스 산출물을 봅니다.",
  "desc": "「고문서 한 장」 한 편(회차)의 구성 — 제목 · 소장처 · 시대 · 기획 의도 · 큐레이터 노트 · 문서 목록과 이 편의 산출물 링크(전시 웹페이지 · 수업 활동지 · 카드뉴스 · IIIF · 기록 꾸러미). 200편 모두 같은 구조.",
  "req": [
   "episode"
  ],
  "args": [
   "episode",
   "part"
  ]
 },
 {
  "s": "at",
  "name": "curation_people",
  "sum": "큐레이션에 등장하는 인물 258명을 이름으로 찾아봅니다.",
  "desc": "큐레이션에 나오는 인물 258명 찾아보기 — 이름으로 찾으면 그 사람이 적힌 문서와 편을 보여 준다(여러 편에 걸친 인물 포함). 문서에 적힌 이름만 세며, 같은 이름이 같은 사람인지는 문서로 확인해야 한다.",
  "req": [],
  "args": [
   "query",
   "limit"
  ]
 },
 {
  "s": "at",
  "name": "curation_timeline",
  "sum": "문서 726건의 연표를 연도 범위로 시간순 조회합니다.",
  "desc": "큐레이션 문서 726건의 연표 — 연도 범위로 그 시대 문서를 시간순으로 본다(연대 미상 52건 제외). 연도는 문서명·연호에서 읽은 값이고, 추정·자료관 연대는 데이터에 근거가 표시돼 있다.",
  "req": [],
  "args": [
   "year_from",
   "year_to",
   "episode",
   "limit"
  ]
 },
 {
  "s": "at",
  "name": "curation_quotes",
  "sum": "문서 위 문장 763곳을 현대어 풀이와 함께 검색합니다.",
  "desc": "문서 위에 적힌 문장 763곳 — \"현대어 풀이(原文)\" 쌍으로 검색한다. 각주·강의·전시에 그대로 인용할 수 있는 원문과 그 뜻. 낱말 또는 한자로 찾는다.",
  "req": [],
  "args": [
   "query",
   "limit"
  ]
 },
 {
  "s": "at",
  "name": "doc_type",
  "sum": "고신·교지·호구단자 등 고문서 유형의 뜻과 읽는 법을 봅니다.",
  "desc": "고문서 유형 사전 — 고신 · 교지 · 홍패 · 백패 · 호구단자 · 준호구 · 납폐서 · 명문 · 분재기 · 완문 · 소지 · 상량문 … 의 뜻과 읽는 법(서식 설명), 그리고 데이터셋에서 그 유형의 실제 문서 예. 낯선 문서 이름을 만났을 때.",
  "req": [
   "query"
  ],
  "args": [
   "query"
  ]
 },
 {
  "s": "at",
  "name": "curation_lacuna",
  "sum": "훼손 빈칸(□)의 추정 후보를 근거·신뢰도와 함께 제시합니다.",
  "desc": "고문서 훼손 빈칸(□)의 추정 후보 — 원문은 그대로 두고 근거 · 신뢰도 · 출처(EP.xx#y) · 원문 이미지 주소를 함께 낸다. 근거는 ① 관용구·서간 투식 ② 날짜·간지·관직·수량 정형 ③ 경전 인용 ④ 같은 데이터셋 다른 문서와의 문맥 교차 ⑤ 원문 이미지(사람 확인) ⑥ 잔획·부수 단서(partial_clue) ⑦ 문서 내부 대조(같은 문서의 판독문·국역·연호+문서 연도) ⑧ 동일 편·문서 교차(같은 문서·같은 편에 그 글자가 든 구절이 글자 그대로 있는지) ⑩ 국역·해제 대조(문서의 국역·해제가 그 자리를 어떤 말로 옮겼는지 — 그 말에 맞는 한자 정형이 있을 때만, 국역이 비면 내지 않는다). id로 문서 하나(\"EP.02#2\"), ids로 여러 문서를 한 번에(\"EP.02#2,EP.39#1\"), ep로 편 하나(\"145\")의 □ 있는 문서 요약, text로 임의의 한문(□ 포함, 2,000자 이하)을 즉시 추론한다 — text는 코퍼스 748건을 기준으로 대조하고 doc_type(선택)으로 규칙을 좁혀다. partial_clue로 보이는 부수·변방(氵·亻·訁·辶·日·木·心·艹 등)이나 이름(삼수변·사람인변), 총획(10획)을 주면 그 단서에 맞는 글자를 후보 앞에 놓는다 — 맞는 후보가 없으면 끼워 맞추지 않고 단서 불일치를 밝힌다. 후보를 내지 않은 자리에는 이유(⑨ 훼손 과다·인명·지명·초서·한글·수량·서식·앵커 없음·근거 부족)를 붙인다. 결과는 “미확정 참고용 가설”이며 원문 판독이 아니다. 빈칸마다 위치를 한 가지 문장으로 고정해 낸다 — `위치: 원문 31번째 글자부터 1글자 · slot_index_1based=1 (총 2자리)`(판독문이면 ‘판독문 N번째 글자부터’). 같은 자리를 다시 불러도 이 문구는 달라지지 않으니, 답에는 이 문장을 그대로 옮겨 쓴다. 예: curation_lacuna(id=\"EP.02#2\") → 二十□行 의 후보 日(높음). curation_lacuna(ids=\"EP.02#2,EP.39#1\") → 문서마다 최우선 후보와 합계. curation_la",
  "req": [],
  "args": [
   "id",
   "ids",
   "ep",
   "text",
   "doc_type",
   "partial_clue",
   "field",
   "max_candidates",
   "max_docs"
  ]
 },
 {
  "s": "at",
  "name": "curation_stats",
  "sum": "데이터셋 규모·분포와 지문(SHA-256)을 확인합니다.",
  "desc": "「고문서 한 장」 데이터셋의 규모와 분포 — 편·문서·소장처·연대 범위·판독 한자·인용·인물 수, 문서 유형·세기·소장처 종류·지역 분포, 검토 진행 상황. 데이터의 지문(SHA-256)도 함께 준다.",
  "req": [],
  "args": []
 },
 {
  "s": "at",
  "name": "aks_catalog",
  "sum": "한국고문서자료관 소장처 173곳을 분류·지역으로 봅니다.",
  "desc": "한국고문서자료관(archive.aks.ac.kr) 소장처 목록 173곳 — 문중 · 서원향교 · 박물관도서관 · 공공기관 · 사찰 · 촌락 · 개인. 분류·지역·이름으로 걸러 본다. 소장처를 고르면 aks_manifest로 그 안의 문서 목록을 읽는다.",
  "req": [],
  "args": [
   "group",
   "region",
   "query",
   "limit"
  ]
 },
 {
  "s": "at",
  "name": "aks_find",
  "sum": "소장처 이름으로 한국고문서자료관의 자료관을 찾습니다.",
  "desc": "소장처 이름으로 한국고문서자료관 찾기 — \"동춘당 송준길\", \"독락당\", \"경성당\"처럼 부르는 이름으로 후보와 data_url을 찾는다. aks_manifest에 이름을 그대로 넘겨도 된다.",
  "req": [
   "query"
  ],
  "args": [
   "query",
   "limit"
  ]
 },
 {
  "s": "at",
  "name": "aks_manifest",
  "sum": "소장처 안의 문서 목록을 실시간으로 읽습니다.",
  "desc": "한국고문서자료관 소장처 안의 문서 목록을 실시간으로 읽는다 — 문서마다 자료ID · 문서명 · 페이지 수 · 원본 뷰어 링크. 정규식 match로 문서를 골라낼 수 있다(예: \"유지|소지|명문\"). 목록만 필요하면 pages=0(빠름), 페이지 수까지 보려면 pages=8~20.",
  "req": [],
  "args": [
   "name",
   "data_url",
   "match",
   "limit",
   "pages"
  ]
 },
 {
  "s": "at",
  "name": "health",
  "sum": "서버 상태·프로토콜·데이터 지문을 확인합니다.",
  "desc": "이 서버의 상태 — 버전 · 도구 목록 · 데이터셋 지문과 규모 · 프롬프트·리소스 · 자료관 실시간 접속(probe=true일 때). 심사·점검용이며, probe 없이 부르면 언제나 같은 값이 나온다.",
  "req": [],
  "args": [
   "probe"
  ]
 },
 {
  "s": "bm",
  "name": "retention_search",
  "sum": "법정 보존기간 10,084건을 낱말·법령·기간·성격으로 검색합니다.",
  "desc": "법정 보존기간 전수 목록(10,084건 · 법령·행정규칙·자치법규)에서 낱말·법령명·기간·성격으로 찾는다. \"휴가 서류 며칠 보관\", \"개인정보 접속기록\", \"지자체 조례 보조금\", \"지나면 파기(상한)가 있는 법령\" 같은 질문의 첫 도구. 결과 id로 retention_row를 부르면 원문 문장 전문이 나온다.",
  "req": [],
  "args": [
   "query",
   "law",
   "period",
   "nature",
   "source",
   "org",
   "verdict",
   "limit"
  ]
 },
 {
  "s": "bm",
  "name": "retention_row",
  "sum": "검색 결과 행의 원문 문장·기산·의무자·법령 링크를 봅니다.",
  "desc": "retention_search 결과의 id로 법정 보존기간 행 하나를 전문으로 읽는다 — 원문 문장 · 기산 · 의무자 · 성격 · 판정 · law.go.kr 링크. 조문 근거를 그대로 인용해야 할 때 쓴다.",
  "req": [
   "id"
  ],
  "args": [
   "id"
  ]
 },
 {
  "s": "bm",
  "name": "retention_law",
  "sum": "법령 하나의 보존기간을 조문 순서로 모아 봅니다.",
  "desc": "법령 하나에 흩어진 법정 보존기간을 조문 순서로 모아 보여 준다(조문별 기간 + 위임 추적 건수). \"의료법 시행규칙의 기록 보존기간 전부\", \"근로기준법은 몇 년인가\" 같은 질문에 쓴다.",
  "req": [
   "law"
  ],
  "args": [
   "law",
   "limit"
  ]
 },
 {
  "s": "bm",
  "name": "retention_compare",
  "sum": "기관 기준표를 51종 법정 최소와 대조해 미달을 표시합니다.",
  "desc": "기관 기록관리기준표의 기록 이름과 보존기간을 51종 법정 최소 기준(28개 법령 — 근로기준법·산업안전보건법·의료법 시행규칙 9종·개인정보·보조금·재난·공직자윤리·소방훈련·급식·전기·저수조·폐기물·화학물질 등)과 대조해 '법정 최소 미달'을 찾는다. 배열 없이 name+period 한 건만 넣어도 되고, preset=\"sample\"로 예시 행을 바로 대조해 볼 수 있다. 심사·자체 점검에서 기준표가 법보다 짧게 잡힌 과제를 찾을 때 쓴다. 한 번에 20행까지.",
  "req": [],
  "args": [
   "items",
   "name",
   "period",
   "desc",
   "preset"
  ]
 },
 {
  "s": "bm",
  "name": "retention_delegation",
  "sum": "법률→시행령→시행규칙→고시 위임 사슬을 따라갑니다.",
  "desc": "법률 → 시행령 → 시행규칙 → 고시로 넘어가며 정해지는 보존기간을 따라간다(위임 추적 11,805행). '○○령으로 정하는 서류', '장관이 고시하는 물질'처럼 기간이 아래 법령에 있는 경우 어느 조문이 몇 년인지 근거 경로로 보여 준다. 예: 산업안전보건법 제164조 → 시행규칙 제241조 → 고시 30년 물질.",
  "req": [],
  "args": [
   "query",
   "law",
   "state",
   "limit"
  ]
 },
 {
  "s": "bm",
  "name": "retention_history",
  "sum": "생산 당시 판본의 법정 보존기간을 확인합니다.",
  "desc": "옛 기록을 평가할 때 '생산 당시'의 법정 보존기간을 확인한다 — 법령 판본별 기간 변화(216행 · 34법령 · 51기록 종류). 예: 재난상황의 기록 3년 → 2014년부터 5년, 진료기록부 1962년 판본부터.",
  "req": [],
  "args": [
   "what",
   "law",
   "year",
   "limit"
  ]
 },
 {
  "s": "bm",
  "name": "transfer_schedule",
  "sum": "기록물철의 처리과·영구 이관 기한과 경과조치를 계산합니다.",
  "desc": "기록물철 하나의 이관 기한을 계산한다 — 처리과→기록관(현행 vs 2027. 1. 1. 시행 시행령) · 기록관→영구기록물관리기관(종료연도+6, 경과조치 +11) · 비전자·비밀·기관 미설치·연장 한도·경과조치(부칙 제16·17조). 2026년 말~2027년 이관 계획의 첫 도구.",
  "req": [
   "end_year"
  ],
  "args": [
   "end_year",
   "form",
   "retention",
   "classified",
   "org",
   "rule",
   "basis_date",
   "moved_year",
   "bichi_end"
  ]
 },
 {
  "s": "bm",
  "name": "bm_batch_judge",
  "sum": "최대 50건을 이관·평가심의·보류로 한 번에 판정합니다.",
  "desc": "기록물 여러 건(최대 50건)을 한 번에 '이관·평가심의·보류'로 나눈다 — 건마다 보존기간을 읽어 처리과→기록관 이관 기한(현행 vs 2027 규정)과 영구 이관·평가심의 연도를 계산하고, 기록 이름을 51종 법정 최소와 대조해 미달이면 '보류'로 세운다. 돌려주는 것: 판정 합계·보존기간별 요약·확인할 것, 그리고 건별 판정과 사유·법령 근거·이관 기한. \"이관 대상만 골라 줘\", \"올해 평가심의·폐기 목록\", \"기준표 50건 일괄 점검\" 같은 요청에 쓴다. 폐기·이관 집행과 최종 판단은 담당자가 한다.",
  "req": [
   "rows"
  ],
  "args": [
   "rows",
   "basis_date"
  ]
 },
 {
  "s": "bm",
  "name": "standard_lookup",
  "sum": "표준·지침·KS·해외표준 대응표에서 근거를 찾습니다.",
  "desc": "기록관리 표준·지침·해외표준·KS 전수 대응표에서 찾는다 — 국가기록포털 표준 33·지침 18·매뉴얼 12·규격·서식 5·KS 12종·해외표준 134건이 어느 스킬에 어떻게 반영됐는지. \"OAIS는 어디에 쓰나\", \"PDF/A 기준\", \"해외표준 중 반영한 것\" 같은 질문에 쓴다.",
  "req": [],
  "args": [
   "query",
   "scope",
   "limit"
  ]
 },
 {
  "s": "bm",
  "name": "skill_catalog",
  "sum": "기록관리 스킬 45종과 업무 시나리오 8종을 안내합니다.",
  "desc": "기록관리 스킬 45종과 시나리오 8종의 안내 — 무슨 일을 하는지, 어떤 스크립트가 있는지, 어떻게 시켜 보는지. \"기록관리 자동화 뭐가 있나\", \"청사 이전\", \"폐교 인계\" 같은 요청에 맞는 스킬을 찾아 준다.",
  "req": [],
  "args": [
   "query",
   "limit"
  ]
 },
 {
  "s": "bm",
  "name": "bm_stats",
  "sum": "데이터 규모·분포·sha256 지문을 확인합니다.",
  "desc": "이 서버의 데이터 규모와 지문 — 법정 보존기간 목록·위임 추적·연혁·51종 기준·표준 대응표·스킬 45종의 건수와 분포, 파일 sha256. 심사·점검용이며 언제나 같은 값이 나온다.",
  "req": [],
  "args": []
 },
 {
  "s": "bm",
  "name": "health",
  "sum": "서버 상태·프로토콜·데이터 지문을 확인합니다.",
  "desc": "이 서버의 상태 — 프로토콜 · 도구 목록 · 데이터 지문 · 외부 의존 여부. 심사위원·모니터링용이며 언제나 같은 값이 나온다(외부 접속을 하지 않음).",
  "req": [],
  "args": []
 }
];

  function $(id) { return document.getElementById(id); }
  function byId(id) {
    for (var i = 0; i < SERVERS.length; i += 1) { if (SERVERS[i].id === id) { return SERVERS[i]; } }
    return null;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shortName(id) {
    return id === "kam" ? "korea-archive" : id === "at" ? "archive-tools" : "bm-tools";
  }
  function stamp() {
    try {
      return new Date().toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul", hour12: false, hour: "2-digit", minute: "2-digit" });
    } catch (e) { return ""; }
  }

  /* ---------- copy ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return fallbackCopy(text) ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }
  function flash(btn) {
    if (btn.dataset.timer) { window.clearTimeout(Number(btn.dataset.timer)); }
    if (!btn.dataset.label) { btn.dataset.label = btn.textContent; }
    btn.textContent = "복사됨 ✓";
    btn.dataset.timer = String(window.setTimeout(function () {
      btn.textContent = btn.dataset.label;
      delete btn.dataset.timer;
    }, 1600));
  }
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest(".js-copy") : null;
    if (!btn || btn.getAttribute("aria-disabled") === "true") { return; }
    var text = btn.getAttribute("data-copy") || "";
    copyText(text).then(function () { flash(btn); }, function () {
      btn.textContent = "복사 실패";
      window.setTimeout(function () { btn.textContent = btn.dataset.label || "복사"; }, 1600);
    });
  });

  /* ---------- live status ---------- */
  var livegrid = $("livegrid");
  var livewhen = $("livewhen");

  function renderLive() {
    if (!livegrid) { return; }
    livegrid.innerHTML = SERVERS.map(function (s) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<article class="livecard" data-id="' + s.id + '">' +
        '<div class="lc-head"><span class="lc-name">' + esc(s.name) + '</span>' +
          '<span class="pill checking" id="pill-' + s.id + '">확인 중</span></div>' +
        '<p class="lc-sub">' + esc(s.sub) + '</p>' +
        '<div class="lc-url"><code>' + esc(s.url) + '</code>' +
          '<button type="button" class="mini js-copy" data-copy="' + esc(s.url) + '" aria-label="' + esc(s.name) + ' 주소 복사">복사</button></div>' +
        '<p class="lc-msg" id="msg-' + s.id + '">initialize · tools/list 응답을 기다리는 중…</p>' +
        '<div class="lc-foot"><span>도구 <b id="cnt-' + s.id + '">' + s.tools + '종</b></span>' +
          '<span>빌드 실측 <b>' + esc(s.verified) + '</b></span>' +
          '<button type="button" class="linkbtn js-check" data-id="' + s.id + '">다시 확인</button></div>' +
      '</article>';
    }).join("");
  }

  function setPill(id, cls, label) {
    var el = $("pill-" + id);
    if (!el) { return; }
    el.className = "pill " + cls;
    el.textContent = label;
  }
  function setMsg(id, html) {
    var el = $("msg-" + id);
    if (el) { el.innerHTML = html; }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
  }

  function fetchWithTimeout(url, opts, ms) {
    var ctrl = new AbortController();
    var timer = window.setTimeout(function () { ctrl.abort(); }, ms);
    opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) {
      window.clearTimeout(timer);
      return r;
    }, function (e) {
      window.clearTimeout(timer);
      throw e;
    });
  }

  function rpc(url, payload, session) {
    var headers = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream" };
    if (session) { headers["Mcp-Session-Id"] = session; }
    return fetchWithTimeout(url, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(payload)
    }, 9000).then(function (res) {
      if (!res.ok) { throw new Error("HTTP " + res.status); }
      var sid = res.headers.get("Mcp-Session-Id");
      var ct = res.headers.get("Content-Type") || "";
      return res.text().then(function (text) {
        var data = null;
        if (ct.indexOf("text/event-stream") >= 0) {
          var lines = text.split(/\r?\n/);
          for (var i = 0; i < lines.length; i += 1) {
            if (lines[i].indexOf("data:") === 0) {
              data = JSON.parse(lines[i].slice(5).trim());
              break;
            }
          }
          if (!data) { throw new Error("빈 SSE 응답"); }
        } else {
          data = JSON.parse(text);
        }
        if (data.error) { throw new Error(data.error.message || "MCP 오류"); }
        return { data: data, sid: sid };
      });
    });
  }

  function reachable(origin) {
    return fetchWithTimeout(origin + "/?probe=" + Date.now(), { mode: "no-cors", cache: "no-store" }, 7000)
      .then(function () { return true; }, function () { return false; });
  }

  function curlCmd(s) {
    return "curl -sS " + s.url +
      " -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream'" +
      " -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"initialize\",\"params\":{\"protocolVersion\":\"2025-06-18\",\"capabilities\":{},\"clientInfo\":{\"name\":\"check\",\"version\":\"1\"}}}'";
  }

  function checkOne(id) {
    var s = byId(id);
    if (!s) { return Promise.resolve(); }
    setPill(id, "checking", "확인 중");
    setMsg(id, "initialize 요청을 보내는 중…");

    if (s.cors) {
      var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
      return rpc(s.url, {
        jsonrpc: "2.0", id: 1, method: "initialize",
        params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "marketplace-live-check", version: "1.0" } }
      }, null).then(function (first) {
        var init = (first.data && first.data.result) || {};
        return rpc(s.url, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, first.sid).then(function (second) {
          var ms = Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0);
          var list = (second.data && second.data.result && second.data.result.tools) || [];
          var n = list.length;
          setPill(id, "ok", isEn() ? ("OK · " + n + " tools") : ("정상 · " + n + "종"));
          setMsg(id, "<b>initialize · tools/list 200 OK</b> · " + ms + "ms · protocol " + esc(init.protocolVersion || "-") +
            (isEn() ? (" · tools <b>" + n + "</b>") : (" · 도구 <b>" + n + "종</b>")) +
            (n === s.tools ? " ✓" : (isEn() ? (" (expected " + s.tools + ")") : (" (기대 " + s.tools + "종)"))));
          var cnt = $("cnt-" + id);
          if (cnt) { cnt.textContent = n + "종"; }
        });
      }).catch(function (e) {
        setPill(id, "down", "응답 없음");
        setMsg(id, "<b>브라우저 확인 실패</b> · " + esc(e && e.message ? e.message : "네트워크 오류") +
          ". 주소와 네트워크를 확인하세요. <button type=\"button\" class=\"mini js-copy\" data-copy=\"" + esc(curlCmd(s)) + "\">확인 명령</button>");
      });
    }

    return reachable(s.origin).then(function (ok) {
      var cmd = "<button type=\"button\" class=\"mini js-copy\" data-copy=\"" + esc(curlCmd(s)) + "\">확인 명령 복사</button>";
      if (ok) {
        setPill(id, "cors", "CORS 제한");
        setMsg(id, "<b>서버 도달 ✓</b> · 이 서버는 CORS 허용 헤더를 보내지 않아 브라우저가 MCP 응답을 읽을 수 없습니다. " +
          "빌드 시 실측 <b>" + s.tools + "종 · 200 OK</b>. " + cmd);
      } else {
        setPill(id, "down", "확인 불가");
        setMsg(id, "<b>서버 도달 확인 실패</b> · 네트워크 또는 서버 상태를 확인하세요. 빌드 시 실측 <b>" + s.tools + "종</b>. " + cmd);
      }
    });
  }

  function checkAll() {
    if (livewhen) { livewhen.textContent = "세 서버를 확인하는 중…"; }
    Promise.all(SERVERS.map(function (s) { return checkOne(s.id); })).then(function () {
      if (livewhen) { livewhen.textContent = "마지막 확인 " + stamp() + " KST · archive-tools는 실시간 응답, 나머지는 도달 확인"; }
    });
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest(".js-check") : null;
    if (btn) { checkOne(btn.getAttribute("data-id")); }
  });
  var recheck = $("recheck");
  if (recheck) { recheck.addEventListener("click", checkAll); }

  renderLive();
  checkAll();

  /* ---------- settings generator ---------- */
  var picks = $("picks");
  var pickcount = $("picksum");
  var out = $("out");
  var fname = $("fname");
  var chint = $("chint");
  var copyout = $("copyout");
  var download = $("download");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab[data-client]"));
  var selected = { kam: true, at: true, bm: true };
  var client = "desktop";
  var dlUrl = null;

  function chosenServers() {
    return SERVERS.filter(function (s) { return selected[s.id]; });
  }

  function renderPicks() {
    if (!picks) { return; }
    picks.innerHTML = SERVERS.map(function (s) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<label class="pick' + (selected[s.id] ? " on" : "") + '" data-id="' + s.id + '">' +
        '<input type="checkbox" data-id="' + s.id + '"' + (selected[s.id] ? " checked" : "") + '>' +
        '<span class="ptext"><b>' + esc(s.name) + '</b><span class="psub">' + esc(s.sub) + ' · ' + s.tools + '종</span></span>' +
      '</label>';
    }).join("");
  }

  function build(clientId, chosen) {
    var obj = { mcpServers: {} };
    chosen.forEach(function (s) {
      obj.mcpServers[s.name] = clientId === "desktop"
        ? { command: "npx", args: ["-y", "mcp-remote", s.url] }
        : { type: "http", url: s.url };
    });
    var json = JSON.stringify(obj, null, 2);
    if (clientId === "desktop") {
      return {
        text: json, file: "claude_desktop_config.json", json: json, dlLabel: "⬇ .json",
        hint: "Claude Desktop → 설정 → 개발자 → 설정 편집에서 claude_desktop_config.json을 열고 mcpServers를 붙여 넣은 뒤 앱을 완전히 다시 시작하세요. Node 18+가 필요합니다."
      };
    }
    if (clientId === "cursor") {
      return {
        text: json, file: "cursor-mcp.json", json: json, dlLabel: "⬇ .json",
        hint: "프로젝트의 .cursor/mcp.json에 넣거나 Cursor → Settings → Tools & MCP → New MCP Server에 붙여 넣으세요. Cursor는 원격 HTTP를 직접 연결합니다."
      };
    }
    return {
      text: chosen.map(function (s) { return "claude mcp add --transport http " + s.name + " " + s.url; }).join("\n"),
      file: "터미널 명령", json: json, dlLabel: "⬇ .mcp.json",
      hint: "터미널에 한 줄씩 붙여 넣으세요. 모든 프로젝트에서 쓰려면 각 줄 끝에 --scope user를 더합니다. 프로젝트 파일로 두려면 .mcp.json을 내려받아 루트에 두세요."
    };
  }

  function setDownload(cfg) {
    if (dlUrl) { URL.revokeObjectURL(dlUrl); dlUrl = null; }
    if (!cfg) {
      download.removeAttribute("href");
      download.setAttribute("aria-disabled", "true");
      copyout.setAttribute("aria-disabled", "true");
      return;
    }
    dlUrl = URL.createObjectURL(new Blob([cfg.json], { type: "application/json" }));
    download.href = dlUrl;
    download.setAttribute("download", client === "code" ? ".mcp.json" : cfg.file);
    download.textContent = cfg.dlLabel;
    download.removeAttribute("aria-disabled");
    copyout.removeAttribute("aria-disabled");
  }

  function update() {
    var chosen = chosenServers();
    var nTools = chosen.reduce(function (n, s) { return n + s.tools; }, 0);
    if (pickcount) { pickcount.textContent = chosen.length + "개 서버 · 도구 " + nTools + "종"; }
    if (pickall) { pickall.textContent = chosen.length === SERVERS.length ? "전체 해제" : "전체 선택"; }
    Array.prototype.forEach.call(document.querySelectorAll(".pick"), function (el) {
      el.classList.toggle("on", !!selected[el.getAttribute("data-id")]);
      var input = el.querySelector("input");
      if (input) { input.checked = !!selected[el.getAttribute("data-id")]; }
    });
    if (!chosen.length) {
      out.textContent = "// 서버를 하나 이상 선택하세요.";
      fname.textContent = "설정 없음";
      chint.textContent = "위에서 서버를 하나 이상 체크하면 설정이 만들어집니다.";
      copyout.setAttribute("data-copy", "");
      setDownload(null);
      return;
    }
    var cfg = build(client, chosen);
    out.textContent = cfg.text;
    fname.textContent = cfg.file;
    chint.textContent = cfg.hint;
    copyout.setAttribute("data-copy", cfg.text);
    setDownload(cfg);
  }

  if (picks) {
    picks.addEventListener("change", function (ev) {
      var input = ev.target;
      if (!input || input.type !== "checkbox") { return; }
      selected[input.getAttribute("data-id")] = input.checked;
      update();
    });
  }
  var pickall = $("pickall");
  if (pickall) {
    pickall.addEventListener("click", function () {
      var all = chosenServers().length === SERVERS.length;
      SERVERS.forEach(function (s) { selected[s.id] = !all; });
      update();
    });
  }
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      client = tab.getAttribute("data-client");
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      update();
    });
  });
  if (copyout) {
    copyout.addEventListener("click", function (ev) {
      if (copyout.getAttribute("aria-disabled") === "true") { ev.preventDefault(); ev.stopPropagation(); }
    });
  }

  renderPicks();
  update();

  /* ---------- tool explorer ---------- */
  var toolrows = $("toolrows");
  var tq = $("tq");
  var tchips = $("tchips");
  var tresult = $("tresult");
  var tempty = $("tempty");
  var tstate = { q: "", s: "all", g: "all" };
  var shownTools = TOOLS.slice();

  function renderChips() {
    if (!tchips) { return; }
    var html = '<button class="chip" type="button" data-tserver="all" aria-pressed="true">전체 <span class="n">' + TOOLS.length + "</span></button>";
    SERVERS.forEach(function (s) {
      html += '<button class="chip" type="button" data-tserver="' + s.id + '" aria-pressed="false">' + esc(s.name) +
        ' <span class="n">' + s.tools + "</span></button>";
    });
    tchips.innerHTML = html;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
  }

  function renderTools() {
    if (!toolrows) { return; }
    var q = tstate.q.trim().toLowerCase();
    var words = q ? q.split(/\s+/) : [];
    var shown = 0;
    var picked = [];
    var html = TOOLS.map(function (t, i) {
      var s = byId(t.s);
      var keys = (t.name + " " + t.sum + " " + (t.desc || "") + " " + t.req.join(" ") + " " + t.args.join(" ") + " " + s.name + " " + s.sub).toLowerCase();
      var okS = tstate.s === "all" || t.s === tstate.s;
      var okG = tstate.g === "all" || metaOf(t).g === tstate.g;
      var okQ = words.every(function (w) { return keys.indexOf(w) >= 0; });
      if (!okS || !okG || !okQ) { return ""; }
      shown += 1;
      picked.push(t);
      return '<tr class="trow">' +
        '<td class="tname"><button type="button" class="tbtn" aria-expanded="false" data-i="' + i + '">' + esc(t.name) + '<span class="car">▾</span></button></td>' +
        '<td class="tsum">' + esc(t.sum) + '</td>' +
        '<td class="treq">' + (t.req.length ? t.req.map(function (r) { return '<span class="reqchip">' + esc(r) + "</span>"; }).join("") : '<span class="reqempty">—</span>') + '</td>' +
        '<td class="tsrv"><span class="srv ' + t.s + '">' + esc(shortName(t.s)) + '</span></td>' +
      '</tr>' +
      '<tr class="tdetail" hidden><td colspan="4"><div class="inner"><p>' + esc(t.desc || t.sum) + '</p>' +
        '<div class="argline"><b>입력</b> ' + (t.args.length ? t.args.map(function (a) { return '<span class="argchip">' + esc(a) + (t.req.indexOf(a) >= 0 ? "*" : "") + "</span>"; }).join("") : "없음") +
        ' <span style="margin-left:4px">(* 필수)</span></div></div></td></tr>';
    }).join("");
    toolrows.innerHTML = html;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    shownTools = picked;
    if (tresult) { tresult.textContent = shown + " / " + TOOLS.length + (isEn() ? " tools" : "종") + (q ? ' · "' + tstate.q.trim() + '"' : ""); }
    if (tempty) { tempty.classList.toggle("show", shown === 0); }
    renderDist();
  }

  /* ---------- 분포 요약 바 · 보안 점검표 CSV ---------- */
  var GROUPS = [
    { id: "search", label: "검색·발굴", label_en: "Search · discovery", color: "#1f4e79", hint: "문서고 검색·채굴", hint_en: "Archive search and mining" },
    { id: "doc", label: "고문서 판독", label_en: "Document reading", color: "#6d4b8f", hint: "판독·번역·빈칸 추정", hint_en: "Reading, translation, lacuna estimation" },
    { id: "hold", label: "소장처·자료관", label_en: "Holdings · collections", color: "#1f7a45", hint: "소장처·문서 목록", hint_en: "Holders and document lists" },
    { id: "right", label: "권리·활용", label_en: "Rights · reuse", color: "#b0561b", hint: "권리 판정·수집·보고서", hint_en: "Rights, collection, reports" },
    { id: "ret", label: "보존기간·이관", label_en: "Retention · transfer", color: "#0e7490", hint: "법정 보존·이관 계산", hint_en: "Statutory retention and transfer" },
    { id: "meta", label: "안내·상태", label_en: "About · status", color: "#5f6672", hint: "현황·점검", hint_en: "Status and checks" }
  ];
  var SRV_COLOR = { kam: "#1f4e79", at: "#8a5a14", bm: "#1f7a45" };
  /* 기능군·활용 시나리오는 45종 도구를 사람이 읽고 묶은 값입니다. */
  var TOOL_META = {
    "kam/tna_search": { g: "search", u: "영국 문서고에서 임진강·장진호 등 한국 관련 기록 찾기", u_en: "Find Korea-related records in the UK archives — Imjin River, Chosin Reservoir and more" },
    "kam/tna_adjacent_mine": { g: "search", u: "확인된 TNA 참조번호 주변의 미발굴 파일 캐내기", u_en: "Dredge undiscovered files around a verified TNA reference" },
    "kam/nara_search": { g: "search", u: "미국 NARA에서 6·25 기록을 기록군 단위로 찾기", u_en: "Find Korean War records in NARA by record group" },
    "kam/ia_search": { g: "search", u: "archive.org에서 옛 간행물·사진 찾기", u_en: "Find old publications and photographs on archive.org" },
    "kam/gallica_search": { g: "search", u: "프랑스 Gallica에서 19세기 한국 자료 찾기", u_en: "Find 19th-century Korea material in Gallica, France" },
    "kam/europeana_search": { g: "search", u: "유럽 58개국 통합 검색으로 사진·지도 찾기", u_en: "Find photographs and maps through a 58-country European search" },
    "kam/query_bank": { g: "meta", u: "발굴 키워드 원장과 검증 대기열 점검", u_en: "Check the discovery keyword ledger and the verification queue" },
    "kam/judge_rights": { g: "right", u: "찾은 기록의 권리 등급(A~D)·공공누리 판정", u_en: "Judge the rights grade (A–D) and KOGL type of a record found" },
    "kam/report_template": { g: "right", u: "매거진급 발굴 보고서 초안 만들기", u_en: "Draft a magazine-grade discovery report" },
    "kam/nedb_search": { g: "search", u: "한국사DB에서 조문·등록류 원문 확인", u_en: "Check articles and registers in the Korean History Database" },
    "kam/archives_search": { g: "search", u: "국가기록원 OpenAPI로 공식 기록 찾기", u_en: "Find official records through the National Archives OpenAPI" },
    "kam/nlk_search": { g: "search", u: "국립중앙도서관 소장자료·고신문 찾기", u_en: "Find National Library of Korea holdings and old newspapers" },
    "kam/seoul_archives_search": { g: "search", u: "서울기록원 기록 단위 검색·상세 판독", u_en: "Search Seoul Metropolitan Archives record units and read details" },
    "kam/warmemo_search": { g: "search", u: "전쟁기념관 아카이브 분류별 자료 찾기", u_en: "Find War Memorial of Korea archive material by category" },
    "kam/koreanwar_search": { g: "search", u: "6·25 아카이브 5.5만 건 사건·부대별 검색", u_en: "Search 55,000 Korean War Archives items by event and unit" },
    "kam/koreanwar_item": { g: "search", u: "찾은 6·25 자료의 상세·인접 기록 확인", u_en: "Inspect one Korean War item and its adjacent records" },
    "kam/foia_search": { g: "search", u: "정보공개 청구·공개 기록으로 행정 이슈 확인", u_en: "Check administrative issues in disclosed and requested records" },
    "kam/scrape_plan": { g: "right", u: "대상 사이트 robots.txt 확인 후 수집 계획 세우기", u_en: "Check a site's robots.txt and plan collection" },
    "kam/cross_search": { g: "search", u: "여러 문서고를 한 질의로 검색해 중복 병합", u_en: "Search several archives with one query and merge duplicates" },
    "kam/source_profile": { g: "hold", u: "기관별 자료·이용 구조 프로파일 정리", u_en: "Profile an institution's holdings and access structure" },
    "at/curation_search": { g: "doc", u: "고문서 200편에서 인물·유형·연대로 문서 찾기", u_en: "Find documents across 200 episodes by person, type and year" },
    "at/curation_item": { g: "doc", u: "문서 한 건의 판독·번역·해제 전문 읽기", u_en: "Read one document's transcription, translation and commentary" },
    "at/curation_episode": { g: "doc", u: "한 편의 구성과 전시·수업 산출물 확인", u_en: "Review an episode's structure and its exhibition and classroom outputs" },
    "at/curation_people": { g: "doc", u: "인물 258명이 등장하는 문서·편 찾기", u_en: "Find the documents and episodes of 258 people" },
    "at/curation_timeline": { g: "doc", u: "연도 범위로 그 시대 문서를 시간순으로 보기", u_en: "See documents of an era in time order by year range" },
    "at/curation_quotes": { g: "doc", u: "인용할 원문 문장과 현대어 풀이 찾기", u_en: "Find a line to quote with its modern-Korean gloss" },
    "at/doc_type": { g: "doc", u: "낯선 고문서 유형의 뜻과 읽는 법 확인", u_en: "Check what an unfamiliar document type means and how to read it" },
    "at/curation_lacuna": { g: "doc", u: "훼손 빈칸(□)의 추정 후보와 근거 확인", u_en: "Review lacuna (□) candidates with their evidence" },
    "at/curation_stats": { g: "meta", u: "데이터 규모·분포·지문(SHA-256) 확인", u_en: "Check data size, distribution and fingerprint (SHA-256)" },
    "at/aks_catalog": { g: "hold", u: "한국고문서자료관 소장처 173곳 보기", u_en: "Browse the 173 holding institutions of the Korean Classical Documents Centre" },
    "at/aks_find": { g: "hold", u: "소장처 이름으로 자료관 찾기", u_en: "Find a holding institution by name" },
    "at/aks_manifest": { g: "hold", u: "소장처 안 문서 목록 실시간 확인", u_en: "Read the document list inside a holding institution live" },
    "at/health": { g: "meta", u: "archive-tools 버전·데이터 상태 점검", u_en: "Check archive-tools version and data status" },
    "bm/retention_search": { g: "ret", u: "업무 문서의 법정 보존기간 찾기", u_en: "Find the statutory retention period for a business document" },
    "bm/retention_row": { g: "ret", u: "그 조항의 원문 문장·기산·의무자 확인", u_en: "Check that article's source sentence, starting point and responsible party" },
    "bm/retention_law": { g: "ret", u: "법령 하나의 보존기간을 조문 순서로 보기", u_en: "See one law's retention periods in article order" },
    "bm/retention_compare": { g: "ret", u: "기관 기준표를 법정 최소와 대조", u_en: "Compare an institutional schedule against the statutory minimum" },
    "bm/retention_delegation": { g: "ret", u: "법률→시행령→시행규칙 위임 사슬 추적", u_en: "Trace the act to decree to rule delegation chain" },
    "bm/retention_history": { g: "ret", u: "생산 당시 판본의 보존기간 확인", u_en: "Check the retention period in force when the record was created" },
    "bm/transfer_schedule": { g: "ret", u: "기록물철 이관 기한·경과조치 계산", u_en: "Calculate a file's transfer deadline and transitional measures" },
    "bm/bm_batch_judge": { g: "ret", u: "50건까지 이관·평가심의·보류 일괄 판정", u_en: "Judge up to 50 records as transfer, appraisal or hold" },
    "bm/standard_lookup": { g: "ret", u: "표준·지침·KS·해외표준 근거 찾기", u_en: "Find evidence in standards, guidelines, KS and international standards" },
    "bm/skill_catalog": { g: "meta", u: "기록관리 스킬 45종·시나리오 8종 안내", u_en: "Browse 45 records-management skills and 8 scenarios" },
    "bm/bm_stats": { g: "meta", u: "보존기간 데이터 규모·지문 확인", u_en: "Check retention data size and fingerprint" },
    "bm/health": { g: "meta", u: "archive-bm-tools 상태 점검", u_en: "Check archive-bm-tools status" }
  };

  function metaOf(t) { return TOOL_META[t.s + "/" + t.name] || { g: "meta", u: "" }; }
  function groupOf(id) {
    for (var i = 0; i < GROUPS.length; i += 1) { if (GROUPS[i].id === id) { return GROUPS[i]; } }
    return GROUPS[GROUPS.length - 1];
  }
  /* 2026-12-05 21:42 KST 실서버 tools/list annotations — 세 서버 45종 모두 readOnlyHint=true·destructiveHint=false.
     openWorldHint=true는 kam 전종·bm 전종·at의 aks_* 3종입니다. */
  function isOpenWorld(t) { return t.s === "at" ? /^aks_/.test(t.name) : true; }
  function pcts(counts) {
    var total = 0;
    counts.forEach(function (n) { total += n; });
    if (!total) { return counts.map(function () { return 0; }); }
    var raw = counts.map(function (n) { return n * 100 / total; });
    var out = raw.map(Math.floor);
    var rest = 100 - out.reduce(function (a, b) { return a + b; }, 0);
    var order = raw.map(function (v, i) { return { i: i, r: v - Math.floor(v) }; })
      .sort(function (a, b) { return b.r - a.r; });
    for (var k = 0; k < rest; k += 1) { out[order[k % order.length].i] += 1; }
    return out;
  }
  function mobileBar() {
    try { return window.matchMedia("(max-width:720px)").matches; } catch (e) { return false; }
  }
  function barHtml(items, total, kind) {
    var ps = pcts(items.map(function (x) { return x.n; }));
    /* 390px: 조각 폭을 비율 그대로 두고(정직한 100% 막대) 누름은 44px 범례 버튼이 맡는다 */
    var flat = mobileBar();
    return items.map(function (x, i) {
      if (!x.n) { return ""; }
      var share = total ? x.n / total : 0;
      var cls = "dist-seg" + (x.on ? " on" : "") + (kind === "ro" ? " ro" : "") + (share < 0.06 ? " mini" : "");
      var inner = "";
      if (share >= 0.16) { inner += '<span class="seg-l">' + esc(x.label) + "</span>"; }
      if (share >= 0.06) { inner += "<b>" + x.n + "</b>"; }
      inner += '<span class="seg-p">' + ps[i] + "%</span>";
      var title = x.label + " · " + x.n + (isEn() ? " tools" : "종") + " · " + ps[i] + "%";
      var style = ' style="flex:' + x.n + ' 1 0;background:' + x.color + '"';
      if (kind === "ro" || flat) {
        return '<span class="' + cls + '"' + style + ' title="' + esc(title) + '">' + inner + "</span>";
      }
      return '<button type="button" class="' + cls + '" data-' + (kind === "srv" ? "dsrv" : "dgrp") + '="' + esc(x.key) +
        '" aria-pressed="' + (x.on ? "true" : "false") + '"' + style + ' title="' + esc(title + (isEn() ? " · press to keep only this" : " · 눌러서 이 조건만 보기")) + '">' + inner + "</button>";
    }).join("");
  }
  function legendHtml(items, kind) {
    var ps = pcts(items.map(function (x) { return x.n; }));
    return items.map(function (x, i) {
      var body = '<span class="sw" style="background:' + x.color + '" aria-hidden="true"></span>' +
        esc(x.label) + " <b>" + x.n + "</b> <em>" + ps[i] + "%</em>";
      if (kind === "ro") { return '<li><span class="leg-btn">' + body + "</span></li>"; }
      return '<li><button type="button" class="leg-btn' + (x.on ? " on" : "") + '" data-' +
        (kind === "srv" ? "dsrv" : "dgrp") + '="' + esc(x.key) + '" aria-pressed="' + (x.on ? "true" : "false") + '"' +
        (x.n ? "" : " disabled") + ' title="' + esc((kind === "srv" ? (isEn() ? "Server " : "서버 ") : (isEn() ? "Function group " : "기능군 ")) + x.label + " · " + x.n + (isEn() ? " tools" : "종") + " · " + ps[i] + "%") + '">' + body + "</button></li>";
    }).join("");
  }
  function renderDist() {
    var panel = $("toolDist");
    if (!panel) { return; }
    var list = shownTools;
    var total = list.length;
    var srvItems = SERVERS.map(function (s) {
      var n = 0;
      list.forEach(function (t) { if (t.s === s.id) { n += 1; } });
      return { key: s.id, label: s.name, color: SRV_COLOR[s.id] || "#5f6672", n: n, on: tstate.s === s.id };
    });
    var grpItems = GROUPS.map(function (g) {
      var n = 0;
      list.forEach(function (t) { if (metaOf(t).g === g.id) { n += 1; } });
      return { key: g.id, label: (isEn() ? (g.label_en || g.label) : g.label), color: g.color, n: n, on: tstate.g === g.id };
    });
    var roItems = [
      { key: "ro", label: (isEn() ? "Read-only" : "읽기전용"), color: "#1f7a45", n: total, on: false },
      { key: "rw", label: (isEn() ? "State change" : "상태 변경"), color: "#c9c3b6", n: 0, on: false }
    ];
    var dS = $("distServer"), dG = $("distGroup"), dR = $("distRO");
    if (dS) { dS.innerHTML = barHtml(srvItems, total, "srv"); }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    if (dG) { dG.innerHTML = barHtml(grpItems, total, "grp"); }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    if (dR) { dR.innerHTML = barHtml(roItems, total, "ro"); }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    var lS = $("distServerLegend"), lG = $("distGroupLegend"), lR = $("distROLegend");
    if (lS) { lS.innerHTML = legendHtml(srvItems, "srv"); }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    if (lG) { lG.innerHTML = legendHtml(grpItems, "grp"); }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    if (lR) { lR.innerHTML = legendHtml(roItems, "ro"); }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
    var dt = $("distTotal");
    if (dt) { dt.textContent = total + " / " + TOOLS.length + (isEn() ? " tools" : "종"); }
    var cond = [];
    if (tstate.q.trim()) { cond.push("‘" + tstate.q.trim() + "’"); }
    if (tstate.s !== "all" && byId(tstate.s)) { cond.push(byId(tstate.s).name); }
    if (tstate.g !== "all") { cond.push(groupOf(tstate.g).label); }
    var info = $("distInfo");
    if (info) {
      info.textContent = isEn()
        ? (total + " / " + TOOLS.length + " tools shown · " +
           (cond.length ? "filter " + cond.join(" · ") : "all") +
           " · read-only " + total + " (" + (total ? 100 : 0) + "%)")
        : (total + " / " + TOOLS.length + "종 표시 · " +
           (cond.length ? "조건 " + cond.join(" · ") : "전체 보기") +
           " · 읽기전용 " + total + "종(" + (total ? 100 : 0) + "%)");
    }
    var clr = $("distClear");
    if (clr) { clr.hidden = !cond.length; }
    var st = $("dlCsvStatus");
    if (st && !st.getAttribute("data-keep")) { st.textContent = ""; }
  }
  function setServerFilter(id) {
    tstate.s = (tstate.s === id && id !== "all") ? "all" : id;
    if (tchips) {
      Array.prototype.forEach.call(tchips.querySelectorAll(".chip[data-tserver]"), function (c) {
        c.setAttribute("aria-pressed", String(c.getAttribute("data-tserver") === tstate.s));
      });
    }
    renderTools();
  }
  function setGroupFilter(id) {
    tstate.g = (tstate.g === id) ? "all" : id;
    renderTools();
  }
  var distPanel = $("toolDist");
  if (distPanel) {
    distPanel.addEventListener("click", function (ev) {
      var el = ev.target;
      var sBtn = el.closest ? el.closest("[data-dsrv]") : null;
      if (sBtn) { setServerFilter(sBtn.getAttribute("data-dsrv")); return; }
      var gBtn = el.closest ? el.closest("[data-dgrp]") : null;
      if (gBtn) { setGroupFilter(gBtn.getAttribute("data-dgrp")); return; }
    });
  }
  var distMq = null;
  try { distMq = window.matchMedia("(max-width:720px)"); } catch (e) { distMq = null; }
  if (distMq) {
    var onDistMq = function () { renderDist(); };
    if (distMq.addEventListener) { distMq.addEventListener("change", onDistMq); }
    else if (distMq.addListener) { distMq.addListener(onDistMq); }
  }
  /* 언어를 바꾸면 분포판을 그 언어로 다시 그린다 — 툴팁(서버·기능군·읽기전용)이 두 언어가 섞이지 않도록 */
  document.addEventListener("kam:lang", function () { try { renderDist(); } catch (e) {} });  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 언어 전환·로드 시 재렌더 실패를 의도적으로 무시
  /* i18n.js는 이 파일 다음에 실행된다(defer 순서). 첫 화면이 영어면 load 뒤 한 번 더 그려 툴팁·범례를 영어로 맞춘다. */
  window.addEventListener("load", function () { if (isEn()) { try { renderDist(); } catch (e) {} } });  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 언어 전환·로드 시 재렌더 실패를 의도적으로 무시

  var distClear = $("distClear");
  if (distClear) {
    distClear.addEventListener("click", function () {
      tstate.q = "";
      tstate.s = "all";
      tstate.g = "all";
      if (tq) { tq.value = ""; }
      if (tchips) {
        Array.prototype.forEach.call(tchips.querySelectorAll(".chip[data-tserver]"), function (c) {
          c.setAttribute("aria-pressed", String(c.getAttribute("data-tserver") === "all"));
        });
      }
      renderTools();
    });
  }

  /* ---------- 보안 점검표 CSV (UTF-8 BOM · 브라우저 로컬 생성) ---------- */
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function kstParts() {
    try {
      var f = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false
      });
      var o = {};
      f.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      return { date: o.year + "-" + o.month + "-" + o.day, time: o.hour + ":" + o.minute };
    } catch (e) {
      var d = new Date();
      var mm = ("0" + (d.getMonth() + 1)).slice(-2);
      var dd = ("0" + d.getDate()).slice(-2);
      return { date: d.getFullYear() + "-" + mm + "-" + dd, time: "" };
    }
  }
  /* 11열 보안 점검표 — 화면 언어에 맞춰 열 이름·값을 바꾼다 */
  function csvRows(list) {
    var en = isEn();
    var rows = [en
      ? ["No.", "Tool", "Server", "Function group", "Read-only", "Live external query", "State change", "Required input", "What it does", "Typical use", "Check note"]
      : ["번호", "도구명", "서버", "기능군", "읽기전용", "외부 실시간 조회", "상태 변경", "필수 입력", "하는 일", "활용 시나리오", "점검 메모"]];
    list.forEach(function (t, i) {
      var m = metaOf(t);
      var open = isOpenWorld(t);
      var g = groupOf(m.g);
      rows.push([
        i + 1,
        t.name,
        byId(t.s) ? byId(t.s).name : t.s,
        en ? (g.label_en || g.label) : g.label,
        en ? "Read-only" : "읽기 전용",
        en ? (open ? "openWorldHint=true (external query)" : "openWorldHint=false (built-in data)")
           : (open ? "openWorldHint=true (외부 조회)" : "openWorldHint=false (내장 데이터)"),
        en ? "None" : "없음",
        t.req.length ? t.req.join(" · ") : "—",
        en ? (window.KAM_EN && window.KAM_EN[t.sum] ? window.KAM_EN[t.sum] : t.sum) : t.sum,
        en ? (m.u_en || m.u) : m.u,
        "readOnlyHint=true · destructiveHint=false"
      ]);
    });
    return rows;
  }
  function buildCsv(list) {
    return csvRows(list).map(function (r) { return r.map(csvCell).join(","); }).join("\r\n") + "\r\n";
  }
  var dlCsv = $("dlCsv");
  if (dlCsv) {
    dlCsv.addEventListener("click", function () {
      var list = shownTools;
      var t = kstParts();
      var text = buildCsv(list);
      var blob = new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" });
      var name = isEn()
        ? "korea-archive-tools-security-checklist_" + t.date + "_" + list.length + "tools.csv"
        : "korea-archive-tools-보안점검표_" + t.date + "_" + list.length + "종.csv";
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      var st = $("dlCsvStatus");
      if (st) {
        st.setAttribute("data-keep", "1");
        st.textContent = isEn()
          ? "CSV created — " + list.length + " tools · UTF-8 BOM · 0 external transfers"
          : "CSV 생성 완료 — " + list.length + "종 · UTF-8 BOM · 외부 전송 0건";
      }
    });
  }

  if (tq) {
    tq.addEventListener("input", function () { tstate.q = tq.value; renderTools(); });
  }
  if (tchips) {
    tchips.addEventListener("click", function (ev) {
      var chip = ev.target.closest ? ev.target.closest(".chip[data-tserver]") : null;
      if (!chip) { return; }
      tstate.s = chip.getAttribute("data-tserver");
      Array.prototype.forEach.call(tchips.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      renderTools();
    });
  }
  if (toolrows) {
    toolrows.addEventListener("click", function (ev) {
      var t = ev.target;
      var btn = t.closest ? t.closest(".tbtn") : null;
      var row = btn ? btn.closest("tr") : null;
      if (!row) {
        /* 표 캡션의 약속대로 행 어디를 눌러도 펼쳐진다 — 안쪽 링크·입력은 그대로 둔다 */
        if (t.closest && t.closest("a,select,input,textarea,summary")) { return; }
        row = t.closest ? t.closest("tr.trow") : null;
        if (row) { btn = row.querySelector(".tbtn"); }
      }
      if (!row || !btn) { return; }
      var detail = row.nextElementSibling;
      if (!detail) { return; }
      var open = !detail.hidden;
      detail.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
      var car = btn.querySelector(".car");
      if (car) { car.textContent = open ? "▾" : "▴"; }
    });
  }

  renderChips();
  renderTools();

  /* ── 다른 모듈(도입 패키지 .zip)이 같은 자료·엔진을 쓰도록 내보낸다 ── */
  window.KAM_TOOLS = {
    list: TOOLS,
    meta: TOOL_META,
    groups: GROUPS,
    servers: SERVERS,
    groupOf: groupOf,
    metaOf: metaOf,
    isOpenWorld: isOpenWorld,
    csvRows: csvRows,
    csvCell: csvCell,
    stamp: kstParts,
    isEn: isEn
  };
})();
