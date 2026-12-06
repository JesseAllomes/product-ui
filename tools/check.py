"""Repository check for product-ui. Stdlib only.

1. Every skills/*/SKILL.md opens with frontmatter that has a name and a description.
2. Every `references/<file>.md` named inside skills/product-ui resolves to a real file.
3. The plugin version agrees across .claude-plugin/plugin.json and .claude-plugin/marketplace.json.
4. No #rrggbb colour in skills/product-ui (roles only; hex lives in a product's own theme.md).
   Covers .md, .css, .js and .html. The kit demo's palette (DEMO_PALETTE) is the one exception.
6. Every `assets/<path>` named in skills/product-ui, and every `skills/product-ui/assets/<path>`
   named in README.md, exists.
5. No banned string in the files this repo writes itself (not the vendored sibling skills).
   The list is private and lives outside the repo: one string per line in ~/.product-ui-banned.txt
   (or the path in PRODUCT_UI_BANNED). Matching is case-insensitive on word boundaries.

Exit 0 when every check passes, 1 otherwise. A missing banned list is a failure, never a skip.
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OWN = ROOT / "skills" / "product-ui"
HEX = re.compile(r"#[0-9a-fA-F]{6}\b")
REF = re.compile(r"references/([A-Za-z0-9_.-]+\.md)")
ASSET = re.compile(r"(?<![A-Za-z0-9_./-])assets/([A-Za-z0-9_./-]*[A-Za-z0-9_-])")
DEMO_PALETTE = OWN / "assets" / "kit" / "demo" / "theme.css"
HEX_TYPES = (".md", ".css", ".js", ".html")


def frontmatter(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---"):
        return [f"{path.relative_to(ROOT)}: no frontmatter"]
    end = text.find("\n---", 3)
    if end < 0:
        return [f"{path.relative_to(ROOT)}: frontmatter not closed"]
    head = text[3:end]
    errs = []
    for key in ("name", "description"):
        if not re.search(rf"^{key}:\s*\S", head, re.M):
            errs.append(f"{path.relative_to(ROOT)}: frontmatter has no {key}")
    return errs


def own_files() -> list[Path]:
    files = [p for p in OWN.rglob("*") if p.is_file()]
    files += [ROOT / n for n in ("README.md", "NOTICE.md") if (ROOT / n).exists()]
    files += sorted((ROOT / ".claude-plugin").glob("*.json")) + sorted((ROOT / ".grok-plugin").glob("*.json"))
    files += [p for p in (ROOT / "tools").rglob("*") if p.is_file() and p.suffix in (".py", ".md")]
    return files


def links() -> list[str]:
    errs = []
    for p in OWN.rglob("*.md"):
        for name in REF.findall(p.read_text(encoding="utf-8")):
            if not (OWN / "references" / name).is_file():
                errs.append(f"{p.relative_to(ROOT)}: references/{name} does not exist")
    return errs


def versions() -> list[str]:
    plugin = json.loads((ROOT / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8"))
    market = json.loads((ROOT / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8"))
    json.loads((ROOT / ".grok-plugin" / "marketplace.json").read_text(encoding="utf-8"))  # must parse
    found = {"plugin.json": plugin.get("version")}
    for entry in market.get("plugins", []):
        if entry.get("name") == plugin.get("name"):
            found["marketplace.json"] = entry.get("version")
    if len(set(found.values())) != 1 or None in found.values():
        return [f"plugin versions disagree: {found}"]
    return []


def hexes() -> list[str]:
    errs = []
    for p in OWN.rglob("*"):
        if not p.is_file() or p.suffix not in HEX_TYPES or p == DEMO_PALETTE:
            continue
        for n, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
            if HEX.search(line):
                errs.append(f"{p.relative_to(ROOT)}:{n}: hex colour (use a role name)")
    return errs


def assets() -> list[str]:
    errs = []
    sources = [(p, OWN) for p in OWN.rglob("*.md")] + [(ROOT / "README.md", ROOT / "skills" / "product-ui")]
    for p, base in sources:
        text = p.read_text(encoding="utf-8")
        if p.name == "README.md" and p.parent == ROOT:
            names = re.findall(r"skills/product-ui/assets/([A-Za-z0-9_./-]*[A-Za-z0-9_-])", text)
        else:
            names = ASSET.findall(text)
        for name in names:
            if not (base / "assets" / name).exists():
                errs.append(f"{p.relative_to(ROOT)}: assets/{name} does not exist")
    return errs


def banned() -> list[str]:
    src = Path(os.environ.get("PRODUCT_UI_BANNED") or Path.home() / ".product-ui-banned.txt")
    if not src.is_file():
        return ["banned list not found (~/.product-ui-banned.txt or PRODUCT_UI_BANNED)"]
    words = [w.strip() for w in src.read_text(encoding="utf-8").splitlines() if w.strip() and not w.startswith("#")]
    if not words:
        return ["banned list is empty"]
    pat = re.compile(r"(?<![A-Za-z0-9])(" + "|".join(re.escape(w) for w in words) + r")(?![A-Za-z0-9])", re.I)
    errs = []
    for p in own_files():
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for n, line in enumerate(text.splitlines(), 1):
            if pat.search(line):
                errs.append(f"{p.relative_to(ROOT)}:{n}: banned string")  # never print the value
    return errs


def main() -> int:
    errs: list[str] = []
    for skill in sorted((ROOT / "skills").glob("*/SKILL.md")):
        errs += frontmatter(skill)
    errs += links() + versions() + hexes() + assets() + banned()
    for e in errs:
        print("FAIL", e)
    print("check: ok" if not errs else f"check: {len(errs)} problem(s)")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
