import unittest

from build_visual_preview_gallery import build_gallery


SHELL = {
    "viewport": {"width": 390, "height": 844},
    "source": "platform/apps/mobile/src/App.tsx rendered through the actual Vite + react-native-web preview",
    "screenshots": ["home-390x844.png", "discover-390x844.png", "messages-390x844.png", "create-sheet-390x844.png"],
}
WIREFRAMES = {
    "screenCount": 2,
    "captures": [
        {"id": "S-01", "title": "Splash and session restore", "route": "AUTH-SPLASH", "screenshot": "S-01.png"},
        {"id": "S-02", "title": "Welcome / onboarding carousel", "route": "AUTH-WELCOME", "screenshot": "S-02.png"},
    ],
}


class VisualPreviewGalleryTests(unittest.TestCase):
    def build(self, shell=SHELL, wireframes=WIREFRAMES):
        return build_gallery(
            shell, wireframes,
            "https://raw.githubusercontent.com/org/repo/fynx-visual-previews/pr-73",
            "73", "source-sha", "tested-merge-sha",
            "https://github.com/org/repo/actions/runs/123",
        )

    def test_labels_runtime_shell_separately_from_specification_wireframes(self):
        result = self.build()
        self.assertIn("Actual FYNX app-shell runtime captures", result)
        self.assertIn("browser runtime previews", result)
        self.assertIn("native APK screenshots", result)
        self.assertIn("**not** native", result)
        self.assertIn("2-screen specification wireframes", result)
        self.assertIn("not 2 completed native screens", result)
        self.assertIn("home-390x844.png", result)
        self.assertIn("create-sheet-390x844.png", result)
        self.assertIn("4 captures", result)
        self.assertIn("discover-390x844.png", result)
        self.assertIn("Messages", result)
        self.assertIn("Create Sheet", result)
        self.assertIn("S-01.png", result)
        self.assertIn("source-sha", result)
        self.assertIn("tested-merge-sha", result)

    def test_rejects_missing_runtime_shell_capture(self):
        with self.assertRaises(ValueError):
            self.build(shell={**SHELL, "screenshots": []})

    def test_rejects_wireframe_manifest_count_mismatch(self):
        with self.assertRaises(ValueError):
            self.build(wireframes={**WIREFRAMES, "screenCount": 3})

    def test_rejects_path_traversal_and_duplicate_wireframe_assets(self):
        bad_path = {
            "screenCount": 1,
            "captures": [{"id": "S-01", "title": "Test", "screenshot": "../secret.png"}],
        }
        with self.assertRaises(ValueError):
            self.build(wireframes=bad_path)

        duplicate = {
            "screenCount": 2,
            "captures": [
                {"id": "S-01", "title": "One", "screenshot": "same.png"},
                {"id": "S-02", "title": "Two", "screenshot": "same.png"},
            ],
        }
        with self.assertRaises(ValueError):
            self.build(wireframes=duplicate)


if __name__ == "__main__":
    unittest.main()
