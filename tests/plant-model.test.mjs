// Every combination of the four playable assets. Run: node --test tests/plant-model.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.slice(html.indexOf('function plantMW'), html.indexOf('/* END PLANT MODEL */'));
const plantMW = new Function(src + 'return plantMW')();

// tripped assets → [net MW, ST-1 MW]
const EXPECTED = {
  '': [750, 250], B: [690, 190],
  A: [375, 125], C: [375, 125], AB: [375, 125], AC: [375, 125], BC: [375, 125], ABC: [375, 125],
  D: [375, 125], BD: [315, 65],
  AD: [0, 0], CD: [0, 0], ABD: [0, 0], ACD: [0, 0], BCD: [0, 0], ABCD: [0, 0],
};
const trips = (k) => Object.fromEntries([...'ABCD'].map((x) => [x, k.includes(x)]));

test('the table covers all 16 cases', () => assert.equal(Object.keys(EXPECTED).length, 16));
for (const [k, [net, st]] of Object.entries(EXPECTED))
  test(`${k || 'nothing'} tripped: ${net} MW`, () => {
    const p = plantMW(trips(k));
    assert.equal(p.net, net);
    assert.equal(p.st, st);
  });
test('one more failure never adds MW, and output stays between 0 and 750', () => {
  for (const k of Object.keys(EXPECTED)) {
    const n = plantMW(trips(k)).net;
    assert.ok(n >= 0 && n <= 750);
    for (const x of 'ABCD') assert.ok(plantMW(trips(k + x)).net <= n);
  }
});
test('no heat from either gas turbine, no output from ST-1', () => {
  for (const k of Object.keys(EXPECTED)) { const p = plantMW(trips(k)); if (!p.g1 && !p.g2) assert.equal(p.st, 0); }
});
test('games with fewer crews: a missing asset counts as running', () => assert.equal(plantMW({ A: true }).net, 375));
