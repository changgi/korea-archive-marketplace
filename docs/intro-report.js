/* 기록관리 AI 마켓플레이스 — 기관 도입 검토서·보안 점검표(.doc) 생성기
   프리셋(workflow-presets.js)이 화면에 그려질 때마다 그 아래에 입력 폼을 붙이고,
   기관명·담당자를 받아 A4 공문서형 WordprocessingML(Word 2003 XML, .doc)을
   브라우저 메모리에서만 만든다. 외부 전송 0건. */
(function () {
  "use strict";

  function isEn() { return !!(window.KAM_I18N && window.KAM_I18N.isEn && window.KAM_I18N.isEn()); }

  var K = window.KAM_PRESETS;
  var state = { org: "", owner: "" };
  var box = null;
  var current = null;

  /* ───────────────────────── 기준값 ───────────────────────── */
  var PAGE_W = 11906;          /* A4 세로, twips */
  var PAGE_H = 16838;
  var MARGIN = 1134;           /* 2cm */
  var CONTENT_W = PAGE_W - MARGIN * 2; /* 9638 */
  var FONT_BODY = "Batang";
  var FONT_HEAD = "Malgun Gothic";
  var C_HEAD = "1F4E79";
  var C_MUTED = "595959";

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function kstParts() {
    try {
      var iso = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
      }).format(new Date());
      var a = iso.split("-");
      return { iso: iso, dot: a[0] + ". " + a[1] + ". " + a[2] + ".", stamp: a[0] + pad2(+a[1]) };
    } catch (e) {
      var d = new Date();
      var m = pad2(d.getMonth() + 1), dd = pad2(d.getDate());
      return { iso: d.getFullYear() + "-" + m + "-" + dd, dot: d.getFullYear() + ". " + m + ". " + dd + ".", stamp: "" + d.getFullYear() + m };
    }
  }

  /* ───────────────────────── XML 조각 ───────────────────────── */
  function xe(s) {
    return String(s == null ? "" : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  }
  /* CLAUDE.md 표기를 문서용 평문으로: **굵게**·`코드` 제거 */
  function plain(s) {
    return String(s == null ? "" : s).replace(/\*\*/g, "").replace(/`/g, "").trim();
  }
  /* 페이지의 ‘합니다’체를 공문서 ‘한다’체로 */
  function plainStyle(s) {
    return plain(s)
      .replace(/합니다\./g, "한다.")
      .replace(/됩니다\./g, "된다.")
      .replace(/입니다\./g, "이다.")
      .replace(/습니다\./g, "다.")
      .replace(/넘깁니다\./g, "넘긴다.")
      .replace(/만듭니다\./g, "만든다.")
      .replace(/봅니다\./g, "본다.")
      .replace(/하세요\./g, "한다.");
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
      pp.push('<w:pBdr><w:bottom w:val="single" w:sz="' + (o.ruleSz || 6) + '" w:space="1" w:color="' + (o.ruleColor || C_HEAD) + '"/></w:pBdr>');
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

  /* 표 — cols: 열 너비(twips), rows: 문자열 또는 {t,b,align,shade,sz,ps} */
  function table(cols, rows, o) {
    o = o || {};
    var total = cols.reduce(function (a, c) { return a + c; }, 0);
    var out = ["<w:tbl>"];
    out.push('<w:tblPr><w:tblW w:w="' + total + '" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>' +
      ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) {
        return "<w:" + s + ' w:val="single" w:sz="' + (o.sz || 4) + '" w:space="0" w:color="' + (o.color || "808080") + '"/>';
      }).join("") + '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>');
    out.push("<w:tblGrid>" + cols.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>");
    rows.forEach(function (row, ri) {
      var isHead = ri === 0 && o.head !== false;
      out.push('<w:tr><w:trPr><w:cantSplit/>' +
        (o.rowHeight && !isHead ? '<w:trHeight w:val="' + o.rowHeight + '" w:hRule="atLeast"/>' : "") +
        (isHead ? "<w:tblHeader/>" : "") + "</w:trPr>");
      row.forEach(function (cell, ci) {
        var c = typeof cell === "string" || typeof cell === "number" ? { t: cell } : cell;
        var shade = c.shade || (isHead ? (o.headShade || "EDF1F6") : null);
        var tcPr = '<w:tcPr><w:tcW w:w="' + cols[ci] + '" w:type="dxa"/>';
        if (shade) { tcPr += '<w:shd w:val="clear" w:color="auto" w:fill="' + shade + '"/>'; }
        tcPr += '<w:tcMar><w:top w:w="60" w:type="dxa"/><w:left w:w="90" w:type="dxa"/>' +
          '<w:bottom w:w="60" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar>' +
          '<w:vAlign w:val="' + (c.valign || "center") + '"/></w:tcPr>';
        var ps;
        if (c.ps) {
          ps = c.ps;
        } else {
          var lines = String(c.t == null ? "" : c.t).split("\n");
          ps = lines.map(function (ln) {
            return para(ln, {
              size: c.sz || (isHead ? 17 : 17),
              b: c.b != null ? c.b : isHead,
              align: c.align || (ci === 0 ? "left" : "left"),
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
    return "<w:sectPr><w:pgSz w:w=\"" + PAGE_W + "\" w:h=\"" + PAGE_H + "\"/>" +
      "<w:pgMar w:top=\"" + MARGIN + "\" w:right=\"" + MARGIN + "\" w:bottom=\"" + MARGIN +
      "\" w:left=\"" + MARGIN + "\" w:header=\"720\" w:footer=\"720\" w:gutter=\"0\"/>" +
      "<w:cols w:space=\"720\"/><w:docGrid w:linePitch=\"312\"/></w:sectPr>";
  }

  function docShell(title, subject, author, bodyXml, stamp) {
    var styles =
      '<w:styles><w:style w:type="paragraph" w:default="on" w:styleId="Normal"><w:name w:val="Normal"/>' +
      '<w:pPr><w:spacing w:line="270" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:rFonts w:ascii="' + FONT_BODY + '" w:h-ansi="' + FONT_BODY + '" w:fareast="' + FONT_BODY +
      '" w:cs="' + FONT_BODY + '"/><w:sz w:val="20"/><w:sz-cs w:val="20"/></w:rPr></w:style></w:styles>';
    var docPr = '<w:docPr><w:view w:val="print"/><w:zoom w:percent="100"/></w:docPr>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<?mso-application progid="Word.Document"?>' +
      '<w:wordDocument xmlns:w="http://schemas.microsoft.com/office/word/2003/wordml" ' +
      'xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:v="urn:schemas-microsoft-com:vml" ' +
      'xmlns:w10="urn:schemas-microsoft-com:office:word">' +
      '<o:DocumentProperties><o:Title>' + xe(title) + "</o:Title><o:Subject>" + xe(subject) +
      "</o:Subject><o:Author>" + xe(author) + "</o:Author><o:Created>" + (stamp || "") + "</o:Created></o:DocumentProperties>" +
      '<w:fonts><w:defaultFonts w:ascii="' + FONT_BODY + '" w:h-ansi="' + FONT_BODY +
      '" w:fareast="' + FONT_BODY + '" w:cs="' + FONT_BODY + '"/></w:fonts>' +
      styles + docPr +
      "<w:body>" + bodyXml + sectPr() + "</w:body></w:wordDocument>";
  }

  /* ───────────────────────── 문서 내용 ───────────────────────── */
  var FILE_NAME = { nara: "국가기록원", local: "지방기록관", heritage: "박물관도서관", dev: "개발자" };
  var FILE_NAME_EN = { nara: "NationalArchives", local: "LocalArchive", heritage: "MuseumLibrary", dev: "Developer" };
  var PRINCIPLE = {
    nara: "영구보존 기록의 원문은 고쳐 쓰지 않는다 — 판독은 원문·교감·가설의 층으로 나누고, 처분·폐기·공개 결정은 담당자 결재로 남긴다.",
    local: "기관 기록물관리기준표가 법정 최소보다 짧으면 그 항목이 최우선 개정 대상이다 — 미달 항목은 근거 조문과 함께 표로 남긴다.",
    heritage: "고문서 빈칸 후보는 단정하지 않는다 — 후보·근거(문맥·관용구·잔획)·신뢰도를 함께 적고, 원문을 덮지 않는다.",
    dev: "스키마를 손으로 쓰지 않는다 — tools/list 응답에서 생성하고, 공개 서버에는 기관 데이터를 보내지 않는다."
  };

  function buildDoc(p) {
    var S = K.SERV;
    var t = kstParts();
    var org = (state.org || "").trim();
    var owner = (state.owner || "").trim();
    var orgShown = org || "________________";
    var ownerShown = owner || "________________";
    var svs = p.servers.map(function (s) { return { m: S[s.id], role: s.role, need: s.need }; });
    var totalTools = svs.reduce(function (n, s) { return n + s.m.tools; }, 0);
    var chainCount = p.chains.length;
    var stepCount = K.stepCount(p);
    var isDev = p.id === "dev";
    var docTitle = isDev ? "기록관리 MCP 연동 검토서" : "기록관리 AI 도구 도입 검토서";
    var domains = svs.map(function (s) {
      return s.m.url.replace(/^https:\/\//, "").replace(/\/api\/mcp.*$/, "");
    });
    var b = [];

    /* English summary — 영문 화면에서 내려받았을 때 국제 독자를 위해 맨 앞에 붙인다 */
    if (isEn()) {
      b.push(para("English summary", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 180, after: 90, line: 250 }));
      b.push(para("This adoption review was generated in the browser by the Korea Archive AI Marketplace. " +
        "It records the servers, tools and workflows an institution would attach, the read-only and local-processing principles, " +
        "a security and privacy checklist with signature block, and the items a responsible officer must confirm. " +
        "The sections below are written in Korean, the filing language of Korean public institutions.",
        { size: 20, after: 100, line: 300 }));
      b.push(table([2600, CONTENT_W - 2600], [
        ["Institution", orgShown],
        ["Contact", ownerShown],
        ["Preset", "Preset " + p.no + " " + p.en_name + " (" + p.en_sub + ")"],
        ["Servers", svs.length + " remote MCP servers, " + totalTools + " tools, all read-only"],
        ["Workflows", chainCount + " prompt chains (" + stepCount + " steps)"],
        ["Domains", domains.join(", ")],
        ["Checklist", "Section 5 (adoption) and section 3.2 (institution confirmation)"]
      ], { head: true }));
      b.push(para("Principles: the tools only read, judge and calculate; no institutional account, password or API key is sent, " +
        "and no internal document is uploaded; this document and the configuration files are produced inside the browser " +
        "(0 bytes sent externally); rights, disposal and disclosure decisions remain with the responsible officer.",
        { size: 19, after: 120, line: 290 }));
      b.push(para("", { rule: true, ruleSz: 8, after: 160, line: 200 }));
    }


    /* 머리 */
    b.push(para("문서번호: ________-도입검토-____-___          작성일: " + t.dot,
      { size: 16, color: C_MUTED, align: "right", after: 120, line: 240 }));
    b.push(para(docTitle, { size: 38, b: true, font: FONT_HEAD, color: "111111", align: "center", before: 60, after: 60, line: 260 }));
    b.push(para("— 프리셋 " + p.no + " " + p.name + " · " + p.sub + " —",
      { size: 21, color: C_MUTED, align: "center", after: 180, line: 240 }));
    b.push(para("", { rule: true, ruleSz: 12, after: 160, line: 200 }));

    b.push(table([1700, CONTENT_W - 1700], [
      ["기 관 명", orgShown],
      ["담 당 자", ownerShown],
      ["검토 대상", "프리셋 " + p.no + " " + p.name + "(" + p.sub + ") — 원격 MCP " + svs.length + "개 · 도구 " + totalTools + "종"],
      ["검토 기준일", t.dot + " (서버 주소·도구 수는 이 날짜의 실서버 응답 기준)"]
    ], { head: false, color: "BFBFBF", sz: 4 }));

    /* 1. 개요 */
    b.push(para("1. 검토 개요", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 180, after: 90, line: 250 }));
    b.push(para("본 검토서는 " + orgShown + "에서 기록관리 업무에 원격 MCP(Model Context Protocol) 기반 AI 도구를 " +
      (isDev ? "연동·활용" : "도입") + "하는 사안을 사전 검토하기 위해 작성하였다. 검토 대상은 기록관리 AI 마켓플레이스의 " +
      "기관·역할별 프리셋 중 " + p.no + " " + p.name + " 프리셋이며, 이 프리셋이 연결하는 원격 MCP 서버 " +
      svs.length + "개·도구 " + totalTools + "종과 표준 워크플로 " + chainCount + "종(" + stepCount + "단계)을 함께 검토한다.",
      { size: 20, after: 100, line: 300 }));

    var purpose = isDev
      ? "세 원격 MCP를 레퍼런스로 클라이언트·에이전트를 구현하기 전에 연결 방식·스키마·오류 처리를 확인한다."
      : "발굴·판독·보존기간 판단·이관 업무에 AI 도구를 붙여 조사·검토 시간을 줄이고, 근거(법령 조문·권리 등급·식별자)가 붙은 산출물을 남긴다.";
    b.push(table([1700, CONTENT_W - 1700], [
      ["추진 목적", purpose],
      ["검토 범위", "원격 MCP 서버 " + svs.length + "개 · 도구 " + totalTools + "종 · 프롬프트 체인 " + chainCount + "종(" + stepCount + "단계) · 설치·보안·운영 요건"],
      ["주요 활용", p.title],
      ["검토 기준일", t.dot]
    ], { head: true }));

    /* 2. 시스템 */
    b.push(para("2. 도입 대상 시스템", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    b.push(para("연결할 원격 MCP 서버는 아래 " + svs.length + "개이며, 합계 도구 " + totalTools + "종을 사용한다. " +
      "모두 인증 없이 공개된 HTTPS 엔드포인트이고, 모든 도구는 조회·판정·계산만 수행하는 읽기 전용이다.",
      { size: 20, after: 90, line: 300 }));

    var sysRows = [["서버", "엔드포인트", "도구", "이 프리셋에서의 역할", "구분"]];
    svs.forEach(function (s) {
      sysRows.push([
        { t: s.m.name, font: "Courier New", sz: 16, b: true },
        { t: s.m.url, font: "Courier New", sz: 14, color: "444444" },
        { t: s.m.tools + "종", align: "center" },
        s.role,
        { t: s.need, align: "center" }
      ]);
    });
    sysRows.push([
      { t: "합계", b: true, align: "center", shade: "F4F6F9" },
      { t: "", shade: "F4F6F9" },
      { t: totalTools + "종", b: true, align: "center", shade: "F4F6F9" },
      { t: "", shade: "F4F6F9" },
      { t: "", shade: "F4F6F9" }
    ]);
    b.push(table([1750, 3600, 800, 2788, 700], sysRows, { head: true }));
    b.push(para("※ 서버 주소와 도구 수는 " + t.dot + " 실서버 tools/list 응답 기준이다. 서버 구성이 바뀌면 도입 전에 다시 확인한다.",
      { size: 16, color: C_MUTED, after: 60, line: 240 }));
    if (p.add) {
      b.push(para("※ 선택 사항 — " + plainStyle(p.add.text) + " 설치 명령: " + p.add.cmd,
        { size: 15, color: C_MUTED, font: "Courier New", after: 60, line: 230 }));
    }

    /* 3. 보안 */
    b.push(para("3. 보안·개인정보 보호 점검", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    b.push(para("3.1 적용 원칙 — 읽기 전용·로컬 처리", { size: 20, b: true, font: FONT_HEAD, color: "333333", before: 60, after: 70, line: 250 }));
    var principles = [
      "읽기 전용 — 도구 " + totalTools + "종 전부가 조회·판정·계산만 수행하며, 기관 기록물 시스템에 쓰기·삭제·변경을 하지 않는다.",
      "인증·계정 불필요 — 공개 서버로 기관 계정·비밀번호·API 키를 요구하지 않는다. 어떤 인증 정보도 서버로 보내지 않는다.",
      "질의 최소 전송 — 검색어·문서 ID 등 질의 값만 보낸다. 기관 내부 문서 원본·대장 파일을 첨부해 보내지 않는다.",
      "문서 생성은 로컬 — 이 검토서와 설정 파일(.mcp.json·CLAUDE.md)은 브라우저 메모리에서 만들어져 저장되며, 생성 과정의 외부 전송은 0건이다.",
      "개인정보 마스킹 — 대장·목록을 기관 밖으로 내보낼 때 주민등록번호·연락처·주소·차량번호를 가린다.",
      "접근 예절 — 정직한 사용자 에이전트(UA)를 쓰고 robots.txt를 먼저 확인한다. 접근이 차단되면 우회하지 않고 '차단'으로 기록한다.",
      "응답 상한 — korea-archive-mcp는 도구 20종·응답 24KB 상한을 두고, 큰 결과는 페이지 인자로 나눠 받는다.",
      "판단은 사람 — 처분·공개·평가심의 등 법적 효과가 있는 결정은 담당자가 결재한다. 도구는 근거와 후보만 제시한다."
    ];
    principles.forEach(function (txt, i) {
      var cut = txt.indexOf(" — ");
      var lead = cut > 0 ? txt.slice(0, cut) : "";
      var rest = cut > 0 ? txt.slice(cut + 3) : txt;
      b.push(para([run((i + 1) + ". ", { sz: 20, b: true }), run(lead, { sz: 20, b: true, font: FONT_HEAD, color: C_HEAD }),
        run(" — " + rest, { sz: 20 })], { indent: 120, firstLine: -120, after: 50, line: 285 }));
    });
    [PRINCIPLE[p.id] || PRINCIPLE.nara].forEach(function (txt, i) {
      var cut = txt.indexOf(" — ");
      var lead = cut > 0 ? txt.slice(0, cut) : "";
      var rest = cut > 0 ? txt.slice(cut + 3) : txt;
      b.push(para([run((principles.length + i + 1) + ". ", { sz: 20, b: true }),
        run(lead, { sz: 20, b: true, font: FONT_HEAD, color: C_HEAD }), run(" — " + rest, { sz: 20 })],
        { indent: 120, firstLine: -120, after: 50, line: 285 }));
    });

    b.push(para("3.2 기관 확인 항목", { size: 20, b: true, font: FONT_HEAD, color: "333333", before: 160, after: 70, line: 250 }));
    b.push(table([1900, CONTENT_W - 1900 - 1700, 1700], [
      ["확인 항목", "확인할 내용", "결과"],
      ["외부 통신 허용", "연결 대상 도메인 " + domains.length + "개(" + domains.join(", ") + ")의 HTTPS 아웃바운드 허용 여부", "☐ 적합  ☐ 보완"],
      ["망 분리·프록시", "업무망에서 외부 API 호출 가능 여부, 프록시 경유 규정", "☐ 적합  ☐ 보완"],
      ["클라이언트 설치", "Claude Code·Claude Desktop·Cursor 등 설치·실행 권한", "☐ 적합  ☐ 보완"],
      ["대화 로그", "대화·도구 호출 기록의 보관·삭제 기준", "☐ 적합  ☐ 보완"],
      ["개인정보 교육", "담당자 개인정보 취급 교육 이수 여부", "☐ 적합  ☐ 보완"]
    ], { head: true }));

    /* 4. 체인 */
    b.push(para("4. 활용 워크플로 — 프롬프트 체인 " + chainCount + "종", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    b.push(para("이 프리셋의 표준 워크플로 " + chainCount + "종(" + stepCount + "단계)이다. 각 단계는 앞 단계의 결과(식별자·등급·판정)를 그대로 받아 이어지고, " +
      "프롬프트 전문은 마켓플레이스 #presets에서 복사해 바로 쓸 수 있다.", { size: 20, after: 90, line: 300 }));
    p.chains.forEach(function (c, ci) {
      b.push(para("체인 " + (ci + 1) + ". " + c.title, { size: 21, b: true, font: FONT_HEAD, color: "222222", before: 150, after: 40, line: 250 }));
      b.push(para(plainStyle(c.desc), { size: 18, color: C_MUTED, after: 60, line: 260 }));
      var rows = [["단계", "사용 도구", "기대 산출물"]];
      c.steps.forEach(function (st, si) {
        rows.push([
          { t: (si + 1) + ". " + st.label, b: true },
          { t: st.tools, font: "Courier New", sz: 14 },
          st.out
        ]);
      });
      b.push(table([1600, 3300, 4738], rows, { head: true }));
    });

    /* 5. 체크리스트 */
    b.push(para("5. 도입 체크리스트", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 200, after: 90, line: 250 }));
    var pre = [
      "외부 통신 허용·망 정책 확인 결과를 3.2에 첨부",
      "클라이언트 설치 및 원격 MCP " + svs.length + "개 등록",
      "tools/list로 도구 " + totalTools + "종의 읽기 전용 여부 확인",
      "담당자 지정 및 대화 로그 보관 기준 합의",
      "개인정보 마스킹 규칙을 기관 내규에 반영",
      "시범 운영 기간·대상 업무 설정"
    ];
    var op = (p.md.checklist || []).map(plain);
    var after = [
      "시범 운영 결과(질의·응답·산출물)의 재현성 확인",
      "오류·미확인 응답의 처리 절차 문서화",
      "도구 수·주소가 바뀌면 이 검토서 개정"
    ];
    var totalChecks = pre.length + op.length + after.length;
    b.push(para("점검 항목 " + totalChecks + "개 — 해당하면 ☐를 ☑로 바꿔 결재에 붙인다.", { size: 18, color: C_MUTED, after: 80, line: 260 }));
    function group(title, items) {
      b.push(para("【" + title + "】", { size: 19, b: true, font: FONT_HEAD, color: "333333", before: 90, after: 40, line: 250 }));
      items.forEach(function (it) {
        b.push(para([run("☐ ", { sz: 22 }), run(it, { sz: 19 })], { indent: 260, firstLine: -260, after: 40, line: 280 }));
      });
    }
    group("사전 준비", pre);
    group("운영·산출물", op);
    group("검수·확산", after);

    /* 6. 의견·결재 */
    b.push(para("6. 검토 의견 및 결재", { size: 24, b: true, font: FONT_HEAD, color: C_HEAD, before: 220, after: 90, line: 250 }));
    b.push(para("검토 의견", { size: 19, b: true, font: FONT_HEAD, before: 40, after: 80, line: 250 }));
    for (var i = 0; i < 4; i += 1) {
      b.push(para("", { rule: true, ruleColor: "A6A6A6", ruleSz: 4, after: 240, line: 260 }));
    }
    b.push(para("위와 같이 검토합니다.", { size: 20, align: "center", before: 120, after: 60, line: 280 }));
    b.push(para(t.dot, { size: 20, align: "center", after: 40, line: 280 }));
    b.push(para(orgShown + " 기록관리 담당", { size: 20, align: "center", after: 160, line: 280 }));
    var third = Math.floor(CONTENT_W / 3);
    b.push(table([third, third, CONTENT_W - third * 2], [
      [{ t: "담당", align: "center", b: true, shade: "F2F4F7" }, { t: "팀장", align: "center", b: true, shade: "F2F4F7" }, { t: "부서장(기관장)", align: "center", b: true, shade: "F2F4F7" }],
      [{ t: "\n\n(서명 또는 인)", align: "center", sz: 16, color: "808080" }, { t: "\n\n(서명 또는 인)", align: "center", sz: 16, color: "808080" }, { t: "\n\n(서명 또는 인)", align: "center", sz: 16, color: "808080" }]
    ], { head: true, rowHeight: 1000 }));

    /* 꼬리말 */
    b.push(para("※ 이 문서는 기록관리 AI 마켓플레이스(#presets) 도입 검토서 생성기가 브라우저 안에서만 만들었다(외부 전송 0건). " +
      "형식: WordprocessingML(Word 2003 XML) · A4 · UTF-8 BOM. 서버 주소·도구 수는 " + t.dot + " 기준이며 이후 변경될 수 있다. " +
      "원본: https://changgi.github.io/korea-archive-marketplace/#presets",
      { size: 14, color: "808080", before: 160, after: 0, line: 230 }));

    var author = "기록관리 AI 마켓플레이스";
    return docShell(docTitle + " (" + p.name + ")", "프리셋 " + p.no + " " + p.name + " · 서버 " + svs.length + "개 · 도구 " + totalTools + "종",
      author, b.join(""), t.iso + "T00:00:00Z");
  }

  function fileName(p) {
    var t = kstParts();
    if (isEn()) { return "institution-adoption-review_" + (FILE_NAME_EN[p.id] || p.id) + "_" + t.iso + ".doc"; }
    return "기관도입검토서_" + (FILE_NAME[p.id] || p.name) + "_" + t.iso + ".doc";
  }

  /* ───────────────────────── 화면 ───────────────────────── */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function boxHtml(p) {
    var totalTools = p.servers.reduce(function (n, s) { return n + K.SERV[s.id].tools; }, 0);
    return '' +
      '<div class="pdoc-h">' +
        '<h4 id="pdoc-h">기관 도입 검토서·보안 점검표 <span>.doc</span></h4>' +
        '<p>내부 도입 보고·품의에 그대로 붙이는 <b>A4 공문서형</b> 문서를 지금 고른 프리셋(' + esc(p.no + " " + p.name) + ')에 맞춰 만듭니다. ' +
        '서버 ' + p.servers.length + '개·도구 ' + totalTools + '종, 읽기 전용·로컬 처리 원칙, 프롬프트 체인 ' + p.chains.length + '종 요약, 도입 체크리스트 ☐, 결재란까지 담깁니다.</p>' +
      '</div>' +
      '<div class="pdoc-form">' +
        '<label for="pdorg"><span class="lb">기관명</span><input id="pdorg" type="text" maxlength="60" autocomplete="organization" ' +
          'placeholder="예: 국가기록원 공공기록관리과" value="' + esc(state.org) + '"></label>' +
        '<label for="pdowner"><span class="lb">담당자 <i>선택</i></span><input id="pdowner" type="text" maxlength="40" ' +
          'placeholder="예: 홍길동 주무관" value="' + esc(state.owner) + '"></label>' +
        '<button class="btn primary" type="button" id="pddl">도입 검토서(.doc) 내려받기</button>' +
        '<button class="btn" type="button" id="pdzip" title="' + (isEn() ? 'README · all-tools list · 11-column security checklist · adoption review · savings document in one file' : 'README·도구 45종 목록·보안 점검표 11열·검토서·절감 문서를 한 번에') + '">' + (isEn() ? 'Adoption package (.zip)' : '도입 검토 패키지(.zip)') + '</button>' +
      '</div>' +
      '<p class="pdoc-note" id="pdstatus">두 칸을 채우면 문서 머리·결재란에 반영됩니다. 파일은 <b>이 브라우저 안에서만</b> 만들어지고 어디로도 전송되지 않습니다(외부 전송 0건) — UTF-8 BOM · WordprocessingML · A4.</p>';
  }

  function wire(p) {
    var org = box.querySelector("#pdorg");
    var owner = box.querySelector("#pdowner");
    var btn = box.querySelector("#pddl");
    var status = box.querySelector("#pdstatus");
    if (!org || !owner || !btn || !status) { return; }
    org.addEventListener("input", function () { state.org = org.value; });
    owner.addEventListener("input", function () { state.owner = owner.value; });
    btn.addEventListener("click", function () {
      var xml = buildDoc(p);
      var name = fileName(p);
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
      var kb = Math.round(blob.size / 1024);
      status.innerHTML = "저장했습니다 · <b>" + esc(name) + "</b> (" + kb + "KB) · 외부 전송 0건. " +  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
        (state.org.trim() ? "" : "기관명을 비워 두어 머리와 결재란에 빈칸으로 들어갔습니다. ") +
        "MS Word에서 열어 기관 내규·결재란을 채우세요.";
    });
  }

  function paint(p) {
    var panel = document.getElementById("ppanel");
    if (!panel || !p) { return; }
    var anchor = panel.querySelector(".pdl");
    if (!anchor) { return; }
    var old = panel.querySelector(".pdoc");
    if (old && old.parentNode) { old.parentNode.removeChild(old); }
    box = document.createElement("section");
    box.className = "pdoc";
    box.setAttribute("aria-labelledby", "pdoc-h");
    box.innerHTML = boxHtml(p);  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — boxHtml()이 정적 CSS·이스케이프 값으로 만든 보고서 HTML
    anchor.insertAdjacentElement("afterend", box);
    wire(p);
  }

  function onRender(ev) {
    var p = (ev && ev.detail && ev.detail.preset) || window.KAM_CURRENT_PRESET;
    current = p;
    paint(p);
  }

  /* ── 도입 패키지(.zip)가 같은 엔진으로 검토서를 만든다 ── */
  window.KAM_REVIEW = {
    build: function (p) {
      var preset = p || window.KAM_CURRENT_PRESET || (K && K.PRESETS ? K.PRESETS[0] : null);
      return preset ? buildDoc(preset) : null;
    },
    fileName: function (p) {
      var preset = p || window.KAM_CURRENT_PRESET || (K && K.PRESETS ? K.PRESETS[0] : null);
      return preset ? fileName(preset) : "기관도입검토서.doc";
    },
    presetName: function (p) {
      var preset = p || window.KAM_CURRENT_PRESET || (K && K.PRESETS ? K.PRESETS[0] : null);
      return preset ? (preset.no + " " + preset.name) : "";
    }
  };

  if (!K) { return; }
  document.addEventListener("kam:presetrender", onRender);
  if (window.KAM_CURRENT_PRESET) { onRender({ detail: { preset: window.KAM_CURRENT_PRESET } }); }
})();
