(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.VolumeMapping = api;
})(typeof window !== 'undefined' ? window : null, function () {
  const DEFAULT_EXPONENT = 4;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function validateRange(minDb, maxDb, protocolMinDb, protocolMaxDb, step) {
    const values = [minDb, maxDb, protocolMinDb, protocolMaxDb];
    if (!values.every(Number.isFinite)) {
      throw new RangeError('Volume range values must be finite numbers.');
    }
    if (minDb >= maxDb) {
      throw new RangeError('Curved volume minimum must be lower than maximum.');
    }
    if (minDb < protocolMinDb || maxDb > protocolMaxDb) {
      throw new RangeError('Curved volume range must fit within the device range.');
    }
    if (Number.isFinite(step) && step > 0) {
      const alignsWithStep = (value) => Math.abs(value / step - Math.round(value / step)) < 1e-9;
      if (!alignsWithStep(minDb) || !alignsWithStep(maxDb)) {
        throw new RangeError(`Curved volume range must use ${step} dB steps.`);
      }
    }
    return { minDb, maxDb };
  }

  function quantizeDb(db, step) {
    if (!Number.isFinite(db) || !Number.isFinite(step) || step <= 0) {
      throw new RangeError('dB and step values must be valid.');
    }
    return Math.round(db / step) * step;
  }

  function dbForPosition(position, minDb, maxDb, step) {
    if (!Number.isFinite(position)) {
      throw new RangeError('Slider position must be a finite number.');
    }
    if (minDb >= maxDb) {
      throw new RangeError('Curved volume minimum must be lower than maximum.');
    }

    const x = clamp(position, 0, 1);
    if (x === 0) return minDb;

    const xSquared = x * x;
    const amplitude = xSquared * xSquared;
    const rawDb = maxDb + 20 * Math.log10(amplitude);
    const steppedDb = quantizeDb(rawDb, step);
    return clamp(Math.round(steppedDb * 100) / 100, minDb, maxDb);
  }

  function positionForDb(db, minDb, maxDb) {
    if (!Number.isFinite(db) || minDb >= maxDb) return 0;
    if (db >= maxDb) return 1;
    if (db <= minDb) return 0;
    return clamp(Math.pow(10, (db - maxDb) / (20 * DEFAULT_EXPONENT)), 0, 1);
  }

  return {
    DEFAULT_EXPONENT,
    dbForPosition,
    positionForDb,
    quantizeDb,
    validateRange,
  };
});
