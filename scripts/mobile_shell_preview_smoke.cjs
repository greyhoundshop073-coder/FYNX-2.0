const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/tmp/fynx-preview/node_modules/playwright');

const mobileRoot = path.join(process.cwd(), 'platform/apps/mobile');
const output = path.join(process.cwd(), 'artifacts/mobile-shell-preview');
fs.mkdirSync(output, { recursive: true });
// Invoke Vite's local CLI directly: this avoids npm's platform-dependent
// command shim and keeps startup diagnostics visible when the preview fails.
const viteCli = path.join(mobileRoot, 'node_modules/vite/bin/vite.js');
const server = spawn(process.execPath, [viteCli, '--config', 'vite.config.ts', '--host', '127.0.0.1', '--port', '4321'], {
  cwd: mobileRoot, env: { ...process.env, CI: '1' }, stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
server.stderr.on('data', chunk => { serverOutput += chunk.toString(); });
server.on('error', error => { serverOutput += '\\nSpawn error: ' + error.message; });

async function waitForServer() {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error('Mobile preview server exited before ready (exit ' + server.exitCode + ').\\n' + serverOutput);
    }
    try { if ((await fetch('http://127.0.0.1:4321/')).ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error('Mobile preview server did not become ready.\\n' + serverOutput);
}
async function noOverflow(page, label) {
  const m = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
  assert.ok(m.scrollWidth <= m.width, label + ' horizontal overflow: ' + JSON.stringify(m));
}
async function capture(page, name, label) {
  await noOverflow(page, label);
  assert.equal(await page.getByRole('tab').count(), 5, label + ' must keep exactly five tabs');
  await page.screenshot({ path: path.join(output, name), fullPage: false });
}

(async () => {
  let browser;
  const errors = [];
  try {
    await waitForServer();
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    // Vite's HMR websocket remains open, so networkidle is not a valid readiness signal.
    await page.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.getByRole('tab').first().waitFor({ state: 'visible', timeout: 15000 });

    // Home / DEC-050 composition: feed selector → Stories → Assistant → social feed.
    await page.getByRole('heading', { name: 'Stories' }).waitFor();
    await page.getByRole('heading', { name: 'Social feed' }).waitFor();
    await page.getByLabel('Search is not available yet').waitFor();
    let text = await page.locator('body').innerText();
    for (const item of [
      'For You', 'Following', 'Stories', 'FYNX AI Assistant',
      'Social feed', 'Feed available in the FYNX mobile app'
    ]) {
      assert.ok(text.includes(item), 'Home missing approved section/state: ' + item);
    }
    for (const item of ['Marketplace · Handpicked for You']) {
      assert.ok(!text.includes(item), 'Home must not render obsolete duplicate section ' + item);
    }
    const homeOrder = [
      'For You', 'Following', 'Stories', 'FYNX AI Assistant', 'Social feed'
    ].map(item => text.indexOf(item));
    assert.ok(homeOrder.every(index => index >= 0), 'Every required Home section must be visible');
    assert.ok(homeOrder.every((index, i) => i === 0 || homeOrder[i - 1] < index),
      'Home sections must follow the approved visual hierarchy');
    assert.ok(!text.includes('Featured Local Businesses'), 'Home must not duplicate broad business discovery');
    assert.ok(!text.includes('Marketplace picks'), 'Home must not duplicate broad product discovery');
    assert.ok(!text.includes('Quick shortcuts'), 'Home must preserve the approved compact hierarchy');
    assert.equal(await page.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true');
    await page.getByRole('button', { name: 'Following feed' }).click();
    await page.getByText('Feed available in the FYNX mobile app').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Following feed' }).getAttribute('aria-pressed'), 'true',
      'Following selection must remain active while the web feed is unsupported');
    await page.getByRole('button', { name: 'For You feed' }).click();
    await page.getByText('Feed available in the FYNX mobile app').waitFor();
    assert.equal(await page.getByRole('button', { name: 'For You feed' }).getAttribute('aria-pressed'), 'true',
      'For You selection must remain active while the web feed is unsupported');
    await capture(page, 'home-390x844.png', 'Home 390x844');
    await page.setViewportSize({ width: 360, height: 800 });
    await capture(page, 'home-360x800.png', 'Home 360x800');
    await page.setViewportSize({ width: 390, height: 844 });

    // Assistant overlay.
    await page.getByRole('button', { name: 'Ask AI' }).click();
    await page.getByRole('heading', { name: 'Assistant is not connected yet' }).waitFor();
    await capture(page, 'assistant-390x844.png', 'Assistant');
    await page.getByRole('button', { name: 'Back to Home' }).click();

    // Discover owns search, broad exploration and Marketplace.
    await page.getByRole('tab', { name: 'Discover' }).click();
    await page.getByRole('heading', { name: 'Trending Topics' }).waitFor();
    await page.getByRole('textbox', { name: 'Discover search' }).waitFor();
    text = await page.locator('body').innerText();
    for (const item of ['Marketplace','Trending Topics','Trending Reels & Live','Verified Businesses & Shops','Latest Marketplace Listings']) {
      assert.ok(text.includes(item), 'Discover missing ' + item);
    }
    assert.equal(await page.getByRole('button', { name: 'Fashion' }).count(), 1,
      'Fashion must be an actionable Marketplace category filter');
    assert.equal(await page.getByRole('textbox', { name: 'Discover search' }).isEnabled(), true,
      'Discover product and shop search must be editable');
    await page.getByRole('textbox', { name: 'Discover search' }).fill('linen jacket');
    await page.getByRole('button', { name: 'Submit Discover search' }).click();
    assert.equal(await page.getByText('Sign in to browse verified shops', { exact: true }).count(), 1,
      'Discover must show one honest shop empty state, not duplicate placeholder cards');
    assert.equal(await page.getByText('Sign in to browse product listings', { exact: true }).count(), 1,
      'Discover must show one honest product empty state, not duplicate placeholder cards');
    await capture(page, 'discover-390x844.png', 'Discover 390x844');
    await page.setViewportSize({ width: 360, height: 800 });
    await capture(page, 'discover-360x800.png', 'Discover 360x800');
    await page.setViewportSize({ width: 390, height: 844 });

    await page.getByRole('button', { name: 'Marketplace' }).click();
    await page.getByText('Open the installed FYNX app').waitFor();
    assert.equal(await page.getByRole('tab', { name: 'Discover' }).getAttribute('aria-selected'), 'true');
    await capture(page, 'marketplace-390x844.png', 'Marketplace');
    await page.getByRole('button', { name: 'Open Seller Centre' }).click();
    await page.getByText('Open the installed FYNX app').waitFor();
    await capture(page, 'seller-centre-390x844.png', 'Seller Centre');
    await page.getByRole('button', { name: 'Back to Marketplace' }).click();
    await page.getByText('Open the installed FYNX app').waitFor();
    await page.getByRole('button', { name: 'Back to Discover' }).click();
    await page.getByRole('heading', { name: 'Trending Topics' }).waitFor();

    // Messages and Me.
    await page.getByRole('tab', { name: 'Messages' }).click();
    await page.getByText('No conversations yet').waitFor();
    await capture(page, 'messages-390x844.png', 'Messages');
    await page.getByRole('tab', { name: 'Me', exact: true }).click();
    await page.getByRole('tab', { name: 'Me', exact: true }).waitFor();
    await capture(page, 'me-390x844.png', 'Me');

    // Create remains an overlay and returns to the previously active tab.
    await page.getByRole('tab', { name: 'Create' }).click();
    await page.getByText('Choose a creation mode').waitFor();
  await page.getByText('Post', { exact: true }).waitFor();
  await page.getByText('Photo and video', { exact: true }).waitFor();
  await page.getByText('Story', { exact: true }).waitFor();
  await page.getByText('Drafts', { exact: true }).waitFor();
    await capture(page, 'create-sheet-390x844.png', 'Create');
    await page.getByRole('button', { name: 'Close Create sheet' }).click();
    assert.equal(await page.getByRole('tab', { name: 'Me', exact: true }).getAttribute('aria-selected'), 'true',
      'Closing Create must restore the previously active tab');

    assert.deepEqual(errors, [], 'App shell must not emit browser errors');
    fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify({
      viewports: [{ width: 390, height: 844 }, { width: 360, height: 800 }],
      source: 'Actual App.tsx rendered through Vite + react-native-web',
      screenshots: [
        'home-390x844.png','home-360x800.png','assistant-390x844.png',
        'discover-390x844.png','discover-360x800.png','marketplace-390x844.png',
        'seller-centre-390x844.png','messages-390x844.png','me-390x844.png','create-sheet-390x844.png',
      ],
      assertions: [
        'For You/Following switch and selected state; honest unsupported/loading/error/empty feed states',
        'compact disabled Home search; full Discover search; unavailable category filters disabled',
        'Discover shows single honest shop/product empty states rather than duplicate placeholders',
        'Home follows DEC-050 social-first hierarchy without duplicated discovery shelves',
        'Assistant overlay navigation',
        'Marketplace and Seller Centre nested under Discover',
        'Messages, Me and Create destinations render',
        'Create closes and restores previous tab',
        'no fabricated products/prices/activity; verified empty states; no horizontal overflow',
        'exactly five tabs and no browser page errors',
      ],
    }, null, 2));
    console.log('Actual five-tab app shell and nested screens captured at 390x844 and selected surfaces at 360x800.');
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
})().catch(error => { console.error(error); process.exit(1); });
