import unittest

from build_visual_preview_gallery import build_gallery


class VisualPreviewGalleryTests(unittest.TestCase):
    def test_builds_inline_gallery_and_links_each_image(self):
        manifest = {
            "screenCount": 2,
            "captures": [
                {"id": "S-01", "title": "Welcome", "route": "/", "screenshot": "S-01.png"},
                {"id": "S-02", "title": "Home", "route": "/home", "screenshot": "S-02.png"},
            ],
        }
        result = build_gallery(
            manifest,
            "https://raw.githubusercontent.com/org/repo/fynx-visual-previews/pr-70",
            "70",
            "abc123",
            "https://github.com/org/repo/actions/runs/123",
        )
        self.assertIn("<!-- fynx-visual-preview-gallery -->", result)
        self.assertIn("FYNX Visual Preview", result)
        self.assertIn("S-01.png", result)
        self.assertIn("S-02.png", result)
        self.assertIn("width=\"180\"", result)
        self.assertIn("abc123", result)

    def test_rejects_manifest_count_mismatch(self):
        with self.assertRaises(ValueError):
            build_gallery({"screenCount": 2, "captures": []}, "https://example.test", "1", "sha", "url")

    def test_rejects_path_traversal(self):
        manifest = {
            "screenCount": 1,
            "captures": [{"id": "S-01", "title": "Welcome", "screenshot": "../secret.png"}],
        }
        with self.assertRaises(ValueError):
            build_gallery(manifest, "https://example.test", "1", "sha", "url")


if __name__ == "__main__":
    unittest.main()
