import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toEthiopian,
  toGregorian,
  toEthiopianFromJSDate,
  toJSDate,
  toGregorianISO,
} from '../dist/index.js';

test('ISO string date-only inputs are strictly timezone-independent', () => {
  // A date-only string represents a calendar date on paper.
  // It must never shift by +1 or -1 day based on host machine timezone.
  const str = '2026-10-16';
  const res = toEthiopian(str);
  assert.deepEqual(res, { year: 2019, month: 2, day: 6 });

  // Boundary string: Dec 31
  const endOfYear = toEthiopian('2024-12-31');
  assert.deepEqual(endOfYear, { year: 2017, month: 4, day: 22 });

  // Boundary string: Jan 1
  const startOfYear = toEthiopian('2024-01-01');
  assert.deepEqual(startOfYear, { year: 2016, month: 4, day: 22 });
});

test('toEthiopianFromJSDate with explicit timezone configuration', () => {
  // 2026-10-15 at 23:00:00 UTC
  // In UTC: Date is 2026-10-15
  // In Africa/Addis_Ababa (UTC+3): Time is 2026-10-16 02:00:00 -> Date is 2026-10-16
  const date = new Date('2026-10-15T23:00:00.000Z');

  // Default UTC
  const inUTC = toEthiopianFromJSDate(date);
  assert.deepEqual(inUTC, { year: 2019, month: 2, day: 5 });

  // Explicit UTC
  const inExplicitUTC = toEthiopianFromJSDate(date, { timeZone: 'UTC' });
  assert.deepEqual(inExplicitUTC, { year: 2019, month: 2, day: 5 });

  // In Addis Ababa timezone (EAT = UTC+3)
  const inAddis = toEthiopianFromJSDate(date, { timeZone: 'Africa/Addis_Ababa' });
  assert.deepEqual(inAddis, { year: 2019, month: 2, day: 6 });

  // In New York timezone (EDT = UTC-4)
  const inNY = toEthiopianFromJSDate(date, { timeZone: 'America/New_York' });
  assert.deepEqual(inNY, { year: 2019, month: 2, day: 5 });
});

test('toEthiopianFromJSDate rejects invalid Date instances', () => {
  assert.throws(() => toEthiopianFromJSDate(new Date('invalid')), (err) => err instanceof TypeError);
  assert.throws(() => toEthiopianFromJSDate('2026-10-16'), (err) => err instanceof TypeError);
  assert.throws(() => toEthiopianFromJSDate(null), (err) => err instanceof TypeError);
});

test('toEthiopianFromJSDate handles DST transitions, midnight boundaries, and UTC aliases', () => {
  // UTC aliases (fast-path) produce identical results to 'UTC'
  const instant = new Date('2026-10-15T23:59:59.999Z');
  const expectedUtc = toEthiopian(2026, 10, 15);
  for (const timeZone of ['UTC', 'utc', 'Etc/UTC', 'GMT', 'Etc/GMT']) {
    assert.deepEqual(toEthiopianFromJSDate(instant, { timeZone }), expectedUtc);
  }

  // America/New_York spring forward (2026-03-08: EST UTC-5 -> EDT UTC-4)
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-03-08T04:59:59.999Z'), { timeZone: 'America/New_York' }),
    toEthiopian(2026, 3, 7)
  );
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-03-08T05:00:00.000Z'), { timeZone: 'America/New_York' }),
    toEthiopian(2026, 3, 8)
  );

  // America/New_York fall back (2026-11-01: EDT UTC-4 -> EST UTC-5)
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-11-01T03:59:59.999Z'), { timeZone: 'America/New_York' }),
    toEthiopian(2026, 10, 31)
  );
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-11-01T04:00:00.000Z'), { timeZone: 'America/New_York' }),
    toEthiopian(2026, 11, 1)
  );

  // Europe/London BST start (2026-03-29) & end (2026-10-25)
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-03-28T23:59:59.999Z'), { timeZone: 'Europe/London' }),
    toEthiopian(2026, 3, 28)
  );
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-03-29T00:00:00.000Z'), { timeZone: 'Europe/London' }),
    toEthiopian(2026, 3, 29)
  );
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-10-24T22:59:59.999Z'), { timeZone: 'Europe/London' }),
    toEthiopian(2026, 10, 24)
  );
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-10-24T23:00:00.000Z'), { timeZone: 'Europe/London' }),
    toEthiopian(2026, 10, 25)
  );

  // Non-whole-hour offset: Pacific/Chatham (UTC+13:45 during DST in October)
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('2026-10-15T10:15:00.000Z'), { timeZone: 'Pacific/Chatham' }),
    toEthiopian(2026, 10, 16)
  );
});

test('Early Gregorian years (8-99) and bidirectional range boundaries round-trip reliably', () => {
  // Exact epoch midnight boundary (1ms before vs exact epoch)
  assert.throws(
    () => toEthiopianFromJSDate(new Date('0008-08-26T23:59:59.999Z'), { timeZone: 'UTC' }),
    (err) => err instanceof RangeError
  );
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('0008-08-27T00:00:00.000Z'), { timeZone: 'UTC' }),
    { year: 1, month: 1, day: 1 }
  );

  // Early years 8-99 round-trip across UTC and non-UTC zones at noon UTC
  for (const gy of [8, 9, 10, 50, 75, 99]) {
    const d = new Date(0);
    d.setUTCFullYear(gy, 8, 15);
    d.setUTCHours(12, 0, 0, 0);
    const expected = toEthiopian(gy, 9, 15);
    for (const timeZone of ['UTC', 'Africa/Addis_Ababa', 'America/New_York', 'Europe/London']) {
      assert.deepEqual(toEthiopianFromJSDate(d, { timeZone }), expected);
    }
    assert.deepEqual(toEthiopianFromJSDate(toJSDate(expected), { timeZone: 'UTC' }), expected);
  }

  // Exact shared bidirectional upper boundary: 9999-12-31 <-> 9992-02-21
  const maxEth = toEthiopian(9999, 12, 31);
  assert.deepEqual(maxEth, { year: 9992, month: 2, day: 21 });
  assert.deepEqual(toGregorian(maxEth), { year: 9999, month: 12, day: 31 });
  assert.equal(toGregorianISO(maxEth), '9999-12-31');
  assert.deepEqual(
    toEthiopianFromJSDate(new Date('9999-12-31T23:59:59.999Z'), { timeZone: 'UTC' }),
    maxEth
  );
  assert.deepEqual(toEthiopianFromJSDate(toJSDate(maxEth), { timeZone: 'UTC' }), maxEth);

  // Overflow beyond Gregorian 9999-12-31 in UTC+3 rejects cleanly
  assert.throws(
    () => toEthiopianFromJSDate(new Date('9999-12-31T22:00:00.000Z'), { timeZone: 'Africa/Addis_Ababa' }),
    (err) => err instanceof RangeError
  );
});
