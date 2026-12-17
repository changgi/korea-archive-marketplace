#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""SSRF 가드 회귀 시험 — 도구 인자로 온 URL 을 서버가 대신 가져가지 않는지

`scrape_plan(url)` 은 사용자가 준 URL 의 /robots.txt 를 서버가 직접 가져온다. 가드가 없으면
요청자가 서버 권한으로 사내망·클라우드 메타데이터(169.254.169.254)·로컬 포트를 찌를 수 있다
(CWE-918). 실행: python3 tests/test_ssrf_guard.py
"""
from __future__ import annotations

import importlib.util
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SERVERS = [
    ROOT / "plugins" / "korea-archive" / "servers" / "server.py",
    ROOT / "mcp" / "server.py",
]


def load_server(path: pathlib.Path):
    spec = importlib.util.spec_from_file_location(f"sut_{path.parent.parent.name}_{path.parent.name}", path)
    mod = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(path.parent))
    spec.loader.exec_module(mod)
    return mod


class SSRFGuardTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mods = [load_server(p) for p in SERVERS]

    def test_private_and_local_targets_are_blocked(self):
        blocked = [
            "http://169.254.169.254/latest/meta-data/",
            "http://127.0.0.1:8000/",
            "http://localhost/",
            "http://10.0.0.5/",
            "http://192.168.0.1/",
            "http://[::1]/",
            "file:///etc/passwd",
            "ftp://example.com/",
        ]
        for mod in self.mods:
            for url in blocked:
                ok, why = mod._url_is_public(url)
                self.assertFalse(ok, f"{mod.__file__}: {url} 가 통과했다 — {why}")

    def test_public_targets_pass(self):
        for mod in self.mods:
            ok, why = mod._url_is_public("https://example.com/a/b?c=1")
            self.assertTrue(ok, f"{mod.__file__}: 공인 주소가 막혔다 — {why}")

    def test_http_text_guard_refuses_internal(self):
        for mod in self.mods:
            with self.assertRaises(ValueError) as ctx:
                mod._http_text("http://169.254.169.254/robots.txt", 5, guard_ssrf=True)
            self.assertIn("SSRF", str(ctx.exception))

    def test_scrape_plan_reports_block_instead_of_fetching(self):
        for mod in self.mods:
            out = mod.scrape_plan("http://169.254.169.254/latest/meta-data/")
            self.assertIn("SSRF 차단", out)
            self.assertNotIn("robots 허용", out)


if __name__ == "__main__":
    unittest.main(verbosity=2)
