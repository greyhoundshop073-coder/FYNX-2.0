#!/usr/bin/env python3
"""Regression tests for FYNX changed-path validation selection."""
import unittest

from classify_changed_paths import classify


class ClassifyChangedPathsTests(unittest.TestCase):
    def test_phase_document_only_runs_governance(self):
        result = classify(["docs/phase2/FYNX_P2_COMPLETION_WAVE_PLAN.md"])
        self.assertTrue(result["governance"])
        self.assertFalse(result["supply_chain"])
        for key in ("preview", "platform", "mobile", "backend", "expo",
                    "android", "emulator", "ios", "roundtrip", "supply_chain"):
            self.assertFalse(result[key], key)

    def test_mobile_ui_change_uses_fast_feedback_without_native_builds(self):
        result = classify(["platform/apps/mobile/src/screens/HomeScreen.tsx"])
        for key in ("preview", "platform", "mobile", "roundtrip"):
            self.assertTrue(result[key], key)
        for key in ("expo", "android", "emulator", "ios", "governance", "backend"):
            self.assertFalse(result[key], key)

    def test_full_p2_acceptance_marker_runs_every_validation_job(self):
        result = classify(["platform/.ci-p2-full-validation-trigger"])
        self.assertTrue(all(result.values()), result)

    def test_mobile_native_config_change_runs_full_native_validation(self):
        for path in (
            "platform/apps/mobile/app.config.ts",
            "platform/apps/mobile/package-lock.json",
            "platform/apps/mobile/android/app/build.gradle",
            "platform/apps/mobile/ios/FYNX/Info.plist",
            "platform/apps/mobile/.ci-native-validation-trigger",
        ):
            with self.subTest(path=path):
                result = classify([path])
                for key in ("preview", "platform", "mobile", "expo",
                            "android", "emulator", "ios", "roundtrip"):
                    self.assertTrue(result[key], key)

    def test_backend_change_runs_backend_and_roundtrip_only(self):
        result = classify(["platform/apps/backend/src/modules/identity/identity.service.ts"])
        for key in ("platform", "roundtrip", "backend"):
            self.assertTrue(result[key], key)
        for key in ("mobile", "preview", "expo", "android", "emulator", "ios",
                    "governance"):
            self.assertFalse(result[key], key)

    def test_dependency_and_license_inputs_run_supply_chain_audit(self):
        for path in (
            "platform/apps/backend/package-lock.json",
            "platform/apps/mobile/package.json",
            "platform/apps/mobile/ios/Podfile.lock",
            "scripts/license-policy.json",
        ):
            with self.subTest(path=path):
                self.assertTrue(classify([path])["supply_chain"])

    def test_shared_package_runs_client_backend_and_connected_checks(self):
        result = classify(["platform/packages/design-tokens/src/index.ts"])
        for key in ("platform", "preview", "roundtrip", "mobile", "backend"):
            self.assertTrue(result[key], key)
        for key in ("expo", "android", "emulator", "ios"):
            self.assertFalse(result[key], key)

    def test_ci_workflow_or_classifier_change_runs_full_suite(self):
        for path in (".github/workflows/fynx-foundation.yml",
                     "scripts/ci/classify_changed_paths.py",
                     "scripts/ci/test_classify_changed_paths.py"):
            with self.subTest(path=path):
                result = classify([path])
                self.assertTrue(result["governance"])
                self.assertTrue(result["supply_chain"])
                self.assertTrue(result["mobile"])
                self.assertTrue(result["backend"])
                self.assertTrue(result["roundtrip"])
                self.assertTrue(result["preview"])
                self.assertTrue(result["expo"])
                self.assertTrue(result["android"])
                self.assertTrue(result["emulator"])
                self.assertTrue(result["ios"])

    def test_codeowners_change_runs_governance_only(self):
        result = classify([".github/CODEOWNERS"])
        self.assertTrue(result["governance"])
        for key in ("preview", "platform", "mobile", "backend", "expo",
                    "android", "emulator", "ios", "roundtrip", "supply_chain"):
            self.assertFalse(result[key], key)

    def test_phase1_visual_evidence_and_connected_blueprint_trigger_preview(self):
        for path in ("phase1/visual-preview-evidence/manifest.json",
                     "docs/phase0-connected-product-blueprint/README.md"):
            with self.subTest(path=path):
                result = classify([path])
                self.assertTrue(result["governance"])
                self.assertTrue(result["preview"])
                for key in ("platform", "mobile", "backend", "expo", "android",
                            "emulator", "ios", "roundtrip", "supply_chain"):
                    self.assertFalse(result[key], key)

    def test_unclassified_root_file_runs_full_suite(self):
        result = classify(["new-root-build-config.json"])
        self.assertTrue(all(result.values()))

    def test_visual_contract_and_preview_runner_trigger_visual_checks_only(self):
        for path in ("docs/phase1/P1-004-B-SCREEN-SPECIFICATIONS.md",
                     "docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md",
                     "scripts/phase1_preview_smoke.cjs"):
            with self.subTest(path=path):
                result = classify([path])
                self.assertTrue(result["governance"])
                self.assertTrue(result["preview"])
                self.assertFalse(result["android"])
                self.assertFalse(result["emulator"])
                self.assertFalse(result["ios"])


if __name__ == "__main__":
    unittest.main()
