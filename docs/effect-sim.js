/* 기록관리 AI 마켓플레이스 — 도입 전·후 업무시간 절감 시뮬레이터
   + 「기록관리 AI(MCP) 도입 효과·보안 심의 체크리스트(.doc)」 생성기

   원칙
   - 계산과 문서 생성은 이 브라우저 안에서만 일어난다. 외부 전송 0건.
   - 건당 소요 시간은 실측값이 아니라 단계별 가정값이다. 화면과 문서 어디에도
     실측으로 읽히게 쓰지 않고, 산출 근거와 한계를 같은 자리에 둔다.
   - 서버 주소·도구 수는 workflow-presets.js(KAM_PRESETS)의 실서버 값과 맞춘다.
*/
(function () {
  "use strict";

  function isEn() { return !!(window.KAM_I18N && window.KAM_I18N.isEn && window.KAM_I18N.isEn()); }

  /* ───────────────────────── 서버·규모 기준값 ───────────────────────── */
  var SERV = {
    kam: { name: "korea-archive-mcp", url: "https://korea.archives.ai.kr/api/mcp", tools: 20,
           sub: "43채널 통합검색 · 권리 판정", sub_en: "43-channel federated search · rights", role: "발굴 · 소장처 확인 · 권리 등급" },
    bm: { name: "archive-bm-tools", url: "https://archive-bm-tools-mcp.vercel.app/api/mcp", tools: 12,
          sub: "법정 보존기간 10,084 · 이관 계산", sub_en: "10,084 statutory retention rules · transfers", role: "분류 기준 대조 · 보존기간·이관 판단" },
    at: { name: "archive-tools", url: "https://archive-tools.archives.ai.kr/api/mcp", tools: 13,
          sub: "고문서 200편 · 빈칸(□) 추정", sub_en: "200 classical documents · lacuna (□) estimates", role: "고문서 판독 · 빈칸 후보 · 전시" }
  };
  var K = window.KAM_PRESETS;
  if (K && K.SERV) {
    Object.keys(SERV).forEach(function (k) {
      if (K.SERV[k]) {
        SERV[k].url = K.SERV[k].url;
        SERV[k].tools = K.SERV[k].tools;
        SERV[k].sub = K.SERV[k].sub;
      }
    });
  }

  /* 건당 소요 시간(분) = [조회 수작업, 조회 도구 사용 후] · [분류 수작업, 분류 도구 사용 후]
     도구 사용 후 시간에는 사람이 하는 검수(대조·출처 확인·수정)를 포함한다. */
  var SIZES = [
    { id: "small", name: "소규모 기록관", short: "소규모", sub: "1~3명 · 연 1만 건 미만",
      en_name: "Small archive", en_short: "small", en_sub: "1-3 staff · under 10,000 records a year",
      q: [12, 5], c: [7, 3], overhead: 1, learn: 6, servers: ["kam", "bm"],
      note: "기관 안에서 도는 조회가 많아 대조 범위가 좁고, 조회보다 분류·정리에 시간이 붙는 규모다.",
      why: "조회는 통합검색 하나로 충분하고 분류는 법정 보존기간 기준표 대조가 핵심이다. 소장 고문서가 없으면 archive-tools는 뒤로 미룬다." },
    { id: "mid", name: "중규모 기록관", short: "중규모", sub: "4~10명 · 부서 단위 기록관리",
      en_name: "Mid-sized archive", en_short: "mid", en_sub: "4-10 staff · records management at department level",
      q: [15, 6], c: [9, 4], overhead: 2, learn: 8, servers: ["kam", "bm", "at"],
      note: "처리과·기관 사이 이동이 잦아 소장처 확인이 여러 번 필요하고, 기준표 대조도 건마다 붙는다.",
      why: "조회·권리(kam)와 보존기간·이관(bm)이 기본이고, 소장 고문서 판독 수요까지 생기는 규모라 세 서버를 모두 붙인다." },
    { id: "large", name: "대규모 기록관", short: "대규모", sub: "11명 이상 · 영구기록물관리기관",
      en_name: "Large archive", en_short: "large", en_sub: "11+ staff · permanent records institution",
      q: [18, 7], c: [10, 5], overhead: 3, learn: 12, servers: ["kam", "bm", "at"],
      note: "영구보존을 전제하므로 소장처·권리·원문 대조가 겹겹으로 붙고, 분류 항목이 많아 검수 시간이 더 든다.",
      why: "발굴 단계에서 43채널·권리 등급(kam)이 먼저 서고, 처분·이관은 bm, 소장 고문서는 at이 맡는다. 세 서버를 이 순서로 붙인다." }
  ];
  var FTE_HOURS = 1900;   /* 연간 근무시간 가정: 주 40시간 × 47.5주(연휴·교육 제외) */
  var MAX_N = 20000;

  var state = { size: "mid", n: 300, org: "", owner: "" };

  function sizeById(id) {
    for (var i = 0; i < SIZES.length; i += 1) { if (SIZES[i].id === id) { return SIZES[i]; } }
    return SIZES[1];
  }

  /* ───────────────────────── 계산 ───────────────────────── */
  function calc(size, n) {
    var mq = size.q[0] + size.c[0];
    var aq = size.q[1] + size.c[1];
    var per = mq - aq;                       /* 건당 절감(분) */
    var gMonth = n * per / 60;               /* 월 절감(시간) — 고정 운영 전 */
    var netMonth = Math.max(0, gMonth - size.overhead);
    var year = netMonth * 12;
    var manualYear = n * mq / 60 * 12;
    var aiYear = n * aq / 60 * 12 + size.overhead * 12;
    return {
      mq: mq, aq: aq, per: per, rate: per / mq,
      gMonth: gMonth, netMonth: netMonth, year: year,
      first: Math.max(0, year - size.learn),
      manualYear: manualYear, aiYear: aiYear,
      fte: year / FTE_HOURS, days: netMonth / 8,
      ratio: manualYear ? year / manualYear : 0
    };
  }

  /* 추천 조합 — 규모가 기본값을 정하고, 건수가 많으면 고문서 판독까지 붙인다. */
  function recommend(size, n) {
    var ids = size.servers.slice();
    var extra = "";
    if (size.id === "small" && n >= 600 && ids.indexOf("at") < 0) {
      ids.push("at");
      extra = "월 600건을 넘으면 소장 고문서 판독·빈칸 확인까지 한 대화에서 처리하는 편이 낫다 — 세 번째로 archive-tools를 더한다.";
    }
    return { ids: ids, extra: extra };
  }

  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* 시간 표기 — 1,440.0 처럼 천 단위를 끊는다 */
  function hm(x) {
    var a = f1(x).split(".");
    return num(a[0]) + "." + a[1];
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function kstParts() {
    var now = new Date();
    try {
      var iso = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
      }).format(now);
      var a = iso.split("-");
      return { iso: iso, dot: a[0] + ". " + a[1] + ". " + a[2] + "." };
    } catch (e) {
      return { iso: now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate()),
               dot: now.getFullYear() + ". " + pad2(now.getMonth() + 1) + ". " + pad2(now.getDate()) + "." };
    }
  }

  /* ───────────────────────── 화면 ───────────────────────── */
  var root = document.getElementById("savings");
  if (!root) { return; }
  var sizesEl = document.getElementById("simsizes");
  var chipsEl = document.getElementById("simchips");
  var nEl = document.getElementById("simn");
  var outEl = document.getElementById("simout");
  var orgEl = document.getElementById("simorg");
  var ownerEl = document.getElementById("simowner");
  var dlBtn = document.getElementById("simdoc");
  var statusEl = document.getElementById("simstatus");

  function renderSizes() {
    sizesEl.innerHTML = SIZES.map(function (s) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      var on = s.id === state.size;
      return '<button class="sim-size" type="button" role="radio" aria-checked="' + (on ? "true" : "false") +
        '" data-size="' + s.id + '" tabindex="' + (on ? "0" : "-1") + '">' +
        "<b>" + esc(s.name) + "</b><span>" + esc(s.sub) + "</span>" +
        "<em>조회 " + s.q[0] + " → " + s.q[1] + "분 · 분류 " + s.c[0] + " → " + s.c[1] + "분</em></button>";
    }).join("");
  }

  function renderChips() {
    var list = [100, 300, 600, 1000, 3000];
    chipsEl.innerHTML = list.map(function (v) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<button class="sim-chip" type="button" aria-pressed="' + (state.n === v ? "true" : "false") +
        '" data-n="' + v + '">' + num(v) + "건</button>";
    }).join("");
  }

  function kpiHtml(c) {
    return '<div class="sim-kpis">' +
      '<div class="sim-kpi main"><em>연간 순절감 시간</em><b>' + hm(c.year) + "<small>시간</small></b>" +
        "<i>1년차 " + hm(c.first) + "시간 · 학습 " + cur().learn + "시간 차감</i></div>" +
      '<div class="sim-kpi"><em>월 순절감</em><b>' + hm(c.netMonth) + "<small>시간</small></b>" +
        "<i>근무 " + f1(c.days) + "일분(1일 8시간)</i></div>" +
      '<div class="sim-kpi"><em>건당 절감</em><b>' + c.per + "<small>분</small></b>" +
        "<i>수작업 " + c.mq + "분 → " + c.aq + "분 · " + f1(c.rate * 100) + "%</i></div>" +
      '<div class="sim-kpi"><em>근무시간 환산</em><b>' + f2(c.fte) + "<small>명</small></b>" +
        "<i>연 " + num(FTE_HOURS) + "시간 기준</i></div>" +
      "</div>";
  }
  function cur() { return sizeById(state.size); }

  function barsHtml(c) {
    var w2 = c.manualYear ? Math.max(4, Math.round(c.aiYear / c.manualYear * 100)) : 100;
    return '<div class="sim-bars" role="img" aria-label="' +
      (isEn() ? ("Annual working hours compared — " + hm(c.manualYear) + " h manual, " + hm(c.aiYear) + " h with tools")
              : ("연간 업무시간 비교 — 수작업 " + hm(c.manualYear) + "시간, 도구 사용 후 " + hm(c.aiYear) + "시간")) + '">' +
      '<div class="sim-bar"><span class="lab">수작업</span><span class="track"><span class="fill manual" style="width:100%"></span></span>' +
        "<b>" + hm(c.manualYear) + "시간</b></div>" +
      '<div class="sim-bar"><span class="lab">도구 사용 후</span><span class="track"><span class="fill ai" style="width:' + w2 + '%"></span></span>' +
        "<b>" + hm(c.aiYear) + "시간</b></div>" +
      '<p class="sim-barnote">연간 ' + num(state.n) + "건 × 12개월 기준 · 도구 사용 후에는 월 고정 운영 " +
        cur().overhead + "시간(프롬프트·서버 점검)을 더했다.</p></div>";
  }

  function srvHtml(rec) {
    var cards = rec.ids.map(function (id) {
      var s = SERV[id];
      return '<div class="sim-srvcard"><b>' + esc(s.name) + "</b><span>" + esc(s.role) + "</span>" +
        "<em>" + s.tools + "종 · " + esc(s.sub) + "</em></div>";
    }).join("");
    var total = rec.ids.reduce(function (t, id) { return t + SERV[id].tools; }, 0);
    return '<div class="sim-h3"><h3>추천 MCP 조합 <span>' + rec.ids.length + "개 서버 · 도구 " + total + "종</span></h3>" +
      '<p class="sim-goto"><a href="#presets">같은 조합의 .mcp.json · CLAUDE.md 받기 →</a></p></div>' +
      '<div class="sim-srvs">' + cards +
      '<p class="sim-why">' + esc(cur().why) + (rec.extra ? " " + esc(rec.extra) : "") + "</p></div>";
  }

  function basisHtml(c) {
    var s = cur();
    return '<div class="sim-h3"><h3>산출 근거 — 단계별 분</h3><span class="sim-tag">가정값</span></div>' +
      '<table class="sim-basis"><caption class="skip">건당 소요 시간과 산출 근거</caption>' +
      "<thead><tr><th scope=\"col\">단계</th><th scope=\"col\">수작업</th><th scope=\"col\">도구 사용 후</th><th scope=\"col\">무엇이 줄어드나</th></tr></thead><tbody>" +
      "<tr><td>조회<small>기록 찾기 · 소장처·권리 확인</small></td><td>" + s.q[0] + "분</td><td>" + s.q[1] + "분</td>" +
        "<td>채널별로 들어가던 검색을 43채널 한 번으로. 사람은 질의 작성과 출처 대조만 한다</td></tr>" +
      "<tr><td>분류<small>주제·기능 분류 · 보존기간 근거</small></td><td>" + s.c[0] + "분</td><td>" + s.c[1] + "분</td>" +
        "<td>기준표·법령 조문을 도구가 함께 제시. 사람은 항목 판단과 수정만 한다</td></tr>" +
      '<tr class="sum"><td>합계</td><td>' + c.mq + "분</td><td>" + c.aq + "분</td><td>건당 " + c.per + "분 절감(" + f1(c.rate * 100) + "%)</td></tr>" +
      "</tbody></table>" +
      '<p class="sim-formula"><b>월 절감</b> = 건수 × 건당 절감 ÷ 60 − 월 고정 운영 &nbsp;·&nbsp; ' +
      "<b>연간</b> = 월 절감 × 12 &nbsp;·&nbsp; <b>1년차</b> = 연간 − 학습</p>";
  }

  function limitsHtml() {
    return '<div class="sim-h3"><h3>한계 — 이 숫자를 읽는 법</h3><span class="sim-tag warn">실측 아님</span></div>' +
      '<ul class="sim-limits">' +
      "<li>건당 분은 업무를 <b>조회·분류 두 단계로 나눠 잡은 가정값</b>이다. 기관의 업무 분포·기록물 성격·망 환경·숙련도에 따라 달라진다.</li>" +
      "<li>조회·분류만 셌다. <b>결재·이관·처분 심의·교육·회의</b> 시간은 넣지 않았다.</li>" +
      "<li>도구 응답 대기·재시도·차단 뒤 기다린 시간은 빼지 않았다. 실제 절감은 이만큼 줄어든다.</li>" +
      "<li>같은 인력이 같은 업무를 반복할 때만 선형으로 늘어난다. <b>인력 감축 계산서가 아니다</b> — 남는 시간은 검수·심화 업무에 쓴다는 전제다.</li>" +
      "<li>4~8주 시범 운영에서 <b>건당 실측(20건 표본·도구 호출 로그)</b>으로 바꿔 다시 계산하는 것이 맞다.</li>" +
      "</ul>";
  }

  function render() {
    var s = sizeById(state.size);
    var c = calc(s, state.n);
    var rec = recommend(s, state.n);
    outEl.innerHTML = kpiHtml(c) + barsHtml(c) + srvHtml(rec) + basisHtml(c) + limitsHtml();  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — kpiHtml·barsHtml 등 내부 함수가 정적 템플릿·숫자로 만든 문자열
    if (orgEl) { orgEl.value = state.org; }
    if (ownerEl) { ownerEl.value = state.owner; }
  }

  function setSize(id) {
    state.size = id;
    Array.prototype.forEach.call(sizesEl.querySelectorAll(".sim-size"), function (b) {
      var on = b.getAttribute("data-size") === id;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    render();
  }

  function setN(v, fromInput) {
    v = parseInt(v, 10);
    if (!isFinite(v) || v < 1) { v = 1; }
    if (v > MAX_N) { v = MAX_N; }
    state.n = v;
    if (!fromInput && nEl) { nEl.value = String(v); }
    Array.prototype.forEach.call(chipsEl.querySelectorAll(".sim-chip"), function (b) {
      b.setAttribute("aria-pressed", Number(b.getAttribute("data-n")) === v ? "true" : "false");
    });
    render();
  }

  sizesEl.addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest(".sim-size") : null;
    if (b) { setSize(b.getAttribute("data-size")); }
  });
  sizesEl.addEventListener("keydown", function (ev) {
    var ids = SIZES.map(function (s) { return s.id; });
    var i = ids.indexOf(state.size);
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); setSize(ids[(i + 1) % ids.length]); focusSize(); }
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); setSize(ids[(i + ids.length - 1) % ids.length]); focusSize(); }
  });
  function focusSize() {
    var b = sizesEl.querySelector('.sim-size[data-size="' + state.size + '"]');
    if (b) { b.focus(); }
  }

  chipsEl.addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest(".sim-chip") : null;
    if (b) { setN(b.getAttribute("data-n"), false); }
  });
  if (nEl) {
    nEl.addEventListener("input", function () { setN(nEl.value, true); });
    nEl.addEventListener("change", function () { setN(nEl.value, false); });
  }
  if (orgEl) { orgEl.addEventListener("input", function () { state.org = orgEl.value; }); }
  if (ownerEl) { ownerEl.addEventListener("input", function () { state.owner = ownerEl.value; }); }

  renderSizes();
  renderChips();
  if (nEl) { nEl.value = String(state.n); }
  render();

  /* ───────────────────────── WordprocessingML (Word 2003 XML) ─────────────────────────
     intro-report.js와 같은 표기 규칙을 쓴다 — w:fareast · w:sz-cs · w:b-cs (OOXML의
     w:eastAsia · w:szCs · w:bCs가 아니다). 파일을 공유하지 않고 각자 생성하므로
     한쪽을 고칠 때 이 파일의 값도 같이 본다. */
  var PAGE_W = 11906, PAGE_H = 16838, MARGIN = 1134;
  var CONTENT_W = PAGE_W - MARGIN * 2;
  var FONT_BODY = "Batang";
  var FONT_HEAD = "Malgun Gothic";
  var C_HEAD = "1F4E79";
  var C_MUTED = "595959";

  function xe(s) {
    return String(s == null ? "" : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  }
  function run(text, o) {
    o = o || {};
    var f = o.font || FONT_BODY;
    var rp = ['<w:rFonts w:ascii="' + f + '" w:h-ansi="' + f + '" w:fareast="' + f + '" w:cs="' + f + '"/>'];
    if (o.b) { rp.push("<w:b/><w:b-cs/>"); }
    if (o.i) { rp.push("<w:i/>"); }
    if (o.color) { rp.push('<w:color w:val="' + o.color + '"/>'); }
    var sz = o.sz || 20;
    rp.push('<w:sz w:val="' + sz + '"/><w:sz-cs w:val="' + sz + '"/>');
    if (o.u) { rp.push('<w:u w:val="single"/>'); }
    return "<w:r><w:rPr>" + rp.join("") + "</w:rPr><w:t xml:space=\"preserve\">" + xe(text) + "</w:t></w:r>";
  }
  /* pPr 자식 순서: pStyle → pBdr → shd → spacing → ind → jc */
  function para(content, o) {
    o = o || {};
    var pp = [];
    if (o.style) { pp.push('<w:pStyle w:val="' + o.style + '"/>'); }
    if (o.rule) {
      pp.push('<w:pBdr><w:bottom w:val="single" w:sz="' + (o.ruleSz || 6) + '" w:space="1" w:color="' +
        (o.ruleColor || C_HEAD) + '"/></w:pBdr>');
    }
    if (o.shade) { pp.push('<w:shd w:val="clear" w:color="auto" w:fill="' + o.shade + '"/>'); }
    pp.push('<w:spacing w:before="' + (o.before == null ? 0 : o.before) + '" w:after="' +
      (o.after == null ? 60 : o.after) + '" w:line="' + (o.line || 270) + '" w:lineRule="auto"/>');
    pp.push('<w:ind w:left="' + (o.indent || 0) + '" w:right="' + (o.indentRight || 0) +
      '" w:first-line="' + (o.firstLine || 0) + '"/>');
    if (o.align) { pp.push('<w:jc w:val="' + o.align + '"/>'); }
    var body = Array.isArray(content) ? content.join("") : run(content, {
      sz: o.sz || o.size || 20, b: o.b, i: o.i, color: o.color, font: o.font, u: o.u
    });
    return "<w:p><w:pPr>" + pp.join("") + "</w:pPr>" + body + "</w:p>";
  }
  function table(cols, rows, o) {
    o = o || {};
    var total = cols.reduce(function (a, c) { return a + c; }, 0);
    var out = ["<w:tbl>"];
    out.push('<w:tblPr><w:tblW w:w="' + total + '" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>' +
      ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) {
        return "<w:" + s + ' w:val="single" w:sz="' + (o.sz || 4) + '" w:space="0" w:color="' +
          (o.color || "808080") + '"/>';
      }).join("") + '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>');
    out.push("<w:tblGrid>" + cols.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>");
    rows.forEach(function (row, ri) {
      var isHead = ri === 0 && o.head !== false;
      out.push("<w:tr><w:trPr><w:cantSplit/>" +
        (o.rowHeight && !isHead ? '<w:trHeight w:val="' + o.rowHeight + '" w:hRule="atLeast"/>' : "") +
        (isHead ? "<w:tblHeader/>" : "") + "</w:trPr>");
      row.forEach(function (cell, ci) {
        var c = (typeof cell === "string" || typeof cell === "number") ? { t: cell } : cell;
        var shade = c.shade || (isHead ? (o.headShade || "EDF1F6") : null);
        var tcPr = '<w:tcPr><w:tcW w:w="' + cols[ci] + '" w:type="dxa"/>';
        if (shade) { tcPr += '<w:shd w:val="clear" w:color="auto" w:fill="' + shade + '"/>'; }
        tcPr += '<w:tcMar><w:top w:w="60" w:type="dxa"/><w:left w:w="90" w:type="dxa"/>' +
          '<w:bottom w:w="60" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar>' +
          '<w:vAlign w:val="' + (c.valign || "center") + '"/></w:tcPr>';
        var ps;
        if (c.ps) { ps = c.ps; } else {
          ps = String(c.t == null ? "" : c.t).split("\n").map(function (ln) {
            return para(ln, {
              size: c.sz || 17,
              b: c.b != null ? c.b : isHead,
              align: c.align || "left",
              font: c.font || (isHead ? FONT_HEAD : FONT_BODY),
              color: c.color || (isHead ? C_HEAD : null),
              before: 10, after: 10, line: 240
            });
          }).join("");
        }
        out.push("<w:tc>" + tcPr + ps + "</w:tc>");
      });
      out.push("</w:tr>");
    });
    out.push("</w:tbl>");
    out.push(para("", { before: 0, after: 40, line: 200 }));
    return out.join("");
  }
  function sectPr() {
    return '<w:sectPr><w:pgSz w:w="' + PAGE_W + '" w:h="' + PAGE_H + '"/>' +
      '<w:pgMar w:top="' + MARGIN + '" w:right="' + MARGIN + '" w:bottom="' + MARGIN +
      '" w:left="' + MARGIN + '" w:header="720" w:footer="720" w:gutter="0"/>' +
      '<w:cols w:space="720"/><w:docGrid w:linePitch="312"/></w:sectPr>';
  }
  function docShell(title, subject, author, bodyXml, stamp) {
    var styles =
      '<w:styles><w:style w:type="paragraph" w:default="on" w:styleId="Normal"><w:name w:val="Normal"/>' +
      '<w:pPr><w:spacing w:line="270" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:rFonts w:ascii="' + FONT_BODY + '" w:h-ansi="' + FONT_BODY + '" w:fareast="' + FONT_BODY +
      '" w:cs="' + FONT_BODY + '"/><w:sz w:val="20"/><w:sz-cs w:val="20"/></w:rPr></w:style></w:styles>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<?mso-application progid="Word.Document"?>' +
      '<w:wordDocument xmlns:w="http://schemas.microsoft.com/office/word/2003/wordml" ' +
      'xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:v="urn:schemas-microsoft-com:vml" ' +
      'xmlns:w10="urn:schemas-microsoft-com:office:word">' +
      '<o:DocumentProperties><o:Title>' + xe(title) + "</o:Title><o:Subject>" + xe(subject) +
      "</o:Subject><o:Author>" + xe(author) + "</o:Author><o:Created>" + (stamp || "") +
      "</o:Created></o:DocumentProperties>" +
      '<w:fonts><w:defaultFonts w:ascii="' + FONT_BODY + '" w:h-ansi="' + FONT_BODY +
      '" w:fareast="' + FONT_BODY + '" w:cs="' + FONT_BODY + '"/></w:fonts>' + styles +
      '<w:docPr><w:view w:val="print"/><w:zoom w:percent="100"/></w:docPr>' +
      "<w:body>" + bodyXml + sectPr() + "</w:body></w:wordDocument>";
  }

  /* ───────────────────────── 보안 심의 체크리스트 항목 ───────────────────────── */
  var SECURITY = [
    { group: "A. 전송·보관", items: [
      ["외부 전송 범위", "검색어·문서 ID 등 질의 값만 보내는지, 기록물 원문·대장 파일을 첨부해 보내지 않는지"],
      ["전송 구간 암호화", "연결하는 MCP 엔드포인트가 모두 HTTPS인지(주소 3개)"],
      ["문서 생성 위치", "이 문서와 설정 파일이 브라우저 로컬에서 만들어지는지(생성 중 외부 전송 0건)"],
      ["저장 위치", "내려받은 문서·설정 파일의 저장 경로와 공유 드라이브 반입 규정"],
      ["대화 로그", "클라이언트 대화·도구 호출 기록의 보관 기간과 삭제 절차"],
      ["국외 이전", "서버 운영 지역과 개인정보 국외 이전 고지·동의 필요 여부"]
    ] },
    { group: "B. 계정·권한", items: [
      ["인증 정보", "공개 서버에 기관 계정·비밀번호·API 키를 보내지 않는지"],
      ["도구 권한", "도구 전부가 읽기 전용(readOnlyHint)인지 tools/list 응답으로 확인"],
      ["쓰기·삭제", "기록물 시스템·대장에 쓰기·삭제·변경 권한이 없는지"],
      ["클라이언트 설치", "Claude Code·Claude Desktop 등 설치·실행 권한과 버전 관리"],
      ["담당자 지정", "도구 사용 승인자·책임자와 대체 담당자 지정"]
    ] },
    { group: "C. 망·설치", items: [
      ["아웃바운드 허용", "세 서버 도메인의 443 아웃바운드 허용 여부(방화벽·프록시 정책)"],
      ["망 분리", "업무망·인터넷망 분리 환경에서 어느 망에서 쓰는지"],
      ["프록시·TLS 검사", "프록시 경유 규정과 TLS 검사 장비가 응답을 가로채지 않는지"],
      ["오프라인 대안", "외부 차단 시 로컬 설치·반입 절차(가이드의 오프라인 설치)"]
    ] },
    { group: "D. 개인정보", items: [
      ["개인정보 입력", "질의에 주민등록번호·연락처·주소를 넣지 않는 절차와 안내"],
      ["마스킹", "대장·목록을 반출할 때 가명·부분 마스킹 규칙"],
      ["민감·비공개 기록", "비공개·부분공개 기록의 질의 제한과 승인 절차"],
      ["목적 외 이용", "검색 결과를 도입 목적 밖으로 활용하지 않는다는 내부 합의"]
    ] },
    { group: "E. 산출물·저작권", items: [
      ["출처 표기", "인용·게재 시 소장처·식별자·라이선스(공공누리 유형) 표기"],
      ["권리 등급", "공개 제한(C·D) 기록을 게재·배포에서 빼는 규칙"],
      ["AI 보조 표시", "추정·요약 결과에 'AI 보조·사람 검수' 표시를 남기는지"],
      ["원문 보존", "원문을 덮어쓰지 않고 사본에만 주석·후보를 다는지"]
    ] },
    { group: "F. 운영·검수", items: [
      ["시범 운영", "기간·대상 업무·표본 건수(예: 4주·20건) 설정"],
      ["재현성", "같은 질의를 다시 넣어 같은 결과가 나오는지 확인·기록"],
      ["오류 처리", "미확인·차단 응답을 '미확인'으로 남기고 사람이 확인하는 절차"],
      ["변경 관리", "도구 수·서버 주소가 바뀌면 이 문서를 개정하는지"],
      ["교육", "담당자의 도구 사용·개인정보 교육 이수"],
      ["효과 재측정", "시범 운영 뒤 건당 시간을 실측해 2장 수치를 교체하는지"]
    ] }
  ];
  var SEC_COUNT = SECURITY.reduce(function (n, g) { return n + g.items.length; }, 0);

  /* ───────────────────────── 문서 조립 ───────────────────────── */
  function buildDoc() {
    var s = sizeById(state.size);
    var c = calc(s, state.n);
    var rec = recommend(s, state.n);
    var t = kstParts();
    var org = (state.org || "").trim();
    var owner = (state.owner || "").trim();
    var orgShown = org || "________________";
    var ownerShown = owner || "________________";
    var svs = rec.ids.map(function (id) { return SERV[id]; });
    var totalTools = svs.reduce(function (n, m) { return n + m.tools; }, 0);
    var domains = svs.map(function (m) { return m.url.replace(/^https:\/\//, "").replace(/\/api\/mcp.*$/, ""); });
    var b = [];

    /* English summary — 영문 화면에서 내려받았을 때 국제 독자를 위해 맨 앞에 붙인다 */
    if (isEn()) {
      b.push(para("English summary", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 180, after: 90, line: 250 }));
      b.push(para("This document was generated in the browser by the Korea Archive AI Marketplace adoption simulator. " +
        "It compares working time before and after adopting read-only remote MCP servers for records retrieval and classification. " +
        "The sections below are written in Korean, the filing language of Korean public institutions.", { size: 20, after: 100, line: 300 }));
      b.push(table([2600, CONTENT_W - 2600], [
        ["Institution", orgShown],
        ["Contact", ownerShown],
        ["Institution size", s.en_name + " (" + s.en_sub + ")"],
        ["Monthly volume", num(state.n) + " records (retrieval and classification)"],
        ["Time per record", c.mq + " min manual to " + c.aq + " min with tools (" + c.per + " min saved, " + f1(c.rate * 100) + "%)"],
        ["Net saving", hm(c.netMonth) + " h a month, " + hm(c.year) + " h a year (year 1: " + hm(c.first) + " h)"],
        ["Full-time equivalent", f2(c.fte) + " people (based on " + num(FTE_HOURS) + " h a year)"],
        ["Recommended servers", svs.map(function (m) { return m.name + " (" + m.tools + ")"; }).join(", ")],
        ["Security checklist", SEC_COUNT + " items in section 6, each with an accept / improve / not applicable box"]
      ], { head: true }));
      b.push(para("Principles: all tools are read-only; no institutional account, password or API key is sent to the servers; " +
        "this document and the configuration files are produced inside the browser (0 bytes sent externally); " +
        "disposal, disclosure and appraisal decisions remain with the responsible officer; " +
        "the minutes per record are assumptions to be replaced with a measured sample after a 4-8 week pilot.",
        { size: 19, after: 120, line: 290 }));
      b.push(para("", { rule: true, ruleSz: 8, after: 160, line: 200 }));
    }


    /* 머리 */
    b.push(para("문서번호: ________-효과심의-____-___          작성일: " + t.dot,
      { size: 16, color: C_MUTED, align: "right", after: 120, line: 240 }));
    b.push(para("기록관리 AI(MCP) 도입 효과·보안 심의 체크리스트",
      { size: 34, b: true, font: FONT_HEAD, color: "111111", align: "center", before: 60, after: 60, line: 260 }));
    b.push(para("— " + s.name + " · 월 " + num(state.n) + "건 조회·분류 기준 —",
      { size: 21, color: C_MUTED, align: "center", after: 180, line: 240 }));
    b.push(para("", { rule: true, ruleSz: 12, after: 160, line: 200 }));

    b.push(table([1700, CONTENT_W - 1700], [
      ["기 관 명", orgShown],
      ["담 당 자", ownerShown],
      ["기관 규모", s.name + " (" + s.sub + ")"],
      ["월 처리 건수", num(state.n) + "건(기록물 조회·분류 기준)"],
      ["산출 기준일", t.dot + " — 서버 주소·도구 수는 이 날짜의 실서버 응답 기준"]
    ], { head: false, color: "BFBFBF", sz: 4 }));

    /* 1. 효과 요약 */
    b.push(para("1. 효과 요약", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 180, after: 90, line: 250 }));
    b.push(para("이 문서는 " + orgShown + "의 월 처리 건수 " + num(state.n) + "건과 기관 규모(" + s.name +
      ")를 입력해 계산한 도입 전·후 업무시간 비교다. 수작업 " + c.mq + "분이 걸리던 한 건이 도구를 붙인 뒤 " +
      c.aq + "분이 되는 것으로 보고, 월 고정 운영 시간(" + s.overhead + "시간)과 첫해 학습 시간(" + s.learn +
      "시간)을 빼서 순절감을 계산했다. 건당 시간은 실측값이 아니라 2.1의 단계별 가정값이다.",
      { size: 20, after: 90, line: 300 }));

    b.push(table([3200, CONTENT_W - 3200], [
      ["항목", "값 · 산출"],
      ["건당 소요 — 수작업", c.mq + "분 (조회 " + s.q[0] + "분 + 분류 " + s.c[0] + "분)"],
      ["건당 소요 — 도구 사용 후", c.aq + "분 (조회 " + s.q[1] + "분 + 분류 " + s.c[1] + "분, 사람 검수 포함)"],
      ["건당 절감", c.per + "분 (" + f1(c.rate * 100) + "%)"],
      ["월 절감 — 고정 운영 전", hm(c.gMonth) + "시간 (" + num(state.n) + "건 × " + c.per + "분 ÷ 60)"],
      ["월 고정 운영", s.overhead + ".0시간 (프롬프트·서버 점검·결과 정리)"],
      ["월 순절감", { t: hm(c.netMonth) + "시간 (근무 " + f1(c.days) + "일분)", b: true, shade: "F4F6F9" }],
      ["연간 순절감", { t: hm(c.year) + "시간", b: true, shade: "F4F6F9" }],
      ["1년차 순절감", hm(c.first) + "시간 (연간 − 학습 " + s.learn + "시간)"],
      ["근무시간 환산", f2(c.fte) + "명 (연 " + num(FTE_HOURS) + "시간 기준)"],
      ["연간 비교", "수작업 " + hm(c.manualYear) + "시간 → 도구 사용 후 " + hm(c.aiYear) + "시간"]
    ], { head: true }));

    /* 2. 산출 근거 */
    b.push(para("2. 산출 근거", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    b.push(para("2.1 단계별 소요 시간 — " + s.name + " 가정", { size: 20, b: true, font: FONT_HEAD, color: "333333", before: 60, after: 70, line: 250 }));
    b.push(table([2500, 1400, 1400, 4338], [
      ["단계", "수작업", "도구 사용 후", "무엇이 줄어드나"],
      ["조회\n(기록 찾기·소장처·권리 확인)", s.q[0] + "분", s.q[1] + "분",
        "채널별로 들어가던 검색을 43채널 통합검색 한 번으로 줄인다. 사람은 질의 작성과 출처·식별자 대조를 한다."],
      ["분류\n(주제·기능 분류·보존기간 근거)", s.c[0] + "분", s.c[1] + "분",
        "기준표·법령 조문을 도구가 함께 제시한다. 사람은 항목 판단과 수정을 한다."],
      [{ t: "합계", b: true, shade: "F4F6F9" }, { t: c.mq + "분", b: true, shade: "F4F6F9" },
        { t: c.aq + "분", b: true, shade: "F4F6F9" },
        { t: "건당 " + c.per + "분 절감 (" + f1(c.rate * 100) + "%)", shade: "F4F6F9" }]
    ], { head: true }));
    b.push(para("※ 도구 사용 후 시간에는 사람이 하는 검수(결과 대조·출처 확인·수정)가 들어 있다. 도구 응답을 기다린 시간은 계상하지 않았다.",
      { size: 16, color: C_MUTED, after: 60, line: 240 }));

    b.push(para("2.2 계산식", { size: 20, b: true, font: FONT_HEAD, color: "333333", before: 160, after: 70, line: 250 }));
    [
      "월 절감(시간) = 월 처리 건수 × 건당 절감(분) ÷ 60 − 월 고정 운영(시간)",
      "연간 절감(시간) = 월 순절감 × 12",
      "1년차 순절감(시간) = 연간 절감 − 도입 학습(시간)",
      "근무시간 환산(명) = 연간 절감 ÷ " + num(FTE_HOURS) + "시간"
    ].forEach(function (f, i) {
      b.push(para([run((i + 1) + ". ", { sz: 20, b: true }), run(f, { sz: 19 })],
        { indent: 240, firstLine: -240, after: 40, line: 280 }));
    });

    b.push(para("2.3 규모별 계수와 이 문서의 적용값", { size: 20, b: true, font: FONT_HEAD, color: "333333", before: 160, after: 70, line: 250 }));
    var sizeRows = [["규모", "조회 수작업", "조회 도구", "분류 수작업", "분류 도구", "절감/건", "월 고정", "학습"]];
    SIZES.forEach(function (sz) {
      var on = sz.id === s.id;
      var per = (sz.q[0] + sz.c[0]) - (sz.q[1] + sz.c[1]);
      sizeRows.push([
        { t: sz.name, b: on, shade: on ? "EAF0F7" : null },
        { t: sz.q[0] + "분", align: "center", shade: on ? "EAF0F7" : null },
        { t: sz.q[1] + "분", align: "center", shade: on ? "EAF0F7" : null },
        { t: sz.c[0] + "분", align: "center", shade: on ? "EAF0F7" : null },
        { t: sz.c[1] + "분", align: "center", shade: on ? "EAF0F7" : null },
        { t: per + "분", align: "center", shade: on ? "EAF0F7" : null },
        { t: sz.overhead + "시간", align: "center", shade: on ? "EAF0F7" : null },
        { t: sz.learn + "시간", align: "center", shade: on ? "EAF0F7" : null }
      ]);
    });
    b.push(table([2000, 1000, 1000, 1000, 1000, 1050, 1300, 1288], sizeRows, { head: true }));
    b.push(para("※ 음영이 이 문서에 적용한 행이다. 단계별 분은 기관 실측(스톱워치 20건 표본)으로 바꿔 다시 계산하는 것이 바람직하다.",
      { size: 16, color: C_MUTED, after: 60, line: 240 }));

    /* 3. 추천 조합 */
    b.push(para("3. 추천 MCP 서버 조합", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    b.push(para("입력한 규모와 건수에 맞춘 조합이다. " + s.name + "에는 서버 " + svs.length + "개·도구 " +
      totalTools + "종을 권한다.", { size: 20, after: 80, line: 300 }));
    var srvRows = [["서버", "엔드포인트", "도구", "역할"]];
    svs.forEach(function (m) {
      srvRows.push([
        { t: m.name, font: "Courier New", sz: 15, b: true },
        { t: m.url, font: "Courier New", sz: 13, color: "444444" },
        { t: m.tools + "종", align: "center" },
        m.role
      ]);
    });
    srvRows.push([{ t: "합계", b: true, align: "center", shade: "F4F6F9" }, { t: "", shade: "F4F6F9" },
      { t: totalTools + "종", b: true, align: "center", shade: "F4F6F9" },
      { t: rec.ids.length + "개 서버", shade: "F4F6F9" }]);
    b.push(table([1750, 3500, 800, 3588], srvRows, { head: true }));
    b.push(para("선정 이유 — " + s.why + (rec.extra ? " " + rec.extra : ""), { size: 19, after: 70, line: 285 }));
    b.push(para("모든 도구는 조회·판정·계산만 수행하는 읽기 전용이고, 인증 없이 공개된 HTTPS 엔드포인트다. 기관 계정이나 API 키를 서버로 보내지 않는다.",
      { size: 19, after: 70, line: 285 }));

    /* 4. 사람이 계속 하는 일 */
    b.push(para("4. 도구를 붙여도 사람이 하는 일", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    b.push(para("아래 시간은 위 절감에 넣지 않았다. 도구는 근거와 후보만 대고, 결정은 사람이 한다.",
      { size: 19, color: C_MUTED, after: 70, line: 280 }));
    [
      "처분·공개·평가심의 결정과 결재 — 법적 효과가 있는 판단",
      "고문서 판독의 확정 — 도구는 후보·근거·신뢰도까지만 제시",
      "기관 내규에 따른 예외 처리와 이해관계자 협의",
      "산출물의 최종 검수(출처·식별자·권리 등급 대조)"
    ].forEach(function (txt, i) {
      b.push(para([run("· ", { sz: 20, b: true }), run(txt, { sz: 19 })],
        { indent: 200, firstLine: -200, after: 40, line: 280 }));
    });

    /* 5. 한계와 재측정 */
    b.push(para("5. 한계와 재측정", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    [
      "이 문서의 숫자는 실측이 아니라 가정값이다. 건당 시간은 기관의 업무 분포·기록물 성격·망 환경·숙련도에 따라 달라진다.",
      "조회·분류만 계산했다. 결재·이관·처분 심의·교육·회의 시간은 넣지 않았다.",
      "도구 응답 대기·재시도·차단 뒤 기다린 시간은 빼지 않았다. 실제 절감은 그만큼 줄어든다.",
      "같은 인력이 같은 업무를 반복할 때만 선형으로 늘어난다. 인력 감축 계산서가 아니며, 남는 시간은 검수·심화 업무에 쓴다는 전제다.",
      "4~8주 시범 운영에서 건당 시간을 실측(20건 표본·도구 호출 로그)해 2장 표를 교체하고 이 문서를 개정한다."
    ].forEach(function (txt, i) {
      b.push(para([run((i + 1) + ". ", { sz: 20, b: true }), run(txt, { sz: 19 })],
        { indent: 240, firstLine: -240, after: 50, line: 285 }));
    });

    /* 6. 보안 심의 체크리스트 */
    b.push(para("6. 보안 심의 체크리스트", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 220, after: 90, line: 250 }));
    b.push(para("도입 전에 " + SEC_COUNT + "개 항목을 확인하고, 판정란의 ☐를 ☑로 바꿔 결재에 붙인다. '보완'이 있으면 보완 조치와 기한을 7장 의견에 적는다.",
      { size: 20, after: 90, line: 300 }));
    SECURITY.forEach(function (g) {
      b.push(para(g.group, { size: 20, b: true, font: FONT_HEAD, color: "222222", before: 150, after: 50, line: 250 }));
      var rows = [["확인 항목", "확인할 내용", "판정"]];
      g.items.forEach(function (it) {
        rows.push([
          { t: it[0], b: true },
          it[1],
          { t: "☐ 적합\n☐ 보완\n☐ 해당없음", sz: 16, align: "center" }
        ]);
      });
      b.push(table([2700, 4738, 2200], rows, { head: true }));
    });
    b.push(para("※ 연결 도메인 " + domains.length + "개 — " + domains.join(", ") + ". 차단·프록시 정책은 6장 C절 판정란에 결과를 적는다.",
      { size: 16, color: C_MUTED, after: 60, line: 240 }));

    /* 7. 의견·결재 */
    b.push(para("7. 검토 의견 및 결재", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 220, after: 90, line: 250 }));
    b.push(para("검토 의견 (보완 항목·조치 기한·시범 운영 계획)", { size: 19, b: true, font: FONT_HEAD, before: 40, after: 80, line: 250 }));
    for (var i = 0; i < 4; i += 1) {
      b.push(para("", { rule: true, ruleColor: "A6A6A6", ruleSz: 4, after: 240, line: 260 }));
    }
    b.push(para("위와 같이 검토합니다.", { size: 20, align: "center", before: 120, after: 60, line: 280 }));
    b.push(para(t.dot, { size: 20, align: "center", after: 40, line: 280 }));
    b.push(para(orgShown + " 기록관리 담당 " + ownerShown, { size: 20, align: "center", after: 160, line: 280 }));
    var third = Math.floor(CONTENT_W / 3);
    b.push(table([third, third, CONTENT_W - third * 2], [
      [{ t: "담당", align: "center", b: true, shade: "F2F4F7" },
        { t: "팀장", align: "center", b: true, shade: "F2F4F7" },
        { t: "부서장(기관장)", align: "center", b: true, shade: "F2F4F7" }],
      [{ t: "\n\n(서명 또는 인)", align: "center", sz: 16, color: "808080" },
        { t: "\n\n(서명 또는 인)", align: "center", sz: 16, color: "808080" },
        { t: "\n\n(서명 또는 인)", align: "center", sz: 16, color: "808080" }]
    ], { head: true, rowHeight: 1000 }));

    /* 꼬리말 */
    b.push(para("※ 이 문서는 기록관리 AI 마켓플레이스(#savings)의 효과 시뮬레이터가 브라우저 안에서만 만들었다(외부 전송 0건). " +
      "형식: WordprocessingML(Word 2003 XML) · A4 · UTF-8 BOM. 계산에 쓴 건당 시간은 가정값이며 실측으로 대체해야 한다. " +
      "원본: https://changgi.github.io/korea-archive-marketplace/#savings",
      { size: 14, color: "808080", before: 160, after: 0, line: 230 }));

    return docShell("기록관리 AI(MCP) 도입 효과·보안 심의 체크리스트 (" + s.name + ")",
      s.name + " · 월 " + num(state.n) + "건 · 연간 " + hm(c.year) + "시간 절감 추정",
      "기록관리 AI 마켓플레이스", b.join(""), t.iso + "T00:00:00Z");
  }

  function fileName() {
    var t = kstParts();
    if (isEn()) { return "adoption-effect-security-review_" + (sizeById(state.size).en_short || "mid") + "_" + t.iso + ".doc"; }
    return "기록관리AI_도입효과_보안심의_" + sizeById(state.size).short + "_" + t.iso + ".doc";
  }

  /* ── 다른 모듈(도입 패키지 .zip)이 현재 입력값 그대로 문서를 만들도록 공개 ── */
  window.KAM_SAVINGS = {
    build: function () { return buildDoc(); },
    fileName: function () { return fileName(); },
    state: function () { return { size: state.size, n: state.n, org: state.org, owner: state.owner }; },
    numbers: function () {
      var s = sizeById(state.size);
      var c = calc(s, state.n);
      var rec = recommend(s, state.n);
      return {
        sizeId: s.id, sizeName: s.name, sizeSub: s.sub, sizeEn: s.en_name, sizeEnSub: s.en_sub,
        n: state.n, org: state.org, owner: state.owner,
        mq: c.mq, aq: c.aq, per: c.per, rate: c.rate, year: c.year, first: c.first, netMonth: c.netMonth,
        days: c.days, fte: c.fte, manualYear: c.manualYear, aiYear: c.aiYear, overhead: s.overhead, learn: s.learn,
        gMonth: c.gMonth, q: s.q.slice(), c: s.c.slice(),
        servers: rec.ids.map(function (id) { return { id: id, name: SERV[id].name, url: SERV[id].url, tools: SERV[id].tools, role: SERV[id].role, sub: SERV[id].sub, subEn: SERV[id].sub_en }; }),
        securityCount: SEC_COUNT
      };
    },
    /* A4 1장 브리핑(brief.js)이 점검표 구성을 그대로 인용할 수 있게 연다 */
    security: function () {
      return {
        count: SEC_COUNT,
        groups: SECURITY.map(function (g) { return { name: g.group, n: g.items.length }; })
      };
    },
    fmt: { hm: hm, f1: f1, f2: f2, num: num }
  };

  if (dlBtn) {
    dlBtn.addEventListener("click", function () {
      var xml = buildDoc();
      var name = fileName();
      var blob = new Blob(["\uFEFF" + xml], { type: "application/msword" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      if (statusEl) {
        statusEl.innerHTML = "저장했습니다 · <b>" + esc(name) + "</b> (" + Math.round(blob.size / 1024) +  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
          "KB) · 외부 전송 0건 · ☐ " + (SEC_COUNT * 3) + "개 판정란" +
          (state.org.trim() ? "" : " · 기관명을 비워 두어 머리와 결재란에 빈칸으로 들어갔습니다");
      }
    });
  }
})();
