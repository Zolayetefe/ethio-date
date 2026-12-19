import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toGregorianISO,
  toJSDate,
  toEthiopian,
  toEthiopianFromJSDate,
  toGregorian,
} from '../dist/index.js';

test('toGregorianISO converts Ethiopian dates to YYYY-MM-DD across input shapes', () => {
  assert.equal(toGregorianISO({ year: 2019, month: 2, day: 6 }), '2026-10-16');
  assert.equal(toGregorianISO('2019-02-06'), '2026-10-16');
  assert.equal(toGregorianISO([2019, 2, 6]), '2026-10-16');
  assert.equal(toGregorianISO(2019, 2, 6), '2026-10-16');

  // Pagume leap day and New Year boundary
  assert.equal(toGregorianISO(2015, 13, 6), '2023-09-11');
  assert.equal(toGregorianISO(2016, 1, 1), '2023-09-12');
  assert.equal(toGregorianISO(2016, 13, 5), '2024-09-10');
  assert.equal(toGregorianISO(2017, 1, 1), '2024-09-11');

  // Epoch & early zero-padded Gregorian years
  assert.equal(toGregorianISO(1, 1, 1), '0008-08-27');
  assert.equal(toGregorianISO(92, 1, 1), '0099-08-28');
  assert.equal(toGregorianISO(toEthiopian(9999, 12, 31)), '9999-12-31');

  // Immutability check
  const input = { year: 2019, month: 2, day: 6 };
  const snapshot = { ...input };
  toGregorianISO(input);
  assert.deepEqual(input, snapshot);
});

test('toJSDate returns exact UTC midnight Date instances and preserves immutability', () => {
  const input = { year: 2019, month: 2, day: 6 };
  const snapshot = { ...input };

  const d = toJSDate(input);
  assert.equal(d instanceof Date, true);
  assert.equal(d.toISOString(), '2026-10-16T00:00:00.000Z');
  assert.equal(d.getUTCFullYear(), 2026);
  assert.equal(d.getUTCMonth(), 9); // October (0-based)
  assert.equal(d.getUTCDate(), 16);
  assert.equal(d.getUTCHours(), 0);
  assert.equal(d.getUTCMinutes(), 0);
  assert.equal(d.getUTCSeconds(), 0);
  assert.equal(d.getUTCMilliseconds(), 0);

  // Returns a fresh Date instance each call
  const d2 = toJSDate('2019-02-06');
  assert.notEqual(d, d2);
  assert.equal(d.getTime(), d2.getTime());

  // All input shapes
  assert.equal(toJSDate([2019, 2, 6]).toISOString(), '2026-10-16T00:00:00.000Z');
  assert.equal(toJSDate(2019, 2, 6).toISOString(), '2026-10-16T00:00:00.000Z');

  // Input object untouched
  assert.deepEqual(input, snapshot);

  // Lossless UTC round-trip with toEthiopianFromJSDate
  const back = toEthiopianFromJSDate(d, { timeZone: 'UTC' });
  assert.deepEqual(back, input);
});

test('toJSDate preserves Gregorian years 8 through 99 without Date.UTC 1900-offset bug', () => {
  // Check epoch (Gregorian 8 CE)
  const epoch = toJSDate(1, 1, 1);
  assert.equal(epoch.getUTCFullYear(), 8);
  assert.equal(epoch.getUTCMonth(), 7);
  assert.equal(epoch.getUTCDate(), 27);
  assert.equal(epoch.toISOString(), '0008-08-27T00:00:00.000Z');
  assert.deepEqual(toEthiopianFromJSDate(epoch, { timeZone: 'UTC' }), { year: 1, month: 1, day: 1 });

  // Sample every year from 8 to 99 CE
  for (let gy = 8; gy <= 99; gy++) {
    const eth = toEthiopian(gy, 9, 1);
    const js = toJSDate(eth);
    assert.equal(js.getUTCFullYear(), gy, `Expected UTC year ${gy}, got ${js.getUTCFullYear()}`);
    assert.equal(js.getUTCMonth(), 8);
    assert.equal(js.getUTCDate(), 1);
    assert.equal(js.getUTCHours(), 0);
    assert.equal(js.getUTCMinutes(), 0);
    assert.equal(js.getUTCSeconds(), 0);
    assert.equal(js.getUTCMilliseconds(), 0);
    assert.deepEqual(toEthiopianFromJSDate(js, { timeZone: 'UTC' }), eth);
  }
});

test('toGregorianISO and toJSDate match boundaries and reject invalid or out-of-range dates', () => {
  // Invalid Ethiopian dates
  assert.throws(() => toGregorianISO(2016, 13, 6), (err) => err instanceof RangeError);
  assert.throws(() => toJSDate(2016, 13, 6), (err) => err instanceof RangeError);
  assert.throws(() => toGregorianISO(0, 1, 1), (err) => err instanceof RangeError);
  assert.throws(() => toJSDate(0, 1, 1), (err) => err instanceof RangeError);

  // Ethiopian dates whose Gregorian year is 10000-10007 use ISO 8601 expanded +YYYYYY-MM-DD format
  assert.equal(toGregorianISO(9992, 2, 21), '9999-12-31');
  assert.equal(toGregorianISO(9992, 2, 22), '+010000-01-01');
  assert.equal(toGregorianISO(9999, 13, 6), '+010007-11-10');

  assert.equal(toJSDate(9992, 2, 21).toISOString(), '9999-12-31T00:00:00.000Z');
  assert.equal(toJSDate(9992, 2, 22).toISOString(), '+010000-01-01T00:00:00.000Z');
  const maxEthDate = toJSDate(9999, 13, 6);
  assert.equal(maxEthDate.toISOString(), '+010007-11-10T00:00:00.000Z');
  assert.equal(maxEthDate.getUTCFullYear(), 10007);
  assert.equal(maxEthDate.getUTCMonth(), 10);
  assert.equal(maxEthDate.getUTCDate(), 10);
  assert.equal(maxEthDate.getUTCHours(), 0);
  assert.deepEqual(toGregorian(9999, 13, 6), { year: 10007, month: 11, day: 10 });

  // Ethiopian year > 9999 still throws RangeError
  assert.throws(() => toGregorianISO(10000, 1, 1), (err) => err instanceof RangeError);
  assert.throws(() => toJSDate(10000, 1, 1), (err) => err instanceof RangeError);

  // Type errors
  assert.throws(() => toGregorianISO(new Date()), (err) => err instanceof TypeError);
  assert.throws(() => toJSDate(new Date()), (err) => err instanceof TypeError);
  assert.throws(() => toGregorianISO(2019, 2), (err) => err instanceof TypeError);
  assert.throws(() => toJSDate(2019, 2), (err) => err instanceof TypeError);
  assert.throws(() => toGregorianISO('not-a-date'), (err) => err instanceof TypeError);
  assert.throws(() => toJSDate(null), (err) => err instanceof TypeError);
});
