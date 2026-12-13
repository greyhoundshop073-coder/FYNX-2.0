#!/usr/bin/env python3
"""Build an inline GitHub pull-request gallery from validated screen captures."""
from __future__ import annotations

import html
import json
import os
from pathlib import Path
from urllib.parse import quote


def build_gallery(manifest: dict, image_base_url: str, pr_number: str,
                  commit_sha: str, run_url: str) -> str:
    captures = manifest.get("captures")
    if not isinstance(captures, list) or not captures:
        raise ValueError("preview manifest must contain a non-empty captures list")
    if manifest.get("screenCount") != len(captures):
        raise ValueError("screenCount does not match captures length")

    seen: set[str] = set()
    cells: list[str] = []
    for capture in captures:
        screen_id = str(capture.get("id", "")).strip()
        filename = str(capture.get("screenshot", "")).strip()
        title = str(capture.get("title", "")).strip()
        if not screen_id or not filename or not title:
            raise ValueError("every capture must include id, screenshot and title")
        if filename in seen or Path(filename).name != filename:
            raise ValueError(f"invalid or duplicate screenshot filename: {filename}")
        seen.add(filename)
        image_url = f"{image_base_url.rstrip('/')}/{quote(filename)}"
        safe_id = html.escape(screen_id)
        safe_title = html.escape(title)
        safe_url = html.escape(image_url, quote=True)
        cells.append(
            f'<td align="center"><a href="{safe_url}">'
            f'<img src="{safe_url}" width="180" alt="{safe_id} preview"></a>'
            f'<br><strong>{safe_id}</strong><br>{safe_title}</td>'
        )

    rows = ["<tr>" + "".join(cells[i:i + 3]) + "</tr>"
            for i in range(0, len(cells), 3)]
    manifest_url = f"{image_base_url.rstrip('/')}/manifest.json"
    return "\n".join([
        "<!-- fynx-visual-preview-gallery -->",
        f"## FYNX Visual Preview — Pull Request #{html.escape(str(pr_number))}",
        "",
        f"**Validated screens:** {len(captures)}  ",
        f"**Source commit:** `{html.escape(commit_sha)}`  ",
        f"**Evidence:** [open the GitHub Actions run]({run_url}) · "
        f"[open the preview manifest]({manifest_url})",
        "",
        "The screenshots below are embedded in this pull request. Tap any image to open it at full size.",
        "",
        "<details open>",
        f"<summary>Screen gallery ({len(captures)} screens)</summary>",
        "",
        '<table><tbody>',
        *rows,
        '</tbody></table>',
        "</details>",
        "",
        "_This gallery is refreshed when a new validated preview run completes._",
    ]) + "\n"


def main() -> None:
    preview_dir = Path(os.environ["PREVIEW_DIR"])
    manifest = json.loads((preview_dir / "manifest.json").read_text(encoding="utf-8"))
    for capture in manifest.get("captures", []):
        image_path = preview_dir / capture["screenshot"]
        if not image_path.is_file():
            raise FileNotFoundError(f"missing screenshot: {image_path}")
    markdown = build_gallery(
        manifest,
        os.environ["IMAGE_BASE_URL"],
        os.environ["PR_NUMBER"],
        os.environ["COMMIT_SHA"],
        os.environ["RUN_URL"],
    )
    Path(os.environ["OUTPUT_FILE"]).write_text(markdown, encoding="utf-8")


if __name__ == "__main__":
    main()
