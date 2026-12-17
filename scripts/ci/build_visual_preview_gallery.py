#!/usr/bin/env python3
"""Publish clearly labelled FYNX runtime-shell captures and specification wireframes."""
from __future__ import annotations

import html
import json
import os
import re
from pathlib import Path, PurePosixPath
from urllib.parse import quote


def _safe_filename(value: object) -> str:
    name = str(value or "").strip()
    if not name or name in {".", ".."} or PurePosixPath(name).name != name or "\\" in name:
        raise ValueError(f"invalid screenshot filename: {name!r}")
    if not name.lower().endswith(".png"):
        raise ValueError(f"screenshot must be a PNG: {name!r}")
    return name


def _image_url(base: str, section: str, filename: str) -> str:
    return f"{base.rstrip('/')}/{section}/{quote(filename)}"


def build_gallery(
    shell_manifest: dict,
    wireframe_manifest: dict,
    image_base_url: str,
    pr_number: str,
    source_sha: str,
    tested_sha: str,
    run_url: str,
) -> str:
    viewport = shell_manifest.get("viewport") or next(iter(shell_manifest.get("viewports", [])), None)
    shell_images = shell_manifest.get("screenshots")
    captures = wireframe_manifest.get("captures")

    if not isinstance(viewport, dict) or not isinstance(viewport.get("width"), int) or not isinstance(viewport.get("height"), int):
        raise ValueError("shell manifest must include an integer viewport width and height")
    if not isinstance(shell_images, list) or not shell_images:
        raise ValueError("shell manifest must include at least one runtime screenshot")
    if not isinstance(captures, list) or not captures:
        raise ValueError("wireframe manifest must contain a non-empty captures list")
    if wireframe_manifest.get("screenCount") != len(captures):
        raise ValueError("wireframe screenCount does not match captures length")

    shell_names = [_safe_filename(item) for item in shell_images]
    if len(set(shell_names)) != len(shell_names):
        raise ValueError("runtime screenshot filenames must be unique")

    shell_cells = []
    for filename in shell_names:
        stem = PurePosixPath(filename).stem
        parts = stem.split("-")
        dimensions = parts.pop() if parts and re.fullmatch(r"\d+x\d+", parts[-1]) else None
        title = " ".join(part.capitalize() for part in parts)
        viewport_label = dimensions.replace("x", " × ") if dimensions else f'{viewport["width"]} × {viewport["height"]}'
        url = html.escape(_image_url(image_base_url, "shell", filename), quote=True)
        safe_title = html.escape(title)
        shell_cells.append(
            f'<td align="center"><a href="{url}"><img src="{url}" width="220" alt="{safe_title} runtime preview"></a>'
            f'<br><strong>{safe_title}</strong><br><small>{viewport_label} viewport</small></td>'
        )
    shell_rows = [
        "<tr>" + "".join(shell_cells[index:index + 3]) + "</tr>"
        for index in range(0, len(shell_cells), 3)
    ]

    seen: set[str] = set()
    wireframe_cells: list[str] = []
    for capture in captures:
        if not isinstance(capture, dict):
            raise ValueError("wireframe capture entries must be objects")
        screen_id = str(capture.get("id", "")).strip()
        title = str(capture.get("title", "")).strip()
        filename = _safe_filename(capture.get("screenshot"))
        if not screen_id or not title:
            raise ValueError("every wireframe capture must include id and title")
        if filename in seen:
            raise ValueError(f"duplicate wireframe screenshot filename: {filename}")
        seen.add(filename)
        url = html.escape(_image_url(image_base_url, "wireframes", filename), quote=True)
        safe_id = html.escape(screen_id)
        safe_title = html.escape(title)
        wireframe_cells.append(
            f'<td align="center"><a href="{url}"><img src="{url}" width="150" alt="{safe_id} wireframe"></a>'
            f'<br><strong>{safe_id}</strong><br><small>{safe_title}</small></td>'
        )

    wireframe_rows = [
        "<tr>" + "".join(wireframe_cells[index:index + 4]) + "</tr>"
        for index in range(0, len(wireframe_cells), 4)
    ]
    wireframe_manifest_url = html.escape(_image_url(image_base_url, "wireframes", "manifest.json"), quote=True)
    shell_manifest_url = html.escape(_image_url(image_base_url, "shell", "manifest.json"), quote=True)

    return "\n".join([
        "<!-- fynx-visual-preview-gallery -->",
        f"## FYNX Visual Evidence — Pull Request #{html.escape(str(pr_number))}",
        "",
        f"**Validated source SHA:** `{html.escape(source_sha)}`  ",
        f"**Tested workflow SHA:** `{html.escape(tested_sha)}`  ",
        f"**Evidence:** [open exact Actions run]({run_url}) · "
        f"[shell manifest]({shell_manifest_url}) · [wireframe manifest]({wireframe_manifest_url})",
        "",
        "### A. Actual FYNX app-shell runtime captures",
        "",
        f"These {len(shell_names)} captures are rendered from the current mobile shell source through Vite + React Native Web. "
        "They include Home, Discover, Assistant, Create, Messages, Me, Marketplace and Seller Centre at the recorded viewports. "
        "They are browser runtime previews, **not** native APK screenshots or physical-device acceptance evidence.",
        "",
        "<table><tbody>" + "".join(shell_rows) + "</tbody></table>",
        "",
        f"### B. {len(captures)}-screen specification wireframes",
        "",
        f"**{len(captures)} wireframes.** These are specification-driven route/section-order wireframes used for coverage and traceability. "
        f"**They are not {len(captures)} completed native screens and must not be confused with the APK runtime.**",
        "",
        "<details>",
        f"<summary>Open the {len(captures)} specification wireframes</summary>",
        "",
        "<table><tbody>",
        *wireframe_rows,
        "</tbody></table>",
        "",
        "</details>",
        "",
        "_Native Android APK build, emulator install/launch, iOS simulator and physical OPPO A5 evidence are reported separately by their exact build/workflow checks._",
    ]) + "\n"


def main() -> None:
    root = Path(os.environ["PREVIEW_DIR"])
    shell_dir = root / "shell"
    wireframe_dir = root / "wireframes"
    shell_manifest = json.loads((shell_dir / "manifest.json").read_text(encoding="utf-8"))
    wireframe_manifest = json.loads((wireframe_dir / "manifest.json").read_text(encoding="utf-8"))

    for filename in shell_manifest.get("screenshots", []):
        path = shell_dir / _safe_filename(filename)
        if not path.is_file():
            raise FileNotFoundError(f"missing shell screenshot: {path}")
    for capture in wireframe_manifest.get("captures", []):
        path = wireframe_dir / _safe_filename(capture.get("screenshot"))
        if not path.is_file():
            raise FileNotFoundError(f"missing wireframe screenshot: {path}")

    markdown = build_gallery(
        shell_manifest,
        wireframe_manifest,
        os.environ["IMAGE_BASE_URL"],
        os.environ["PR_NUMBER"],
        os.environ["SOURCE_SHA"],
        os.environ["TESTED_SHA"],
        os.environ["RUN_URL"],
    )
    Path(os.environ["OUTPUT_FILE"]).write_text(markdown, encoding="utf-8")


if __name__ == "__main__":
    main()
