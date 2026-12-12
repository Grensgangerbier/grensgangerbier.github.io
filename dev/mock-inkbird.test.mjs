import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateInkbird } from './mock-inkbird.mjs';
test('normal measurements are deterministic and simulated', () => {
  const a = simulateInkbird({step: 4});
  assert.deepEqual(a, simulateInkbird({step: 4}));
  assert.equal(a.simulated, true);
  assert.equal(a.online, true);
  assert.ok(Math.abs(a.temperature - 20) <= 0.4);
});
test('high and low scenarios', () => {
  assert.equal(simulateInkbird({scenario:'high'}).temperature, 25);
  assert.equal(simulateInkbird({scenario:'low'}).temperature, 15);
});
test('offline has no fabricated measurement', () => {
  const a = simulateInkbird({scenario:'offline'});
  assert.equal(a.online, false);
  assert.equal(a.temperature, null);
});
test('invalid input rejected', () => {
  assert.throws(() => simulateInkbird({step:-1}), TypeError);
  assert.throws(() => simulateInkbird({scenario:'unknown'}), TypeError);
  assert.throws(() => simulateInkbird({target:NaN}), TypeError);
});
