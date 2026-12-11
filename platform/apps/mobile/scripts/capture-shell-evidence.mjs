#!/usr/bin/env node
/**
 * Captures the P2-002 shell evidence: a real Chromium session that clicks the
 * Marketplace entry points, walks into Seller Centre, presses Back, and saves a
 * screenshot per step. It fails (non-zero exit) when an expected screen is not
 * shown, so the images cannot exist without the navigation actually working.
 *
 * The web preview host renders the same screens, tokens and navigator as the
 * Expo Router tree, so this proves the interaction contract, not the native
 * binary. Native build/device behaviour is reported separately.
 *
 * Usage: node scripts/capture-shell-evidence.mjs [--out <dir>] [--port 5199]
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(here, '..');
const repoRoot = path.resolve(packageRoot, '..', '..', '..');

function argValue(flag, fallback) {
  const index = process.argv.indexOf(flag);
  return index === -1 ? fallback : process.argv[index + 1];
}

const outDir = path.resolve(argValue('--out', path.join(repoRoot, 'docs/phase2/evidence/p2-002-shell')));
const port = Number(argValue('--port', '5199'));
const baseUrl = `http://127.0.0.1:${port}`;

const playwrightCandidates = [
  'playwright',
  '/opt/appjet/browser/node_modules/playwright/index.js',
  'playwright-core',
  '/opt/appjet/browser/node_modules/playwright-core/index.js',
];

async function loadPlaywright() {
  for (const candidate of playwrightCandidates) {
    try {
      const loaded = await import(candidate);
      // CommonJS builds expose the API on `default` when named-export detection fails.
      const chromium = loaded.chromium ?? loaded.default?.chromium;
      if (chromium !== undefined) {
        return { chromium };
      }
    } catch {
      // try the next candidate
    }
  }
  throw new Error('Playwright is not available in this environment');
}

function waitForPort(targetPort, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.connect({ host: '127.0.0.1', port: targetPort });
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() > deadline) {
          reject(new Error(`Preview server did not listen on ${targetPort}`));
          return;
        }
        setTimeout(attempt, 250);
      });
    };
    attempt();
  });
}

async function startPreviewServer() {
  const child = spawn(
    process.execPath,
    [path.join(packageRoot, 'node_modules/vite/bin/vite.js'), '--config', 'vite.config.ts', '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
    { cwd: packageRoot, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const log = [];
  child.stdout.on('data', (chunk) => log.push(String(chunk)));
  child.stderr.on('data', (chunk) => log.push(String(chunk)));
  try {
    await waitForPort(port);
  } catch (error) {
    child.kill('SIGKILL');
    throw new Error(`${error.message}\n${log.join('')}`);
  }
  return {
    child,
    async stop() {
      child.kill('SIGTERM');
      await new Promise((resolve) => child.once('exit', resolve));
    },
  };
}

const steps = [];
async function shoot(page, name, assertion) {
  if (assertion !== undefined) {
    await assertion();
  }
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  steps.push({ name, file: path.relative(repoRoot, file), url: page.url() });
}

async function main() {
  const { chromium } = await loadPlaywright();
  await mkdir(outDir, { recursive: true });

  const server = await startPreviewServer();
  const browser = await chromium.launch();
  const report = { baseUrl, viewport: '390x844', steps: [], checks: [] };

  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(String(error)));

    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    await shoot(page, '01-home', async () => {
      await page.getByRole('heading', { name: 'Home', exact: true }).waitFor();
      await page.getByText('Connect. Discover. Trade.').waitFor();
      report.checks.push('home shows the product promise');
    });

    // Requirement 3: the Home Marketplace entry must do something real.
    await page.getByRole('button', { name: 'Open Marketplace' }).click();
    await shoot(page, '02-marketplace-from-home', async () => {
      await page.getByRole('heading', { name: 'Marketplace', exact: true }).waitFor();
      await page.getByRole('button', { name: 'Back to Discover' }).waitFor();
      report.checks.push('Home Marketplace entry opened /discover/marketplace');
    });

    // Requirement 4: Seller Centre is reachable only through Marketplace.
    await page.getByRole('button', { name: 'Open Seller Centre' }).click();
    await shoot(page, '03-seller-centre', async () => {
      await page.getByRole('heading', { name: 'Seller Centre', exact: true }).waitFor();
      await page.getByRole('button', { name: 'Back to Marketplace' }).waitFor();
      report.checks.push('Seller Centre opened from Marketplace and offers Back to Marketplace');
    });

    // Requirement 2: Back returns to the parent, not to a random tab.
    await page.getByRole('button', { name: 'Back to Marketplace' }).click();
    await shoot(page, '04-back-to-marketplace', async () => {
      await page.getByRole('heading', { name: 'Marketplace', exact: true }).waitFor();
      report.checks.push('Back from Seller Centre returned to Marketplace');
    });

    // Back out of Marketplace returns to the tab the user came from (Home).
    await page.getByRole('button', { name: 'Back to Discover' }).click();
    await shoot(page, '05-back-to-origin-tab', async () => {
      await page.getByRole('heading', { name: 'Home', exact: true }).waitFor();
      report.checks.push('Back out of Marketplace returned to the originating tab');
    });

    // The Discover tab exposes Marketplace without a competing Seller Centre entry.
    await page.getByRole('tab', { name: 'Discover', exact: true }).click();
    await shoot(page, '06-discover', async () => {
      await page.getByRole('heading', { name: 'Discover', exact: true }).waitFor();
      const sellerCentreButtons = await page.getByRole('button', { name: 'Open Seller Centre' }).count();
      if (sellerCentreButtons !== 0) {
        throw new Error('Discover still exposes a top-level Seller Centre action');
      }
      report.checks.push('Discover shows Marketplace with no top-level Seller Centre action');
    });

    // Me performs the round trip on mount; with no API listening it must show a
    // real failure state instead of an implied connection.
    await page.getByRole('tab', { name: 'Me', exact: true }).click();
    await shoot(page, '07-me-connection', async () => {
      await page.getByRole('heading', { name: 'Me', exact: true }).waitFor();
      await page.getByText('Backend unreachable').waitFor({ timeout: 25_000 });
      await page.getByText('Offline', { exact: true }).waitFor();
      report.checks.push('Me performed the round trip and reported the unreachable backend');
    });

    // The retry control re-runs the same request and keeps reporting the truth.
    await page.getByRole('button', { name: 'Try again' }).click();
    await shoot(page, '08-me-retry-offline', async () => {
      await page.getByText('Backend unreachable').waitFor({ timeout: 25_000 });
      report.checks.push('Try again re-ran the request and kept the honest offline state');
    });

    report.consoleErrors = consoleErrors;
    report.steps = steps;

    const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const desktopPage = await desktop.newPage();
    await desktopPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await desktopPage.getByRole('heading', { name: 'Home', exact: true }).waitFor();
    const desktopFile = path.join(outDir, '09-home-desktop.png');
    await desktopPage.screenshot({ path: desktopFile, fullPage: true });
    report.steps.push({ name: '09-home-desktop', file: path.relative(repoRoot, desktopFile), url: desktopPage.url() });

    await writeFile(path.join(outDir, 'capture-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    await server.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
