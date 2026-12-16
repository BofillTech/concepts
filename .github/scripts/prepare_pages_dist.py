#!/usr/bin/env python3
"""Assemble a lean static tree for GitHub Pages.

The working tree is ~975MB, which sits against GitHub Pages' 1GB soft limit and
makes deploy-pages / pages-build-deployment flake (artifact lookup misses,
10-minute sync timeouts, partial publishes → concept 404s).

This script copies publishable files into pages-dist/, excluding:
  - clients/ (private client materials; keep in git, do not publish)
  - docs/scripts (*.md, *.py, *.sh, *.pptx) not needed to serve pages
  - preview.png files that no HTML/CSS/JS in that concept references

Concept HTML and linked assets stay intact; nothing is deleted from the repo.
"""

from __future__ import annotations

import os
import shutil
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DIST = os.path.join(ROOT, "pages-dist")

SKIP_DIR_NAMES = {
    ".git",
    ".github",
    "clients",
    "pages-dist",
    "node_modules",
}
SKIP_EXTENSIONS = {".md", ".py", ".sh", ".pptx"}
SKIP_FILE_NAMES = {
    "generate_preview.py",
    "process_all.py",
    "ledger.md",
    "README.md",
    ".gitignore",
}


def preview_is_referenced(preview_path: str) -> bool:
    folder = os.path.dirname(preview_path)
    for dirpath, _dirnames, filenames in os.walk(folder):
        for name in filenames:
            if not name.endswith((".html", ".css", ".js")):
                continue
            path = os.path.join(dirpath, name)
            try:
                with open(path, encoding="utf-8", errors="ignore") as fh:
                    if "preview.png" in fh.read():
                        return True
            except OSError:
                continue
    return False


def should_skip_file(rel_path: str, filename: str) -> bool:
    if filename in SKIP_FILE_NAMES:
        return True
    ext = os.path.splitext(filename)[1].lower()
    if ext in SKIP_EXTENSIONS:
        return True
    if filename == "preview.png":
        abs_path = os.path.join(ROOT, rel_path)
        if not preview_is_referenced(abs_path):
            return True
    return False


def main() -> int:
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST, exist_ok=True)

    copied_files = 0
    copied_bytes = 0
    skipped_files = 0
    skipped_bytes = 0

    for dirpath, dirnames, filenames in os.walk(ROOT):
        rel_dir = os.path.relpath(dirpath, ROOT)
        if rel_dir == ".":
            rel_dir = ""

        # Prune skipped directories in-place
        dirnames[:] = [
            d
            for d in dirnames
            if d not in SKIP_DIR_NAMES and not d.startswith(".git")
        ]

        top = rel_dir.split(os.sep, 1)[0] if rel_dir else ""
        if top in SKIP_DIR_NAMES:
            continue

        for filename in filenames:
            rel_path = os.path.join(rel_dir, filename) if rel_dir else filename
            abs_path = os.path.join(ROOT, rel_path)
            try:
                size = os.path.getsize(abs_path)
            except OSError:
                continue

            # Always keep .nojekyll so Pages serves static HTML as-is
            if filename == ".nojekyll":
                pass
            elif filename.startswith(".") and filename not in {".nojekyll"}:
                skipped_files += 1
                skipped_bytes += size
                continue
            elif should_skip_file(rel_path, filename):
                skipped_files += 1
                skipped_bytes += size
                continue

            dest = os.path.join(DIST, rel_path)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            shutil.copy2(abs_path, dest)
            copied_files += 1
            copied_bytes += size

    mb = copied_bytes / (1024 * 1024)
    skip_mb = skipped_bytes / (1024 * 1024)
    print(
        f"pages-dist: {copied_files} files, {mb:.1f} MB "
        f"(skipped {skipped_files} files, {skip_mb:.1f} MB)"
    )

    # Soft-fail loudly if we are still near the Pages 1GB limit
    limit_mb = 900
    if mb > limit_mb:
        print(
            f"ERROR: pages-dist is {mb:.1f} MB (limit budget {limit_mb} MB). "
            "GitHub Pages deployments above ~1GB flake or time out.",
            file=sys.stderr,
        )
        return 1

    nojekyll = os.path.join(DIST, ".nojekyll")
    if not os.path.isfile(nojekyll):
        open(nojekyll, "a").close()
        print("wrote missing .nojekyll")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
