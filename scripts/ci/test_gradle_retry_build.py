#!/usr/bin/env python3
"""Regression tests for scripts/ci/gradle_retry_build.sh.

Run with: python3 scripts/ci/test_gradle_retry_build.py

Stdlib-only (unittest) so the governance CI job does not require pytest to be
installed on the runner.

The wrapper must:
- run the command once when it succeeds;
- retry only on transient repository/network failures (HTTP 429/5xx, timeouts);
- never retry genuine build failures (compilation errors, test failures);
- stop after the configured number of attempts and propagate a non-zero exit;
- reject invalid usage.
"""

from __future__ import annotations

import os
import stat
import subprocess
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().with_name("gradle_retry_build.sh")


def _make_flaky_command(directory: Path, outcomes: list[int], body: str) -> tuple[Path, Path]:
    """Create a fake build command that returns the given outcomes in order."""
    counter = directory / "attempts.txt"
    counter.write_text("")
    cmd = directory / "fake_gradlew"
    cmd.write_text(
        "#!/usr/bin/env bash\n"
        f'counter="{counter}"\n'
        'n=$(( $(wc -l < "$counter" 2>/dev/null || echo 0) + 1 ))\n'
        'echo x >> "$counter"\n'
        "case $n in\n"
        + "".join(f"{i + 1}) {body.format(outcome=o)} ;;\n" for i, o in enumerate(outcomes))
        + "*) exit 0 ;;\n"
        + "esac\n"
    )
    cmd.chmod(cmd.stat().st_mode | stat.S_IEXEC)
    return cmd, counter


def _run(script_args: list[str]) -> subprocess.CompletedProcess[str]:
    env = dict(os.environ)
    env["GRADLE_RETRY_BASE_DELAY_SECONDS"] = "0"
    return subprocess.run(
        ["bash", str(SCRIPT), *script_args],
        capture_output=True,
        text=True,
        env=env,
        timeout=60,
    )


class GradleRetryBuildTests(unittest.TestCase):
    def test_success_first_attempt(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cmd, counter = _make_flaky_command(Path(tmp), [0], "")
            result = _run(["3", str(cmd)])
            self.assertEqual(result.returncode, 0)
            self.assertEqual(len(counter.read_text().splitlines()), 1)

    def test_retries_on_http_429_and_then_succeeds(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cmd, counter = _make_flaky_command(
                Path(tmp),
                [429, 0],
                "echo \"Could not GET 'https://repo.maven.apache.org/maven2/x.jar'. "
                "Received status code 429 from server: Too Many Requests\"; exit {outcome}",
            )
            result = _run(["3", str(cmd)])
            self.assertEqual(result.returncode, 0)
            self.assertEqual(len(counter.read_text().splitlines()), 2)
            self.assertIn("retrying", result.stdout.lower())

    def test_retries_on_transient_timeout(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cmd, counter = _make_flaky_command(
                Path(tmp),
                [1, 0],
                "echo 'java.net.SocketTimeoutException: Read timed out'; exit {outcome}",
            )
            result = _run(["3", str(cmd)])
            self.assertEqual(result.returncode, 0)
            self.assertEqual(len(counter.read_text().splitlines()), 2)

    def test_never_retries_a_genuine_build_failure(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cmd, counter = _make_flaky_command(
                Path(tmp),
                [1, 0],
                "echo 'error: cannot find symbol Foo'; exit {outcome}",
            )
            result = _run(["3", str(cmd)])
            self.assertEqual(result.returncode, 1)
            self.assertEqual(len(counter.read_text().splitlines()), 1)
            self.assertIn("non-retryable", result.stderr.lower())

    def test_gives_up_after_bounded_attempts(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cmd, counter = _make_flaky_command(
                Path(tmp),
                [429, 429, 429, 429, 429],
                "echo 'Received status code 503 from server: Service Unavailable'; exit {outcome}",
            )
            result = _run(["3", str(cmd)])
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(len(counter.read_text().splitlines()), 3)
            self.assertIn("giving up", result.stderr.lower())

    def test_rejects_invalid_usage(self) -> None:
        for args in ([], ["0", "echo"], ["abc", "echo"]):
            with self.subTest(args=args):
                result = _run(args)
                self.assertEqual(result.returncode, 2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
