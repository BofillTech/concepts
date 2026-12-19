#!/usr/bin/env python3
"""Fail if any HTML page is missing a noindex, nofollow robots meta tag.

Every page in this repo is a client preview on GitHub Pages
(https://bofilltech.github.io/concepts/...). Search engines must not index
them. New concepts, nested pages, and 404 pages need this in <head>:

    <meta name="robots" content="noindex, nofollow">

Spacing and quote style may vary. The directive list must be exactly
noindex and nofollow. A tag inside an HTML comment does not count.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
REQUIRED = frozenset({"noindex", "nofollow"})

META_RE = re.compile(r"<meta\b[^>]*>", re.IGNORECASE | re.DOTALL)
ATTR_RE = re.compile(
    r"""([:\w-]+)\s*=\s*(["'])(.*?)\2""",
    re.IGNORECASE | re.DOTALL,
)
COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)
HEAD_OPEN_RE = re.compile(r"<head\b[^>]*>", re.IGNORECASE)
HEAD_CLOSE_RE = re.compile(r"</head\s*>", re.IGNORECASE)


def _attrs(tag: str) -> dict[str, str]:
    return {match.group(1).lower(): match.group(3) for match in ATTR_RE.finditer(tag)}


def _in_span(pos: int, spans: list[tuple[int, int]]) -> bool:
    return any(start <= pos < end for start, end in spans)


def _directives(content: str) -> list[str]:
    return [part.strip().lower() for part in content.split(",") if part.strip()]


def robots_problems(text: str) -> list[str]:
    """Return human-readable problems for one HTML document."""
    comments = [(match.start(), match.end()) for match in COMMENT_RE.finditer(text)]
    head_open = HEAD_OPEN_RE.search(text)
    head_close = HEAD_CLOSE_RE.search(text)
    if head_open is None or head_close is None or head_close.start() < head_open.end():
        return ["missing <head>"]

    found = 0
    problems: list[str] = []
    for match in META_RE.finditer(text):
        if _in_span(match.start(), comments):
            continue
        if not (head_open.end() <= match.start() < head_close.start()):
            continue
        attrs = _attrs(match.group(0))
        if attrs.get("name", "").strip().lower() != "robots":
            continue
        found += 1
        directives = _directives(attrs.get("content", ""))
        if frozenset(directives) != REQUIRED or len(directives) != 2:
            shown = attrs.get("content", "")
            problems.append(f'robots content is {shown!r}, need "noindex, nofollow"')
    if found == 0:
        problems.append("no <meta name=\"robots\" content=\"noindex, nofollow\"> in <head>")
    return problems


def html_files(root: Path) -> list[Path]:
    files = [
        path
        for path in root.rglob("*")
        if path.is_file() and path.suffix.lower() in {".html", ".htm"}
        and ".git" not in path.parts
    ]
    return sorted(files)


def main() -> int:
    root = REPO_ROOT
    failures: list[str] = []
    files = html_files(root)
    # quillstay/ is the public quillstay.com site and may be indexed.
    # Every other folder is a client concept preview and still needs noindex, nofollow.
    files = [f for f in files if f.relative_to(root).parts[:1] != ("quillstay",)]
    if not files:
        print("No HTML files found.", file=sys.stderr)
        return 1
    for path in files:
        with path.open(encoding="utf-8", newline="") as handle:
            text = handle.read()
        problems = robots_problems(text)
        if problems:
            rel = path.relative_to(root)
            for problem in problems:
                failures.append(f"{rel}: {problem}")
    if failures:
        print(f"{len(failures)} HTML robots problem(s):", file=sys.stderr)
        for line in failures:
            print(line, file=sys.stderr)
        return 1
    print(f"ok: {len(files)} HTML files include noindex, nofollow")
    return 0


if __name__ == "__main__":
    sys.exit(main())
