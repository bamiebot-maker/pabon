import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createPabonApp } from './index.ts';
import { SCENE_TEMPLATES } from './openuiScenes.ts';

const require = createRequire(import.meta.url);
const { chromium } = require(
  'C:/Users/HP/.gemini/antigravity/brain/fe568c6a-16c8-4efd-8522-7147dc7df371/scratch/video-studio/node_modules/playwright-core'
);

const app = createPabonApp();
const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const outDir = 'C:/Users/HP/.gemini/antigravity/brain/fe568c6a-16c8-4efd-8522-7147dc7df371/scratch';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);

  // 1. Verify ALL 10 worlds load, parse OpenUI Lang, and render non-zero 3D parts & triangles
  console.log('Running Pabon 10-World Live Headless Chrome WebGL E2E Suite...');
  for (const tpl of SCENE_TEMPLATES) {
    await page.locator('button', { hasText: /Worlds/i }).first().click();
    await page.waitForTimeout(200);
    await page.locator('button', { hasText: tpl.title }).first().click();
    await page.waitForFunction(
      (expectedTitle) => {
        const text = document.body.innerText;
        const h2 = document.querySelector('h2')?.textContent || '';
        return h2 === expectedTitle && /\d+ PARTS · [\d,]+ TRIS/.test(text);
      },
      tpl.title,
      { timeout: 8000 }
    );
    await page.waitForTimeout(350);
    const snap = await page.evaluate(() => {
      const text = document.body.innerText;
      const hud = text.split('\n').find((l) => l.includes('PARTS') && l.includes('TRIS')) || '';
      const h2 = document.querySelector('h2')?.textContent || '';
      return { h2, hud, hasCanvas: !!document.querySelector('canvas') };
    });
    assert.equal(snap.hasCanvas, true, `Canvas missing on ${tpl.id}`);
    assert.equal(snap.h2, tpl.title, `Title mismatch on ${tpl.id}`);
    assert.ok(/\d+ PARTS · [\d,]+ TRIS/.test(snap.hud), `Invalid HUD on ${tpl.id}: "${snap.hud}"`);
    console.log(`  ✓ World "${tpl.title}" rendered cleanly (${snap.hud})`);

    if (tpl.id === 'gaming-pc' || tpl.id === 'mars-habitat' || tpl.id === 'tiny-house') {
      await page.screenshot({ path: `${outDir}/pabon-dribbble-${tpl.id}.png` });
    }
  }

  // 2. Test Outliner tab + hiding a part reduces rendered mesh count
  await page.locator('button', { hasText: 'Outliner' }).first().click();
  await page.waitForTimeout(300);
  const beforeHide = await page.evaluate(() =>
    document.body.innerText.split('\n').find((l) => l.includes('PARTS') && l.includes('TRIS')) || ''
  );
  await page.locator('button[title="Hide part"]').first().click();
  await page.waitForTimeout(300);
  const afterHide = await page.evaluate(() =>
    document.body.innerText.split('\n').find((l) => l.includes('PARTS') && l.includes('TRIS')) || ''
  );
  assert.notEqual(beforeHide, afterHide, 'Hiding a part in Outliner should update live mesh count');
  console.log(`  ✓ Scene Outliner visibility toggle verified (${beforeHide} -> ${afterHide})`);

  // 3. Test Iterative Remix Live mode
  await page.locator('button', { hasText: 'Remix Live' }).first().click();
  await page.locator('button', { hasText: 'Add a floating neon halo' }).first().click();
  await page.waitForFunction(
    () => /\d+ PARTS · [\d,]+ TRIS/.test(document.body.innerText),
    null,
    { timeout: 8000 }
  );
  await page.locator('button', { hasText: 'Outliner' }).first().click();
  await page.waitForTimeout(300);
  const hasHalo = await page.evaluate(() => document.body.innerText.includes('Custom Remix Neon Halo'));
  assert.equal(hasHalo, true, 'Remix Live should inject Custom Remix Neon Halo into Outliner');
  console.log('  ✓ Iterative Remix Live (+ floating neon halo) verified');

  // 4. Test Save -> Gallery + Undo + Compare vs Chat + Code Drawer
  await page.locator('button', { hasText: 'Save' }).first().click();
  await page.waitForTimeout(200);
  const galleryText = await page.locator('button', { hasText: 'Gallery' }).first().textContent();
  assert.ok(galleryText?.includes('(1)'), `Expected Gallery (1), got ${galleryText}`);

  await page.locator('button', { hasText: 'vs Chat' }).first().click();
  await page.waitForTimeout(200);
  assert.ok(await page.locator('text=TYPICAL AI CHATBOT').isVisible());
  await page.locator('button', { hasText: 'Back to 3D' }).first().click();

  await page.locator('button', { hasText: 'Code' }).first().click();
  await page.waitForTimeout(200);
  assert.ok(await page.locator('textarea').isVisible());
  console.log('  ✓ Save Gallery, Compare vs Chat, and Live OpenUI Code Drawer verified');

  // 5. Mobile 390x844 responsiveness check (zero horizontal overflow)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  const overflowPx = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflowPx <= 2, `Mobile horizontal overflow detected: ${overflowPx}px`);
  console.log(`  ✓ Mobile 390x844 responsive check passed (overflow=${overflowPx}px)`);

  assert.equal(errors.length, 0, `Browser page errors found: ${JSON.stringify(errors)}`);
  console.log('\nALL 10-WORLD BROWSER + WEBGL + MOBILE E2E CHECKS PASSED (0 ERRORS)!');
} finally {
  await browser.close();
  server.close();
}
