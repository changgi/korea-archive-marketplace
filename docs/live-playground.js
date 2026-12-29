/* 기록관리 AI 마켓플레이스 — 실시간 MCP 체험(Live Playground) · 1클릭 CLI 설치
   라이브 호출: archive-tools 원격 MCP https://archive-tools.archives.ai.kr/api/mcp (CORS 허용)
   아래 SNAPSHOT은 브라우저 호출이 막혔을 때만 쓰는 실서버 실측 응답입니다. */
(function () {
  "use strict";

  var EP = "https://archive-tools.archives.ai.kr/api/mcp";
  var SNAP_AT = "2026-12-05 11:21";
  var SNAPSHOT = {"lacuna":{"body":{"result":{"content":[{"type":"text","text":"[EP.02#2] 1901년 유원성(柳遠聲) 차첩(差帖)－1\n차첩 · 1901 · EP.02 · 빈칸 1자리(field=original)\n원문의 □는 그대로 두고, 아래는 근거를 붙인 추정 후보입니다.\n⑤ 원문 이미지: https://changgi.github.io/archive-tools-next/iiif/gyeongseongdang-chajeong/02.jpg · 캔버스 https://changgi.github.io/archive-tools-next/iiif/gyeongseongdang-chajeong/canvas/2\n⑤ 자료관 뷰어: https://archive.aks.ac.kr/viewer/viewer.do#imgnode.do?itemId=book&gubun=booktree&depth=6&upPath=01%5E0141%5EL014132%5EL014132F02%5EL014132F0201&dataId=G002%2BAKS%2BKSM-XA.1901.1111-20101008.B038a_058_00027_XXX&itemType=\n\n1) 1번째 줄 7번째 글자 · 연속 1자\n   위치: 원문 7번째 글자부터 1글자 · slot_index_1based=1 (총 1자리)\n   문맥: 陰曆八月二十⟦□⟧行\n   해제 단서: 경효전은 1895년 세상을 떠난 명성황후의 신위를 모신 혼전이고, 날짜 '二十' 다음 글자는 먹 얼룩에 가렸으나 명성황후의 기일인 음력 8월 20일로 보입니다.\n   후보: 日 — 신뢰도 높음 (0.62)\n    근거 ② 날짜·간지·수량 day-haeng(날짜(일) + 거행): …日行은 '그날 거행'의 정형. 數字가 와서는 行과 이어지지 않는다.\n   대안: 一 — 신뢰도 낮음 (0.26)\n    근거 ② 날짜·간지·수량 day-digit(날짜(일)): 初 뒤는 초하루~초열흘(一~十). 十·二十·三十·廿·卅 뒤는 한 자리가 남을 때 一~九만 온다 — 十을 넣으면 十十·二十十이 되어 날짜가 되지 않는다(v1.4.0).\n   대안: 二 — 신뢰도 낮음 (0.232)\n    근거 ② 날짜·간지·수량 day-digit(날짜(일)): 初 뒤는 초하루~초열흘(一~十). 十·二十·三十·廿·卅 뒤는 한 자리가 남을 때 一~九만 온다 — 十을 넣으면 十十·二十十이 되어 날짜가 되지 않는다(v1.4.0).\n   (후보 5개 중 3개 — max_candidates 1~5로 조절)\n\n※ 미확정 참고용 가설이며 원문 판독이 아닙니다 — 원문 이미지 대조와 사람 검토 없이 인용·전시·간행에 쓰지 않는다.\n※ 원문의 □는 지우거나 덮어쓰지 않았습니다. 후보는 근거와 신뢰도를 붙인 가설일 뿐이며, ⑤ 원문 이미지에서 필획을 확인하기 전에는 확정으로 쓰지 마세요."}]},"jsonrpc":"2.0","id":1},"ms":199,"bytes":2422},"tools":{"body":{"result":{"tools":[{"name":"curation_search","description":"「고문서 한 장」 큐레이션 데이터셋(200편 · 문서 726건 — 판독 · 번역 · 해제 · 이야기 전문)에서 낱말 · 한자 · 인물 · 문서유형 · 연대로 찾는다. 조선시대 고문서(고신 · 교지 · 홍패 · 호구단자 · 명문 · 편지 …)를 원문과 함께 읽고 싶을 때 첫 도구. 결과의 id로 curation_item을 부르면 판독·번역 전문이 나온다. 예","annotations":{"title":"curation_search","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_item","description":"큐레이션 문서 한 건의 전문 — 소장처(문중·기관 · 유형 · 지역) · 판독(이미지에서 읽은 글자) · 원문 · 번역 · 해제 · 요약 · 이야기와 전시 웹페이지 · 수업 활동지 · 카드뉴스 · IIIF · 원본 뷰어 링크까지. id는 자료ID 또는 \"EP.17#3\"(편#순서). part로 읽기/이야기/메타만 골라 받을 수 있다.","annotations":{"title":"curation_item","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_episode","description":"「고문서 한 장」 한 편(회차)의 구성 — 제목 · 소장처 · 시대 · 기획 의도 · 큐레이터 노트 · 문서 목록과 이 편의 산출물 링크(전시 웹페이지 · 수업 활동지 · 카드뉴스 · IIIF · 기록 꾸러미). 200편 모두 같은 구조.","annotations":{"title":"curation_episode","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_people","description":"큐레이션에 나오는 인물 258명 찾아보기 — 이름으로 찾으면 그 사람이 적힌 문서와 편을 보여 준다(여러 편에 걸친 인물 포함). 문서에 적힌 이름만 세며, 같은 이름이 같은 사람인지는 문서로 확인해야 한다.","annotations":{"title":"curation_people","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_timeline","description":"큐레이션 문서 726건의 연표 — 연도 범위로 그 시대 문서를 시간순으로 본다(연대 미상 52건 제외). 연도는 문서명·연호에서 읽은 값이고, 추정·자료관 연대는 데이터에 근거가 표시돼 있다.","annotations":{"title":"curation_timeline","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_quotes","description":"문서 위에 적힌 문장 763곳 — \"현대어 풀이(原文)\" 쌍으로 검색한다. 각주·강의·전시에 그대로 인용할 수 있는 원문과 그 뜻. 낱말 또는 한자로 찾는다.","annotations":{"title":"curation_quotes","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"doc_type","description":"고문서 유형 사전 — 고신 · 교지 · 홍패 · 백패 · 호구단자 · 준호구 · 납폐서 · 명문 · 분재기 · 완문 · 소지 · 상량문 … 의 뜻과 읽는 법(서식 설명), 그리고 데이터셋에서 그 유형의 실제 문서 예. 낯선 문서 이름을 만났을 때.","annotations":{"title":"doc_type","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_lacuna","description":"고문서 훼손 빈칸(□)의 추정 후보 — 원문은 그대로 두고 근거 · 신뢰도 · 출처(EP.xx#y) · 원문 이미지 주소를 함께 낸다. 근거는 ① 관용구·서간 투식 ② 날짜·간지·관직·수량 정형 ③ 경전 인용 ④ 같은 데이터셋 다른 문서와의 문맥 교차 ⑤ 원문 이미지(사람 확인) ⑥ 잔획·부수 단서(partial_clue) ⑦ 문서 내부 대조(같은 문서의 ","annotations":{"title":"curation_lacuna","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"curation_stats","description":"「고문서 한 장」 데이터셋의 규모와 분포 — 편·문서·소장처·연대 범위·판독 한자·인용·인물 수, 문서 유형·세기·소장처 종류·지역 분포, 검토 진행 상황. 데이터의 지문(SHA-256)도 함께 준다.","annotations":{"title":"curation_stats","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}},{"name":"aks_catalog","description":"한국고문서자료관(archive.aks.ac.kr) 소장처 목록 173곳 — 문중 · 서원향교 · 박물관도서관 · 공공기관 · 사찰 · 촌락 · 개인. 분류·지역·이름으로 걸러 본다. 소장처를 고르면 aks_manifest로 그 안의 문서 목록을 읽는다.","annotations":{"title":"aks_catalog","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":true}},{"name":"aks_find","description":"소장처 이름으로 한국고문서자료관 찾기 — \"동춘당 송준길\", \"독락당\", \"경성당\"처럼 부르는 이름으로 후보와 data_url을 찾는다. aks_manifest에 이름을 그대로 넘겨도 된다.","annotations":{"title":"aks_find","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":true}},{"name":"aks_manifest","description":"한국고문서자료관 소장처 안의 문서 목록을 실시간으로 읽는다 — 문서마다 자료ID · 문서명 · 페이지 수 · 원본 뷰어 링크. 정규식 match로 문서를 골라낼 수 있다(예: \"유지|소지|명문\"). 목록만 필요하면 pages=0(빠름), 페이지 수까지 보려면 pages=8~20.","annotations":{"title":"aks_manifest","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":true}},{"name":"health","description":"이 서버의 상태 — 버전 · 도구 목록 · 데이터셋 지문과 규모 · 프롬프트·리소스 · 자료관 실시간 접속(probe=true일 때). 심사·점검용이며, probe 없이 부르면 언제나 같은 값이 나온다.","annotations":{"title":"health","readOnlyHint":true,"destructiveHint":false,"idempotentHint":true,"openWorldHint":false}}]},"jsonrpc":"2.0","id":1},"ms":200,"bytes":16175},"item":{"body":{"result":{"content":[{"type":"text","text":"[EP.02#2] EP.02 · 1901 · 차첩 · 유원성(柳遠聲) · 소장처 안산 부곡 진주류씨 경성당\n문서명: 1901년 유원성(柳遠聲) 차첩(差帖)－1\n소장처: 안산 부곡 진주류씨 경성당 · 문중 · 경기\n인물: 유원성(柳遠聲)\n유형 설명: 하급 관직 임명장\n검토: 미검토 — 아래 판독·번역은 사람 대조 전 초안입니다\n\n■ 이야기 — 왜 이 문서인가\n이듬해 가을. 명성황후의 기일이다. \"경효전 기신제를 황제가 몸소 지낼 때(景孝殿忌辰祭親行時)\". 그가 맡은 자리는 \"관세위(盥洗位)\". 손 씻는 물을 받드는 자리다. 황제가 그 물에 손을 담근다.\n\n■ 해제 — 어떤 문서인가\n1901년(광무 5) 음력 8월, 경효전(景孝殿)의 기신제(忌辰祭, 기일 제사)를 황제가 몸소 지낼(親行) 때 관세위(盥洗位)를 맡긴 차첩입니다. 경효전은 1895년 세상을 떠난 명성황후의 신위를 모신 혼전이고, 날짜 '二十' 다음 글자는 먹 얼룩에 가렸으나 명성황후의 기일인 음력 8월 20일로 보입니다. 관세위는 제사에 앞서 손을 씻는 대야와 물을 맡는 자리입니다. 왼쪽 아래에 장례원의 붉은 관인이 찍혔습니다.\n\n■ 내용 요약\n1901년 명성황후 기일에 황제가 몸소 지내는 경효전 제사에서 손 씻는 자리(관세위)를 맡으라고 유원성을 차정한 차첩입니다.\n\n■ 판독 — 이미지에서 읽은 글자\n陰曆八月二十□行 景孝殿忌辰祭親行時盥洗位 法部主事柳遠聲差定者 光武五年九月 日 掌禮院\n\n■ 원문 — 판독한 원문 그대로\n陰曆八月二十□行\n景孝殿 忌辰祭 親行時盥洗位\n法部主事柳遠聲差定者\n光武五年九月 日\n掌禮院\n\n■ 번역 — 현대 한국어\n음력 8월 20(?)일에 지내는 경효전 기신제를 황제가 몸소 지낼 때 관세위로 법부주사 유원성을 차정한다. 광무 5년(1901) 9월 일. 장례원.\n\n■ 캡션\n1901년 유원성의 차첩 — 하급 관직 임명장.\n\n■ 링크\n- 원본 뷰어(한국고문서자료관): https://archive.aks.ac.kr/viewer/viewer.do#imgnode.do?itemId=book&gubun=booktree&depth=6&upPath=01%5E0141%5EL014132%5EL014132F02%5EL014132F0201&dataId=G002%2BAKS%2BKSM-XA.1901.1111-20101008.B038a_058_00027_XXX&itemType=\n- 전시 웹페이지: https://changgi.github.io/archive-tools/examples/gyeongseongdang-chajeong/exhibit.html\n- 수업 활동지: https://changgi.github.io/archive-tools/examples/gyeongseongdang-chajeong/handout.html\n- 카드뉴스: https://changgi.github.io/archive-tools/examples/gyeongseongdang-chajeong/cards/02.jpg\n- 검토지(원문 대조): https://changgi.github.io/archive-tools/examples/gyeongseongdang-chajeong/proof.html\n- 기록 꾸러미(출처·고정값): https://changgi.github.io/archive-tools/examples/gyeongseongdang-chajeong/record.json\n- IIIF 캔버스: https://changgi.github.io/archive-tools-next/iiif/gyeongseongdang-chajeong/canvas/2\n- 편 매니페스트(IIIF Presentation 3): https://changgi.github.io/archive-tools-next/iiif/gyeongseongdang-chajeong/manifest.json\n- 편 전체: https://changgi.github.io/archive-tools/examples/gyeongseongdang-chajeong/ · 소장처: 안산 부곡 진주류씨 경성당\n\n■ 이어서 — curation_episode(episode=\"EP.02\") 로 이 편의 다른 문서 3건, curation_quotes(query=\"…\") 로 원문 인용 검색"}]},"jsonrpc":"2.0","id":1},"ms":191,"bytes":3553},"search":{"body":{"result":{"content":[{"type":"text","text":"「고문서 한 장」 큐레이션 검색 — '이언적' 10건 중 3건 (전체 200편 · 문서 726건)\n\n1. [EP.17#1] 1539 · 유지 · 1539년 이언적(李彦迪) 유지(有旨)\n   소장처: 경주 옥산 여주이씨 독락당\n   …다리지 말고 서둘러 역마를 타고 올라오라(斯速乘馹上來).\" 이 해 이언적은 임금에게 「일강십목소」라는 긴 상소를 올렸고, 조정은 그를 곁으로 불러들였다.\n\n2. [EP.17#2] 1543 · 유서 · 1543년 이언적(李彦迪) 유서(諭書)\n   소장처: 경주 옥산 여주이씨 독락당\n   …農桑以衣食吾民), 억울한 일을 풀어 주라(伸理冤枉).\" 임금이 본 이언적은 \"덕이 안팎을 아우르고 학문이 정밀한(德涵內外 學造精微)\" 신하였다.\n\n3. [EP.17#3] 1545 · 유지 · 1545년 이언적 유지－1\n   소장처: 경주 옥산 여주이씨 독락당\n   1545년 정월, 새 임금 인종의 유지가 온다. 병을 핑계로 물러나려는 그에게 임금은 이렇게 썼다. \"지난해 경이 올린 열 조목의 상소를 선왕께서 내게 보여 주셨고(往年卿上十條之疏 先王賜予觀焉), 서연에서 들은 경의 말이 간절하고 발라 늘 감탄했다.\" 그리고 내의원의…\n\n→ 전문(판독·번역·해제·링크): curation_item(id=\"EP.17#1\")\n→ 원문 인용 검색: curation_quotes(query=\"…\") · 인물: curation_people · 연표: curation_timeline"}]},"jsonrpc":"2.0","id":1},"ms":209,"bytes":1551},"health":{"body":{"result":{"content":[{"type":"text","text":"archive-tools MCP v0.1.0 — Streamable HTTP(stateless) · protocol 2025-06-18 · region icn1\n도구 13종(readOnly · idempotent · openWorld): curation_search, curation_item, curation_episode, curation_people, curation_timeline, curation_quotes, doc_type, curation_lacuna, curation_stats, aks_catalog, aks_find, aks_manifest, health\n프롬프트 4종: lacuna-verify, episode-curation, lineage-trace, archive-cross-check\n리소스 2종: archive://corpus/overview, archive://lacuna/methodology\n데이터셋: 편 200 · 문서 726 · 소장처 131 · 인용 763 · 인물 258 · 판독 한자 44093\n데이터 지문 sha256 5fe988d21f83fdc0c5d66c947c8a8843c45a8e0285653c587add8396d06dc3ce\n소장처 목록: 173곳(archive.aks.ac.kr 실시간 트리에서 2026-11-28 받은 스냅숏)\n빈칸(□): 본문 문서 179건 · 756자리(1059자) · 해설·범례 기호 52자리\n데이터 상태: 큐레이션 도구는 정적 데이터만 읽어 네트워크 없이 같은 응답을 냅니다. aks_* 도구만 실시간입니다."}]},"jsonrpc":"2.0","id":1},"ms":212,"bytes":1127}};
  var MAX_RAW = 5600;

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function kst() {
    try {
      return new Date().toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch (e) { return ""; }
  }
  function bytes(n) {
    if (n < 1024) { return n + " B"; }
    return (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB";
  }
  function clip(s, n) {
    s = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
  }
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
    if (navigator.clipboard && window.isSecureContext) { return navigator.clipboard.writeText(text); }
    return fallbackCopy(text) ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }
  function flash(btn, msg) {
    if (!btn) { return; }
    if (btn.dataset.timer) { window.clearTimeout(Number(btn.dataset.timer)); }
    if (!btn.dataset.label) { btn.dataset.label = btn.textContent; }
    btn.textContent = msg || "복사됨 ✓";
    btn.classList.add("done");
    btn.dataset.timer = String(window.setTimeout(function () {
      btn.textContent = btn.dataset.label; btn.classList.remove("done"); delete btn.dataset.timer;
    }, 1600));
  }

  /* ---------- real MCP call (JSON-RPC over Streamable HTTP) ---------- */
  function rpc(method, params) {
    var payload = { jsonrpc: "2.0", id: 1, method: method, params: params || {} };
    var ctrl = new AbortController();
    var timer = window.setTimeout(function () { ctrl.abort(); }, 12000);
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    return fetch(EP, {
      method: "POST",
      mode: "cors",
      cache: "no-store",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      var ct = res.headers.get("Content-Type") || "";
      return res.text().then(function (raw) {
        window.clearTimeout(timer);
        var ms = Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0);
        var body = null;
        if (ct.indexOf("text/event-stream") >= 0) {
          var lines = raw.split(/\r?\n/);
          for (var i = 0; i < lines.length; i += 1) {
            if (lines[i].indexOf("data:") === 0) { body = JSON.parse(lines[i].slice(5).trim()); break; }
          }
          if (!body) { throw new Error("빈 응답(SSE)"); }
        } else {
          body = JSON.parse(raw);
        }
        if (!res.ok) { throw new Error("HTTP " + res.status); }
        if (body.error) { throw new Error(body.error.message || "MCP 오류"); }
        return { body: body, ms: ms, bytes: new TextEncoder().encode(raw).length, http: res.status, payload: payload };
      });
    }, function (e) {
      window.clearTimeout(timer);
      throw e;
    });
  }

  /* ---------- calls ---------- */
  var CALLS = [
    {
      key: "lacuna", kind: "lacuna", method: "tools/call", preset: true,
      params: { name: "curation_lacuna", arguments: { id: "EP.02#2" } },
      title: "빈칸(□) 추정", sub: "curation_lacuna · id=EP.02#2", note: "먹 얼룩에 가린 글자를 근거·신뢰도와 함께"
    },
    {
      key: "tools", kind: "tools", method: "tools/list", preset: true, params: {},
      title: "도구 13종", sub: "tools/list", note: "서버가 지금 광고하는 도구 목록"
    },
    {
      key: "item", kind: "item", method: "tools/call", preset: true,
      params: { name: "curation_item", arguments: { id: "EP.02#2" } },
      title: "문서 한 건 전문", sub: "curation_item · id=EP.02#2", note: "판독·번역·해제·IIIF 링크까지"
    },
    {
      key: "search", kind: "search", method: "tools/call", preset: true,
      params: { name: "curation_search", arguments: { query: "이언적", limit: 3 } },
      title: "코퍼스 검색", sub: 'curation_search · query="이언적"', note: "200편 726건에서 낱말로 찾기"
    },
    {
      key: "health", kind: "health", method: "tools/call", preset: true,
      params: { name: "health", arguments: {} },
      title: "서버 상태 · 데이터 지문", sub: "health", note: "프로토콜·도구 수·sha256 지문"
    }
  ];

  function isDocId(q) {
    return /^EP\.\d+(#\d+)?$/i.test(q) || /#\d+$/.test(q) || /[+.]/.test(q);
  }

  var pg = $("pgroster");
  var pgInput = $("pginput");
  var pgPill = $("pgpill");
  var pgMethod = $("pgmethod");
  var pgTime = $("pgtime");
  var pgCard = $("pgcard");
  var pgJson = $("pgjson");
  var pgRaw = $("pgraw");
  var pgBytes = $("pgbytes");
  var current = null;
  var lastRaw = "";

  function renderRoster() {
    if (!pg) { return; }
    pg.innerHTML = CALLS.map(function (c) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<button type="button" class="pgbtn" data-key="' + esc(c.key) + '" aria-pressed="false">' +
        '<span class="t">' + esc(c.title) + '<em>' + esc(c.sub) + "</em></span>" +
        '<span class="d">' + esc(c.note) + "</span></button>";
    }).join("");
  }

  function setPill(cls, label) {
    if (!pgPill) { return; }
    pgPill.className = "pill " + cls;
    pgPill.textContent = label;
  }
  function setActive(key) {
    if (!pg) { return; }
    Array.prototype.forEach.call(pg.querySelectorAll(".pgbtn"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-key") === key));
    });
  }

  function skeleton(call) {
    if (pgCard) {
      pgCard.innerHTML = '<div class="pgload"><span class="dot"></span><b>' + esc(call.params.name || call.method) +  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
        "</b> 요청을 archive-tools에 보냈습니다… <span class=\"pgload-sub\">JSON-RPC 2.0 · POST " + esc(EP) + "</span></div>";
    }
    if (pgMethod) { pgMethod.textContent = (call.method === "tools/list" ? "tools/list" : call.params.name) + " · POST"; }
    if (pgTime) { pgTime.textContent = "호출 중 " + kst() + " KST"; }
    if (pgJson) { pgJson.textContent = ""; }
    if (pgBytes) { pgBytes.textContent = ""; }
    setPill("busy", "호출 중");
  }

  function run(call, btn, opts) {
    current = call;
    if (!(opts && opts.auto)) { setActive(call.key); }
    skeleton(call);
    rpc(call.method, call.params).then(function (r) {
      render(call, r, false, null);
    }).catch(function (e) {
      var msg = (e && e.name === "AbortError") ? "12초 안에 응답이 오지 않았습니다" : (e && e.message) ? e.message : "네트워크 오류";
      render(call, null, true, msg);
    });
    if (btn) { btn.blur(); }
  }

  function render(call, r, failed, errMsg) {
    var snap = call.preset ? (SNAPSHOT[call.kind] || null) : null;
    var useSnap = failed && snap;
    var body = useSnap ? snap.body : (r ? r.body : null);
    var text = "", tools = null;
    if (body) {
      var res = body.result || {};
      if (call.method === "tools/list") {
        tools = (res.tools || []);
      } else {
        text = (res.content || []).map(function (c) { return c.text || ""; }).join("\n");
      }
    }

    if (failed) {
      setPill("down", useSnap ? "스냅샷" : "실패");
      if (pgTime) { pgTime.textContent = "실시간 호출 실패 · " + kst() + " KST"; }
    } else {
      setPill("ok", "HTTP " + r.http);
      if (pgTime) { pgTime.textContent = r.ms + " ms · " + bytes(r.bytes) + " · " + kst() + " KST"; }
    }
    if (pgMethod) { pgMethod.textContent = (call.method === "tools/list" ? "tools/list" : call.params.name) + " · POST"; }

    var html = "";
    if (failed) { html += failBanner(errMsg, useSnap); }
    if (body) {
      html += cardFor(call, text, tools, useSnap);
    } else {
      html += '<div class="pgfail-inner"><p>응답을 받지 못했습니다. 잠시 뒤 다시 눌러 보세요.</p></div>';
    }
    if (pgCard) { pgCard.innerHTML = html; }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿

    lastRaw = body ? JSON.stringify(body, null, 1) : "";
    if (pgJson) {
      var shown = lastRaw;
      var cut = lastRaw.length > MAX_RAW;
      if (cut) { shown = lastRaw.slice(0, MAX_RAW); }
      pgJson.textContent = shown + (cut ? "\n… (전체 " + lastRaw.length.toLocaleString() + "자 · ‘원시 JSON 복사’로 전부 복사)" : "");
      if (pgRaw) { pgRaw.open = true; }
    }
    if (pgBytes) {
      pgBytes.textContent = body ? "· " + (lastRaw.length.toLocaleString() + "자") + (failed ? " · 스냅샷 " + SNAP_AT + " KST" : "") : "";
    }
  }

  function failBanner(msg, useSnap) {
    return '<div class="pgfail">' +
      '<b>이 브라우저에서는 실시간 응답을 읽지 못했습니다</b>' +
      '<p>' + esc(msg) + "</p>" +
      '<p class="sub">원인은 대개 셋 중 하나입니다 — 브라우저의 CORS 차단, 사내망·광고 차단 확장, 일시적 네트워크. 서버 장애라는 뜻은 아닙니다.' +
      (useSnap ? " 아래 카드는 같은 요청으로 <b>" + SNAP_AT + " KST</b>에 실제로 받은 응답 스냅샷입니다." : " 직접 입력한 요청은 스냅샷이 없습니다 — 터미널의 curl로 그대로 보내 보세요.") + "</p>" +
      '<button type="button" class="mini js-pgcurl">같은 요청을 터미널에서 (curl 복사)</button>' +
      "</div>";
  }

  /* ---------- cards ---------- */
  function stat(label, value) {
    return '<div class="pg-stat"><b>' + esc(value) + "</b><span>" + esc(label) + "</span></div>";
  }

  function cardFor(call, text, tools, isSnap) {
    var tag = isSnap ? '<span class="pgsnap">스냅샷</span>' : "";
    if (call.kind === "tools" && tools) { return cardTools(tools, tag); }
    if (!text) { return '<div class="pgtext-only"><pre>' + esc(JSON.stringify({ note: "본문 없음" })) + "</pre></div>"; }
    if (call.kind === "health") { return cardHealth(text, tag); }
    if (call.kind === "lacuna") { return cardLacuna(text, tag); }
    if (call.kind === "item") { return cardItem(text, tag); }
    if (call.kind === "search") { return cardSearch(text, tag); }
    return '<pre class="pgplain">' + esc(text) + "</pre>";
  }

  function splitHead(text) {
    var lines = text.split(/\r?\n/);
    var head = lines[0] || "";
    return { head: head, rest: lines.slice(1) };
  }

  function cardHealth(text, tag) {
    var proto = (text.match(/protocol\s+([\w.-]+)/) || [])[1] || "";
    var tools = (text.match(/도구\s+(\d+)종/) || [])[1] || "";
    var prompts = (text.match(/프롬프트\s+(\d+)종/) || [])[1] || "";
    var resources = (text.match(/리소스\s+(\d+)종/) || [])[1] || "";
    var dataset = (text.match(/데이터셋:\s*(.+)/) || [])[1] || "";
    var sha = (text.match(/sha256\s+([0-9a-f]+)/) || [])[1] || "";
    var gaps = (text.match(/빈칸\(□\):\s*(.+)/) || [])[1] || "";
    var stats = "";
    if (proto) { stats += stat("MCP 프로토콜", proto); }
    if (tools) { stats += stat("도구", tools + "종"); }
    if (prompts || resources) { stats += stat("프롬프트 / 리소스", prompts + " / " + resources); }
    if (dataset) {
      dataset.split(" · ").slice(0, 4).forEach(function (p) {
        var m = p.match(/^(.+?)\s+([\d,]+)$/);
        if (m) { stats += stat(m[1], m[2]); }
      });
    }
    if (gaps) { stats += stat("빈칸(□)", clip(gaps.replace(/\(1059자\)/, ""), 28)); }
    if (sha) { stats += stat("데이터 지문 sha256", sha.slice(0, 10) + "…"); }
    var joined = "";
    if (sha) { joined = '<p class="pg-fullsha">데이터 지문 <code>' + esc(sha) + "</code></p>"; }
    return '<div class="pg-h"><h3>' + esc(clip(splitHead(text).head, 80)) + "</h3>" + tag + "</div>" +
      '<div class="pg-stats">' + stats + "</div>" + joined +
      '<p class="pg-lead">' + esc(clip(dataset, 90)) + "</p>" +
      details("응답 전문 보기", text);
  }

  function cardTools(list, tag) {
    var rows = list.map(function (t) {
      var ro = (t.annotations && t.annotations.readOnlyHint) ? '<em class="ro">read-only</em>' : "";
      return '<button type="button" class="pgtool js-pgtool" data-tool="' + esc(t.name) + '">' +
        "<b>" + esc(t.name) + "</b>" + ro + "<span>" + esc(clip(t.description || "", 96)) + "</span></button>";
    }).join("");
    return '<div class="pg-h"><h3>지금 이 서버가 광고한 도구 <b class="pgcount">' + list.length + "종</b></h3>" + tag + "</div>" +
      '<p class="pg-lead">아래 도구를 누르면 페이지 아래 <a href="#tools">도구 45종 표</a>에서 그 도구를 바로 찾아 줍니다.</p>' +
      '<div class="pgtools">' + rows + "</div>";
  }

  function cardLacuna(text, tag) {
    var lines = text.split(/\r?\n/);
    var title = "", meta = "", ctx = "", cand = null, alts = [], notes = [], none = "", total = "";
    var mode = "";
    lines.forEach(function (raw) {
      var t = raw.trim();
      if (!t) { return; }
      if (!title && t.charAt(0) === "[") { title = t; return; }
      if (!meta && t.indexOf("빈칸") >= 0 && t.indexOf("·") >= 0) { meta = t; return; }
      var mc = t.match(/^문맥:\s*(.+)$/); if (mc) { ctx = mc[1]; return; }
      var mv = t.match(/^후보:\s*(.+?)\s*—\s*신뢰도\s*(\S+)\s*\(([\d.]+)\)/);
      if (mv) { cand = { ch: mv[1], level: mv[2], score: mv[3], basis: "" }; return; }
      var ma = t.match(/^대안:\s*(.+?)\s*—\s*신뢰도\s*(\S+)\s*\(([\d.]+)\)/);
      if (ma) { alts.push({ ch: ma[1], level: ma[2], score: ma[3], basis: "" }); return; }
      var mb = t.match(/^근거\s*(.+)$/);
      if (mb) {
        if (alts.length) { alts[alts.length - 1].basis = mb[1]; }
        else if (cand) { cand.basis = mb[1]; }
        return;
      }
      if (t.indexOf("□ 없음") >= 0) { none = t; return; }
      if (t.indexOf("합계:") === 0) { total = t; return; }
      if (t.indexOf("※") === 0) { notes.push(t.replace(/^※\s*/, "")); }
    });
    var m = title.match(/^\[([^\]]+)\]\s*(.*)$/);
    var id = m ? m[1] : "";
    var name = m ? m[2] : title;
    var ctxHTML = ctx ? '<p class="pgctx">' + esc(ctx).replace(/⟦□⟧/g, '<i>□</i>') + "</p>" : "";

    var body = "";
    if (cand) {
      body += '<div class="pgcand"><span class="ch">' + esc(cand.ch) + '</span><div class="cn">신뢰도 <b>' + esc(cand.level) +
        '</b> <code>' + esc(cand.score) + '</code><span class="cs">' + (alts.length ? "대안 " + alts.length + "개" : "단일 후보") + "</span></div></div>";
      if (cand.basis) { body += '<p class="pgbasis"><b>왜 이 글자인가</b> ' + esc(cand.basis) + "</p>"; }
      if (alts.length) {
        body += '<div class="pgalts"><span class="pgalts-lb">대안</span>' + alts.map(function (a) {
          return '<span class="pgalt" title="' + esc(a.basis) + '">' + esc(a.ch) + " <code>" + esc(a.score) + "</code></span>";
        }).join("") + "</div>";
      }
    } else {
      body += '<div class="pgnone">' + esc(none || "이 문서에서는 빈칸 후보를 찾지 못했습니다.") + "</div>";
      if (total) { body += '<p class="pg-lead">' + esc(total) + "</p>"; }
    }

    var act = (id && isDocId(id)) ? '<button type="button" class="mini js-pgitem" data-id="' + esc(id) + '">이 문서 전문 보기 →</button>' : "";
    return '<div class="pg-h">' + (id ? '<span class="id">' + esc(id) + "</span>" : "") +
      "<h3>" + esc(clip(name, 70)) + "</h3>" + tag + "</div>" +
      (meta ? '<p class="pg-meta">' + esc(meta) + "</p>" : "") + ctxHTML + body + act +
      (notes.length ? '<ul class="pgwarn">' + notes.slice(-2).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" : "") +
      details("응답 전문 보기", text);
  }

  function cardItem(text, tag) {
    var lines = text.split(/\r?\n/);
    var head = lines[0] || "", kv = {}, links = [], sections = {}, cur = "", out = "";
    var m = head.match(/^\[([^\]]+)\]\s*(.*)$/);
    var id = m ? m[1] : "";
    lines.slice(1).forEach(function (raw) {
      var t = raw.trim();
      if (!t) { cur = ""; return; }
      var sec = t.match(/^■\s*(.+?)(?:\s*—.*)?$/);
      if (sec) { cur = sec[1]; sections[cur] = ""; return; }
      var lk = t.match(/^-\s*(.+?):\s*(https?:\/\/\S+)/);
      if (lk) { links.push({ label: lk[1], url: lk[2] }); return; }
      if (!cur) {
        var kvp = t.match(/^([^:]{1,12}):\s*(.+)$/);
        if (kvp) { kv[kvp[1]] = kvp[2]; return; }
      }
      if (cur) { sections[cur] = (sections[cur] ? sections[cur] + "\n" : "") + t; }
    });
    var chips = "";
    ["소장처", "인물", "유형 설명", "검토"].forEach(function (k) {
      if (kv[k]) { chips += '<span class="pgkv"><b>' + esc(k) + "</b>" + esc(clip(kv[k], 60)) + "</span>"; }
    });
    var read = sections["판독"] || "";
    var trans = sections["번역"] || "";
    var sum = sections["내용 요약"] || "";
    var linkHTML = links.slice(0, 6).map(function (l) {
      return '<a class="mini" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(clip(l.label, 22)) + " ↗</a>";
    }).join("");
    return '<div class="pg-h">' + (id ? '<span class="id">' + esc(id) + "</span>" : "") +
      "<h3>" + esc(clip(kv["문서명"] || (m ? m[2] : head), 74)) + "</h3>" + tag + "</div>" +
      '<div class="pgkvs">' + chips + "</div>" +
      (read ? '<p class="pgread">' + esc(read) + "</p>" : "") +
      (trans ? '<p class="pg-lead">' + esc(clip(trans, 150)) + "</p>" : (!trans && sum ? '<p class="pg-lead">' + esc(clip(sum, 150)) + "</p>" : "")) +
      (linkHTML ? '<div class="pglinks">' + linkHTML + "</div>" : "") +
      details("응답 전문 보기", text);
  }

  function cardSearch(text, tag) {
    var lines = text.split(/\r?\n/);
    var head = lines[0] || "", items = [], cur = null;
    lines.slice(1).forEach(function (raw) {
      var t = raw.trim();
      if (!t) { return; }
      var m = t.match(/^(\d+)\.\s*\[([^\]]+)\]\s*(.*)$/);
      if (m) { cur = { n: m[1], id: m[2], title: m[3], place: "", snip: "" }; items.push(cur); return; }
      if (!cur) { return; }
      var p = t.match(/^소장처:\s*(.+)$/); if (p) { cur.place = p[1]; return; }
      if (t.charAt(0) === "→") { return; }
      if (!cur.snip) { cur.snip = t; }
    });
    var rows = items.map(function (it) {
      return '<div class="pgres"><div class="rh"><span class="id">' + esc(it.id) + "</span>" + esc(clip(it.title, 62)) + "</div>" +
        (it.place ? '<div class="rp">' + esc(it.place) + "</div>" : "") +
        (it.snip ? '<div class="rs">' + esc(clip(it.snip, 130)) + "</div>" : "") +
        '<button type="button" class="mini js-pgitem" data-id="' + esc(it.id) + '">전문 보기 →</button></div>';
    }).join("");
    return '<div class="pg-h"><h3>' + esc(clip(head.replace(/^.*—\s*/, ""), 76)) + "</h3>" + tag + "</div>" +
      '<div class="pgres-wrap">' + rows + "</div>";
  }

  function details(label, text) {
    return '<details class="pgmore"><summary>' + esc(label) + "</summary><pre>" + esc(text) + "</pre></details>";
  }

  /* ---------- events ---------- */
  if (pg) {
    pg.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest(".pgbtn") : null;
      if (!b) { return; }
      var key = b.getAttribute("data-key");
      var call = CALLS.filter(function (c) { return c.key === key; })[0];
      if (call) { run(call, b); }
    });
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t.closest) { return; }

    var quick = t.closest(".js-pgitem");
    if (quick) {
      var id = quick.getAttribute("data-id");
      run({ key: "item", kind: "item", method: "tools/call", params: { name: "curation_item", arguments: { id: id } }, title: "문서 한 건 전문", sub: "curation_item · id=" + id });
      setActive("item");
      var panel = $("playground");
      if (panel && panel.getBoundingClientRect().top < -80) { panel.scrollIntoView({ behavior: "smooth", block: "start" }); }
      return;
    }

    var tool = t.closest(".js-pgtool");
    if (tool) {
      var name = tool.getAttribute("data-tool");
      var iq = $("tq");
      if (iq) {
        iq.value = name;
        iq.dispatchEvent(new Event("input", { bubbles: true }));
        var box = $("tools");
        if (box) { box.scrollIntoView({ behavior: "smooth", block: "start" }); }
        iq.focus({ preventScroll: true });
      }
      return;
    }

    var cp = t.closest("#pgcopy");
    if (cp) {
      if (!lastRaw) { return; }
      copyText(lastRaw).then(function () { flash(cp); }, function () { cp.textContent = "복사 실패"; });
      return;
    }

    var cu = t.closest(".js-pgcurl");
    if (cu) {
      if (!current) { return; }
      var cmd = "curl -sS " + EP +
        " -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream'" +
        " -d '" + JSON.stringify({ jsonrpc: "2.0", id: 1, method: current.method, params: current.params }) + "'";
      copyText(cmd).then(function () { flash(cu, "명령 복사됨 ✓"); }, function () { cu.textContent = "복사 실패"; });
      return;
    }
  });

  if (pgInput) {
    pgInput.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); directRun("lacuna"); }
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-pgtry]"), function (b) {
    b.addEventListener("click", function () { directRun(b.getAttribute("data-pgtry")); });
  });

  function directRun(kind) {
    if (!pgInput) { return; }
    var q = pgInput.value.trim();
    if (!q) { pgInput.focus(); return; }
    if (kind === "lacuna") {
      var asId = isDocId(q);
      run({
        key: "lacuna", kind: "lacuna", method: "tools/call",
        params: { name: "curation_lacuna", arguments: asId ? { id: q } : { text: q.slice(0, 2000) } },
        title: "빈칸(□) 추정", sub: "curation_lacuna · " + (asId ? q : "직접 입력")
      });
      return;
    }
    run({
      key: "search", kind: "search", method: "tools/call",
      params: { name: "curation_search", arguments: { query: q, limit: 5 } },
      title: "코퍼스 검색", sub: "curation_search · " + q
    });
  }

  renderRoster();
  window.setTimeout(function () { if (!current) { run(CALLS[0], null, { auto: true }); } }, 700);

  /* =====================================================================
     1클릭 CLI 설치 — claude mcp add · npx · .mcp.json
     ===================================================================== */
  var SERVERS = [
    { id: "kam", name: "korea-archive-mcp", url: "https://korea.archives.ai.kr/api/mcp", sub: "43개 문서고 통합검색 · 권리 판정", tools: 20 },
    { id: "at", name: "archive-tools", url: "https://archive-tools.archives.ai.kr/api/mcp", sub: "고문서 200편 · 빈칸(□) 추정", tools: 13 },
    { id: "bm", name: "archive-bm-tools", url: "https://archive-bm-tools-mcp.vercel.app/api/mcp", sub: "법정 보존기간 10,084 · 이관 계산", tools: 12 }
  ];
  var ichosen = { kam: true, at: true, bm: true };
  var iclient = "code";
  var idl = null;

  var ipicks = $("instpicks");
  var irows = $("instrows");
  var ifile = $("instfile");
  var ifname = $("instfname");
  var ihint = $("insthint");
  var idlBtn = $("instdl");

  function chosen() { return SERVERS.filter(function (s) { return ichosen[s.id]; }); }

  function renderIpicks() {
    if (!ipicks) { return; }
    ipicks.innerHTML = SERVERS.map(function (s) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<label class="pick' + (ichosen[s.id] ? " on" : "") + '" data-id="' + s.id + '">' +
        '<input type="checkbox" data-id="' + s.id + '"' + (ichosen[s.id] ? " checked" : "") + ">" +
        '<span class="ptext"><b>' + esc(s.name) + "</b><span class=\"psub\">" + esc(s.sub) + " · " + s.tools + "종</span></span></label>";
    }).join("");
  }

  function commands(list, client) {
    if (client === "desktop") {
      return list.map(function (s) {
        return { name: s.name, cmd: "npx -y mcp-remote " + s.url, tools: s.tools };
      });
    }
    return list.map(function (s) {
      return { name: s.name, cmd: "claude mcp add --transport http " + s.name + " " + s.url, tools: s.tools };
    });
  }

  function configJSON(list, client) {
    var obj = { mcpServers: {} };
    list.forEach(function (s) {
      obj.mcpServers[s.name] = client === "desktop"
        ? { command: "npx", args: ["-y", "mcp-remote", s.url] }
        : { type: "http", url: s.url };
    });
    return JSON.stringify(obj, null, 2);
  }

  function renderInst() {
    if (!irows) { return; }
    var list = chosen();
    var rows = commands(list, iclient);
    var file = iclient === "desktop" ? "claude_desktop_config.json" : ".mcp.json";
    if (!list.length) {
      irows.innerHTML = '<p class="pgnone">서버를 하나 이상 선택하세요.</p>';
      ifile.textContent = "// 서버를 하나 이상 선택하세요.";
      ifname.textContent = "—";
      if (idlBtn) { idlBtn.setAttribute("aria-disabled", "true"); idlBtn.removeAttribute("href"); }
      if (ihint) { ihint.textContent = "위에서 서버를 체크하면 명령과 파일이 만들어집니다."; }
      return;
    }
    irows.innerHTML = rows.map(function (r) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<div class="instrow"><div class="ir-head"><b>' + esc(r.name) + "</b><span>" + r.tools + "종</span>" +
        '<button type="button" class="mini js-copy" data-copy="' + esc(r.cmd) + '">복사</button></div>' +
        "<pre><code>" + esc(r.cmd) + "</code></pre></div>";
    }).join("");
    var all = rows.map(function (r) { return r.cmd; }).join("\n");
    var allBtn = $("instcopyall");
    if (allBtn) { allBtn.setAttribute("data-copy", all); }
    ifile.textContent = configJSON(list, iclient);
    ifname.textContent = file;
    if (ihint) {
      ihint.textContent = iclient === "desktop"
        ? "Claude Desktop은 원격 HTTP를 직접 붙이지 못해 npx mcp-remote 다리를 씁니다. Node 18+가 필요하고, 처음 실행할 때 패키지를 내려받습니다."
        : iclient === "cursor"
        ? "Cursor는 Settings → Tools & MCP → New MCP Server에 붙이거나, 프로젝트 .cursor/mcp.json에 아래 JSON을 넣습니다."
        : "터미널에 한 줄씩 붙이세요. 모든 프로젝트에서 쓰려면 끝에 --scope user를 더합니다. 파일로 두려면 .mcp.json을 프로젝트 루트에 내려받으세요.";
    }
    if (idlBtn) {
      if (idl) { URL.revokeObjectURL(idl); }
      idl = URL.createObjectURL(new Blob([configJSON(list, iclient)], { type: "application/json" }));
      idlBtn.setAttribute("href", idl);
      idlBtn.setAttribute("download", file);
      idlBtn.removeAttribute("aria-disabled");
      idlBtn.textContent = file;
    }
  }

  if (ipicks) {
    ipicks.addEventListener("change", function (ev) {
      var inp = ev.target;
      if (!inp || inp.type !== "checkbox") { return; }
      ichosen[inp.getAttribute("data-id")] = inp.checked;
      Array.prototype.forEach.call(ipicks.querySelectorAll(".pick"), function (el) {
        el.classList.toggle("on", !!ichosen[el.getAttribute("data-id")]);
      });
      renderInst();
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tab[data-iclient]"), function (tab) {
    tab.addEventListener("click", function () {
      iclient = tab.getAttribute("data-iclient");
      Array.prototype.forEach.call(document.querySelectorAll(".tab[data-iclient]"), function (t) {
        t.setAttribute("aria-selected", String(t === tab));
      });
      renderInst();
    });
  });

  renderIpicks();
  renderInst();
})();
