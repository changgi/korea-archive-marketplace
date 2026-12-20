#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""FRUS(history.state.gov) 검색 결과 판독 시험 — 오프라인(네트워크 없음).

2026-12-21: 기관이 결과 머리글을 hsg-search-result-heading → usa-collection__heading(li.usa-collection__item 안)으로
개편해 frus 채널이 '결과 판독 불가(0건 표지 없음)'로 죽었다(이슈 #552). _frus_parse 가 옛·새 머리글과
새 메타(Recorded Date·Volumes 권 제목)를 읽는지, 0건 판정이 결과를 0건으로 오인하지 않는지 본다.
실행: python3 tests/test_frus_parser.py
"""
from __future__ import annotations

import importlib.util
import pathlib
import re
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SERVERS = [
    ROOT / "plugins" / "korea-archive" / "servers" / "server.py",
    ROOT / "mcp" / "server.py",
]
FIXTURE = ROOT / "tests" / "fixtures" / "frus-search-2026-12-21.html"


def load_server(path: pathlib.Path):
    name = f"sut_frus_{path.parent.parent.name}_{path.parent.name}"
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(path.parent))
    spec.loader.exec_module(mod)
    return mod


class FrusParserTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mods = [load_server(p) for p in SERVERS]
        cls.html = FIXTURE.read_text(encoding="utf-8")

    def test_new_markup(self):
        for mod in self.mods:
            items = mod._frus_parse(self.html, 5)
            self.assertEqual(len(items), 2)
            self.assertEqual(items[0]["title"], "The United States Delegation to the Department of State")
            self.assertEqual(items[0]["url"], "https://history.state.gov/historicaldocuments/frus1952-54v16/d119")
            self.assertEqual(items[0]["id"], "frus1952-54v16/d119")
            self.assertEqual(items[0]["date"], "May 7, 1954—9 a.m.")
            self.assertEqual(items[0]["series"], "FRUS Foreign Relations of the United States, 1952–1954, The Geneva Conference, Volume XVI")
            self.assertEqual(items[1]["title"], "74. Telegram From the Department of State to the Embassy in Korea")
            self.assertEqual(items[1]["date"], "October 26, 1970, 2210Z")
            self.assertIn("Volume XIX, Part 1", items[1]["series"])
            self.assertTrue(all("퍼블릭 도메인" in it["note"] for it in items))

    def test_legacy_markup(self):
        legacy = ('<h3 class="hsg-search-result-heading"><a href="/historicaldocuments/frus1950v07/d12">'
                  'The Secretary of State to the Embassy in Korea (Foreign Relations of the United States, 1950, Korea, Volume VII)</a></h3>')
        for mod in self.mods:
            items = mod._frus_parse(legacy, 3)
            self.assertEqual(len(items), 1)
            self.assertEqual(items[0]["title"], "The Secretary of State to the Embassy in Korea")
            self.assertEqual(items[0]["series"], "FRUS Foreign Relations of the United States, 1950, Korea, Volume VII")
            self.assertEqual(items[0]["date"], "1950")

    def test_zero_and_fallback(self):
        zero = ('<p class="usa-prose hsg-results-summary">No results were found for keyword “zqxjvwkpqzzz” within documents.</p>'
                '<ul class="usa-collection hsg-results"></ul>')
        nolabel = '<h3 class="usa-collection__heading"><a href="/historicaldocuments/frus1969-76v19p1/d74">74. Telegram</a></h3>'
        none_date = ('<li class="usa-collection__item"><div class="usa-collection__body"><h3 class="usa-collection__heading">'
                     '<a href="/historicaldocuments/frus1952-54v15p1/d508#d508-a1">Comments on Points Raised</a></h3>'
                     '<dl class="hsg-result__meta"><dt>Recorded Date</dt><dd>(None)</dd>'
                     '<dt>Recorded Location</dt><dd>(None)</dd></dl></div></li>')
        for mod in self.mods:
            self.assertEqual(mod._frus_parse(zero, 3), [])
            self.assertEqual(mod._zero_or([], zero, re.compile(r"No results were found"), "FRUS"), [])
            with self.assertRaises(Exception):
                mod._zero_or([], self.html, re.compile(r"No results were found"), "FRUS")
            one = mod._frus_parse(nolabel, 3)
            self.assertEqual(len(one), 1)
            self.assertEqual(one[0]["series"], "FRUS 1969–1976, Vol. 19 Part 1")
            self.assertEqual(one[0]["date"], "1969~1976")
            # 기관이 값 없는 항목을 '<dd>(None)</dd>'로 낸다(실측 2026-12-21 'Korea armistice' d508-a1) — 날짜로 쓰지 않고 권 연도로 떨어진다.
            nd = mod._frus_parse(none_date, 2)
            self.assertEqual(len(nd), 1)
            self.assertEqual(nd[0]["date"], "1952~1954")


if __name__ == "__main__":
    unittest.main(verbosity=2)
