import assert from 'node:assert/strict';
import { matchSceneForPrompt, remixOpenuiLang, SCENE_TEMPLATES } from './openuiScenes.ts';

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('Running Pabon Unit Test Suite...');

check('1. All 10 parametric 3D worlds have unique IDs, keywords, and OpenUI Lang roots', () => {
  assert.equal(SCENE_TEMPLATES.length, 10);
  const ids = new Set(SCENE_TEMPLATES.map((t) => t.id));
  assert.equal(ids.size, 10);
  for (const t of SCENE_TEMPLATES) {
    assert.ok(t.openuiLang.startsWith('root = StudioScene('), `${t.id} missing StudioScene root`);
    const partLines = t.openuiLang.split('\n').filter((l) => l.includes('= Part3D('));
    assert.ok(partLines.length >= 7, `${t.id} should have at least 7 Part3D meshes`);
    assert.ok(t.openuiLang.includes('SliderControl('), `${t.id} missing SliderControl`);
    assert.ok(t.openuiLang.includes('ColorSwatchControl('), `${t.id} missing ColorSwatchControl`);
    assert.ok(t.openuiLang.includes('PresetChip('), `${t.id} missing PresetChip`);
  }
});

check('2. Keyword prompt routing matches architecture, gaming PC, Mars dome, smartwatch, drone, chair', () => {
  assert.equal(matchSceneForPrompt('Design a solar tiny house').id, 'tiny-house');
  assert.equal(matchSceneForPrompt('Build a liquid cooled gaming PC tower').id, 'gaming-pc');
  assert.equal(matchSceneForPrompt('Mars colony geodesic biodome').id, 'mars-habitat');
  assert.equal(matchSceneForPrompt('Luxury titanium smartwatch').id, 'smartwatch');
  assert.equal(matchSceneForPrompt('Carbon fiber cinema drone').id, 'quad-drone');
  assert.equal(matchSceneForPrompt('Mid-century walnut lounge chair').id, 'lounge-chair');
});

check('3. Unmatched custom prompt dynamically synthesizes a custom-titled OpenUI Lang scene', () => {
  const custom = matchSceneForPrompt('Build a floating rooftop jazz stage');
  assert.equal(custom.id, 'custom-concept');
  assert.ok(custom.openuiLang.includes('Floating rooftop jazz stage'));
});

check('4. remixOpenuiLang switches lighting mood (cyberpunk, daylight, sunset, dark)', () => {
  const base = SCENE_TEMPLATES[0].openuiLang;
  assert.ok(remixOpenuiLang(base, 'make it cyberpunk night').includes('"cyberpunk"'));
  assert.ok(remixOpenuiLang(base, 'make it warm sunset').includes('"sunset"'));
  assert.ok(remixOpenuiLang(base, 'stealth dark mode').includes('"studio_dark"'));
  assert.ok(remixOpenuiLang(remixOpenuiLang(base, 'cyberpunk'), 'bright daylight').includes('"daylight"'));
});

check('5. remixOpenuiLang mutates primary ColorSwatchControl hex for named colors', () => {
  const base = SCENE_TEMPLATES[0].openuiLang;
  assert.ok(remixOpenuiLang(base, 'paint it crimson red').includes('#dc2626'));
  assert.ok(remixOpenuiLang(base, 'turn it neon purple').includes('#a855f7'));
  assert.ok(remixOpenuiLang(base, 'make it emerald green').includes('#10b981'));
  assert.ok(remixOpenuiLang(base, 'gold finish').includes('#f59e0b'));
});

check('6. remixOpenuiLang upgrades matte surfaces to carbon or brushed metal', () => {
  const base = SCENE_TEMPLATES[0].openuiLang;
  assert.ok(remixOpenuiLang(base, 'upgrade to carbon fiber').includes('"carbon"'));
  assert.ok(remixOpenuiLang(base, 'chrome metal finish').includes('"metal"'));
});

check('7. remixOpenuiLang injects custom floating neon halo part when asked to add one', () => {
  const base = SCENE_TEMPLATES[0].openuiLang;
  const remixed = remixOpenuiLang(base, 'add a floating neon halo');
  assert.ok(remixed.includes('p_remix_halo = Part3D('));
  assert.ok(remixed.includes(', p_remix_halo]'));
  // Idempotent on second add
  const remixedTwice = remixOpenuiLang(remixed, 'add another halo');
  assert.equal(remixedTwice.split('p_remix_halo = Part3D(').length - 1, 1);
});

check('8. remixOpenuiLang scales up default slider value when asked to make it wider/bigger', () => {
  const base = SCENE_TEMPLATES[0].openuiLang;
  const remixed = remixOpenuiLang(base, 'make it wider and bigger');
  assert.ok(remixed.includes('SliderControl("houseWidth", "Cabin Span Scale", 0.75, 1.35, 0.05, 1.2'));
});

console.log(`\nALL ${passed} PABON UNIT TESTS PASSED!`);
