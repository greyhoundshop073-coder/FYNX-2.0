const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/tmp/fynx-preview/node_modules/playwright');

const root = process.cwd();
const mobileRoot = path.join(root, 'platform/apps/mobile');
const output = path.join(root, 'artifacts/mobile-shell-preview');
fs.mkdirSync(output, { recursive: true });

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4321'], {
  cwd: mobileRoot,
  env: { ...process.env, CI: '1' },
  stdio: 'ignore',
});

async function waitForServer() {
  const deadline = Date.now() + 45_000;
  let lastError;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error('Mobile preview server exited before becoming ready.');
    try {
      const response = await fetch('http://127.0.0.1:4321/');
      if (response.ok) return;
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error('Mobile preview server did not become ready: ' + String(lastError));
}

function assertSectionOrder(text, sections, screenName) {
  let previous = -1;
  for (const section of sections) {
    const index = text.indexOf(section);
    assert.ok(index > previous, screenName + ' section missing or out of order: ' + section);
    previous = index;
  }
}

(async () => {
  let browser;
  const pageErrors = [];
  try {
    await waitForServer();
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Stories' }).waitFor();

    const homeText = await page.locator('body').innerText();
    assertSectionOrder(homeText, [
      'For You',
      'Following',
      'Stories',
      'FYNX AI Assistant',
      'No posts in your For You feed yet',
    ], 'Home');
    assert.ok(homeText.includes('Ask AI'));
    await page.getByLabel('Search is not available yet').waitFor();
    assert.ok(!homeText.includes('Featured Local Businesses'), 'Home must not duplicate business discovery');
    assert.ok(!homeText.includes('Marketplace · Handpicked for You'), 'Home must not duplicate Marketplace product shelves');
    assert.ok(!homeText.includes('Fashion'), 'Home must not duplicate Marketplace category chips');
    assert.ok(!/\\b\\d+(?:\\.\\d+)?(?:\\s*k|\\s+(?:likes|reviews|views|followers))\\b/i.test(homeText), 'Home must not show fabricated engagement counts');
    assert.ok(!homeText.includes('₦'), 'Home must not show fabricated product prices');
    await page.getByRole('button', { name: 'Following feed' }).click();
    await page.getByText('No posts from people you follow yet').waitFor();
    await page.getByRole('button', { name: 'For You feed' }).click();
    await page.getByText('No posts in your For You feed yet').waitFor();
    assert.equal(await page.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true');
    assert.equal(await page.getByRole('tab').count(), 5, 'Home must retain the fixed five-tab navigation');
    const homeTabBar = await page.getByRole('tablist').filter({ has: page.getByRole('tab', { name: 'Home' }) }).boundingBox();
    const homeLayoutDebug = await page.evaluate(() => {
      const tabBar = Array.from(document.querySelectorAll('[role="tablist"]'))
        .find((list) => list.querySelector('[role="tab"][aria-label="Home"]')) ?? null;
      const rect = (element) => {
        if (!element) return null;
        const box = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        return {
          top: box.top, bottom: box.bottom, height: box.height, width: box.width,
          position: style.position, display: style.display, flex: style.flex,
          minHeight: style.minHeight, overflow: style.overflow, zIndex: style.zIndex,
        };
      };
      const ancestors = [];
      let node = tabBar;
      for (let index = 0; node && index < 6; index += 1, node = node.parentElement) {
        ancestors.push({ tag: node.tagName, id: node.id, className: String(node.className || ''), ...rect(node) });
      }
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight, scrollY: window.scrollY },
        document: { height: document.documentElement.scrollHeight, bodyHeight: document.body.scrollHeight },
        root: rect(document.getElementById('root')),
        tabBar: rect(tabBar),
        ancestors,
      };
    });
    console.log('HOME_LAYOUT_DEBUG=' + JSON.stringify(homeLayoutDebug));
    await page.screenshot({ path: path.join(output, 'home-390x844.png') });
    assert.ok(homeTabBar && homeTabBar.y >= 0 && homeTabBar.y + homeTabBar.height <= 844,
      'Home five-tab navigation must remain inside the viewport; box=' + JSON.stringify(homeTabBar) + '; layout=' + JSON.stringify(homeLayoutDebug));
    const homeFeedState = await page.getByText('No posts in your For You feed yet').boundingBox();
    assert.ok(homeFeedState && homeTabBar && homeFeedState.y + homeFeedState.height <= homeTabBar.y,
      'Home feed empty state must remain visible above the fixed tab bar; state=' + JSON.stringify(homeFeedState) + '; tabBar=' + JSON.stringify(homeTabBar));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Home must not overflow horizontally at 390px');

    await page.getByRole('button', { name: 'Ask AI' }).click();
    await page.getByRole('heading', { name: 'Assistant is not connected yet' }).waitFor();
    assert.equal(await page.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true',
      'AI Assistant must open as an overlay without changing the selected tab');
    await page.getByRole('button', { name: 'Back to Home' }).click();
    await page.getByRole('tab', { name: 'Discover' }).click();
    await page.getByRole('heading', { name: 'Trending Topics' }).waitFor();
    await page.getByRole('textbox', { name: 'Discover search' }).waitFor();
    const discoverText = await page.locator('body').innerText();
    assertSectionOrder(discoverText, [
      'Marketplace',
      'Trending Topics',
      'Trending Reels & Live',
      'Nearby Businesses & Shops',
      'Curated Collections & Picks',
    ], 'Discover');
    assert.ok(discoverText.includes('No public reels or live sessions yet'));
    assert.equal(await page.getByRole('tab', { name: 'Discover' }).getAttribute('aria-selected'), 'true');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Discover must not overflow horizontally at 390px');
    await page.screenshot({ path: path.join(output, 'discover-390x844.png') });

    await page.getByRole('button', { name: 'Marketplace' }).click();
    await page.getByText('Seller Centre', { exact: true }).waitFor();
    assert.equal(await page.getByRole('tab', { name: 'Discover' }).getAttribute('aria-selected'), 'true');
    assert.equal(await page.getByRole('tab').count(), 5, 'the shell must retain exactly five bottom destinations');

    assert.deepEqual(pageErrors, [], 'the real mobile-shell preview must not emit page errors');
    fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify({
      viewport: { width: 390, height: 844 },
      source: 'platform/apps/mobile/src/App.tsx rendered through the actual Vite + react-native-web preview',
      screenshots: ['home-390x844.png', 'discover-390x844.png'],
      assertions: [
        'Home social-first section order and For You / Following feed switching',
      'Home has no duplicated business, category or product discovery modules',
        'AI Assistant opens as a gated global overlay without changing tabs',
  
        'Discover VIS-02 section order',
        'no fabricated engagement counts or prices',
        '390px no horizontal overflow',
        'Marketplace remains inside Discover',
        'Seller Centre remains nested inside Marketplace',
        'exactly five bottom destinations',
        'no browser page errors',
      ],
    }, null, 2));
    console.log('Rendered actual Home and Discover app screens at 390x844; route and overflow assertions passed.');
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
