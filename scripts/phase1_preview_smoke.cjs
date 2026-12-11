const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("/tmp/fynx-preview/node_modules/playwright");

(async () => {
  const root = process.cwd();
  const htmlPath = path.join(root, "docs/phase1/preview/59-screen-preview.html");
  const outDir = path.join(root, "artifacts/phase1-59-screen-preview");
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });
  const count = await page.locator("#screenlist button").count();
  assert.equal(count, 59, "screen directory must contain all 59 screen contracts");

  const captures = [];
  for (let i = 0; i < 59; i++) {
    const button = page.locator("#screenlist button").nth(i);
    await button.click();
    const id = (await page.locator("#screenid").innerText()).split(" ")[0];
    const title = await page.locator("#title").innerText();
    const route = await page.locator("#route").innerText();
    assert.equal(id, `S-${String(i + 1).padStart(2, "0")}`);
    assert.ok(title.trim().length > 0, `${id} must have a title`);
    assert.ok(route.trim().length > 0, `${id} must resolve to a canonical route`);
    const customReferenceScreen = ["S-08", "S-10", "S-13", "S-16", "S-27", "S-28"].includes(id);
    if (customReferenceScreen) {
      assert.equal(await page.locator("#wireframe .refscreen").count(), 1, `${id} must render its reference-aligned composition`);
      assert.ok((await page.locator("#states").innerText()).trim().length > 0, `${id} must retain its system-state contract`);
    } else {
      assert.ok(await page.locator("#wireframe .wire").count() >= 2, `${id} must render its specified sections and system states`);
    }
    await page.locator(".phone").screenshot({ path: path.join(outDir, `${id}.png`) });
    captures.push({ id, title, route, screenshot: `${id}.png` });
  }

  // Verify the Release filters preserve the documented GATED and R2 screen groups.
  await page.locator('[data-filter="GATED"]').click();
  assert.equal(await page.locator("#screenlist button").count(), 4, "four GATED screens expected");
  await page.locator('[data-filter="R2"]').click();
  assert.equal(await page.locator("#screenlist button").count(), 2, "two R2 screens expected");
  await page.locator('[data-filter="ALL"]').click();
  assert.equal(await page.locator("#screenlist button").count(), 59);

  // Verify the Marketplace wireframe uses the normative, screen-specific section order.
  await page.locator('#screenlist button[data-index="12"]').click();
  const marketplaceWire = await page.locator("#wireframe").innerText();
  for (const section of ["Category chip row", "Curated shelves", "Trust strip", "All-products grid"]) {
    assert.ok(marketplaceWire.includes(section), `Marketplace wireframe must show: ${section}`);
  }
  assert.equal(await page.locator("#wireframe .chips").count(), 1);
  assert.equal(await page.locator("#wireframe .productgrid").count(), 2);
  assert.equal(await page.locator("#wireframe .trustmock").count(), 1);

  // Verify R1 gated screens show honest gate states, never future R2 purchase controls.
  const gatedCases = [
    { index: 20, route: "MKT-SELLER-ORDERS", forbidden: ["two-person refund", "revenue figure"] },
    { index: 23, route: "MKT-CART", forbidden: ["quantity stepper", "checkout action"] },
    { index: 24, route: "MKT-CHECKOUT", forbidden: ["payment method", "order summary"] },
    { index: 25, route: "MKT-ORDER", forbidden: ["tracking timeline", "receipt download"] },
    { index: 48, route: "WAL-HOME", forbidden: ["Add money", "Withdraw", "Send", "Pay"] }
  ];
  for (const test of gatedCases) {
    await page.locator(`#screenlist button[data-index="${test.index}"]`).click();
    assert.equal(await page.locator("#route").innerText(), test.route);
    const visibleState = await page.locator("#wireframe").innerText();
    for (const forbidden of test.forbidden) assert.ok(!visibleState.includes(forbidden), `${test.route} must not render ${forbidden}`);
  }

  // Verify every documented critical journey is selectable and opens its canonical first screen.
  const journeyStarts = [
    ["Onboarding", "S-01"],
    ["Social feed", "S-08"],
    ["Discover", "S-10"],
    ["Marketplace buyer", "S-13"],
    ["Seller listing", "S-22"],
    ["Create & publish", "S-27"],
    ["Messaging", "S-33"],
    ["AI assistance", "S-08"],
    ["Profile edit", "S-37"],
    ["Safety & account lifecycle", "S-53"],
    ["Trust & settings", "S-37"]
  ];
  for (const [name, firstScreen] of journeyStarts) {
    await page.locator(`[data-journey="${name}"]`).click();
    const currentId = (await page.locator("#screenid").innerText()).split(" ")[0];
    assert.equal(currentId, firstScreen, `${name} must open at ${firstScreen}`);
    assert.ok((await page.locator("#journeyStatus").innerText()).toLowerCase().includes(name.toLowerCase()));
  }

  // Verify the connected Marketplace journey moves through category, search and product detail.
  await page.locator('[data-journey="Marketplace buyer"]').click();
  assert.match(await page.locator("#journeyStatus").innerText(), /Marketplace buyer/i);
  await page.locator("#next").click();
  await page.locator("#next").click();
  await page.locator("#next").click();
  assert.equal(await page.locator("#route").innerText(), "MKT-PRODUCT");
  await page.locator("#prev").click();
  assert.equal(await page.locator("#route").innerText(), "MKT-SEARCH");

  // Verify profile edit is a connected round-trip to the profile hub.
  await page.locator('[data-journey="Profile edit"]').click();
  await page.locator("#next").click();
  await page.locator("#next").click();
  assert.equal(await page.locator("#route").innerText(), "ME-EDIT");
  await page.locator("#next").click();
  assert.equal(await page.locator("#route").innerText(), "ME-PROFILE");

  // Verify the seller journey exposes gated seller-order UI as gated, not enabled.
  await page.locator('[data-journey="Seller listing"]').click();
  for (let i = 0; i < 6; i++) await page.locator("#next").click();
  assert.equal(await page.locator("#route").innerText(), "MKT-SELLER-ORDERS");
  assert.equal(await page.locator("#release").innerText(), "GATED");

  // Verify search and compact-width layout.
  await page.locator("#q").fill("S-48");
  assert.equal(await page.locator("#screenlist button").count(), 1);
  await page.locator("#q").fill("");
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(overflow, false, "390px viewport must not have horizontal page overflow");

  assert.deepEqual(errors, [], "browser console page errors must be empty");
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify({
    screenCount: captures.length,
    captures,
    journeys: ["Onboarding", "Social feed", "Discover", "Marketplace buyer", "Seller listing", "Create & publish", "Messaging", "AI assistance", "Profile edit", "Safety & account lifecycle", "Trust & settings"],
    assertions: ["59 screens render", "GATED/R2 filters", "Marketplace journey", "seller gate remains GATED", "screen search", "390px no horizontal overflow", "no page errors"]
  }, null, 2));
  await browser.close();
  console.log(`Rendered ${captures.length}/59 screens; all browser smoke assertions passed.`);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
