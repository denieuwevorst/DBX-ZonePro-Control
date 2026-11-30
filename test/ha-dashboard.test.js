'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildDashboard } = require('../ha-dashboard');

const config = {
  protocol: {
    volumeMinDb: -90,
    volumeMaxDb: 20,
    volumeStepDb: 0.5,
  },
  polynomialVolume: { minDb: -60, maxDb: 0 },
  inputs: [],
  zones: [{ id: 1, name: 'Zone 1', object: '0x01050018' }],
};

test('dashboard exposes separate curved controls and the shared range', () => {
  const dashboard = buildDashboard(config);

  assert.match(dashboard, /number\.zonepro_zone1_volume/);
  assert.match(dashboard, /number\.zonepro_zone1_curve_volume/);
  assert.match(dashboard, /number\.zonepro_curve_min/);
  assert.match(dashboard, /number\.zonepro_curve_max/);
  assert.match(dashboard, /path: curve-range/);
});
