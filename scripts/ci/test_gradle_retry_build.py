"""Regression tests for scripts/ci/gradle_retry_build.sh.

Run with: pytest scripts/ci/test_gradle_retry_build.py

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
from pathlib import Path

import pytest

SCRIPT = Path(__file__).with_name("gradle_retry_build.sh")


def _make_flaky_command(tmp_path: Path, outcomes: list[int], body: str) -> tuple[Path, Path]:
    """Create a fake build command that returns the given outcomes in order."""
    counter = tmp_path / "attempts.txt"
    counter.write_text("")
    cmd = tmp_path / "fake_gradlew"
    cmd.write_text(
        "#!/usr/bin/env bash\n"
        f'counter="{counter}"\n'
        'n=$(( $(wc -l < "$counter" 2>/dev/null || echo 0) + 1 ))\n'
        'echo x >> "$counter"\n'
        f"case $n in\n"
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


def test_success_first_attempt(tmp_path: Path) -> None:
    cmd, counter = _make_flaky_command(tmp_path, [0], "")
    result = _run(["3", str(cmd)])
    assert result.returncode == 0
    assert len(counter.read_text().splitlines()) == 1


def test_retries_on_http_429_and_then_succeeds(tmp_path: Path) -> None:
    cmd, counter = _make_flaky_command(
        tmp_path,
        [429, 0],
        "echo \"Could not GET 'https://repo.maven.apache.org/maven2/x.jar'. Received status code 429 from server: Too Many Requests\"; exit {outcome}",
    )
    result = _run(["3", str(cmd)])
    assert result.returncode == 0
    assert len(counter.read_text().splitlines()) == 2
    assert "retrying" in result.stdout.lower()


def test_retries_on_transient_timeout(tmp_path: Path) -> None:
    cmd, counter = _make_flaky_command(
        tmp_path,
        [1, 0],
        "echo 'java.net.SocketTimeoutException: Read timed out'; exit {outcome}",
    )
    result = _run(["3", str(cmd)])
    assert result.returncode == 0
    assert len(counter.read_text().splitlines()) == 2


def test_never_retries_a_genuine_build_failure(tmp_path: Path) -> None:
    cmd, counter = _make_flaky_command(
        tmp_path,
        [1, 0],
        "echo 'error: cannot find symbol Foo'; exit {outcome}",
    )
    result = _run(["3", str(cmd)])
    assert result.returncode == 1
    assert len(counter.read_text().splitlines()) == 1
    assert "non-retryable" in result.stderr.lower()


def test_gives_up_after_bounded_attempts(tmp_path: Path) -> None:
    cmd, counter = _make_flaky_command(
        tmp_path,
        [429, 429, 429, 429, 429],
        "echo 'Received status code 503 from server: Service Unavailable'; exit {outcome}",
    )
    result = _run(["3", str(cmd)])
    assert result.returncode != 0
    assert len(counter.read_text().splitlines()) == 3
    assert "giving up" in result.stderr.lower()


@pytest.mark.parametrize("args", [[], ["0", "echo"], ["abc", "echo"]])
def test_rejects_invalid_usage(args: list[str]) -> None:
    result = _run(args)
    assert result.returncode == 2
