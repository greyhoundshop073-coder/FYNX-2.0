#!/usr/bin/env python3
"""Classify repository paths into the FYNX validation jobs they affect."""
from __future__ import annotations

import os
import sys
from pathlib import Path


def classify(paths: list[str]) -> dict[str, bool]:
    normalized = [p.strip().replace("\\", "/") for p in paths if p.strip()]

    # CI implementation changes can alter the native validation path itself.
    # Run the full suite for workflow/classifier edits so the checks being changed
    # are exercised, not merely the governance and client/backend fast checks.
    ci_control = any(
        p.startswith(".github/workflows/") or p.startswith("scripts/ci/")
        for p in normalized
    )
    known_roots = ("platform/", "docs/", "scripts/", ".github/")
    known_root_files = {
        "README.md", "AGENTS.md", "FYNX_READ_FIRST.md", "Dockerfile", "server.mjs"
    }
    unknown_paths = any(
        not p.startswith(known_roots) and p not in known_root_files
        for p in normalized
    )

    mobile_app = any(p.startswith("platform/apps/mobile/") for p in normalized)
    backend_app = any(p.startswith("platform/apps/backend/") for p in normalized)
    shared_platform = any(
        p.startswith("platform/packages/")
        or (p.startswith("platform/") and not p.startswith(
            ("platform/apps/mobile/", "platform/apps/backend/")
        ))
        for p in normalized
    )
    mobile = mobile_app or shared_platform
    backend = backend_app or shared_platform or any(
        p in {"Dockerfile", "server.mjs"} for p in normalized
    )

    governance = ci_control or unknown_paths or any(
        p.startswith(("docs/", "scripts/", ".github/"))
        or p in {"README.md", "AGENTS.md", "FYNX_READ_FIRST.md"}
        for p in normalized
    )
    preview = ci_control or mobile or unknown_paths or any(
        p.startswith("docs/phase1/")
        or p in {
            "docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md",
            "scripts/phase1_preview_smoke.cjs",
        }
        for p in normalized
    )
    platform = ci_control or unknown_paths or mobile or backend
    supply_chain = ci_control or unknown_paths or any(
        p.startswith("scripts/license")
        or p in {".npmrc", "pnpm-workspace.yaml", "Dockerfile"}
        or p.endswith((
            "package.json", "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
            "Podfile", "Podfile.lock", "Package.resolved", "Gemfile", "Gemfile.lock", ".podspec",
            ".gradle", ".gradle.kts", "gradle.properties", "gradle.lockfile",
            "gradle-wrapper.properties", "libs.versions.toml",
        ))
        for p in normalized
    )

    # Fast feedback for ordinary React Native/Expo JS/TS work: run typecheck,
    # unit/contract tests, screen previews and backend round-trip as applicable.
    # Reserve expensive native toolchains for native configuration/dependency
    # changes, unknown build inputs, CI changes, or an explicit acceptance marker.
    native_config = any(
        p.startswith((
            "platform/apps/mobile/android/",
            "platform/apps/mobile/ios/",
        ))
        or p in {
            "platform/apps/mobile/app.json",
            "platform/apps/mobile/app.config.js",
            "platform/apps/mobile/app.config.ts",
            "platform/apps/mobile/app.config.mjs",
            "platform/apps/mobile/eas.json",
            "platform/apps/mobile/metro.config.js",
            "platform/apps/mobile/babel.config.js",
            "platform/apps/mobile/package.json",
            "platform/apps/mobile/package-lock.json",
            "platform/apps/mobile/.ci-native-validation-trigger",
        }
        for p in normalized
    )
    native_required = ci_control or unknown_paths or native_config

    return {
        "governance": governance,
        "preview": preview,
        "platform": platform,
        "mobile": ci_control or unknown_paths or mobile,
        "backend": ci_control or unknown_paths or backend,
        "expo": native_required,
        "android": native_required,
        "emulator": native_required,
        "ios": native_required,
        "roundtrip": ci_control or unknown_paths or mobile or backend,
        "supply_chain": supply_chain,
    }


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: classify_changed_paths.py <changed-paths-file>", file=sys.stderr)
        return 2
    paths = Path(sys.argv[1]).read_text(encoding="utf-8").splitlines()
    values = classify(paths)
    output_path = os.environ.get("GITHUB_OUTPUT")
    if not output_path:
        print("GITHUB_OUTPUT is required", file=sys.stderr)
        return 2
    with open(output_path, "a", encoding="utf-8") as output:
        for key, value in values.items():
            output.write(f"{key}={str(value).lower()}\\n")
    print(f"Classified {len(paths)} changed paths: " + ", ".join(
        f"{key}={str(value).lower()}" for key, value in values.items()
    ))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
