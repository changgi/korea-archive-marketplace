/* 기록관리 AI 마켓플레이스 — 원클릭 기관 도입 검토 패키지(.zip)
   ─ 브라우저 안에서 무압축(store) ZIP을 직접 조립한다. 외부 전송 0바이트.
   ─ 들어가는 것: 00 README, 01 45도구 전체목록 CSV, 02 보안 심의 점검표 11열 CSV,
     03 기관 도입 검토서(.doc, intro-report.js 엔진), 04 도입 절감 시뮬레이션(.doc, effect-sim.js 엔진).
   ─ 파일 이름은 UTF-8 플래그(0x0800)를 켜서 한글 이름이 그대로 풀리게 한다. */
(function () {
  "use strict";

  function isEn() { return !!(window.KAM_I18N && window.KAM_I18N.isEn && window.KAM_I18N.isEn()); }
  function T(ko, en) { return isEn() ? en : ko; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ── UTF-8 ───────────────────────────────────────── */
  function utf8(str) {
    if (window.TextEncoder) { return new TextEncoder().encode(str); }
    var s = unescape(encodeURIComponent(str));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i += 1) { out[i] = s.charCodeAt(i); }
    return out;
  }
  var BOM = new Uint8Array([0xEF, 0xBB, 0xBF]);
  function withBom(str) {
    var body = utf8(str);
    var out = new Uint8Array(BOM.length + body.length);
    out.set(BOM, 0); out.set(body, BOM.length);
    return out;
  }

  /* ── CRC-32 ──────────────────────────────────────── */
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n += 1) {
      var c = n;
      for (var k = 0; k < 8; k += 1) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); }
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i += 1) { c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  /* ── ZIP(store) ──────────────────────────────────── */
  function u16(v) { return [v & 0xFF, (v >>> 8) & 0xFF]; }
  function u32(v) { return [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]; }
  function dosTime(d) {
    var time = ((d.getHours() & 0x1F) << 11) | ((d.getMinutes() & 0x3F) << 5) | ((d.getSeconds() / 2) & 0x1F);
    var date = (((d.getFullYear() - 1980) & 0x7F) << 9) | (((d.getMonth() + 1) & 0x0F) << 5) | (d.getDate() & 0x1F);
    return { time: time, date: date };
  }
  function buildZip(files) {
    var d = new Date();
    var dt = dosTime(d);
    var chunks = [];
    var central = [];
    var offset = 0;
    files.forEach(function (f) {
      var name = utf8(f.name);
      var data = f.data;
      var crc = crc32(data);
      var head = [].concat(
        u32(0x04034b50), u16(20), u16(0x0800), u16(0),
        u16(dt.time), u16(dt.date), u32(crc), u32(data.length), u32(data.length),
        u16(name.length), u16(0)
      );
      var rec = new Uint8Array(head.length + name.length + data.length);
      rec.set(head, 0);
      rec.set(name, head.length);
      rec.set(data, head.length + name.length);
      chunks.push(rec);
      var cen = [].concat(
        u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0),
        u16(dt.time), u16(dt.date), u32(crc), u32(data.length), u32(data.length),
        u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset)
      );
      var crec = new Uint8Array(cen.length + name.length);
      crec.set(cen, 0); crec.set(name, cen.length);
      central.push(crec);
      offset += rec.length;
    });
    var cdSize = central.reduce(function (n, c) { return n + c.length; }, 0);
    var eocd = new Uint8Array([].concat(
      u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
      u32(cdSize), u32(offset), u16(0)
    ));
    var total = offset + cdSize + eocd.length;
    var out = new Uint8Array(total);
    var p = 0;
    chunks.forEach(function (c) { out.set(c, p); p += c.length; });
    central.forEach(function (c) { out.set(c, p); p += c.length; });
    out.set(eocd, p);
    return out;
  }

  /* ── 내용 조립 ───────────────────────────────────── */
  function csvLine(cells) {
    var cell = window.KAM_TOOLS ? window.KAM_TOOLS.csvCell : function (v) { return String(v); };
    return cells.map(cell).join(",");
  }
  /* ZIP 엔트리 이름 — 영문 패키지에 한국어 파일명이 남지 않도록 언어별로 만든다 */
  function entryNames() {
    return isEn()
      ? { readme: "00-README.txt", tools: "01-all-tools.csv", sec: "02-security-checklist-11-columns.csv",
          review: "03-adoption-review.doc", sim: "04-savings-simulation.doc" }
      : { readme: "00-README.txt", tools: "01-45도구-전체목록.csv", sec: "02-보안심의-점검표-11열.csv",
          review: "03-기관-도입-검토서.doc", sim: "04-도입-절감-시뮬레이션.doc" };
  }

  function toolListCsv() {
    var K = window.KAM_TOOLS;
    if (!K) { return ""; }
    var en = isEn();
    var rows = [en
      ? ["No.", "Tool", "Server", "Function group", "Read-only", "What it does", "Typical use"]
      : ["번호", "도구명", "서버", "기능군", "읽기전용", "하는 일", "활용 시나리오"]];
    K.list.forEach(function (t, i) {
      var m = K.metaOf(t);
      var g = K.groupOf(m.g);
      rows.push([
        i + 1, t.name, t.s,
        en ? (g.label_en || g.label) : g.label,
        en ? "Read-only" : "읽기 전용",
        en ? (window.KAM_EN[t.sum] || t.sum) : t.sum,
        en ? (m.u_en || m.u) : m.u
      ]);
    });
    return rows.map(csvLine).join("\r\n") + "\r\n";
  }
  function securityCsv() {
    var K = window.KAM_TOOLS;
    if (!K) { return ""; }
    return K.csvRows(K.list).map(csvLine).join("\r\n") + "\r\n";
  }

  function readme(stamp, numbers) {
    var en = isEn();
    var f = window.KAM_SAVINGS ? window.KAM_SAVINGS.fmt : null;
    var num = f ? f.num : function (n) { return String(n); };
    var hm = f ? f.hm : function (n) { return String(n); };
    var serverLines = numbers ? numbers.servers.map(function (s) {
      return "  - " + s.name + " (" + s.tools + T("종", " tools") + ") " + s.url;
    }).join("\r\n") : "  - korea-archive-mcp · archive-tools · archive-bm-tools";
    var lines = [];
    if (en) {
      lines.push("Korea Archive Marketplace — institution adoption review package");
      lines.push("Generated: " + stamp.date + " " + stamp.time + " KST · inside the browser only (0 bytes sent externally)");
      lines.push("Source: https://korea-archive-marketplace.archives.ai.kr/");
      lines.push("");
      lines.push("1. What this package is");
      lines.push("   Everything an institution needs to open an adoption review for the recordkeeping AI tools:");
      lines.push("   the full tool inventory, a security review checklist, an A4 adoption review document and the");
      lines.push("   savings simulation behind it. All files were produced locally; nothing was uploaded.");
      lines.push("");
      lines.push("2. Contents");
      var N = entryNames();
      lines.push("   " + N.readme + "          this file");
      lines.push("   " + N.tools + "      every tool the three servers advertise, 7 columns, UTF-8 BOM (opens in Excel)");
      lines.push("   " + N.sec + "  security checklist, 11 columns, UTF-8 BOM");
      lines.push("   " + N.review + "          adoption review (WordprocessingML, A4, UTF-8 BOM)");
      lines.push("   " + N.sim + "      savings simulation with the inputs used (same format)");
      lines.push("");
      lines.push("3. Simulation conditions used for 04");
      if (numbers) {
        lines.push("   Institution size: " + (numbers.sizeEn || numbers.sizeName) + " (" + (numbers.sizeEnSub || numbers.sizeSub) + ")");
        lines.push("   Monthly volume: " + num(numbers.n) + " records (retrieval and classification)");
        lines.push("   Manual time per record: " + numbers.mq + " min · with tools: " + numbers.aq + " min · saved: " + numbers.per + " min (" + (f ? f.f1(numbers.rate * 100) : "") + "%)");
        lines.push("   Net saving: " + hm(numbers.netMonth) + " h a month · " + hm(numbers.year) + " h a year · year 1 " + hm(numbers.first) + " h");
        lines.push("   Full-time equivalent: " + (f ? f.f2(numbers.fte) : "") + " people (1,900 h a year)");
        lines.push("   Fixed running cost: " + numbers.overhead + " h a month · learning: " + numbers.learn + " h");
        lines.push("   These minutes are assumptions, not measurements. Replace them with a 20-record sample from a pilot.");
      } else {
        lines.push("   (The simulator had not run, so defaults were used.)");
      }
      lines.push("");
      lines.push("4. Servers covered");
      lines.push(serverLines);
      lines.push("");
      lines.push("5. Before you file");
      lines.push("   - Confirm that all 45 tools answer readOnlyHint=true through tools/list on your network.");
      lines.push("   - Record your institution's outbound HTTPS policy and proxy rules in the checklist.");
      lines.push("   - Have a person review rights, disposal and disclosure decisions; the tools only present evidence.");
      lines.push("   - Fill in the institution and contact fields in 03 and 04 before approval.");
    } else {
      lines.push("기록관리 AI 마켓플레이스 — 기관 도입 검토 패키지");
      lines.push("생성: " + stamp.date + " " + stamp.time + " KST · 브라우저 안에서만 생성(외부 전송 0바이트)");
      lines.push("원본: https://korea-archive-marketplace.archives.ai.kr/");
      lines.push("");
      lines.push("1. 이 패키지는 무엇인가");
      lines.push("   기관이 기록관리 AI 도구 도입을 검토할 때 필요한 것을 한 번에 담았습니다 — 도구 전체 목록,");
      lines.push("   보안 심의 점검표, A4 도입 검토서, 그리고 그 근거가 된 절감 시뮬레이션입니다.");
      lines.push("   모든 파일은 이 브라우저 안에서 만들어졌고 어디로도 전송되지 않았습니다.");
      lines.push("");
      lines.push("2. 구성");
      var NK = entryNames();
      lines.push("   " + NK.readme + "                    이 파일");
      lines.push("   " + NK.tools + "           도구 45종 · 7열 · UTF-8 BOM (엑셀에서 바로 열림)");
      lines.push("   " + NK.sec + "      보안 점검표 · 11열 · UTF-8 BOM");
      lines.push("   " + NK.review + "          도입 검토서 (WordprocessingML · A4 · UTF-8 BOM)");
      lines.push("   " + NK.sim + "      같은 입력값의 절감 시뮬레이션 (같은 형식)");
      lines.push("");
      lines.push("3. 04번 문서에 쓰인 시뮬레이션 조건");
      if (numbers) {
        lines.push("   기관 규모: " + numbers.sizeName + " (" + numbers.sizeSub + ")");
        lines.push("   월 처리 건수: " + num(numbers.n) + "건 (기록물 조회·분류)");
        lines.push("   건당 소요: 수작업 " + numbers.mq + "분 → 도구 사용 후 " + numbers.aq + "분 · 절감 " + numbers.per + "분 (" + (f ? f.f1(numbers.rate * 100) : "") + "%)");
        lines.push("   순절감: 월 " + hm(numbers.netMonth) + "시간 · 연 " + hm(numbers.year) + "시간 · 1년차 " + hm(numbers.first) + "시간");
        lines.push("   근무시간 환산: " + (f ? f.f2(numbers.fte) : "") + "명 (연 1,900시간 기준)");
        lines.push("   월 고정 운영: " + numbers.overhead + "시간 · 학습: " + numbers.learn + "시간");
        lines.push("   단계별 분은 실측값이 아니라 가정값입니다. 시범 운영 20건 표본으로 바꿔 다시 계산하세요.");
      } else {
        lines.push("   (시뮬레이터를 아직 실행하지 않아 기본값을 썼습니다.)");
      }
      lines.push("");
      lines.push("4. 대상 서버");
      lines.push(serverLines);
      lines.push("");
      lines.push("5. 결재에 올리기 전에");
      lines.push("   - 기관 망에서 tools/list로 도구 45종 전부가 readOnlyHint=true인지 확인하세요.");
      lines.push("   - 외부 HTTPS 허용·프록시 규정은 점검표에 결과를 적으세요.");
      lines.push("   - 권리·처분·공개 판단은 사람이 검토합니다. 도구는 근거만 제시합니다.");
      lines.push("   - 03·04번 문서의 기관명·담당자 칸을 채운 뒤 결재에 붙이세요.");
    }
    return lines.join("\r\n") + "\r\n";
  }

  function files() {
    var stamp = window.KAM_TOOLS ? window.KAM_TOOLS.stamp() : { date: new Date().toISOString().slice(0, 10), time: "" };
    var numbers = window.KAM_SAVINGS && window.KAM_SAVINGS.numbers ? window.KAM_SAVINGS.numbers() : null;
    var out = [];
    var N = entryNames();
    out.push({ name: N.readme, data: withBom(readme(stamp, numbers)) });
    out.push({ name: N.tools, data: withBom(toolListCsv()) });
    out.push({ name: N.sec, data: withBom(securityCsv()) });
    var review = window.KAM_REVIEW && window.KAM_REVIEW.build ? window.KAM_REVIEW.build() : null;
    if (review) { out.push({ name: N.review, data: withBom(review) }); }
    var sim = window.KAM_SAVINGS && window.KAM_SAVINGS.build ? window.KAM_SAVINGS.build() : null;
    if (sim) { out.push({ name: N.sim, data: withBom(sim) }); }
    return out;
  }

  function fileName() {
    var stamp = window.KAM_TOOLS ? window.KAM_TOOLS.stamp() : { date: new Date().toISOString().slice(0, 10) };
    return isEn()
      ? "korea-archive-adoption-package_" + stamp.date + ".zip"
      : "기관도입검토패키지_" + stamp.date + ".zip";
  }

  function download() {
    var list = files();
    var bytes = buildZip(list);
    var blob = new Blob([bytes], { type: "application/zip" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = fileName(); a.rel = "noopener";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return { name: fileName(), bytes: bytes.length, count: list.length };
  }

  function report(res, statusEl) {
    if (!statusEl) { return; }
    statusEl.setAttribute("data-keep", "1");
    statusEl.innerHTML = isEn()  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 내려받기 파일명에 esc() 이스케이프 적용(수정)
      ? "Package saved — <b>" + esc(res.name) + "</b> (" + Math.round(res.bytes / 1024) + "KB, " + res.count + " files) · store-mode ZIP · UTF-8 names · 0 bytes sent externally."
      : "저장했습니다 — <b>" + esc(res.name) + "</b> (" + Math.round(res.bytes / 1024) + "KB, " + res.count + "개 파일) · 무압축 ZIP · UTF-8 파일명 · 외부 전송 0건.";
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("#simzip, #pdzip") : null;
    if (!btn) { return; }
    ev.preventDefault();
    var res;
    try {
      res = download();
    } catch (e) {
      var st = document.getElementById(btn.id === "simzip" ? "simstatus" : "pdstatus");
      if (st) { st.textContent = isEn() ? "Could not build the package: " + e.message : "패키지를 만들지 못했습니다: " + e.message; }
      return;
    }
    report(res, document.getElementById(btn.id === "simzip" ? "simstatus" : "pdstatus"));
  });

  window.KAM_PACKAGE = { files: files, build: buildZip, download: download, fileName: fileName };
})();
