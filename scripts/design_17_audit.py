#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
design_17_audit.py — 「AI 디자인 · UI/UX 레퍼런스 17선」 자동 감사기 v1.0.0

Playwright(Chromium)로 대상 URL을 1920x1080(데스크톱)과 390x844(모바일, Mobbin 기준)에서
열어 17선 기준 7개 항목을 실측 채점하고, Markdown + JSON 리포트를 만든다.

감사 항목 (100점)
  ① 가로 넘침 0                (Mobbin / BeUI)                     20점
  ② 콘솔·페이지 오류 0         (안정성)                            15점
  ③ 타이포 위계 H1/본문 >= 1.6 (Font in Logo / Recent Design)       15점
  ④ 푸터 링크·출처·저작권·버전 (Footer Design)                      15점
  ⑤ prefers-reduced-motion +   (60FPS / Motion in Design)           15점
     GPU 친화 트랜지션
  ⑥ 터치 타겟 44px·간격        (BeUI / Mobbin)                     10점
  ⑦ 본문 명도 대비 WCAG AA     (접근성)                             10점

사용 예
  python scripts/design_17_audit.py https://example.com
  python scripts/design_17_audit.py URL1 URL2 URL3 --out-dir reports/design-17
  python scripts/design_17_audit.py URL --shots --fail-under 90
  python scripts/design_17_audit.py --self-test

요구 사항
  pip install playwright
  python -m playwright install chromium

출력은 모두 UTF-8(BOM 없음)로 쓰고, .ps1 래퍼는 UTF-8 BOM으로 저장한다(Windows PowerShell 5.1 한글 대응).
"""

from __future__ import annotations

import argparse
import json
import os
import platform
import re
import sys
import tempfile
import traceback
from datetime import datetime, timedelta, timezone
from pathlib import Path

__version__ = "1.0.0"

KST = timezone(timedelta(hours=9))
DESKTOP = (1920, 1080)
MOBILE = (390, 844)

# 이 저장소는 브라우저 위장 UA를 금지한다(CLAUDE.md 접근 원칙). 감사는 Playwright 기본 UA로 돌린다.
UA = None

# 헤드리스 환경에서만 생기는 잡음 — 점수에서 제외하고 리포트에만 남긴다.
IGNORE_PATTERNS = [
    r"swiftshader",
    r"Failed to load resource.*ERR_BLOCKED_BY_CLIENT",
    r"favicon\.ico",
    r"Autofill",
    r"DevTools",
    r"Third-party cookie",
    r"WebGL.*CONTEXT_LOST",
    r"GL Driver Message",
]

# 17선 준수표 (레포트 공통)
MATRIX = [
    ("1", "Modulify", "모듈형 섹션 구성", "보조: section 수·구획 스캔"),
    ("2", "Landdding", "히어로 H1 + 가치제안 + CTA 계층", "자동: 확장 신호(히어로)"),
    ("3", "Modulify Templates", "검증된 그리드·여백 리듬", "수동 체크리스트"),
    ("4", "Motion in Design", "스크롤·전환 절제된 모션", "자동: ⑤ 모션"),
    ("5", "Iconly", "일관된 선 굵기·곡률 아이콘", "보조: SVG stroke-width"),
    ("6", "Font in Logo", "브랜드 타이포 페어링", "자동: ③ + 폰트 계열 수"),
    ("7", "On Design", "디테일·시선 유도", "수동 체크리스트"),
    ("8", "Recent Design", "수상작 밀도·여백·타이포 위계", "자동: ③ 타이포"),
    ("9", "60FPS", "60fps 상태 전환·마이크로 인터랙션", "자동: ⑤ 모션"),
    ("10", "Footer Design", "링크·출처·버전·저작권 푸터", "자동: ④ 푸터"),
    ("11", "Backgrounds Supply", "그라디언트·노이즈·깊이감 배경", "보조: 배경 레이어 수"),
    ("12", "Posts Design", "SNS 카드뉴스 타이포·여백", "수동 체크리스트"),
    ("13", "BeUI", "살아 있는 UI 컴포넌트·탭·칩·모달", "자동: ⑥ 터치 타겟"),
    ("14", "Wonderlist", "디자인 시스템·컴포넌트 토큰", "보조: CSS 변수 수"),
    ("15", "Mobbin", "390px 흐름·터치 타겟·내비게이션", "자동: ① 넘침 + ⑥ 터치"),
    ("16", "Logo to Use", "심볼·배지·브랜드 마크 완성도", "수동 체크리스트"),
    ("17", "Paper Animation AI", "한지·종이 질감·레이어 모션", "보조: 종이 질감 신호 + 수동"),
]

# ──────────────────────────────────────────────────────────────────────────────
# 페이지 안에서 수집하는 계측 스크립트
# ──────────────────────────────────────────────────────────────────────────────

PAGE_METRICS_JS = r"""
() => {
  const r1 = (n) => Math.round(n * 10) / 10;
  const r2 = (n) => Math.round(n * 100) / 100;
  const cs = (el) => getComputedStyle(el);
  const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
  const vh = window.innerHeight;
  const out = {};

  const isVisible = (el) => {
    if (!el || !el.isConnected) return false;
    const s = cs(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return false;
    if (parseFloat(s.opacity || '1') === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };

  const pathOf = (el) => {
    const parts = [];
    let node = el, depth = 0;
    while (node && node.nodeType === 1 && depth < 3 && node !== document.body) {
      let p = node.tagName.toLowerCase();
      if (node.id) { parts.unshift(p + '#' + node.id); break; }
      const cls = (node.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
      if (cls.length) p += '.' + cls.join('.');
      parts.unshift(p);
      node = node.parentElement; depth++;
    }
    return parts.join(' > ') || (el.tagName || '?').toLowerCase();
  };

  const median = (arr) => {
    if (!arr.length) return 0;
    const a = arr.slice().sort((x, y) => x - y);
    const m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  };

  out.doc = {
    title: document.title || '',
    lang: document.documentElement.getAttribute('lang') || '',
    url: location.href,
    readyState: document.readyState,
    bodyHeight: Math.round((document.body ? document.body.scrollHeight : 0)),
    pageHeight: Math.round(Math.max(document.documentElement.scrollHeight || 0, document.body ? document.body.scrollHeight : 0)),
  };

  // ① 가로 넘침 ───────────────────────────────────────────────────────────────
  const de = document.documentElement;
  const bodyEl = document.body;
  const scrollW = Math.max(de.scrollWidth, bodyEl ? bodyEl.scrollWidth : 0);
  const clipped = (el) => {
    let n = el.parentElement;
    while (n && n !== document.body) {
      const s = cs(n);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return true;
      n = n.parentElement;
    }
    return false;
  };
  const offenders = [];
  if (bodyEl) {
    for (const el of bodyEl.querySelectorAll('*')) {
      if (offenders.length >= 12) break;
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      const over = r.right - vw, under = -r.left;
      if (over <= 1 && under <= 1) continue;
      if (r.right <= 0 || r.left >= vw) continue;
      if (clipped(el)) continue;
      offenders.push({
        path: pathOf(el),
        tag: el.tagName.toLowerCase(),
        left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width),
        over: Math.round(Math.max(over, under)),
        text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
      });
    }
  }
  out.overflow = { px: Math.max(0, Math.round(scrollW - vw)), viewportW: vw, scrollW, offenders };

  // ③ 타이포 위계 ─────────────────────────────────────────────────────────────
  const bodySizes = [];
  if (bodyEl) {
    for (const el of bodyEl.querySelectorAll('p, li, dd, td, blockquote, figcaption')) {
      const t = (el.textContent || '').trim();
      if (t.length < 20 || !isVisible(el)) continue;
      const s = parseFloat(cs(el).fontSize);
      if (s > 0) bodySizes.push(s);
    }
  }
  const rootSize = parseFloat(cs(document.documentElement).fontSize) || 16;
  const bodySize = bodySizes.length ? median(bodySizes) : rootSize;
  const hInfo = {};
  for (const lvl of ['h1', 'h2', 'h3']) {
    const els = Array.from(document.querySelectorAll(lvl)).filter(isVisible);
    hInfo[lvl] = {
      count: els.length,
      sizes: els.map((e) => parseFloat(cs(e).fontSize)).filter((n) => n > 0),
      texts: els.slice(0, 3).map((e) => (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80)),
    };
  }
  const h1Size = hInfo.h1.sizes.length ? Math.max.apply(null, hInfo.h1.sizes) : 0;
  const families = {};
  if (bodyEl) {
    let i = 0;
    for (const el of bodyEl.querySelectorAll('h1,h2,h3,h4,p,li,span,a,button')) {
      if (i++ > 1200) break;
      if ((el.textContent || '').trim().length < 2) continue;
      const f = cs(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
      if (f) families[f] = (families[f] || 0) + 1;
    }
  }
  out.type = {
    bodySize: r1(bodySize), bodySamples: bodySizes.length, rootSize,
    h1Size: r1(h1Size), ratio: h1Size ? r2(h1Size / bodySize) : 0,
    h1Count: hInfo.h1.count, h2Count: hInfo.h2.count, h3Count: hInfo.h3.count,
    h2Size: r1(hInfo.h2.sizes.length ? median(hInfo.h2.sizes) : 0),
    h3Size: r1(hInfo.h3.sizes.length ? median(hInfo.h3.sizes) : 0),
    h1Text: hInfo.h1.texts[0] || '', h1Texts: hInfo.h1.texts,
    h2Text: hInfo.h2.texts[0] || '', h3Text: hInfo.h3.texts[0] || '',
    fontFamilies: Object.keys(families).sort((a, b) => families[b] - families[a]).slice(0, 8),
    fontFamilyCount: Object.keys(families).length,
  };

  // ④ 푸터 ────────────────────────────────────────────────────────────────────
  const footers = Array.from(document.querySelectorAll('footer, [role="contentinfo"], .footer, #footer, .site-footer, .page-footer')).filter(isVisible);
  const footer = { found: footers.length > 0, height: 0, links: 0, hasCopyright: false, hasSource: false, text: '' };
  if (footers.length) {
    let best = footers[0], bestArea = 0;
    for (const f of footers) {
      const r = f.getBoundingClientRect();
      const a = r.width * r.height;
      if (a > bestArea) { bestArea = a; best = f; }
    }
    const r = best.getBoundingClientRect();
    const text = (best.innerText || '') + ' ' + Array.from(best.querySelectorAll('img')).map((i) => i.getAttribute('alt') || '').join(' ');
    footer.height = Math.round(r.height);
    footer.links = best.querySelectorAll('a[href]').length;
    footer.hasCopyright = /(©|ⓒ|copyright|all rights reserved|저작권)/i.test(text);
    footer.hasSource = /(출처|자료\s*:|source|credits?|licen[cs]e|라이선스|버전|version|v\d+\.\d+|개인정보|이용약관|privacy|terms|문의|contact)/i.test(text);
    footer.text = (best.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 220);
    footer.tag = best.tagName.toLowerCase();
  }
  out.footer = footer;

  // ⑤ 모션 ────────────────────────────────────────────────────────────────────
  const LAYOUT_PROPS = new Set(['width','height','top','left','right','bottom','margin','margin-top','margin-right','margin-bottom','margin-left','padding','padding-top','padding-right','padding-bottom','padding-left','font-size','line-height','border-width','gap','grid-template-columns','flex-basis','max-height','min-height']);
  const motion = { scanned: 0, transitioned: 0, animatedEls: 0, infiniteAnimations: 0,
                   layoutTransitionCount: 0, longTransitionCount: 0,
                   layoutTransitions: [], longTransitions: [] };
  if (bodyEl) {
    let i = 0;
    for (const el of bodyEl.querySelectorAll('*')) {
      if (i++ > 4000) break;
      motion.scanned++;
      const s = cs(el);
      if (s.animationName && s.animationName !== 'none') {
        motion.animatedEls++;
        if ((s.animationIterationCount || '').indexOf('infinite') >= 0) motion.infiniteAnimations++;
      }
      const durStr = s.transitionDuration || '';
      if (durStr && durStr !== 'none' && durStr.trim() !== '0s') {
        const durs = durStr.split(',').map((d) => {
          d = d.trim();
          return d.indexOf('ms') >= 0 ? parseFloat(d) / 1000 : parseFloat(d);
        });
        if (durs.some((d) => d > 0)) {
          motion.transitioned++;
          const props = (s.transitionProperty || 'all').split(',').map((p) => p.trim());
          props.forEach((p, idx) => {
            const d = durs.length === 1 ? durs[0] : (durs[idx] !== undefined ? durs[idx] : durs[durs.length - 1]);
            if (!(d > 0)) return;
            if (LAYOUT_PROPS.has(p)) {
              motion.layoutTransitionCount++;
              if (motion.layoutTransitions.length < 8) motion.layoutTransitions.push({ path: pathOf(el), prop: p, dur: r2(d) });
            }
            if (d > 0.3) {
              motion.longTransitionCount++;
              if (motion.longTransitions.length < 8) motion.longTransitions.push({ path: pathOf(el), prop: p, dur: r2(d) });
            }
          });
        }
      }
    }
  }
  if (document.getAnimations) {
    const a = document.getAnimations();
    motion.runningAnimations = a.filter((x) => x.playState === 'running').length;
    motion.totalAnimations = a.length;
  } else {
    motion.runningAnimations = 0; motion.totalAnimations = 0;
  }
  out.motion = motion;

  // ⑥ 터치 타겟 (모바일 뷰포트에서만 의미) ────────────────────────────────────
  const touch = { total: 0, compliant: 0, hardCount: 0, softCount: 0, hard: [], soft: [] };
  if (bodyEl) {
    for (const el of bodyEl.querySelectorAll('a[href], button, [role="button"], input:not([type="hidden"]), select, textarea, summary')) {
      if (!isVisible(el)) continue;
      const s = cs(el);
      if (el.tagName === 'A' && s.display === 'inline' && el.closest('p, li, dd, td, blockquote, figcaption')) continue;
      const r = el.getBoundingClientRect();
      touch.total++;
      const item = { path: pathOf(el), w: Math.round(r.width), h: Math.round(r.height),
                     label: ((el.innerText || el.value || el.getAttribute('aria-label') || '') + '').trim().replace(/\s+/g, ' ').slice(0, 30) };
      if (r.width >= 44 && r.height >= 44) { touch.compliant++; continue; }
      // hard: 한 변이 24px 미만이면서 다른 변도 44px 미만인 진짜 작은 타겟
      // soft: 44px(Apple) 미달 — 넓은 텍스트 링크(예: 354×22)는 soft
      const mn = Math.min(r.width, r.height), mx = Math.max(r.width, r.height);
      if (mn < 24 && mx < 44) {
        touch.hardCount++;
        if (touch.hard.length < 8) touch.hard.push(item);
      } else {
        touch.softCount++;
        if (touch.soft.length < 8) touch.soft.push(item);
      }
    }
  }
  out.touch = touch;

  // ⑦ 명도 대비 ───────────────────────────────────────────────────────────────
  const parseRGB = (str) => {
    if (!str) return null;
    const m = String(str).match(/rgba?\(([^)]+)\)/i);
    if (!m) return null;
    const parts = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (parts.length < 3) return null;
    return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
  };
  const lin = (c) => { c = c / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const contrast = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  };
  const blend = (fg, bg) => {
    const a = fg[3] === undefined ? 1 : fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  };
  const bgOf = (el) => {
    const stack = [];
    let node = el;
    while (node && node.nodeType === 1) {
      const s = cs(node);
      if (s.backgroundImage && s.backgroundImage !== 'none') {
        if (/url\(/i.test(s.backgroundImage)) return null;
        const m = s.backgroundImage.match(/rgba?\([^)]+\)/);
        if (m) {
          const c = parseRGB(m[0]);
          if (c && c[3] > 0) { stack.push(c); if (c[3] >= 0.999) break; }
        }
      }
      const c = parseRGB(s.backgroundColor);
      if (c && c[3] > 0) { stack.push(c); if (c[3] >= 0.999) break; }
      node = node.parentElement;
    }
    let base = [255, 255, 255, 1];
    for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base);
    return base;
  };
  const ct = { checked: 0, pass: 0, fail: 0, unknown: 0, worst: [] };
  if (bodyEl) {
    for (const el of bodyEl.querySelectorAll('p, li, span, a, h1, h2, h3, h4, h5, h6, td, th, dd, dt, figcaption, button, label, small, strong, em, div')) {
      if (ct.checked + ct.unknown > 1200) break;
      let txt = '';
      for (const n of el.childNodes) if (n.nodeType === 3) txt += n.nodeValue;
      txt = txt.trim();
      if (txt.length < 2) continue;
      if (!isVisible(el)) continue;
      const s = cs(el);
      if (s.webkitTextFillColor && /rgba\(0, 0, 0, 0\)/.test(s.webkitTextFillColor)) { ct.unknown++; continue; }
      const fg0 = parseRGB(s.color);
      const bg = bgOf(el);
      if (!fg0 || !bg) { ct.unknown++; continue; }
      const fg = (fg0[3] !== undefined && fg0[3] < 1) ? blend(fg0, bg) : fg0;
      const ratio = contrast(fg, bg);
      const size = parseFloat(s.fontSize) || 16;
      const weight = parseInt(s.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3.0 : 4.5;
      ct.checked++;
      if (ratio + 0.01 >= need) ct.pass++;
      else {
        ct.fail++;
        ct.worst.push({
          path: pathOf(el), text: txt.replace(/\s+/g, ' ').slice(0, 40),
          color: s.color, bg: 'rgb(' + bg.slice(0, 3).map((v) => Math.round(v)).join(',') + ')',
          ratio: r2(ratio), need, size: r1(size), weight
        });
      }
    }
    ct.worst.sort((a, b) => a.ratio - b.ratio);
    ct.worst = ct.worst.slice(0, 10);
  }
  out.contrast = ct;

  // 확장 신호 (Landdding·Backgrounds Supply·Iconly·Wonderlist·Paper) ────────
  const hero = { h1InViewport: false, ctaInViewport: 0, ctaTexts: [], linksInViewport: 0 };
  for (const h of document.querySelectorAll('h1')) {
    if (!isVisible(h)) continue;
    const r = h.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) { hero.h1InViewport = true; break; }
  }
  const CTA_RE = /(시작|바로|체험|보기|열기|다운|받기|문의|신청|참여|구경|둘러|start|get started|try|explore|launch|demo|contact|download|sign up|book)/i;
  if (bodyEl) {
    for (const el of bodyEl.querySelectorAll('a[href], button, [role="button"]')) {
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (!(r.top < vh && r.bottom > 0 && r.width > 20 && r.height > 20)) continue;
      hero.linksInViewport++;
      const label = ((el.innerText || el.getAttribute('aria-label') || '') + '').trim().replace(/\s+/g, ' ');
      if (CTA_RE.test(label)) {
        hero.ctaInViewport++;
        if (hero.ctaTexts.length < 3) hero.ctaTexts.push(label.slice(0, 40));
      }
    }
  }
  out.hero = hero;

  const depth = { bodyBgImage: false, layeredSections: 0, shadowCards: 0, gradientCount: 0, paperSignal: false };
  if (bodyEl) {
    const bs = cs(bodyEl);
    depth.bodyBgImage = bs.backgroundImage !== 'none';
    if (bs.backgroundImage && bs.backgroundImage !== 'none') depth.gradientCount++;
    let i = 0;
    for (const el of bodyEl.querySelectorAll('section, header, main > div, .hero, .hero-section')) {
      if (i++ > 400) break;
      const s = cs(el);
      if (s.backgroundImage && s.backgroundImage !== 'none') { depth.layeredSections++; depth.gradientCount++; }
    }
    i = 0;
    for (const el of bodyEl.querySelectorAll('div, article, li, figure')) {
      if (i++ > 3000) break;
      const s = cs(el);
      if (s.boxShadow && s.boxShadow !== 'none' && /rgba?\(/.test(s.boxShadow)) depth.shadowCards++;
    }
    const html = (document.body.innerText || '') + ' ' + Array.from(document.querySelectorAll('img')).map((i2) => (i2.alt || '') + ' ' + (i2.src || '')).join(' ');
    depth.paperSignal = /(한지|종이|paper|archive|기록|고문서|texture|질감|grain)/i.test(html) ||
                        Array.from(document.querySelectorAll('*')).some((el) => /(paper|grain|texture|한지)/i.test(el.className && el.className.toString ? el.className.toString() : ''));
  }
  out.depth = depth;

  const svgs = document.querySelectorAll('svg');
  const strokes = {};
  for (const s of svgs) {
    const w = s.getAttribute('stroke-width');
    if (w) strokes[w] = (strokes[w] || 0) + 1;
  }
  out.icons = { svgCount: svgs.length, strokeWidths: Object.keys(strokes).slice(0, 6) };

  let tokenCount = 0;
  try {
    for (const name of Array.from(cs(document.documentElement))) {
      if (name.indexOf('--') === 0) tokenCount++;
    }
  } catch (e) {}
  out.tokens = { cssCustomProperties: tokenCount };
  out.sections = { sectionCount: document.querySelectorAll('section').length, navCount: document.querySelectorAll('nav, [role="navigation"]').length };

  return out;
}
"""

CSS_TEXT_JS = r"""
() => {
  const sheets = [];
  for (const s of Array.from(document.styleSheets)) {
    let text = null;
    try {
      let t = '';
      for (const rule of Array.from(s.cssRules)) t += rule.cssText + '\n';
      text = t;
    } catch (e) {
      text = null;
    }
    sheets.push({ href: s.href || null, text });
  }
  return sheets;
}
"""

MOTION_PROBE_JS = r"""
() => {
  const out = { animated: 0, transitions: 0, running: 0 };
  if (!document.body) return out;
  let i = 0;
  for (const el of document.body.querySelectorAll('*')) {
    if (i++ > 3000) break;
    const s = getComputedStyle(el);
    if (s.animationName && s.animationName !== 'none') out.animated++;
    const d = s.transitionDuration || '';
    if (d && d !== 'none' && d.trim() !== '0s') {
      if (d.split(',').some((x) => parseFloat(x) > 0)) out.transitions++;
    }
  }
  if (document.getAnimations) {
    out.running = document.getAnimations().filter((a) => a.playState === 'running').length;
  }
  return out;
}
"""


# ──────────────────────────────────────────────────────────────────────────────
# 유틸리티
# ──────────────────────────────────────────────────────────────────────────────

def now_kst() -> str:
    return datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S KST")


def slugify(url: str) -> str:
    host_path = re.sub(r"^https?://", "", url).rstrip("/")
    slug = re.sub(r"[^A-Za-z0-9._-]+", "-", host_path).strip("-")
    if len(slug) > 60:
        slug = slug[:60].rstrip("-")
    return slug or "site"


def ensure_linux_libs() -> None:
    """샌드박스 리눅스에서 Chromium이 요구하는 공유 라이브러리 경로를 붙인다."""
    if platform.system() != "Linux":
        return
    candidates = []
    env_dir = os.environ.get("DESIGN17_PW_LIBS")
    if env_dir:
        candidates.append(env_dir)
    here = Path(__file__).resolve().parent
    for rel in ("../pwlibs", "../.pwlibs", "pwlibs", os.path.expanduser("~/pwlibs"), "/workspace/pwlibs"):
        candidates.append(str((here / rel).resolve()) if not rel.startswith("/") else rel)
    extra = os.pathsep.join([c for c in candidates if c and Path(c).is_dir()])
    if not extra:
        return
    cur = os.environ.get("LD_LIBRARY_PATH", "")
    if extra not in cur:
        os.environ["LD_LIBRARY_PATH"] = (extra + os.pathsep + cur).strip(os.pathsep)


def import_playwright():
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
        return sync_playwright
    except Exception as exc:  # pragma: no cover
        print(
            "Playwright를 불러오지 못했습니다.\n"
            "  pip install playwright\n"
            "  python -m playwright install chromium\n"
            f"원인: {exc}",
            file=sys.stderr,
        )
        raise SystemExit(2)


def launch_browser(playwright, args):
    attempts = [
        dict(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"]),
    ]
    last = None
    for kwargs in attempts:
        try:
            return playwright.chromium.launch(**kwargs)
        except Exception as exc:  # pragma: no cover
            last = exc
            ensure_linux_libs()
    raise SystemExit(f"Chromium 실행 실패: {last}")


def is_ignorable(text: str) -> bool:
    return any(re.search(p, text, re.I) for p in IGNORE_PATTERNS)


def fetch_css_text(context, sheets) -> tuple[str, int]:
    chunks, blocked = [], 0
    for s in sheets:
        if s.get("text"):
            chunks.append(s["text"])
        elif s.get("href"):
            blocked += 1
            try:
                resp = context.request.get(s["href"], timeout=15000)
                if resp.ok:
                    chunks.append(resp.text())
            except Exception:
                pass
    text = "\n".join(chunks)
    return text[:4_000_000], blocked


# ──────────────────────────────────────────────────────────────────────────────
# 감사 실행
# ──────────────────────────────────────────────────────────────────────────────

def audit_viewport(browser, url: str, width: int, height: int, args, label: str) -> dict:
    ctx_opts = dict(
        viewport={"width": width, "height": height},
        device_scale_factor=1,
        locale="ko-KR",
        reduced_motion="no-preference",
        ignore_https_errors=True,
    )
    if args.user_agent or UA:
        ctx_opts["user_agent"] = args.user_agent or UA
    context = browser.new_context(**ctx_opts)
    page = context.new_page()
    page.set_default_timeout(args.timeout * 1000)

    console_errors, warnings, page_errors, failed_requests = [], [], [], []

    def on_console(msg):
        if msg.type == "error":
            console_errors.append({"text": (msg.text or "")[:300], "loc": (msg.location or {}).get("url", "")})
        elif msg.type == "warning":
            if len(warnings) < 20:
                warnings.append((msg.text or "")[:200])

    def on_pageerror(err):
        page_errors.append({"text": str(err)[:300]})

    def on_requestfailed(req):
        if len(failed_requests) < 15:
            failed_requests.append({"url": req.url[:200], "error": (req.failure or "")[:120]})

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    page.on("requestfailed", on_requestfailed)

    result = {
        "viewport": {"width": width, "height": height, "kind": "desktop" if width >= 1024 else "mobile"},
        "url": url,
        "label": label,
        "status": None,
        "navError": None,
        "metrics": None,
        "consoleErrors": [],
        "pageErrors": [],
        "failedRequests": [],
        "warnings": [],
        "css": {"reducedMotionQuery": None, "hasWillChange": None, "blockedSheets": 0, "bytes": 0},
        "motionProbe": None,
        "screenshot": None,
        "durationMs": None,
    }

    started = datetime.now()
    try:
        resp = page.goto(url, wait_until="domcontentloaded", timeout=args.timeout * 1000)
        result["status"] = resp.status if resp else None
    except Exception as exc:
        result["navError"] = str(exc)[:400]

    try:
        page.wait_for_load_state("load", timeout=min(15000, args.timeout * 1000))
    except Exception:
        pass
    try:
        page.wait_for_timeout(args.settle_ms)
    except Exception:
        pass

    try:
        metrics = page.evaluate(PAGE_METRICS_JS)
        result["metrics"] = metrics
    except Exception as exc:
        result["metrics"] = None
        result["navError"] = (result["navError"] or "") + f" | metrics: {exc}"[:300]

    # CSS 텍스트 — prefers-reduced-motion / will-change 판정
    try:
        sheets = page.evaluate(CSS_TEXT_JS)
        css_text, blocked = fetch_css_text(context, sheets)
        result["css"] = {
            "reducedMotionQuery": bool(re.search(r"prefers-reduced-motion", css_text, re.I)),
            "hasWillChange": bool(re.search(r"will-change\s*:", css_text, re.I)),
            "blockedSheets": blocked,
            "bytes": len(css_text),
            "keyframes": len(re.findall(r"@keyframes", css_text, re.I)),
            "customProperties": len(set(re.findall(r"(--[A-Za-z0-9_-]+)\s*:", css_text))),
        }
    except Exception as exc:
        result["css"]["error"] = str(exc)[:200]

    # 모션 기능 프로브: no-preference vs reduce
    try:
        normal = page.evaluate(MOTION_PROBE_JS)
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_timeout(250)
        reduced = page.evaluate(MOTION_PROBE_JS)
        page.emulate_media(reduced_motion="no-preference")
        result["motionProbe"] = {"normal": normal, "reduce": reduced}
    except Exception as exc:
        result["motionProbe"] = {"error": str(exc)[:200]}

    if args.shots:
        try:
            context_png = f"{slugify(url)}-{width}x{height}.png"
            target = Path(args.out_dir) / "shots" / context_png
            target.parent.mkdir(parents=True, exist_ok=True)
            clip_h = min(max((result["metrics"]["doc"].get("pageHeight") if result["metrics"] else height), height), 6000)
            page.screenshot(path=str(target), full_page=True,
                            clip={"x": 0, "y": 0, "width": width, "height": clip_h})
            result["screenshot"] = str(target)
        except Exception as exc:
            result["screenshot"] = None
            result["screenshotError"] = str(exc)[:200]

    result["consoleErrors"] = console_errors[:20]
    result["pageErrors"] = page_errors[:20]
    result["failedRequests"] = failed_requests
    result["warnings"] = warnings
    result["durationMs"] = int((datetime.now() - started).total_seconds() * 1000)

    try:
        context.close()
    except Exception:
        pass
    return result


def audit_site(browser, url: str, args, label: str) -> dict:
    desktop = audit_viewport(browser, url, DESKTOP[0], DESKTOP[1], args, label)
    mobile = audit_viewport(browser, url, MOBILE[0], MOBILE[1], args, label)
    return {"url": url, "label": label, "desktop": desktop, "mobile": mobile}


# ──────────────────────────────────────────────────────────────────────────────
# 채점
# ──────────────────────────────────────────────────────────────────────────────

def _num(v, default=0.0):
    try:
        return float(v)
    except Exception:
        return default


def score_site(site: dict) -> dict:
    d, m = site["desktop"], site["mobile"]
    dm, mm = d.get("metrics"), m.get("metrics")
    criteria = []

    if not dm and not mm:
        for key, name, ref, mx in [
            ("overflow", "① 가로 넘침 0", "Mobbin / BeUI", 20),
            ("errors", "② 콘솔·페이지 오류 0", "안정성", 15),
            ("type", "③ 타이포 위계", "Font in Logo / Recent Design", 15),
            ("footer", "④ 푸터 구조", "Footer Design", 15),
            ("motion", "⑤ 60fps·reduced-motion", "60FPS / Motion in Design", 15),
            ("touch", "⑥ 터치 타겟", "BeUI / Mobbin", 10),
            ("contrast", "⑦ 명도 대비", "WCAG AA", 10),
        ]:
            criteria.append({"key": key, "name": name, "ref": ref, "max": mx, "score": 0.0,
                             "status": "error", "summary": "측정 실패", "evidence": [d.get("navError") or "페이지를 열지 못했습니다."]})
        return {"criteria": criteria, "total": 0.0, "grade": "F", "measured": False}

    dm = dm or {}
    mm = mm or {}

    # ① 가로 넘침 ─────────────────────────────────────────────────────────────
    def overflow_component(info, mx):
        if not info:
            return 0.0, "측정 없음"
        px = info["overflow"]["px"]
        off = len(info["overflow"]["offenders"])
        if px <= 1 and off == 0:
            return mx, "넘침 0px"
        if px <= 1:
            return mx * 0.8, f"문서 넘침 0px (클리핑 후보 {off}개)"
        if px <= 8:
            return mx * 0.5, f"넘침 {px}px"
        if px <= 32:
            return mx * 0.25, f"넘침 {px}px"
        return 0.0, f"넘침 {px}px"

    d_ov, d_txt = overflow_component(dm, 8)
    m_ov, m_txt = overflow_component(mm, 12)
    ov_evidence = []
    if dm:
        ov_evidence.append(f"1920px — 스크롤 폭 {dm['overflow']['scrollW']}px / 뷰포트 {dm['overflow']['viewportW']}px · {d_txt}")
    if mm:
        ov_evidence.append(f"390px — 스크롤 폭 {mm['overflow']['scrollW']}px / 뷰포트 {mm['overflow']['viewportW']}px · {m_txt}")
    for off in (mm.get("overflow", {}).get("offenders") or [])[:5]:
        ov_evidence.append(f"390px 넘침 후보 `{off['path']}` ({off['over']}px 초과, 폭 {off['width']}px) {off.get('text','')}")
    for off in (dm.get("overflow", {}).get("offenders") or [])[:3]:
        ov_evidence.append(f"1920px 넘침 후보 `{off['path']}` ({off['over']}px 초과)")
    criteria.append({
        "key": "overflow", "name": "① 가로 넘침 0", "ref": "Mobbin / BeUI", "max": 20,
        "score": round(d_ov + m_ov, 1),
        "status": "pass" if (d_ov + m_ov) >= 19.5 else ("warn" if (d_ov + m_ov) > 0 else "fail"),
        "summary": f"{m_txt} (390) · {d_txt} (1920)", "evidence": ov_evidence,
    })

    # ② 오류 ──────────────────────────────────────────────────────────────────
    def errors_component(result):
        all_err = list(result.get("consoleErrors") or []) + [{"text": e["text"], "loc": ""} for e in (result.get("pageErrors") or [])]
        counted = [e for e in all_err if not is_ignorable(e["text"])]
        return counted, all_err

    d_err, d_all = errors_component(d)
    m_err, m_all = errors_component(m)
    total_err = d_err + m_err
    n = len(total_err)
    if n == 0:
        e_score = 15.0
    elif n <= 2:
        e_score = 9.0
    elif n <= 5:
        e_score = 5.0
    elif n <= 10:
        e_score = 2.0
    else:
        e_score = 0.0
    e_evidence = []
    for e in total_err[:6]:
        e_evidence.append(f"{e['text'][:160]}")
    ignored = len(d_all) + len(m_all) - n
    if ignored:
        e_evidence.append(f"(헤드리스 환경 잡음 {ignored}건은 점수에서 제외)")
    if not e_evidence:
        e_evidence.append("콘솔 오류 0 · 페이지 예외 0")
    criteria.append({
        "key": "errors", "name": "② 콘솔·페이지 오류 0", "ref": "안정성", "max": 15,
        "score": e_score, "status": "pass" if n == 0 else ("warn" if n <= 2 else "fail"),
        "summary": f"오류 {n}건 (1920 {len(d_err)} · 390 {len(m_err)})", "evidence": e_evidence,
    })

    # ③ 타이포 위계 ───────────────────────────────────────────────────────────
    t = dm.get("type") or mm.get("type") or {}
    ratio = _num(t.get("ratio"))
    h1c = int(t.get("h1Count") or 0)
    h2s, h3s = _num(t.get("h2Size")), _num(t.get("h3Size"))
    h1s = _num(t.get("h1Size"))
    ty = 0.0
    if ratio >= 1.8:
        ty += 8
    elif ratio >= 1.6:
        ty += 7
    elif ratio >= 1.4:
        ty += 4
    body_size = _num(t.get("bodySize"))
    readability_note = None
    if body_size and body_size < 14:
        ty -= 3
        readability_note = f"본문 {body_size}px — 한국어 본문은 16px 이상 권장(작은 본문은 H1 비율을 실제보다 좋아 보이게 함)"
    elif body_size and body_size < 15:
        ty -= 1.5
        readability_note = f"본문 {body_size}px — 16px 권장"
    ty = max(0.0, ty)
    ty += 2 if h1c == 1 else (1 if h1c > 1 else 0)
    if ratio >= 1.4:
        ty += 2
    if h2s and h3s:
        ty += 3 if (h1s >= h2s >= h3s) else 1
    elif h2s and ratio >= 1.4:
        ty += 2
    elif h1s and ratio >= 1.4:
        ty += 1
    ty_evidence = [
        f"본문 {t.get('bodySize','?')}px · H1 {t.get('h1Size','?')}px → 비율 **{ratio}:1** (기준 1.6:1)",
        f"H1 {h1c}개 · H2 {t.get('h2Count',0)}개 · H3 {t.get('h3Count',0)}개",
        f"크기: H1 {h1s}px / H2 {h2s}px / H3 {h3s}px",
    ]
    if t.get("h1Text"):
        ty_evidence.append(f"H1 문구: “{t['h1Text']}”")
    if readability_note:
        ty_evidence.append(f"⚠️ {readability_note}")
    if t.get("fontFamilies"):
        ty_evidence.append(f"폰트 계열 {t.get('fontFamilyCount', len(t['fontFamilies']))}종 사용: {', '.join(t['fontFamilies'][:5])}")
    criteria.append({
        "key": "type", "name": "③ 타이포 위계", "ref": "Font in Logo / Recent Design", "max": 15,
        "score": round(ty, 1), "status": "pass" if ty >= 13 else ("warn" if ty >= 8 else "fail"),
        "summary": f"H1/본문 {ratio}:1 · H1 {h1c}개", "evidence": ty_evidence,
    })

    # ④ 푸터 ──────────────────────────────────────────────────────────────────
    f = dm.get("footer") or mm.get("footer") or {}
    fo = 0.0
    if f.get("found"):
        fo += 5 if (_num(f.get("height")) >= 40) else 3
        links = int(f.get("links") or 0)
        fo += 4 if links >= 3 else (2 if links >= 1 else 0)
        fo += 3 if f.get("hasCopyright") else 0
        fo += 3 if f.get("hasSource") else 0
    fo_evidence = []
    if f.get("found"):
        fo_evidence.append(f"푸터 발견 (`{f.get('tag','footer')}`, 높이 {f.get('height')}px)")
        fo_evidence.append(f"링크 {f.get('links')}개 · 저작권 표기 {'있음' if f.get('hasCopyright') else '없음'} · 출처/버전/약관 {'있음' if f.get('hasSource') else '없음'}")
        if f.get("text"):
            fo_evidence.append(f"문구: “{f['text'][:160]}”")
    else:
        fo_evidence.append("`<footer>` / `[role=contentinfo]` 없음 — Footer Design 기준 미충족")
    criteria.append({
        "key": "footer", "name": "④ 푸터 구조", "ref": "Footer Design", "max": 15,
        "score": round(fo, 1), "status": "pass" if fo >= 13 else ("warn" if fo >= 7 else "fail"),
        "summary": ("푸터 있음 · 링크 %s개" % f.get("links")) if f.get("found") else "푸터 없음",
        "evidence": fo_evidence,
    })

    # ⑤ 모션 ──────────────────────────────────────────────────────────────────
    probe = d.get("motionProbe") or {}
    normal, reduced = probe.get("normal"), probe.get("reduce")
    n_anim = n_tr = r_anim = r_tr = None
    if normal and reduced:
        n_anim, n_tr = normal.get("animated", 0), normal.get("transitions", 0)
        r_anim, r_tr = reduced.get("animated", 0), reduced.get("transitions", 0)
    base = (n_anim or 0) + (n_tr or 0)
    after = (r_anim or 0) + (r_tr or 0)
    respect = bool(normal and reduced and base > 0 and after <= base * 0.6)
    css_query = bool(d.get("css", {}).get("reducedMotionQuery") or m.get("css", {}).get("reducedMotionQuery"))
    mo = 0.0
    if respect:
        mo += 7
    elif css_query:
        mo += 4
    layout_n = int((dm.get("motion") or {}).get("layoutTransitionCount") or 0)
    mo += 5 if layout_n == 0 else (3 if layout_n <= 3 else 0)
    long_n = int((min([(dm.get("motion") or {}).get("longTransitionCount") or 0,
                        (mm.get("motion") or {}).get("longTransitionCount") or 0])) if dm and mm else 0)
    mo += 3 if long_n <= 3 else (1.5 if long_n <= 8 else 0)
    mo_evidence = [
        f"`prefers-reduced-motion` CSS {'있음' if css_query else '없음'} · 기능 반응 {'확인' if respect else '없음/미확인'}"
        + (f" (애니메이션 {base}개 → {after}개)" if normal and reduced else ""),
        f"레이아웃 속성 트랜지션 {layout_n}개 (width·height·top·left 등 → GPU 비친화)",
        f"0.3초 초과 트랜지션 {long_n}개 · 정의된 @keyframes {(d.get('css') or {}).get('keyframes', '?')}개",
    ]
    mtr = (dm.get("motion") or {})
    for item in (mtr.get("layoutTransitions") or [])[:4]:
        mo_evidence.append(f"레이아웃 트랜지션 `{item['path']}` — `{item['prop']}` {item['dur']}s")
    for item in (mtr.get("longTransitions") or [])[:3]:
        mo_evidence.append(f"긴 트랜지션 `{item['path']}` — `{item['prop']}` {item['dur']}s")
    criteria.append({
        "key": "motion", "name": "⑤ 60fps·reduced-motion", "ref": "60FPS / Motion in Design", "max": 15,
        "score": round(mo, 1), "status": "pass" if mo >= 13 else ("warn" if mo >= 8 else "fail"),
        "summary": f"reduced-motion {'대응' if respect or css_query else '없음'} · 레이아웃 트랜지션 {layout_n}개",
        "evidence": mo_evidence,
    })

    # ⑥ 터치 타겟 ─────────────────────────────────────────────────────────────
    tt = (mm.get("touch") or {})
    total_t = int(tt.get("total") or 0)
    hard = int(tt.get("hardCount") or 0)
    soft = int(tt.get("softCount") or 0)
    if total_t:
        ratio_ok = (total_t - hard - soft) / total_t
        # 44px 미만은 감점: 24px 미만(hard)은 2배, 24~43px(soft)은 0.5배
        penalty = (hard * 2.0 + soft * 0.5) / total_t
        to = max(0.0, min(10.0, 10.0 * (1.0 - penalty)))
    else:
        ratio_ok = 0.0
        to = 0.0
    if hard > 0:
        to = min(to, 6.0)
    to_evidence = [f"390px 상호작용 요소 {total_t}개 중 44px 미만 {hard + soft}개 (작은 타겟 {hard}개 · 24~43px {soft}개) → 충족률 {round(ratio_ok*100,1)}%"]
    for it in (tt.get("hard") or [])[:4]:
        to_evidence.append(f"작음 `{it['path']}` {it['w']}×{it['h']}px “{it['label']}”")
    for it in (tt.get("soft") or [])[:3]:
        to_evidence.append(f"약간 작음 `{it['path']}` {it['w']}×{it['h']}px “{it['label']}”")
    criteria.append({
        "key": "touch", "name": "⑥ 터치 타겟", "ref": "BeUI / Mobbin", "max": 10,
        "score": round(to, 1), "status": "pass" if to >= 9 else ("warn" if to >= 4 else "fail"),
        "summary": f"44px 충족률 {round(ratio_ok*100,1)}% ({total_t}개)", "evidence": to_evidence,
    })

    # ⑦ 명도 대비 ─────────────────────────────────────────────────────────────
    c = dm.get("contrast") or mm.get("contrast") or {}
    checked = int(c.get("checked") or 0)
    passed = int(c.get("pass") or 0)
    unknown = int(c.get("unknown") or 0)
    pass_ratio = (passed / checked) if checked else 0.0
    unknown_ratio = (unknown / (checked + unknown)) if (checked + unknown) else 0.0
    if checked == 0:
        co = 0.0
    elif pass_ratio >= 0.98:
        co = 10.0
    elif pass_ratio >= 0.92:
        co = 8.0
    elif pass_ratio >= 0.85:
        co = 5.0
    elif pass_ratio >= 0.70:
        co = 2.0
    else:
        co = 0.0
    if unknown_ratio > 0.5:
        co = min(co, 6.0)
    co_evidence = [f"검사 {checked}개 · 통과 {passed}개 ({round(pass_ratio*100,1)}%) · 미달 {checked-passed}개 · 판정불가(배경 이미지) {unknown}개"]
    for w in (c.get("worst") or [])[:6]:
        co_evidence.append(f"{w['ratio']}:1 (기준 {w['need']}:1) `{w['color']}` on `{w['bg']}` — “{w['text'][:30]}”")
    criteria.append({
        "key": "contrast", "name": "⑦ 명도 대비", "ref": "WCAG AA", "max": 10,
        "score": round(co, 1), "status": "pass" if co >= 9 else ("warn" if co >= 4 else "fail"),
        "summary": f"통과율 {round(pass_ratio*100,1)}% ({passed}/{checked})", "evidence": co_evidence,
    })

    total = round(sum(x["score"] for x in criteria), 1)
    if total >= 97:
        grade = "A+"
    elif total >= 90:
        grade = "A"
    elif total >= 80:
        grade = "B"
    elif total >= 70:
        grade = "C"
    elif total >= 60:
        grade = "D"
    else:
        grade = "F"

    return {"criteria": criteria, "total": total, "grade": grade, "measured": True,
            "max": 100, "summary": site_summary(dm, mm, d, m)}


def site_summary(dm: dict, mm: dict, d: dict, m: dict) -> dict:
    return {
        "title": (dm or mm or {}).get("doc", {}).get("title", ""),
        "status": d.get("status"),
        "desktop": {
            "overflowPx": ((dm or {}).get("overflow") or {}).get("px"),
            "errors": len([e for e in (d.get("consoleErrors") or []) if not is_ignorable(e["text"])]) + len(d.get("pageErrors") or []),
            "h1": ((dm or {}).get("type") or {}).get("h1Text", ""),
            "bodyHeight": ((dm or {}).get("doc") or {}).get("bodyHeight"),
            "durationMs": d.get("durationMs"),
        },
        "mobile": {
            "overflowPx": ((mm or {}).get("overflow") or {}).get("px"),
            "errors": len([e for e in (m.get("consoleErrors") or []) if not is_ignorable(e["text"])]) + len(m.get("pageErrors") or []),
            "touchTotal": ((mm or {}).get("touch") or {}).get("total"),
            "durationMs": m.get("durationMs"),
        },
    }


# ──────────────────────────────────────────────────────────────────────────────
# 개선 액션 생성
# ──────────────────────────────────────────────────────────────────────────────

def build_actions(site: dict, scored: dict) -> list:
    actions = []
    d, m = site["desktop"], site["mobile"]
    dm, mm = d.get("metrics") or {}, m.get("metrics") or {}

    by_key = {c["key"]: c for c in scored["criteria"]}

    # P0: 넘침
    mob = (mm.get("overflow") or {})
    if mob.get("px", 0) > 1:
        worst = (mob.get("offenders") or [{}])[0]
        actions.append({
            "priority": "P0",
            "title": f"390px 가로 넘침 {mob['px']}px 제거",
            "detail": (
                f"원인 후보 `{worst.get('path','?')}` (폭 {worst.get('width','?')}px, {worst.get('over','?')}px 초과). "
                "`html,body{overflow-x:clip}`로 덮기 전에, `width:100vw`+`padding` 조합을 `width:100%`로, "
                "고정 폭(`min-width:600px` 등)은 `max-width:100%`로 바꾸는 것이 근본 수정. "
                "표·코드블록은 `overflow-x:auto` 컨테이너로 감싼다."
            ),
        })
    # P0: 오류
    if by_key["errors"]["score"] < 15:
        msg = next((e["text"] for e in (d.get("consoleErrors") or []) if not is_ignorable(e["text"])), "")
        actions.append({
            "priority": "P0",
            "title": "콘솔·페이지 오류 정리",
            "detail": f"대표 오류: {msg[:160] or '페이지 예외'} — 리소스 404, 정의되지 않은 전역 함수, CSP 차단 순으로 확인.",
        })
    # P1: 타이포
    if by_key["type"]["score"] < 13:
        t = dm.get("type") or {}
        body_sz = _num(t.get("bodySize"))
        if body_sz and body_sz < 15:
            actions.append({
                "priority": "P1",
                "title": f"본문 글자 크기 {body_sz}px → 16px 이상",
                "detail": (
                    "본문·카드 설명을 `font-size:1rem`(16px)·`line-height:1.7`로 올리고, 10~13px은 각주·라벨에만 남긴다. "
                    "H1은 이미 충분히 크므로(비율 %s:1) 위계는 유지된다." % t.get("ratio", "?")
                ),
            })
        else:
            actions.append({
                "priority": "P1",
                "title": f"타이포 위계 강화 (현재 H1/본문 {t.get('ratio','?')}:1)",
                "detail": (
                    "H1을 `clamp(2.4rem, 4.2vw, 4rem)`, 섹션 제목 H2 `clamp(1.6rem, 2.4vw, 2.2rem)`, "
                    "본문 16~18px·`line-height:1.7`로 잡아 비율 1.6:1 이상 확보. H1은 페이지당 1개."
                ),
            })
    # P1: 푸터
    if by_key["footer"]["score"] < 13:
        actions.append({
            "priority": "P1",
            "title": "푸터 3열 구조(링크·출처·저작권/버전) 보강",
            "detail": (
                "`<footer>`에 ① 서비스·문서·GitHub 링크 3개 이상 ② 데이터 출처(국가기록원·공공데이터 등) "
                "③ `© 2026 창기` + `v1.0.0` + 최종 갱신일. 모바일에서는 1열 스택, 링크 높이 44px."
            ),
        })
    # P1: 모션
    if by_key["motion"]["score"] < 13:
        mo = dm.get("motion") or {}
        actions.append({
            "priority": "P1",
            "title": "prefers-reduced-motion 대응 + GPU 친화 트랜지션",
            "detail": (
                "`@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;"
                "animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}` 추가. "
                f"레이아웃 속성 트랜지션 {mo.get('layoutTransitionCount',0)}개를 `transform`/`opacity`로 교체, "
                "지속시간 150~250ms·`cubic-bezier(.2,.8,.2,1)` 유지."
            ),
        })
    # P1: 대비
    if by_key["contrast"]["score"] < 9:
        w = ((dm.get("contrast") or {}).get("worst") or [{}])[0]
        actions.append({
            "priority": "P1",
            "title": "본문 명도 대비 4.5:1 확보",
            "detail": (
                (f"최악 `{w.get('color')}` on `{w.get('bg')}` = {w.get('ratio')}:1 — " if w else "")
                + "회색 본문은 `#5b6472` 이하로 어둡게, 이미지 위 텍스트는 스크림(`linear-gradient`) 또는 `text-shadow` 병행."
            ),
        })
    # P2: 터치
    if by_key["touch"]["score"] < 9:
        tt = mm.get("touch") or {}
        actions.append({
            "priority": "P2",
            "title": "모바일 터치 타겟 44×44px",
            "detail": (
                f"44px 미만 {int(tt.get('hardCount',0))+int(tt.get('softCount',0))}개. "
                "버튼·아이콘 링크에 `min-height:44px; min-width:44px; display:inline-flex; align-items:center`, "
                "칩 사이 간격 `gap:8px` 이상."
            ),
        })

    hero = dm.get("hero") or {}
    if not hero.get("h1InViewport") or hero.get("ctaInViewport", 0) == 0:
        actions.append({
            "priority": "P1",
            "title": "히어로에 H1 + CTA 1개 이상 배치 (Landdding)",
            "detail": "첫 화면(1080px) 안에 H1과 주 CTA(‘바로 체험하기’ 등)를 함께 두고, 부제는 1~2줄로 제한.",
        })
    depth = dm.get("depth") or {}
    if not depth.get("bodyBgImage") and depth.get("layeredSections", 0) < 2:
        actions.append({
            "priority": "P2",
            "title": "배경 깊이감 2~3레이어 (Backgrounds Supply)",
            "detail": "종이/한지 그라디언트 1겹 + 미세 노이즈(SVG turbulence, opacity .04) + 카드 그림자 1단계로 깊이를 만든다.",
        })
    if (dm.get("tokens") or {}).get("cssCustomProperties", 0) < 8:
        actions.append({
            "priority": "P2",
            "title": "디자인 토큰 정리 (Wonderlist)",
            "detail": "`:root`에 `--ink/--paper/--brand/--line/--radius/--shadow/--space-*` 8개 이상 정의하고 컴포넌트가 참조하게 한다.",
        })
    return actions


# ──────────────────────────────────────────────────────────────────────────────
# 리포트 렌더링
# ──────────────────────────────────────────────────────────────────────────────

def esc(s) -> str:
    return str(s).replace("|", "\\|").replace("\n", " ")


def render_markdown(doc: dict) -> str:
    lines = []
    lines.append("# 🎨 AI 디자인 17선 자동 감사 리포트")
    lines.append("")
    lines.append(f"- 실행 시각: **{doc['meta']['generated_at']}**")
    lines.append(f"- 감사 도구: `design_17_audit.py` v{doc['meta']['version']} · Playwright Chromium {doc['meta'].get('browser','')}")
    lines.append(f"- 뷰포트: 1920×1080 (데스크톱) · 390×844 (모바일, Mobbin)")
    lines.append(f"- 대상 {len(doc['sites'])}곳 · 기준: references/design-17-sites.md")
    lines.append("")
    lines.append("## 종합 요약")
    lines.append("")
    lines.append("| # | 대상 | 점수 | 등급 | 넘침 1920/390 | 오류 | 타이포 | 푸터 | 모션 | 터치 | 대비 |")
    lines.append("|---|---|---|---|---|---|---|---|---|---|---|")
    for i, s in enumerate(doc["sites"], 1):
        c = {x["key"]: x for x in s["scored"]["criteria"]}
        sm = s["scored"].get("summary", {})
        lines.append(
            f"| {i} | [{esc(s['label'])}]({s['url']}) | **{s['scored']['total']}**/100 | {s['scored']['grade']} | "
            f"{esc(_fmt_px(sm.get('desktop',{}).get('overflowPx')))} / {esc(_fmt_px(sm.get('mobile',{}).get('overflowPx')))} | "
            f"{sm.get('desktop',{}).get('errors','-')} | {c['type']['score']}/15 | {c['footer']['score']}/15 | "
            f"{c['motion']['score']}/15 | {c['touch']['score']}/10 | {c['contrast']['score']}/10 |"
        )
    lines.append("")
    lines.append("> 기준 100점 · A+ ≥97 · A ≥90 · B ≥80 · C ≥70 · D ≥60 · F <60")
    lines.append("")

    for i, s in enumerate(doc["sites"], 1):
        sc = s["scored"]
        lines.append(f"## {i}. {s['label']}")
        lines.append("")
        lines.append(f"`{s['url']}` · HTTP {s['desktop'].get('status')} · 문서 제목: “{esc(sc.get('summary',{}).get('title',''))}”")
        lines.append("")
        lines.append(f"### 종합 **{sc['total']} / 100 — {sc['grade']}**")
        lines.append("")
        lines.append("| 기준 | 레퍼런스 | 점수 | 판정 | 실측 |")
        lines.append("|---|---|---|---|---|")
        for c in sc["criteria"]:
            icon = {"pass": "✅", "warn": "⚠️", "fail": "❌", "error": "⛔"}.get(c["status"], "•")
            lines.append(f"| {c['name']} | {c['ref']} | **{c['score']}**/{c['max']} | {icon} {c['status']} | {esc(c['summary'])} |")
        lines.append("")
        lines.append("#### 기준별 근거")
        lines.append("")
        for c in sc["criteria"]:
            lines.append(f"**{c['name']} — {c['score']}/{c['max']}**")
            for e in c["evidence"]:
                lines.append(f"- {e}")
            lines.append("")
        actions = s.get("actions") or []
        if actions:
            lines.append("#### 개선 액션 (우선순위)")
            lines.append("")
            for a in actions:
                lines.append(f"- **[{a['priority']}] {a['title']}** — {a['detail']}")
            lines.append("")
        lines.append("#### 17선 준수표")
        lines.append("")
        lines.append("| # | 레퍼런스 | 원칙 | 자동 감사 | 결과 |")
        lines.append("|---|---|---|---|---|")
        for num, name, principle, auto in MATRIX:
            lines.append(f"| {num} | {name} | {principle} | {auto} | {esc(_matrix_result(num, s, sc))} |")
        lines.append("")
        hero = ((s["desktop"].get("metrics") or {}).get("hero") or {})
        depth = ((s["desktop"].get("metrics") or {}).get("depth") or {})
        icons = ((s["desktop"].get("metrics") or {}).get("icons") or {})
        tokens = ((s["desktop"].get("metrics") or {}).get("tokens") or {})
        sections = ((s["desktop"].get("metrics") or {}).get("sections") or {})
        lines.append("#### 확장 신호 (17선 중 자동 판정 보조 항목)")
        lines.append("")
        lines.append(f"- 히어로 H1 첫 화면 노출: {'✅' if hero.get('h1InViewport') else '❌'} · 첫 화면 CTA {hero.get('ctaInViewport',0)}개 {('(' + ', '.join(hero.get('ctaTexts',[]))+')') if hero.get('ctaTexts') else ''}")
        lines.append(f"- 배경 레이어: 본문 배경 이미지 {'있음' if depth.get('bodyBgImage') else '없음'} · 레이어 섹션 {depth.get('layeredSections',0)}개 · 그림자 카드 {depth.get('shadowCards',0)}개")
        lines.append(f"- 아이콘: SVG {icons.get('svgCount',0)}개 · stroke-width 종류 {len(icons.get('strokeWidths',[]))}종")
        lines.append(f"- 디자인 토큰: CSS 사용자 변수 {tokens.get('cssCustomProperties',0)}개 · 섹션 {sections.get('sectionCount',0)}개")
        lines.append("")
        if s["desktop"].get("screenshot") or s["mobile"].get("screenshot"):
            lines.append("#### 스크린샷")
            lines.append("")
            for shot in [s["desktop"].get("screenshot"), s["mobile"].get("screenshot")]:
                if shot:
                    lines.append(f"- `{shot}`")
            lines.append("")
        lines.append("---")
        lines.append("")

    lines.append("## 부록 — 재현 방법")
    lines.append("")
    lines.append("```bash")
    lines.append("python scripts/design_17_audit.py " + " ".join(f'"{s["url"]}"' for s in doc["sites"]) + " \\")
    lines.append("  --out-dir reports/design-17 --shots")
    lines.append("```")
    lines.append("")
    lines.append(f"- JSON: `{doc['meta'].get('json_path','')}`")
    lines.append(f"- Markdown: `{doc['meta'].get('md_path','')}`")
    lines.append("")
    return "\n".join(lines)


def _fmt_px(v):
    if v is None:
        return "-"
    return "0" if v == 0 else f"{v}px"


def _matrix_result(num: str, site: dict, scored: dict) -> str:
    c = {x["key"]: x for x in scored["criteria"]}
    dm = site["desktop"].get("metrics") or {}
    mm = site["mobile"].get("metrics") or {}
    if num == "1":
        n = (dm.get("sections") or {}).get("sectionCount", 0)
        return f"섹션 {n}개 — 수동 확인"
    if num == "2":
        hero = dm.get("hero") or {}
        return "✅ H1+CTA" if (hero.get("h1InViewport") and hero.get("ctaInViewport")) else "⚠️ 히어로 보강"
    if num == "3":
        return "수동 (그리드·여백)"
    if num == "4":
        return f"{c['motion']['score']}/15"
    if num == "5":
        icons = dm.get("icons") or {}
        k = len(icons.get("strokeWidths", []))
        return f"stroke {k}종" if k else "SVG 없음/무관"
    if num == "6":
        t = dm.get("type") or {}
        return f"{t.get('fontFamilyCount',0)}종"
    if num == "7":
        return "수동"
    if num == "8":
        return f"{c['type']['score']}/15"
    if num == "9":
        return f"{c['motion']['score']}/15"
    if num == "10":
        return f"{c['footer']['score']}/15"
    if num == "11":
        dep = dm.get("depth") or {}
        return f"레이어 {dep.get('layeredSections',0)}"
    if num == "12":
        return "수동"
    if num == "13":
        return f"{c['touch']['score']}/10"
    if num == "14":
        return f"토큰 {(dm.get('tokens') or {}).get('cssCustomProperties',0)}개"
    if num == "15":
        return f"넘침 {_fmt_px((mm.get('overflow') or {}).get('px'))} · 터치 {c['touch']['score']}/10"
    if num == "16":
        return "수동"
    if num == "17":
        dep = dm.get("depth") or {}
        return "종이 신호 감지" if dep.get("paperSignal") else "수동"
    return "-"


# ──────────────────────────────────────────────────────────────────────────────
# 자기 검증용 픽스처
# ──────────────────────────────────────────────────────────────────────────────

GOOD_HTML = """<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>좋은 예 — 17선 기준 통과</title>
<style>
:root{--ink:#14181d;--paper:#ffffff;--brand:#0b5c3f;--line:#e3e6ea;--radius:12px;--space-4:16px;--space-6:24px;--space-8:40px;--shadow:0 10px 30px rgba(16,24,40,.10)}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:"Pretendard","Noto Sans KR",sans-serif;line-height:1.7}
header{display:flex;gap:16px;padding:24px 40px;border-bottom:1px solid var(--line)}
main{padding:40px;max-width:1100px}
h1{font-size:52px;line-height:1.08;margin:0 0 16px}
h2{font-size:30px;margin:40px 0 12px}
h3{font-size:22px;margin:24px 0 8px}
p{font-size:18px;max-width:62ch;color:#2b323b}
.btn{display:inline-flex;align-items:center;justify-content:center;min-width:120px;min-height:48px;padding:12px 22px;background:var(--brand);color:#fff;border-radius:var(--radius);text-decoration:none;transition:transform .2s ease,opacity .2s ease}
.btn:hover{transform:translateY(-2px)}
.card{padding:24px;border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);background:linear-gradient(180deg,#fff,#f7f8f6)}
footer{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding:40px;background:#f4f5f2;border-top:1px solid var(--line)}
footer a{display:block;padding:12px 0;color:#2b323b;min-height:44px}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{50%{opacity:.65}}
@media (max-width:720px){header{flex-wrap:wrap;padding:16px}main{padding:20px}h1{font-size:34px}footer{grid-template-columns:1fr}}
@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style></head>
<body>
<header><a class="btn" href="#a">바로 체험하기</a><a href="#b">문서</a><a href="#c">GitHub</a></header>
<main>
<h1>고문서 한 장, 3분 만에 복원</h1>
<p>기록관리 현장에서 쓰는 도구를 한 화면에 모았습니다. 판독 보조부터 복원 제안까지, 근거와 함께 확인하세요.</p>
<div class="card"><h2>무엇을 할 수 있나</h2><p>빈칸 추정, 판독 보조, 복원 제안을 한 흐름으로 처리합니다. 모든 결과에는 근거 문서와 신뢰도가 붙습니다.</p>
<h3>빈칸 추정</h3><p>훼손된 글자를 문맥과 어휘 사전으로 추정하고 후보를 제시합니다.</p></div>
</main>
<footer>
<div><a href="#1">도구</a><a href="#2">문서</a><a href="#3">GitHub</a></div>
<div><p>출처: 국가기록원 공개 기록물 · 라이선스: 공공누리 1유형</p></div>
<div><p>© 2026 창기 · v1.0.0 · 최종 갱신 2026-12-05</p></div>
</footer>
</body></html>
"""

BAD_HTML = """<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>나쁜 예 — 17선 기준 위반</title>
<style>
body{margin:0;font-family:sans-serif;background:#fff;color:#d7d7d7}
h1{font-size:16px;margin:0}
p{font-size:16px;color:#d0d0d0}
.wide{width:600px;height:60px;background:#eee}
.btn{width:20px;height:20px;background:#0b5c3f;color:#fff;border:0}
.slow{transition:width .8s ease, height .8s ease}
</style></head>
<body>
<h1>제목이 본문과 같은 크기</h1>
<p>본문도 아주 옅은 회색이라 읽기 어렵습니다. 대비가 4.5:1에 한참 못 미치는 전형적인 예입니다.</p>
<div class="wide">넓은 고정 폭 블록이 390px 화면을 넘칩니다</div>
<button class="btn slow">확인</button>
<a href="#x" style="display:block;width:20px;height:20px;background:#333;color:#fff">x</a>
<script>console.error('의도된 오류: bad fixture');</script>
</body></html>
"""


def run_self_test(args) -> int:
    from playwright.sync_api import sync_playwright  # noqa: F401

    tmp = Path(args.out_dir) / "_selftest"
    tmp.mkdir(parents=True, exist_ok=True)
    good = tmp / "good.html"
    bad = tmp / "bad.html"
    good.write_text(GOOD_HTML, encoding="utf-8")
    bad.write_text(BAD_HTML, encoding="utf-8")

    results = {}
    with sync_playwright() as p:
        browser = launch_browser(p, args)
        for name, path in (("good", good), ("bad", bad)):
            site = audit_site(browser, path.resolve().as_uri(), args, name)
            scored = score_site(site)
            site["scored"] = scored
            site["actions"] = build_actions(site, scored)
            results[name] = site
        browser.close()

    failures = []
    g, b = results["good"]["scored"], results["bad"]["scored"]
    checks = [
        ("좋은 예 88점 이상", g["total"] >= 88, f"{g['total']}"),
        ("나쁜 예 40점 이하", b["total"] <= 40, f"{b['total']}"),
        ("좋은 예 넘침 0", all(c["score"] >= c["max"] - 0.1 for c in g["criteria"] if c["key"] == "overflow"), ""),
        ("나쁜 예 푸터 0", [c["score"] for c in b["criteria"] if c["key"] == "footer"][0] == 0, ""),
        ("나쁜 예 타이포 6 이하", [c["score"] for c in b["criteria"] if c["key"] == "type"][0] <= 6, ""),
        ("나쁜 예 대비 2 이하", [c["score"] for c in b["criteria"] if c["key"] == "contrast"][0] <= 2, ""),
        ("나쁜 예 390px 넘침 0 (데스크톱 8점만)", [c["score"] for c in b["criteria"] if c["key"] == "overflow"][0] <= 8, ""),
        ("나쁜 예 터치 3 이하", [c["score"] for c in b["criteria"] if c["key"] == "touch"][0] <= 3, ""),
        ("좋은 예 reduced-motion 반응", any("확인" in e for e in [c["evidence"][0] for c in g["criteria"] if c["key"] == "motion"]), ""),
    ]
    print("== design_17_audit 자기 검증 ==")
    for name, ok, extra in checks:
        print(("  PASS " if ok else "  FAIL ") + name + (f" ({extra})" if extra else ""))
        if not ok:
            failures.append(name)
    print(f"  좋은 예 {g['total']}/100 {g['grade']} · 나쁜 예 {b['total']}/100 {b['grade']}")

    # UTF-8 라운드트립 검증
    doc = {"meta": {"generated_at": now_kst(), "version": __version__, "browser": "", "json_path": "", "md_path": ""},
           "sites": [dict(results["good"]), dict(results["bad"])]}
    md_path = tmp / "selftest-report.md"
    json_path = tmp / "selftest-report.json"
    md = render_markdown(doc)
    md_path.write_text(md, encoding="utf-8")
    json_path.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
    round_trip = json.loads(json_path.read_text(encoding="utf-8"))
    utf_ok = "고문서" in md and round_trip["sites"][0]["scored"]["grade"] in {"A+", "A", "B", "C", "D", "F"}
    print(("  PASS " if utf_ok else "  FAIL ") + "UTF-8 한글 라운드트립")
    if not utf_ok:
        failures.append("utf8")
    print(f"  리포트: {md_path} / {json_path}")
    print("== 결과:", "통과" if not failures else f"실패 {failures}", "==")
    return 0 if not failures else 1


# ──────────────────────────────────────────────────────────────────────────────
# main
# ──────────────────────────────────────────────────────────────────────────────

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="design_17_audit.py",
        description="AI 디자인 17선 기준 자동 감사 (1920×1080·390×844, Playwright Chromium)",
    )
    p.add_argument("urls", nargs="*", help="감사할 URL (여러 개 가능)")
    p.add_argument("--out-dir", default="reports/design-17", help="리포트 출력 폴더 (기본 reports/design-17)")
    p.add_argument("--json", default=None, help="JSON 리포트 경로 (기본 <out-dir>/<시각>-audit.json)")
    p.add_argument("--md", default=None, help="Markdown 리포트 경로")
    p.add_argument("--label", action="append", default=[], help="표시 이름: host=이름 (반복 가능)")
    p.add_argument("--timeout", type=int, default=45, help="페이지 로드 타임아웃(초, 기본 45)")
    p.add_argument("--settle-ms", type=int, default=1500, help="로드 후 안정화 대기(ms, 기본 1500)")
    p.add_argument("--shots", action="store_true", help="1920/390 스크린샷 저장")
    p.add_argument("--no-shots", dest="shots", action="store_false")
    p.set_defaults(shots=False)
    p.add_argument("--fail-under", type=float, default=0, help="이 점수 미만이면 종료코드 1")
    p.add_argument("--user-agent", default=None)
    p.add_argument("--self-test", action="store_true", help="내장 픽스처로 채점기 자체 검증")
    p.add_argument("--version", action="version", version=f"design_17_audit {__version__}")
    return p


def main(argv=None) -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

    args = build_parser().parse_args(argv)
    ensure_linux_libs()

    if args.self_test:
        return run_self_test(args)

    if not args.urls:
        build_parser().print_help()
        return 2

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(KST).strftime("%Y%m%d-%H%M%S")
    json_path = Path(args.json) if args.json else out_dir / f"{stamp}-audit.json"
    md_path = Path(args.md) if args.md else out_dir / f"{stamp}-audit.md"

    label_map = {}
    for item in args.label:
        if "=" in item:
            k, v = item.split("=", 1)
            label_map[k.strip()] = v.strip()

    sync_playwright = import_playwright()
    sites = []
    browser_version = ""
    with sync_playwright() as p:
        browser = launch_browser(p, args)
        try:
            browser_version = browser.version
        except Exception:
            pass
        for url in args.urls:
            host = re.sub(r"^https?://", "", url).split("/")[0]
            label = label_map.get(host) or label_map.get(url) or host
            print(f"[audit] {url} …", flush=True)
            try:
                site = audit_site(browser, url, args, label)
            except Exception as exc:
                traceback.print_exc()
                site = {"url": url, "label": label, "desktop": {"metrics": None, "navError": str(exc), "consoleErrors": [], "pageErrors": []},
                        "mobile": {"metrics": None, "navError": str(exc), "consoleErrors": [], "pageErrors": []}}
            scored = score_site(site)
            site["scored"] = scored
            site["actions"] = build_actions(site, scored)
            print(f"[audit] {label}: {scored['total']}/100 ({scored['grade']})", flush=True)
            sites.append(site)
        browser.close()

    meta = {
        "generated_at": now_kst(),
        "version": __version__,
        "browser": browser_version,
        "python": platform.python_version(),
        "platform": platform.platform(),
        "viewports": {"desktop": list(DESKTOP), "mobile": list(MOBILE)},
        "json_path": str(json_path),
        "md_path": str(md_path),
        "reference": "references/design-17-sites.md",
    }
    doc = {"meta": meta, "sites": sites}

    md = render_markdown(doc)
    json_path.parent.mkdir(parents=True, exist_ok=True)
    md_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8", newline="\n")
    md_path.write_text(md, encoding="utf-8", newline="\n")

    print("")
    print(f"{'대상':<32} {'점수':>6}  등급")
    print("-" * 52)
    for s in sites:
        print(f"{s['label'][:31]:<32} {s['scored']['total']:>6}  {s['scored']['grade']}")
    print("")
    print(f"Markdown: {md_path}")
    print(f"JSON    : {json_path}")

    if args.fail_under and any(s["scored"]["total"] < args.fail_under for s in sites):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
