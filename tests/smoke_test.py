"""Smoke test: start google_ads_server.py over stdio with an MCP client.

- Checks the tool set (names + input schemas) matches tests/tools_baseline.json,
  captured with mcp 1.x before the mcp 2.x migration.
- If GOOGLE_ADS_CREDENTIALS_PATH and GOOGLE_ADS_DEVELOPER_TOKEN are set, calls
  list_accounts and expects a successful result. Without them, list_accounts must
  still answer promptly (a tool error, never a hang waiting for a browser).

Run: python tests/smoke_test.py   (or: pytest tests/smoke_test.py)
"""
import json
import os
import sys
from pathlib import Path

import anyio
from mcp import Client, StdioServerParameters

ROOT = Path(__file__).resolve().parent.parent
BASELINE = Path(__file__).resolve().parent / "tools_baseline.json"


async def main() -> None:
    # The stdio child does not inherit our environment: pass the Google Ads vars explicitly.
    env = {k: v for k, v in os.environ.items() if k.startswith("GOOGLE_ADS_") or k in ("PATH", "HOME")}
    has_creds = bool(env.get("GOOGLE_ADS_CREDENTIALS_PATH") and env.get("GOOGLE_ADS_DEVELOPER_TOKEN"))
    server = StdioServerParameters(command=sys.executable, args=[str(ROOT / "google_ads_server.py")], env=env)

    with anyio.fail_after(120):
        async with Client(server) as client:
            tools = {t.name: t.input_schema for t in (await client.list_tools()).tools}
            expected = json.loads(BASELINE.read_text())
            assert sorted(tools) == sorted(expected), f"tool names differ: {sorted(tools)} != {sorted(expected)}"
            for name, schema in expected.items():
                assert tools[name].get("properties") == schema.get("properties"), f"{name}: parameters differ"
                assert sorted(tools[name].get("required", [])) == sorted(schema.get("required", [])), f"{name}: required differ"
            print(f"OK: {len(tools)} tools match the pre-migration baseline")

            result = await client.call_tool("list_accounts", {})
            text = "\n".join(c.text for c in result.content if hasattr(c, "text"))
            print(f"list_accounts (is_error={result.is_error}):\n{text}")
            if has_creds:
                assert not result.is_error, "list_accounts failed with credentials present"
            else:
                print("No credentials in environment: validated startup, tool list and a prompt answer only")


def test_smoke() -> None:
    anyio.run(main)


if __name__ == "__main__":
    anyio.run(main)
