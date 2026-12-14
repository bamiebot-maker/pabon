import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createPabonApp } from './index.ts';
import { SCENE_TEMPLATES } from './openuiScenes.ts';

const app = createPabonApp();
const server = app.listen(0);
const port = (server.address() as AddressInfo).port;
const baseUrl = `http://127.0.0.1:${port}`;

try {
  // 1. Health check
  const hRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(hRes.status, 200);
  const health = (await hRes.json()) as { ok: boolean; service: string; templates: number };
  assert.equal(health.ok, true);
  assert.equal(health.service, 'pabon-openui-3d');
  assert.equal(health.templates, 10);
  console.log('✓ 1. /api/health verified (10 parametric 3D worlds)');

  // 2. Templates directory
  const tRes = await fetch(`${baseUrl}/api/templates`);
  assert.equal(tRes.status, 200);
  const tData = (await tRes.json()) as { templates: Array<{ id: string; title: string }> };
  assert.equal(tData.templates.length, 10);
  console.log('✓ 2. /api/templates verified (10 worlds)');

  // 3. Stream every single template via POST /api/generate and verify OpenUI Lang grammar
  for (const tpl of SCENE_TEMPLATES) {
    const gRes = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: tpl.id, instant: true }),
    });
    assert.equal(gRes.status, 200);
    const code = await gRes.text();
    assert.ok(code.startsWith('root = StudioScene('), `Template ${tpl.id} missing StudioScene root`);
    assert.ok(code.includes('Part3D('), `Template ${tpl.id} missing Part3D nodes`);
    assert.ok(code.includes('SliderControl('), `Template ${tpl.id} missing SliderControl`);
    assert.ok(code.includes('ColorSwatchControl('), `Template ${tpl.id} missing ColorSwatchControl`);
  }
  console.log('✓ 3. All 10 OpenUI Lang 3D templates stream valid StudioScene + Part3D + Controls');

  // 3b. Iterative Remix Engine test (cyberpunk purple + add floating halo)
  const remixRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'Turn it cyberpunk purple and add a floating neon halo',
      remixMode: true,
      currentCode: SCENE_TEMPLATES[0].openuiLang,
      instant: true,
    }),
  });
  assert.equal(remixRes.status, 200);
  const remixed = await remixRes.text();
  assert.ok(remixed.includes('"cyberpunk"'), 'Remix should switch mood to cyberpunk');
  assert.ok(remixed.includes('#a855f7'), 'Remix should update primary swatch to purple');
  assert.ok(remixed.includes('p_remix_halo'), 'Remix should inject floating neon halo part');
  console.log('✓ 3b. Iterative AI Remix Engine (mood + color + part injection) verified');

  // 4. Custom free-text prompt synthesis + progressive streaming
  const customRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: 'Design a futuristic Lagos rooftop lounge pod' }),
  });
  assert.equal(customRes.status, 200);
  const customCode = await customRes.text();
  assert.ok(customCode.includes('StudioScene('));
  assert.ok(customCode.includes('Part3D('));
  console.log('✓ 4. Progressive OpenUI Lang streaming for custom prompts verified');

  // 5. Validation on empty prompt
  const badRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(badRes.status, 400);
  console.log('✓ 5. Empty prompt validation (400) verified');

  console.log('\nALL 5 PABON E2E CHECKS PASSED!');
} finally {
  server.close();
}
