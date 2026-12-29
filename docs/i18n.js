/* 기록관리 AI 마켓플레이스 — 한국어/영어 화면 전환 (KO / EN)
   ─ 엔진: 문단 단위 정확 일치(KAM_EN) → 문장 규칙(KAM_RULES) → 조각 사전(KAM_EN_FRAG) 순으로 번역한다.
   ─ 전환 상태는 localStorage('kam.lang')에 남기고, ?lang=ko / ?lang=en 쿼리가 있으면 그것을 우선한다.
   ─ 문서 생성 파일명·CSV 열 이름처럼 동작이 갈리는 곳은 각 모듈이 window.KAM_I18N.lang 을 직접 본다.
   ─ 외부 전송 없음. 이 파일은 화면 글자만 바꾼다. */
(function () {
  "use strict";

  var LS = "kam.lang";
  var q = null;
  try { q = new URLSearchParams(location.search).get("lang"); } catch (e) { q = null; }
  var stored = null;
  try { stored = localStorage.getItem(LS); } catch (e) { stored = null; }
  /* 처음 온 사람의 언어 — ①주소 ?lang ②이 사이트에서 고른 값 ③시간대·브라우저 언어 */
  function autoLang() {
    try {
      var tz = "";
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — Intl 미지원 환경 타임존 조회 실패 무시 — 언어 판정 기본값 사용
      var nl = String(navigator.language || (navigator.languages && navigator.languages[0]) || "").toLowerCase();
      return (tz === "Asia/Seoul" || nl.indexOf("ko") === 0) ? "ko" : "en";
    } catch (e) { return "ko"; }
  }
  var lang = (q === "en" || q === "ko") ? q : ((stored === "en" || stored === "ko") ? stored : autoLang());

  var EN = window.KAM_EN || {};
  var FRAG = window.KAM_EN_FRAG || {};
  var ATTR = window.KAM_EN_ATTR || {};
  var RULES = window.KAM_RULES || [];
  var META = window.KAM_EN_META || {};

  /* 2026-12-11 에디토리얼 — 장식 이모지를 화면에서 걷어냈다. i18n.ko-en.js 는 자동 생성이라
     키·값에 남은 이모지를 읽는 시점에 같은 규칙으로 지운다(재생성해도 되살아나지 않게). */
  var DECOR = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF]|[\uFE0F\u200D]/gu;
  function plain(s) {
    return String(s == null ? "" : s).replace(DECOR, "").replace(/\s+/g, " ").trim();
  }
  function normalizeMap(m) {
    var o = {};
    Object.keys(m).forEach(function (k) { o[plain(k)] = plain(m[k]); });
    return o;
  }
  EN = normalizeMap(EN); FRAG = normalizeMap(FRAG); ATTR = normalizeMap(ATTR);

  /* 손으로 관리하는 사전 — 에디토리얼 푸터의 새 문장처럼 자동 생성 사전에 없는 것만. */
  var EXTRA = {
    "기록관리 도구": "Recordkeeping tools",
    "archive-tools · 고문서 빈칸 추정": "archive-tools · lacuna estimation",
    "korea-archive-mcp · 43채널 상태판": "korea-archive-mcp · 43-channel status board",
    "archive-bm-tools · 보존기간 판정": "archive-bm-tools · retention periods",
    "세 하네스 구조 도판": "Three-harness structure plate",
    "포트폴리오 223점 전시장": "Portfolio exhibition, 223 works"
  };
  Object.keys(EXTRA).forEach(function (k) { EN[plain(k)] = plain(EXTRA[k]); });

  var REPL = { P: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, LI: 1, TD: 1, TH: 1, CAPTION: 1,
    SUMMARY: 1, LABEL: 1, DT: 1, DD: 1, BLOCKQUOTE: 1, FIGCAPTION: 1, LEGEND: 1, OPTION: 1 };
  var SKIP_TAG = { SCRIPT: 1, STYLE: 1, PRE: 1, CODE: 1, KBD: 1, SAMP: 1, TEXTAREA: 1, SVG: 1 };
  /* 서버가 준 도구 설명(td.tsum 옆 상세 p)은 원문 그대로 둔다 — 인용 대상이다. */
  var SKIP_SEL = "pre, code, .tdetail .inner p, .pgraw pre, #claudePreview";

  var recHTML = [];   /* {el, html} */
  var recText = [];   /* {node, ko} */
  var recAttr = [];   /* {el, attr, ko} */

  var ENG = /[가-힣]/;
  var ko = function (s) { return plain(s); };

  window.KAM_I18N = {
    lang: lang,
    /* 다른 모듈이 언어에 따라 갈라 쓸 때 */
    isEn: function () { return lang === "en"; },
    t: function (koS, enS) { return lang === "en" ? enS : koS; },
    apply: function () { if (lang === "en") { translateAll(); } },
    setLang: setLang
  };

  function findRule(text) {
    for (var i = 0; i < RULES.length; i += 1) {
      if (RULES[i][0].test(text)) { return text.replace(RULES[i][0], RULES[i][1]); }
    }
    return null;
  }

  function trBlock(text) {
    if (EN.hasOwnProperty(text)) { return EN[text]; }
    if (FRAG.hasOwnProperty(text)) { return FRAG[text]; }
    return findRule(text);
  }

  var INLINE = { A: 1, B: 1, I: 1, EM: 1, STRONG: 1, SPAN: 1, SMALL: 1, SUP: 1, SUB: 1, BR: 1,
    CODE: 1, ABBR: 1, MARK: 1, U: 1, S: 1, WBR: 1, TIME: 1, Q: 1, CITE: 1, DFN: 1, VAR: 1, IMG: 1 };
  function isLeafBlock(el) {
    if (el.tagName === "SPAN" && (el.id || el.className || el.querySelector("[id], [class]"))) { return false; }
    if (!REPL[el.tagName] && el.tagName !== "SPAN") { return false; }
    for (var i = 0; i < el.children.length; i += 1) {
      if (!INLINE[el.children[i].tagName]) { return false; }
    }
    return true;
  }
  function hasInteractive(el) {
    if (/^(BUTTON|INPUT|SELECT|TEXTAREA|CANVAS|VIDEO|DETAILS|SUMMARY)$/.test(el.tagName)) { return true; }
    return !!el.querySelector("button, input, select, textarea, canvas, video, details, [id]");
  }

  function translateTextNode(node) {
    var v = node.nodeValue;
    if (v == null || !ENG.test(v)) { return; }
    var lead = v.match(/^[\s\u00a0]*/)[0];
    var tail = v.match(/[\s\u00a0]*$/)[0];
    var key = ko(v);
    var out = trBlock(key);
    if (out == null) { return; }
    /* 이미 기록해 둔 원문이 있으면 그것을 유지한다(재렌더로 새 한국어가 들어온 경우 갱신) */
    recText.push({ node: node, ko: v });
    node.nodeValue = lead + out + tail;
  }

  function translateEl(el, root) {
    if (!el || el.nodeType !== 1) { return; }
    if (SKIP_TAG[el.tagName]) { return; }
    if (el.closest && el.closest(SKIP_SEL)) { return; }
    if (!ENG.test(el.textContent || "")) { return; }
    if (isLeafBlock(el) && !hasInteractive(el)) {
      var key = ko(el.textContent);
      var out = EN.hasOwnProperty(key) ? EN[key] : findRule(key);
      if (out != null) {
        recHTML.push({ el: el, html: el.innerHTML });
        el.innerHTML = out;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 번역 사전(정적 상수)의 값만 대입 — korea-archive-mcp public/i18n.js와 같은 패턴
        return;
      }
    }
    for (var i = 0; i < el.children.length; i += 1) { translateEl(el.children[i], root); }
    for (var j = 0; j < el.childNodes.length; j += 1) {
      if (el.childNodes[j].nodeType === 3) { translateTextNode(el.childNodes[j]); }
    }
  }

  function translateAttrs(root) {
    var els = (root || document).querySelectorAll("[placeholder], [aria-label], [title], [alt]");
    for (var i = 0; i < els.length; i += 1) {
      var el = els[i];
      ["placeholder", "aria-label", "title", "alt"].forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v || !ENG.test(v)) { return; }
        if (el.closest && el.closest(SKIP_SEL)) { return; }
        var out = ATTR[ko(v)] != null ? ATTR[ko(v)] : findRule(ko(v));
        if (out == null) { return; }
        recAttr.push({ el: el, attr: a, ko: v });
        el.setAttribute(a, out);
      });
    }
  }

  function translateMeta() {
    var page = (location.pathname.split("/").pop() || "index.html");
    var m = META[page];
    if (!m) { return; }
    document.title = m.en.title;
    [["description", m.en.desc], ["og:title", m.en.title], ["og:description", m.en.desc]].forEach(function (p) {
      var sel = p[0] === "description" ? 'meta[name="description"]' : 'meta[property="' + p[0] + '"]';
      var el = document.querySelector(sel);
      if (el) { el.setAttribute("content", p[1]); }
    });
  }
  function restoreMeta() {
    var page = (location.pathname.split("/").pop() || "index.html");
    var m = META[page];
    if (!m) { return; }
    document.title = m.ko.title;
    [["description", m.ko.desc], ["og:title", m.ko.title], ["og:description", m.ko.desc]].forEach(function (p) {
      var sel = p[0] === "description" ? 'meta[name="description"]' : 'meta[property="' + p[0] + '"]';
      var el = document.querySelector(sel);
      if (el) { el.setAttribute("content", p[1]); }
    });
  }

  function translateAll() {
    translateAttrs(document.body);
    translateEl(document.body, document.body);
    translateMeta();
    document.documentElement.setAttribute("lang", "en");
    document.documentElement.classList.add("is-en");
    document.documentElement.classList.remove("en-pending");
  }

  function restoreAll() {
    for (var i = recHTML.length - 1; i >= 0; i -= 1) {
      if (recHTML[i].el.isConnected) { recHTML[i].el.innerHTML = recHTML[i].html; }  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 인터페이스 언어 전환 전 원래 DOM 조각을 되돌리는 내부 저장값(i18n 원복) — 외부 입력 아님
    }
    recHTML = [];
    for (var j = 0; j < recText.length; j += 1) {
      if (recText[j].node.isConnected) { recText[j].node.nodeValue = recText[j].ko; }
    }
    recText = [];
    for (var k = 0; k < recAttr.length; k += 1) {
      if (recAttr[k].el.isConnected) { recAttr[k].el.setAttribute(recAttr[k].attr, recAttr[k].ko); }
    }
    recAttr = [];
    restoreMeta();
    document.documentElement.setAttribute("lang", "ko");
    document.documentElement.classList.remove("is-en");
  }

  function setLang(next, opts) {
    opts = opts || {};
    if (next !== "en" && next !== "ko") { return; }
    if (next === lang) { paintSwitch(); return; }
    if (next === "en") {
      lang = "en"; window.KAM_I18N.lang = "en";
      translateAll();
    } else {
      restoreAll();
      lang = "ko"; window.KAM_I18N.lang = "ko";
    }
    try { localStorage.setItem(LS, lang); } catch (e) {}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — localStorage 사용 불가(사생활 모드 등) 시 조용히 건너뛰는 의도적 가드
    if (opts.url !== false) { syncQuery(); }
    paintSwitch();
    document.dispatchEvent(new CustomEvent("kam:lang", { detail: { lang: lang } }));
  }

  function syncQuery() {
    try {
      var u = new URL(location.href);
      u.searchParams.set("lang", lang);
      history.replaceState(null, "", u.pathname + "?" + u.searchParams.toString() + u.hash);
    } catch (e) {}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 의도적으로 무시하는 정적 catch
  }

  /* ── 토글 ───────────────────────────────────────────── */
  var swEl = null;
  function paintSwitch() {
    if (!swEl) { return; }
    var b = swEl.querySelectorAll("button");
    for (var i = 0; i < b.length; i += 1) {
      b[i].setAttribute("aria-pressed", String(b[i].getAttribute("data-lang") === lang));
    }
    swEl.setAttribute("aria-label", lang === "en" ? "Language" : "언어");
  }
  function buildSwitch() {
    var host = document.querySelector("header.site .wrap") || document.querySelector("nav .wrap") || document.querySelector("header .wrap");
    if (!host) { return; }
    swEl = document.createElement("div");
    swEl.className = "lang-sw";
    swEl.setAttribute("role", "group");
    swEl.innerHTML = '<button type="button" data-lang="ko" aria-pressed="' + (lang === "ko") + '"' +  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 버튼 태그와 lang 불리언만 조합 — 보간 없음
      ' aria-label="한국어로 보기">KO</button><span aria-hidden="true">/</span>' +
      '<button type="button" data-lang="en" aria-pressed="' + (lang === "en") + '"' +
      ' aria-label="View in English">EN</button>';
    host.appendChild(swEl);
    swEl.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("button[data-lang]") : null;
      if (b) { setLang(b.getAttribute("data-lang")); }
    });
    paintSwitch();
  }

  function css() {
    var s = document.createElement("style");
    s.textContent =
      ".lang-sw{display:inline-flex;align-items:center;gap:0;margin-left:auto;flex:0 0 auto;" +
      "background:#fff;border:1px solid #e7e2d8;border-radius:2px;padding:1px;line-height:1}" +
      ".lang-sw span{color:#9aa1ab;font-size:11px;padding:0 1px}" +
      ".lang-sw button{min-width:44px;min-height:44px;border:0;background:transparent;font:inherit;" +
      "font-size:.78rem;font-weight:800;letter-spacing:.06em;color:#5b6472;border-radius:2px;cursor:pointer}" +
      ".lang-sw button:hover{color:#1f4e79}" +
      ".lang-sw button[aria-pressed='true']{background:#1f4e79;color:#fff}" +
      ".lang-sw button:focus-visible{outline:2px solid #1f4e79;outline-offset:2px}" +
      "@media(max-width:700px){" +
      "html.is-en .lang-sw button[data-lang='en']{display:none}" +
      "html:not(.is-en) .lang-sw button[data-lang='ko']{display:none}" +
      ".lang-sw span{display:none}}" +
      "header.hero .wrap .lang-sw{margin-top:0}" +
      "html.is-en nav.top{gap:14px}" +
      "nav.top a{flex:0 0 auto}" +
      "@media(min-width:761px){header.site .wrap{flex-wrap:nowrap}" +
      "header.site .brand{min-width:0;overflow:hidden;text-overflow:ellipsis;flex:0 1 auto}" +
      "nav.top{min-width:0;flex:1 1 auto}.lang-sw{margin-left:auto;order:3}}" +
      "@media(max-width:760px){.lang-sw{order:2;margin-left:auto}" +
      "nav.top{order:3}" +
      "header.site .brand{max-width:calc(100% - 64px);overflow:hidden;text-overflow:ellipsis}" +
      "nav.top{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}" +
      "header.hero .wrap .lang-sw{position:absolute;top:10px;right:12px;margin:0}" +
      "nav .wrap .lang-sw{margin-left:14px}" +
      "nav.top a{min-width:44px;justify-content:center;display:inline-flex;align-items:center}" +
      ".fcol a{min-width:44px;display:inline-flex;align-items:center}}";
    document.head.appendChild(s);
  }

  /* ── 처음 실행 ─────────────────────────────────────── */
  function boot() {
    css();
    buildSwitch();
    if (lang === "en") {
      translateAll();
    } else {
      document.documentElement.classList.remove("en-pending");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* ── 동적 렌더(도구 목록·상태판·시뮬레이터) 추적 ───────── */
  if (window.MutationObserver) {
    var pending = false;
    var queue = [];
    var mo = new MutationObserver(function (muts) {
      if (lang !== "en") { return; }
      var roots = [];
      for (var i = 0; i < muts.length; i += 1) {
        var m = muts[i];
        if (m.type === "childList") {
          for (var j = 0; j < m.addedNodes.length; j += 1) {
            var n = m.addedNodes[j];
            if (n.nodeType === 1) { roots.push(n); }
            else if (n.nodeType === 3 && ENG.test(n.nodeValue || "")) { roots.push(n.parentNode); }
          }
        } else if (m.type === "characterData") {
          if (ENG.test(m.target.nodeValue || "")) { roots.push(m.target.parentNode); }
        } else if (m.type === "attributes") {
          roots.push(m.target);
        }
      }
      if (!roots.length) { return; }
      roots.forEach(function (r) { queue.push(r); });
      if (pending) { return; }
      pending = true;
      window.setTimeout(function () {
        pending = false;
        var batch = queue.slice();
        queue = [];
        batch.forEach(function (r) {
          if (!r || !r.isConnected) { return; }
          if (r.nodeType === 1) { translateAttrs(r); translateEl(r); }
        });
      }, 0);
    });
    document.addEventListener("DOMContentLoaded", function () {
      mo.observe(document.body, {
        subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: ["placeholder", "aria-label", "title", "alt"]
      });
    });
  }
})();
