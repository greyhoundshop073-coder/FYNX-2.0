#!/usr/bin/env node
/**
 * Runs the P2-003 acceptance requirement that unit tests cannot prove: the
 * mobile client's own `fetch` path reaching a real API backed by a real
 * PostgreSQL. It starts a throwaway PostgreSQL cluster, migrates it, starts the
 * built API, waits for readiness, and then runs the live vitest file against it.
 *
 * Everything it creates lives under the OS temp directory and is removed on exit.
 * Nothing here touches a developer database, real customer data or paid services.
 *
 * Usage: node platform/apps/mobile/scripts/verify-live-roundtrip.mjs
 * Exit code is non-zero when any stage fails, so it is usable as a check.
 */
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.resolve(here, '..');
const repoRoot = path.resolve(mobileRoot, '..', '..', '..');
const backendRoot = path.join(repoRoot, 'platform/apps/backend');

const PG_BIN = resolvePgBin();
const PG_PORT = Number(process.env.FYNX_PG_PORT ?? 55432);
const API_PORT = Number(process.env.FYNX_API_PORT ?? 3000);
const API_BASE_URL = `http://127.0.0.1:${API_PORT}/api/v1`;

/**
 * PostgreSQL server binaries live in a versioned directory that differs per
 * distribution, so they are discovered rather than assumed.
 */
function resolvePgBin() {
  if (process.env.FYNX_PG_BIN !== undefined) {
    return process.env.FYNX_PG_BIN;
  }
  const candidates = [];
  const versionedRoots = ['/usr/lib/postgresql', '/usr/pgsql', '/opt/homebrew/opt/postgresql'];
  for (const root of versionedRoots) {
    if (!existsSync(root)) continue;
    const entries = readdirSync(root)
      .filter((entry) => /^\d+/.test(entry))
      .sort((a, b) => Number.parseInt(b, 10) - Number.parseInt(a, 10));
    for (const entry of entries) {
      candidates.push(path.join(root, entry, 'bin'));
    }
  }
  candidates.push('/usr/local/pgsql/bin', '/usr/local/bin', '/usr/bin');
  return candidates.find((dir) => existsSync(path.join(dir, 'initdb'))) ?? candidates[0];
}

function log(message) {
  process.stdout.write(`[roundtrip] ${message}\n`);
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'], ...options });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('error', reject);
    child.on('exit', (code) => resolve({ code, stdout, stderr }));
  });
}

async function mustRun(command, args, options, stage) {
  const result = await run(command, args, options);
  if (result.code !== 0) {
    throw new Error(`${stage} failed (exit ${result.code})\n${result.stdout}\n${result.stderr}`);
  }
  return result;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Polls readiness with node's fetch (no shell probing loops, no load testing). */
async function waitForReady(deadlineMs, apiLog) {
  const deadline = Date.now() + deadlineMs;
  let lastError = 'no attempt made';
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${API_BASE_URL}/health/ready`);
      if (response.ok) {
        return await response.json();
      }
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = String(error);
    }
    await sleep(500);
  }
  throw new Error(`API did not become ready: ${lastError}\n--- api log ---\n${apiLog()}`);
}

async function main() {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'fynx-live-pg-'));
  const apiLogPath = path.join(dataDir, 'api.log');
  let apiLog = '';
  let pgStarted = false;
  let api;
  const children = [];

  const start = async (command, args, options) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'], ...options });
    child.stdout.on('data', (chunk) => {
      apiLog += String(chunk);
    });
    child.stderr.on('data', (chunk) => {
      apiLog += String(chunk);
    });
    children.push(child);
    return child;
  };

  try {
    if (!existsSync(path.join(PG_BIN, 'initdb'))) {
      throw new Error(
        `PostgreSQL server binaries not found (looked in ${PG_BIN}). ` +
          'Install a PostgreSQL server or set FYNX_PG_BIN to its bin directory. ' +
          'Without it this requirement can only be verified by the mobile-backend-roundtrip CI job.',
      );
    }

    log(`initialising throwaway cluster in ${dataDir}`);
    await mustRun(
      path.join(PG_BIN, 'initdb'),
      ['-D', dataDir, '-U', 'fynx', '--auth=trust', '--no-locale', '-E', 'UTF8'],
      {},
      'initdb',
    );

    log(`starting PostgreSQL on 127.0.0.1:${PG_PORT}`);
    await mustRun(
      path.join(PG_BIN, 'pg_ctl'),
      [
        '-D',
        dataDir,
        '-l',
        path.join(dataDir, 'pg.log'),
        '-o',
        `-p ${PG_PORT} -k ${dataDir} -c listen_addresses=127.0.0.1`,
        'start',
      ],
      {},
      'pg_ctl start',
    );
    pgStarted = true;

    const databaseUrl = `postgres://fynx@127.0.0.1:${PG_PORT}/fynx`;
    await mustRun(path.join(PG_BIN, 'createdb'), ['-h', '127.0.0.1', '-p', String(PG_PORT), '-U', 'fynx', 'fynx'], {}, 'createdb');
    log('database created');

    log('applying migrations');
    await mustRun('npm', ['run', 'migrate'], { cwd: backendRoot, env: { ...process.env, DATABASE_URL: databaseUrl } }, 'migrations');

    log('building and starting the API');
    await mustRun('npm', ['run', 'build'], { cwd: backendRoot, env: { ...process.env, DATABASE_URL: databaseUrl } }, 'backend build');
    api = await start('node', ['dist/main.js'], {
      cwd: backendRoot,
      env: { ...process.env, DATABASE_URL: databaseUrl, PORT: String(API_PORT) },
    });

    const ready = await waitForReady(60_000, () => apiLog);
    log(`API ready: ${JSON.stringify(ready)}`);

    log('running the live mobile client round trip');
    const liveTest = await run('npx', ['vitest', 'run', 'test/health-roundtrip.live.test.ts'], {
      cwd: mobileRoot,
      env: { ...process.env, FYNX_LIVE_API_BASE_URL: API_BASE_URL },
    });
    process.stdout.write(liveTest.stdout);
    process.stderr.write(liveTest.stderr);
    if (liveTest.code !== 0) {
      throw new Error(`live round trip failed (exit ${liveTest.code})\n--- api log ---\n${apiLog}`);
    }

    log('PASS: the mobile client reached the real API and PostgreSQL');
  } finally {
    for (const child of children) {
      child.kill('SIGTERM');
    }
    await sleep(300);
    for (const child of children) {
      if (child.exitCode === null) child.kill('SIGKILL');
    }
    if (pgStarted) {
      await run(path.join(PG_BIN, 'pg_ctl'), ['-D', dataDir, '-m', 'immediate', 'stop'], {});
    }
    if (apiLog.length > 0) {
      await rm(apiLogPath, { force: true }).catch(() => {});
    }
    await rm(dataDir, { recursive: true, force: true }).catch(() => {});
    void readFile;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
