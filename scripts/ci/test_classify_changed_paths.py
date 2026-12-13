#!/usr/bin/env python3
"""Regression tests for FYNX changed-path validation selection."""
import unittest

from classify_changed_paths import classify


class ClassifyChangedPathsTests(unittest.TestCase):
    def test_phase_document_only_runs_governance(self):
        result = classify(["docs/phase2/FYNX_P2_COMPLETION_WAVE_PLAN.md"])
        self.assertTrue(result["governance"])
        self.assertFalse(result["preview"])
        self.assertFalse(result["platform"])
        self.assertFalse(result["mobile"])
        self.assertFalse(result["backend"])
        self.assertFalse(result["expo"])
        self.assertFalse(result["android"])
        self.assertFalse(result["emulator"])
        self.assertFalse(result["ios"])
        self.assertFalse(result["roundtrip"])

    def test_mobile_change_runs_mobile_and_connected_checks(self):
        result = classify(["platform/apps/mobile/src/screens/HomeScreen.tsx"])
        for key in ("preview", "platform", "expo", "android", "emulator", "ios", "roundtrip"):
            self.assertTrue(result[key])
        self.assertFalse(result["governance"])
        self.assertTrue(result["mobile"])
        self.assertFalse(result["backend"])

    def test_backend_change_runs_backend_and_roundtrip(self):
        result = classify(["platform/apps/backend/src/modules/identity/identity.service.ts"])
        self.assertTrue(result["platform"])
        self.assertTrue(result["roundtrip"])
        self.assertTrue(result["backend"])
        self.assertFalse(result["mobile"])
        self.assertFalse(result["preview"])
        self.assertFalse(result["expo"])
        self.assertFalse(result["android"])
        self.assertFalse(result["emulator"])
        self.assertFalse(result["ios"])

    def test_shared_package_runs_both_client_and_backend_validation(self):
        result = classify(["platform/packages/design-tokens/src/index.ts"])
        self.assertTrue(result["platform"])
        self.assertTrue(result["preview"])
        self.assertTrue(result["expo"])
        self.assertTrue(result["android"])
        self.assertTrue(result["emulator"])
        self.assertTrue(result["ios"])
        self.assertTrue(result["roundtrip"])
        self.assertTrue(result["mobile"])
        self.assertTrue(result["backend"])

    def test_workflow_or_classifier_change_runs_full_suite(self):
        for path in (".github/workflows/fynx-foundation.yml", "scripts/ci/classify_changed_paths.py"):
            with self.subTest(path=path):
                result = classify([path])
                self.assertTrue(all(result.values()))

    def test_codeowners_change_runs_governance_only(self):
        result = classify([".github/CODEOWNERS"])
        self.assertTrue(result["governance"])
        self.assertFalse(result["preview"])
        self.assertFalse(result["platform"])

    def test_unclassified_root_file_runs_full_suite(self):
        result = classify(["new-root-build-config.json"])
        self.assertTrue(all(result.values()))

    def test_visual_contract_and_preview_runner_trigger_visual_checks(self):
        for path in ("docs/phase1/P1-004-B-SCREEN-SPECIFICATIONS.md",
                     "docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md",
                     "scripts/phase1_preview_smoke.cjs"):
            with self.subTest(path=path):
                result = classify([path])
                self.assertTrue(result["governance"])
                self.assertTrue(result["preview"])
                self.assertFalse(result["android"])


if __name__ == "__main__":
    unittest.main()
