#!/usr/bin/env python3
"""도구 45종 readOnlyHint 스모크 — 살아 있는 세 원격 MCP에 initialize → tools/list를 보내
   도구 수(20/13/12)와 readOnlyHint=true 여부를 확인한다. 외부 전송은 이 스크립트가 직접 한다."""
import json, sys, urllib.request, urllib.error

SERVERS = [
    ("korea-archive-mcp", "https://korea.archives.ai.kr/api/mcp", 20),
    ("archive-tools", "https://archive-tools.archives.ai.kr/api/mcp", 13),
    ("archive-bm-tools", "https://archive-bm-tools-mcp.vercel.app/api/mcp", 12),
]

def rpc(url, payload, session=None, timeout=25):
    body = json.dumps(payload).encode()
    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "application/json, text/event-stream")
    if session:
        req.add_header("Mcp-Session-Id", session)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        sid = r.headers.get("mcp-session-id")
        raw = r.read().decode("utf-8", "replace")
    data = None
    if raw.lstrip().startswith("{"):
        data = json.loads(raw)
    else:
        for line in raw.splitlines():
            if line.startswith("data:"):
                chunk = line[5:].strip()
                if chunk.startswith("{"):
                    data = json.loads(chunk)
    return data, sid

def main():
    total = 0
    bad = []
    for name, url, expect in SERVERS:
        try:
            first, sid = rpc(url, {"jsonrpc": "2.0", "id": 1, "method": "initialize",
                                   "params": {"protocolVersion": "2025-06-18",
                                              "capabilities": {},
                                              "clientInfo": {"name": "korea-archive-marketplace-smoke", "version": "1.0"}}})
            data, _ = rpc(url, {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}, sid)
            tools = (data or {}).get("result", {}).get("tools", [])
            ro = [t for t in tools if (t.get("annotations") or {}).get("readOnlyHint") is True]
            print(f"{name}: {len(tools)}/{expect} tools · readOnlyHint=true {len(ro)}/{len(tools)}")
            total += len(tools)
            if len(tools) != expect:
                bad.append(f"{name} count {len(tools)} != {expect}")
            if len(ro) != len(tools):
                missing = [t.get("name") for t in tools if (t.get("annotations") or {}).get("readOnlyHint") is not True]
                bad.append(f"{name} readOnlyHint missing: {missing}")
        except Exception as e:
            bad.append(f"{name} ERROR {e}")
            print(f"{name}: ERROR {e}")
    print(f"TOTAL {total}/45")
    if bad or total != 45:
        print("FAIL:", "; ".join(bad) or f"total {total} != 45")
        return 1
    print("PASS: 45/45 readOnlyHint=true")
    return 0

if __name__ == "__main__":
    sys.exit(main())
