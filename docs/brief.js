/* 기록관리 AI 마켓플레이스 — 「Claude 기록관리 플러그인 도입·절감 요약 브리핑(.doc)」
   ─ A4 1장 · 결재·품의에 그대로 붙이는 요약본. 도입 절감 시뮬레이터(#savings)의
     현재 입력값과 보안 심의 점검표(29항목) 구성을 그대로 옮겨 만든다.
   ─ 형식: HTML(Word .doc) — UTF-8 BOM · @page A4 · Word/한글에서 열리고, Chromium A4 인쇄에서 1쪽.
     WordprocessingML(다른 문서)과 달리 브라우저 인쇄 실측이 가능해 1쪽 검증을 이 형식으로 한다.
   ─ 생성은 이 브라우저 안에서만. 외부 전송 0바이트. */
(function () {
  "use strict";

  function isEn() { return !!(window.KAM_I18N && window.KAM_I18N.isEn && window.KAM_I18N.isEn()); }
  function T(ko, en) { return isEn() ? en : ko; }
  /* 문서 폰트 스택 — 영문 브리핑에 한국어 폰트명이 남지 않도록 생성 시점 언어를 따른다 */
  function fontBody() {
    return isEn()
      ? "'Segoe UI','Calibri',Arial,sans-serif"
      : '"맑은 고딕","Malgun Gothic","돋움",Dotum,"Apple SD Gothic Neo",sans-serif';
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function kst() {
    var now = new Date();
    function p2(v) { var n = Number(v) || 0; return (n < 10 ? "0" : "") + n; }
    try {
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(now);
      var o = {};
      parts.forEach(function (x) { o[x.type] = x.value; });
      return {
        iso: o.year + "-" + o.month + "-" + o.day,
        dot: o.year + ". " + o.month + ". " + o.day + ".",
        hm: p2(o.hour) + ":" + p2(o.minute)
      };
    } catch (e) {
      return {
        iso: now.getFullYear() + "-" + p2(now.getMonth() + 1) + "-" + p2(now.getDate()),
        dot: now.getFullYear() + ". " + p2(now.getMonth() + 1) + ". " + p2(now.getDate()) + ".",
        hm: p2(now.getHours()) + ":" + p2(now.getMinutes())
      };
    }
  }

  /* ── 자료: 시뮬레이터 입력값 + 보안 점검표 구성 ── */
  function data() {
    var S = window.KAM_SAVINGS && window.KAM_SAVINGS.numbers ? window.KAM_SAVINGS.numbers() : null;
    if (!S) { return null; }
    var F = window.KAM_SAVINGS.fmt || {};
    var sec = window.KAM_SAVINGS.security ? window.KAM_SAVINGS.security() : { count: 29, groups: [] };
    var tools = window.KAM_TOOLS && window.KAM_TOOLS.list ? window.KAM_TOOLS.list : [];
    return {
      n: S, f: F, sec: sec,
      tools: tools.length || 45,
      servers: S.servers || [],
      org: (S.org || "").trim(),
      owner: (S.owner || "").trim(),
      stamp: kst()
    };
  }

  var SS =
    "@page{size:A4;margin:11mm 13mm 9mm}" +
    "@page WordSection1{size:21.0cm 29.7cm;margin:11mm 13mm 9mm 13mm}" +
    "div.WordSection1{page:WordSection1}" +
    "html,body{margin:0;padding:0}" +
    "body{font-family:__FFB__;font-size:8.3pt;color:#15181c;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
    ".docno{font-size:7.4pt;color:#555c66;text-align:right;margin:0 0 1mm}" +
    "h1{font-size:14.2pt;line-height:1.15;margin:0 0 .9mm;letter-spacing:-.4px}" +
    ".sub{font-size:8pt;color:#3f4650;margin:0 0 1.1mm;line-height:1.45}" +
    ".sub b{color:#15181c}" +
    ".src{font-size:7.3pt;color:#5a616b;margin:0 0 1.3mm;line-height:1.42}" +
    "h2{font-size:9.1pt;margin:1.55mm 0 .7mm;padding-bottom:.5mm;border-bottom:.9px solid #2c333c}" +
    "h2 em{font-style:normal;font-weight:600;font-size:7.4pt;color:#5a616b;margin-left:1.6mm}" +
    "p{margin:.6mm 0}" +
    "table{border-collapse:collapse;width:100%;font-size:7.7pt;margin:0 0 .9mm;table-layout:fixed;page-break-inside:avoid}" +
    "th,td{border:.7px solid #9aa1ab;padding:.7mm 1.5mm;vertical-align:middle;text-align:left;word-break:keep-all;line-height:1.4}" +
    "th{background:#eef2f7;font-weight:700;color:#1d2530}" +
    "td.k{background:#f7f8fa;font-weight:700;width:26%;color:#1d2530}" +
    "td.c,.tac{text-align:center}" +
    ".kpi td{text-align:center;padding:.85mm .6mm;border-color:#c3c9d1}" +
    ".kpi b{display:block;font-size:11.8pt;line-height:1.2;letter-spacing:-.3px}" +
    ".kpi span{display:block;font-size:7pt;color:#4d5460;margin-top:.3mm;line-height:1.3}" +
    ".kpi td.hot{background:#f2f6fa}" +
    "td.sum{background:#eef2f7;font-weight:700;color:#15181c}" +
    ".mono{font-family:Consolas,\"Courier New\",monospace;font-size:7.1pt;color:#2a313a;word-break:break-all}" +
    ".mono .i{font-family:Consolas,\"Courier New\",monospace;font-size:6.8pt;white-space:nowrap;color:#1d2530}" +
    ".grp td{text-align:center;font-size:7.5pt;padding:.8mm .5mm}" +
    ".grp b{display:inline;font-size:8pt;margin-right:1.2mm}" +
    "ul{margin:.3mm 0 .3mm;padding-left:4.1mm}" +
    "li{margin:.2mm 0;line-height:1.38}" +
    "ol{margin:.3mm 0 .3mm;padding-left:4.6mm}" +
    "li b{color:#15181c}" +
    ".sign td{height:7.8mm;vertical-align:top;padding:1mm 1.4mm}" +
    ".sign span{font-size:7.4pt;color:#5a616b}" +
    ".signhead td{background:#eef2f7;text-align:center;font-weight:700;height:auto;padding:.8mm}" +
    ".who{text-align:right;font-size:8pt;margin:.9mm 0 0}" +
    ".foot{margin-top:.9mm;padding-top:.6mm;border-top:.7px solid #b3b9c2;font-size:6.8pt;color:#5a616b;line-height:1.4}" +
    ".warn{background:#fdf8ee;border:.7px solid #e6d6b4;padding:1mm 1.6mm;font-size:7.7pt;color:#5b4413;line-height:1.45}";

  function shell(title, bodyHtml, meta) {
    return "<!DOCTYPE html>" +
      "<html xmlns:o=\"urn:schemas-microsoft-com:office:office\" xmlns:w=\"urn:schemas-microsoft-com:office:word\" xmlns=\"http://www.w3.org/TR/REC-html40\"><head>" +
      "<meta charset=\"utf-8\">" +
      "<meta http-equiv=\"Content-Type\" content=\"text/html; charset=utf-8\">" +
      "<meta name=\"ProgId\" content=\"Word.Document\">" +
      "<meta name=\"Generator\" content=\"Korea Archive Marketplace\">" +
      "<title>" + esc(title) + "</title>" +
      "<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->" +
      "<style>" + SS.replace("__FFB__", fontBody()) + "</style></head><body><div class=\"WordSection1\">" + bodyHtml + "</div></body></html>";
  }

  /* ── 한국어 브리핑 ── */
  function buildKo(D) {
    var N = D.n, F = D.f, num = F.num, hm = F.hm, f1 = F.f1, f2 = F.f2;
    var org = D.org || "________________";
    var owner = D.owner || "________________";
    var rate = f1(N.rate * 100);
    var servers = D.servers;
    var totalTools = servers.reduce(function (t, s) { return t + s.tools; }, 0);
    var sec = D.sec;
    var groups = sec.groups || [];

    var b = [];
    b.push("<p class=\"docno\">문서번호: ________-도입-____-___ &nbsp;·&nbsp; 작성일: " + D.stamp.dot + " &nbsp;·&nbsp; 결재·품의용</p>");
    b.push("<h1>Claude 기록관리 플러그인 도입·절감 요약 브리핑</h1>");
    b.push("<p class=\"sub\">대상 <b>" + esc(org) + "</b> · 담당 <b>" + esc(owner) + "</b> · 기준일 <b>" + D.stamp.iso +
      "</b> · 범위 " + servers.length + "개 서버 · 도구 " + totalTools + "종</p>");
    b.push("<p class=\"src\">이 브리핑은 이 페이지의 <b>도입 절감 시뮬레이터</b>에 넣은 값(기관 규모·월 처리 건수)과 <b>보안 심의 점검표 " +
      sec.count + "항목</b>을 그대로 옮겨 만든 1장 요약본입니다. 계산과 문서 생성은 브라우저 안에서 끝났고 외부로 보낸 바이트는 0입니다.</p>");

    b.push("<table class=\"kpi\"><tr>" +
      "<td class=\"hot\"><b>" + hm(N.netMonth) + "시간</b><span>월 순절감</span></td>" +
      "<td><b>" + hm(N.year) + "시간</b><span>연 순절감</span></td>" +
      "<td><b>" + f2(N.fte) + "명</b><span>근무시간 환산(연 1,900시간)</span></td>" +
      "<td><b>" + totalTools + " / " + totalTools + "종</b><span>읽기 전용 도구</span></td>" +
      "</tr></table>");

    b.push("<h2>1. 결론<em>— 도입하면 무엇이 줄고, 무엇이 남는가</em></h2>");
    b.push("<p>월 <b>" + num(N.n) + "건</b>의 기록물 조회·분류를 기준으로, 수작업 <b>" + N.mq + "분</b>이 걸리던 한 건이 도구를 붙이면 <b>" +
      N.aq + "분</b>이 됩니다. 월 " + hm(N.gMonth) + "시간을 아끼고 고정 운영 " + N.overhead + ".0시간을 빼면 순절감은 <b>월 " +
      hm(N.netMonth) + "시간(근무 " + f1(N.days) + "일분)</b>·<b>연 " + hm(N.year) + "시간</b>이고, 1년차는 학습 " + N.learn +
      "시간을 빼 <b>" + hm(N.first) + "시간</b>입니다. 도구는 찾기·대조·근거 제시까지 하고, <b>결과 검수와 결재, 처분·공개·평가 판단은 사람이</b> 합니다.</p>");

    b.push("<h2>2. 절감 산출<em>— 입력값과 계산식</em></h2>");
    b.push("<table><tr><td class=\"k\">입력</td><td>" + esc(N.sizeName) + " (" + esc(N.sizeSub) + ") · 월 " + num(N.n) +
      "건 — 1건 = 기록 1건을 찾아 소장처·권리를 확인하고 주제·기능으로 분류하는 일</td></tr>" +
      "<tr><td class=\"k\">건당 소요</td><td>수작업 <b>" + N.mq + "분</b>(조회 " + N.q[0] + " + 분류 " + N.c[0] +
      ") → 도구 사용 후 <b>" + N.aq + "분</b>(조회 " + N.q[1] + " + 분류 " + N.c[1] +
      ") · <b>" + N.per + "분 절감(" + rate + "%)</b> · 도구 사용 후 시간에는 사람 검수 포함</td></tr>" +
      "<tr><td class=\"k\">월 절감</td><td>" + num(N.n) + "건 × " + N.per + "분 ÷ 60 = <b>" + hm(N.gMonth) + "시간</b> − 고정 운영 " + N.overhead + ".0시간(프롬프트·서버 점검·결과 정리)</td></tr>" +
      "<tr><td class=\"k\">월 순절감</td><td class=\"sum\">" + hm(N.netMonth) + "시간 (근무 " + f1(N.days) + "일분)</td></tr>" +
      "<tr><td class=\"k\">연간 순절감</td><td><b>" + hm(N.year) + "시간</b> (1년차 " + hm(N.first) + "시간 · 학습 " + N.learn + "시간 차감) · 수작업 " + hm(N.manualYear) + " → " + hm(N.aiYear) + "시간</td></tr>" +
      "<tr><td class=\"k\">근무시간 환산</td><td><b>" + f2(N.fte) + "명</b> (연 1,900시간 기준)</td></tr></table>");

    b.push("<h2>3. 도입 구성<em>— 붙이는 것</em></h2>");
    var rows = "<tr><th style=\"width:31%\">서버</th><th class=\"c\" style=\"width:9%\">도구</th><th>맡는 일</th></tr>";
    servers.forEach(function (s) {
      rows += "<tr><td class=\"mono\">" + esc(s.name) + "</td><td class=\"c\">" + s.tools + "종</td><td>" + esc(s.role || s.sub || "") + "</td></tr>";
    });
    rows += "<tr><td class=\"sum\">합계" + (servers.length === 1 ? " (서버 1개)" : " (서버 " + servers.length + "개)") +
      "</td><td class=\"c sum\">" + totalTools + "종</td><td class=\"sum\">모두 읽기 전용 · 인증 없이 공개된 HTTPS</td></tr>";
    b.push("<table>" + rows + "</table>");
    b.push("<p class=\"mono\">설치 — /plugin marketplace add changgi/korea-archive-marketplace &nbsp;→&nbsp; /plugin install korea-archive@korea-archive-marketplace<br>또는 커넥터 주소 " +
      servers.length + "개 등록(설치 없이 웹·스마트폰). 플러그인 무료 · 코드 MIT · 문서 CC BY 4.0.</p>");

    b.push("<h2>4. 보안·개인정보 요약<em>— 점검표 " + sec.count + "항목 중 결재에 필요한 것</em></h2>");
    if (groups.length) {
      var g = "";
      for (var i = 0; i < groups.length; i += 3) {
        g += "<tr class=\"grp\">";
        for (var j = 0; j < 3; j += 1) {
          var x = groups[i + j];
          g += x ? "<td><b>" + esc(x.name.split(" ")[0]) + "</b>" + esc(x.name.replace(/^[A-F]\.\s*/, "")) + " · " + x.n + "항목</td>" : "<td></td>";
        }
        g += "</tr>";
      }
      b.push("<table class=\"grp\">" + g + "</table>");
    }
    b.push("<ul>" +
      "<li><b>전 도구 읽기 전용</b> — " + totalTools + " / " + totalTools + "종 readOnlyHint=true, 쓰기·삭제·변경 권한 없음(2026-12-06 tools/list 실응답 확인).</li>" +
      "<li><b>보내는 것</b> — 검색어·문서 ID 등 질의 값뿐. 기록물 원문·대장 파일·기관 계정·API 키는 보내지 않으며, 연결 " + servers.length + "개 도메인 모두 HTTPS입니다.</li>" +
      "<li><b>만드는 곳</b> — 이 브리핑·설정 파일·점검표·패키지가 모두 브라우저에서 만들어집니다(외부 전송 0B). 남은 " + sec.count + "항목의 판정란은 첨부 점검표에서 ☑로 바꿔 붙입니다.</li>" +
      "</ul>");

    b.push("<h2>5. 한계와 전제<em>— 이 숫자를 그대로 인용할 때</em></h2>");
    b.push("<p class=\"warn\">건당 소요 시간은 기관 실측이 아니라 규모별 <b>가정값</b>입니다. 조회·분류만 계산했고 결재·이관·처분 심의·교육·회의 시간은 넣지 않았습니다. 도구 응답 대기·재시도 시간도 빼지 않았으므로 실제 절감은 그만큼 줄어듭니다. 4~8주 시범 운영에서 <b>20건 표본</b>을 스톱워치로 재어 2장 표를 교체하는 것을 전제로 합니다.</p>");

    b.push("<h2>6. 다음 조치<em>— 결재 후 바로 하는 일</em></h2>");
    b.push("<ol>" +
      "<li><b>시범 운영 4주</b> — 대상 업무(조회·분류)·담당 2명·표본 20건을 정한다.</li>" +
      "<li><b>건당 시간 실측</b> — 스톱워치와 도구 호출 로그로 재어 2장 표를 실측값으로 바꾼다.</li>" +
      "<li><b>보안 점검표 " + sec.count + "항목 판정</b> — 아웃바운드·프록시·개인정보 조항을 기관 규정과 대조한다.</li>" +
      "<li><b>재측정·확대</b> — 결과로 이 브리핑을 개정해 부서 단위로 넓힌다.</li>" +
      "</ol>");

    b.push("<h2>7. 결재</h2>");
    b.push("<p class=\"who\">" + D.stamp.dot + " &nbsp; " + esc(org) + " 기록관리 담당 " + esc(owner) + " &nbsp;(서명 또는 인)</p>");
    b.push("<table class=\"sign\"><tr class=\"signhead\"><td style=\"width:33.4%\">담당</td><td style=\"width:33.3%\">검토(팀장)</td><td style=\"width:33.3%\">결재(부서장)</td></tr>" +
      "<tr><td><span>일자 · 서명</span></td><td><span>일자 · 서명</span></td><td><span>일자 · 서명</span></td></tr></table>");

    b.push("<p class=\"foot\">※ 이 브리핑은 기록관리 AI 마켓플레이스(#savings)의 시뮬레이터가 브라우저 안에서만 만들었습니다(외부 전송 0B) · 원본 https://korea-archive-marketplace.archives.ai.kr/#savings · HTML/UTF-8 BOM · A4 1쪽 · " + D.stamp.iso + " " + D.stamp.hm + " KST</p>");

    return shell("Claude 기록관리 플러그인 도입·절감 요약 브리핑 (" + (D.org || "기관 미지정") + ")", b.join(""), {});
  }

  /* ── English briefing ── */
  function buildEn(D) {
    var N = D.n, F = D.f, num = F.num, hm = F.hm, f1 = F.f1, f2 = F.f2;
    var org = D.org || "________________";
    var owner = D.owner || "________________";
    var rate = f1(N.rate * 100);
    var servers = D.servers;
    var totalTools = servers.reduce(function (t, s) { return t + s.tools; }, 0);
    var sec = D.sec;
    var groups = sec.groups || [];
    var b = [];

    b.push("<p class=\"docno\">Doc. no. ________-ADOPT-____-___ &nbsp;·&nbsp; Date: " + D.stamp.dot + " &nbsp;·&nbsp; For approval</p>");
    b.push("<h1>Claude recordkeeping plugin — adoption and savings briefing</h1>");
    b.push("<p class=\"sub\">For <b>" + esc(org) + "</b> · Contact <b>" + esc(owner) + "</b> · Reference date <b>" + D.stamp.iso +
      "</b> · Scope " + servers.length + " servers · " + totalTools + " tools</p>");
    b.push("<p class=\"src\">This page carries the values entered in the <b>adoption savings simulator</b> (institution size, monthly volume) and the <b>" +
      sec.count + "-item security review checklist</b>; the calculation and the document were produced inside the browser.</p>");

    b.push("<table class=\"kpi\"><tr>" +
      "<td class=\"hot\"><b>" + hm(N.netMonth) + " h</b><span>net saving a month</span></td>" +
      "<td><b>" + hm(N.year) + " h</b><span>net saving a year</span></td>" +
      "<td><b>" + f2(N.fte) + " FTE</b><span>based on 1,900 h a year</span></td>" +
      "<td><b>" + totalTools + " / " + totalTools + "</b><span>read-only tools</span></td>" +
      "</tr></table>");

    b.push("<h2>1. Bottom line<em>— what falls away, what stays with people</em></h2>");
    b.push("<p>At <b>" + num(N.n) + " records a month</b> for retrieval and classification, a record that takes <b>" + N.mq +
      " min</b> by hand takes <b>" + N.aq + " min</b> with the tools. With " + hm(N.gMonth) + " h saved a month less " +
      N.overhead + ".0 h of running cost, the net saving is <b>" + hm(N.netMonth) + " h a month (" + f1(N.days) +
      " working days)</b> and <b>" + hm(N.year) + " h a year</b>; year one gives <b>" + hm(N.first) + " h</b> after " + N.learn +
      " h of learning. Tools find, compare and present evidence; <b>review, approval and every appraisal, disclosure or disposal decision stay with people</b>.</p>");

    b.push("<h2>2. How the saving is calculated<em>— inputs and formula</em></h2>");
    b.push("<table><tr><td class=\"k\">Input</td><td>" + esc(N.sizeEn || N.sizeName) + " (" + esc(N.sizeEnSub || N.sizeSub) + ") · " + num(N.n) +
      " records a month — one record = find an item, confirm its holding archive and rights, classify it</td></tr>" +
      "<tr><td class=\"k\">Time per record</td><td>Manual <b>" + N.mq + " min</b> (retrieval and classification together) → with tools <b>" +
      N.aq + " min</b> · <b>" + N.per + " min saved (" + rate + "%)</b> · the time with tools includes human review</td></tr>" +
      "<tr><td class=\"k\">Monthly saving</td><td>" + num(N.n) + " × " + N.per + " min ÷ 60 = <b>" + hm(N.gMonth) + " h</b> − " + N.overhead + ".0 h fixed running cost (prompts, server checks, tidying results)</td></tr>" +
      "<tr><td class=\"k\">Net monthly saving</td><td class=\"sum\">" + hm(N.netMonth) + " h (" + f1(N.days) + " working days)</td></tr>" +
      "<tr><td class=\"k\">Year · year one</td><td><b>" + hm(N.year) + " h</b> (" + hm(N.first) + " h in year one, after " + N.learn + " h of learning) · " + hm(N.manualYear) + " → " + hm(N.aiYear) + " h</td></tr>" +
      "<tr><td class=\"k\">Full-time equivalent</td><td><b>" + f2(N.fte) + " FTE</b> (1,900 h a year)</td></tr></table>");

    b.push("<h2>3. What gets attached<em>— the stack</em></h2>");
    var rows = "<tr><th style=\"width:31%\">Server</th><th class=\"c\" style=\"width:9%\">Tools</th><th>Role and coverage</th></tr>";
    var ENROLE = { kam: "Discovery, holdings and rights grade", bm: "Retention schedule and transfer checks", at: "Classical documents and lacuna estimates" };
    servers.forEach(function (s) {
      rows += "<tr><td class=\"mono\">" + esc(s.name) + "</td><td class=\"c\">" + s.tools + "</td><td>" +
        esc(ENROLE[s.id] || s.role || "") + (s.subEn || s.sub ? " — " + esc(s.subEn || s.sub) : "") + "</td></tr>";
    });
    rows += "<tr><td class=\"sum\">Total (" + servers.length + " server" + (servers.length === 1 ? "" : "s") + ")</td><td class=\"c sum\">" +
      totalTools + "</td><td class=\"sum\">All read-only · public HTTPS, no authentication</td></tr>";
    b.push("<table>" + rows + "</table>");
    b.push("<p class=\"mono\">Install — <span class=\"i\">/plugin marketplace add changgi/korea-archive-marketplace</span> then <span class=\"i\">/plugin install korea-archive@korea-archive-marketplace</span>, or " +
      servers.length + " connector URLs (web and phone). Plugin free · code MIT · documents CC BY 4.0.</p>");

    b.push("<h2>4. Security and privacy<em>— what an approval needs from the " + sec.count + "-item checklist</em></h2>");
    if (groups.length) {
      var GNAME = { "A": "Transfer &amp; storage", "B": "Accounts &amp; permissions", "C": "Network &amp; install", "D": "Personal data", "E": "Output &amp; copyright", "F": "Operation &amp; review" };
      var g = "";
      for (var i = 0; i < groups.length; i += 3) {
        g += "<tr class=\"grp\">";
        for (var j = 0; j < 3; j += 1) {
          var x = groups[i + j];
          if (!x) { g += "<td></td>"; continue; }
          var key = (x.name.match(/^([A-F])/) || [])[1] || "";
          g += "<td><b>" + esc(key) + "</b>" + (GNAME[key] || esc(x.name)) + " · " + x.n + "</td>";
        }
        g += "</tr>";
      }
      b.push("<table class=\"grp\">" + g + "</table>");
    }
    b.push("<ul>" +
      "<li><b>All tools read-only</b> — " + totalTools + " of " + totalTools + " answer readOnlyHint=true, with no write, delete or update rights (tools/list, 2026-12-06).</li>" +
      "<li><b>What leaves the site</b> — only query values such as search terms and document IDs; record images, ledgers, accounts and API keys are never sent. All " + servers.length + " endpoints are HTTPS.</li>" +
      "<li><b>Where documents are made</b> — this brief, the configuration files, the checklist and the package are built inside the browser (0 B sent out). The remaining " + sec.count + " items are ticked in the attached checklist.</li>" +
      "</ul>");

    b.push("<h2>5. Limits<em>— before quoting these figures</em></h2>");
    b.push("<p class=\"warn\">The minutes per record are <b>assumptions</b>, not measurements. Only retrieval and classification are counted; approval, transfer, appraisal review, training, meetings and waiting are not, so the real saving is smaller. Replace table 2 with a <b>20-record sample</b> from a 4–8 week pilot.</p>");

    b.push("<h2>6. Next steps<em>— right after approval</em></h2>");
    b.push("<ol>" +
      "<li><b>Four-week pilot</b> — fix the tasks (retrieval and classification), two staff and a 20-record sample.</li>" +
      "<li><b>Measure per-record time</b> — a stopwatch plus tool-call logs, then replace table 2 with measured values.</li>" +
      "<li><b>Rule on the " + sec.count + " checklist items</b> — outbound access, proxy and personal-data clauses against institutional rules.</li>" +
      "<li><b>Re-measure and extend</b> — revise this briefing with the results and widen it by department.</li>" +
      "</ol>");

    b.push("<h2>7. Approval</h2>");
    b.push("<p class=\"who\">" + D.stamp.dot + " &nbsp; " + esc(org) + " · records manager " + esc(owner) + " &nbsp;(signature or seal)</p>");
    b.push("<table class=\"sign\"><tr class=\"signhead\"><td style=\"width:33.4%\">Prepared by</td><td style=\"width:33.3%\">Reviewed by</td><td style=\"width:33.3%\">Approved by</td></tr>" +
      "<tr><td><span>date · signature</span></td><td><span>date · signature</span></td><td><span>date · signature</span></td></tr></table>");

    b.push("<p class=\"foot\">※ Built in the browser by the Korea Archive Marketplace (#savings) simulator — 0 B sent out · https://korea-archive-marketplace.archives.ai.kr/#savings · HTML/UTF-8 BOM · A4 1 page · " + D.stamp.iso + " " + D.stamp.hm + " KST</p>");

    return shell("Claude recordkeeping plugin — adoption and savings briefing (" + (D.org || "institution not set") + ")", b.join(""), {});
  }

  function build() {
    var D = data();
    if (!D) { return null; }
    return isEn() ? buildEn(D) : buildKo(D);
  }

  function fileName() {
    var D = data();
    var d = D ? D.stamp.iso : kst().iso;
    return isEn()
      ? "claude-recordkeeping-plugin_adoption-savings-brief_" + d + ".doc"
      : "Claude기록관리플러그인_도입절감_브리핑_" + d + ".doc";
  }

  /* ── 버튼 ─────────────────────────────────────────── */
  var btn = document.getElementById("simbrief");
  if (!btn) { return; }

  btn.addEventListener("click", function () {
    var html = build();
    var status = document.getElementById("briefstatus");
    if (!html) {
      if (status) { status.textContent = T("시뮬레이터를 먼저 불러오지 못했습니다. 새로 고친 뒤 다시 눌러 주세요.", "The simulator did not load. Reload the page and try again."); }
      return;
    }
    var name = fileName();
    var blob = new Blob(["\uFEFF" + html], { type: "application/msword" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);

    if (status) {
      var D = data();
      var kb = Math.round(blob.size / 1024);
      status.innerHTML = isEn()  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
        ? "Saved — <b>" + esc(name) + "</b> (" + kb + " KB) · one A4 page · UTF-8 BOM · 0 bytes sent out" +
          (D && D.org ? "" : " · institution left blank in the header and approval box")
        : "저장했습니다 — <b>" + esc(name) + "</b> (" + kb + "KB) · A4 1쪽 · UTF-8 BOM · 외부 전송 0건" +
          (D && D.org ? "" : " · 기관명을 비워 두어 머리·결재란에 빈칸으로 들어갔습니다");
    }
  });

  window.KAM_BRIEF = { build: build, fileName: fileName };
})();
