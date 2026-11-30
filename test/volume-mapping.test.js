'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  dbForPosition,
  positionForDb,
  validateRange,
} = require('../public/volume-mapping');

test('x^4 mapping preserves the configured endpoints', () => {
  assert.equal(dbForPosition(0, -60, 0, 0.5), -60);
  assert.equal(dbForPosition(1, -60, 0, 0.5), 0);
});

test('x^4 mapping converts amplitude to dB and quantizes it', () => {
  assert.equal(dbForPosition(0.5, -60, 0, 0.5), -24);
  assert.equal(dbForPosition(0.25, -60, 0, 0.5), -48);
});

test('x^4 mapping clamps position and the configured dB floor', () => {
  assert.equal(dbForPosition(-1, -60, 0, 0.5), -60);
  assert.equal(dbForPosition(2, -60, 0, 0.5), 0);
  assert.equal(dbForPosition(0.01, -60, 0, 0.5), -60);
});

test('curve position is derived consistently from shared volume state', () => {
  assert.equal(positionForDb(-60, -60, 0), 0);
  assert.equal(positionForDb(0, -60, 0), 1);
  assert.ok(Math.abs(positionForDb(-24, -60, 0) - 0.5) < 0.002);
  assert.equal(positionForDb(-90, -60, 0), 0);
  assert.equal(positionForDb(10, -60, 0), 1);
});

test('range validation rejects invalid, out-of-device, and off-step limits', () => {
  assert.deepEqual(validateRange(-60, 0, -90, 20, 0.5), { minDb: -60, maxDb: 0 });
  assert.throws(() => validateRange(0, -60, -90, 20, 0.5), /lower/);
  assert.throws(() => validateRange(-90.5, 0, -90, 20, 0.5), /fit/);
  assert.throws(() => validateRange(-60.2, 0, -90, 20, 0.5), /steps/);
  assert.throws(() => validateRange(Number.NaN, 0, -90, 20, 0.5), /finite/);
});
