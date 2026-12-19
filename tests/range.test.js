import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isWithinRange,
  getDaysInRange,
  diffDays,
} from '../dist/index.js';

const ETH = { calendar: 'ethiopian' };
const GREG = { calendar: 'gregorian' };

test('isWithinRange respects default inclusive and explicit exclusive boundaries', () => {
  const start = '2026-10-10';
  const mid = '2026-10-13';
  const end = '2026-10-16';

  // Default: inclusive [start, end]
  assert.equal(isWithinRange(start, start, end, GREG), true);
  assert.equal(isWithinRange(mid, start, end, GREG), true);
  assert.equal(isWithinRange(end, start, end, GREG), true);
  assert.equal(isWithinRange('2026-10-09', start, end, GREG), false);
  assert.equal(isWithinRange('2026-10-17', start, end, GREG), false);

  // [start, end)
  const halfOpenRight = { calendar: 'gregorian', inclusiveStart: true, inclusiveEnd: false };
  assert.equal(isWithinRange(start, start, end, halfOpenRight), true);
  assert.equal(isWithinRange(mid, start, end, halfOpenRight), true);
  assert.equal(isWithinRange(end, start, end, halfOpenRight), false);

  // (start, end]
  const halfOpenLeft = { calendar: 'gregorian', inclusiveStart: false, inclusiveEnd: true };
  assert.equal(isWithinRange(start, start, end, halfOpenLeft), false);
  assert.equal(isWithinRange(mid, start, end, halfOpenLeft), true);
  assert.equal(isWithinRange(end, start, end, halfOpenLeft), true);

  // (start, end)
  const open = { calendar: 'gregorian', inclusiveStart: false, inclusiveEnd: false };
  assert.equal(isWithinRange(start, start, end, open), false);
  assert.equal(isWithinRange(mid, start, end, open), true);
  assert.equal(isWithinRange(end, start, end, open), false);

  // Single-day range
  assert.equal(isWithinRange(start, start, start, GREG), true);
  assert.equal(isWithinRange(start, start, start, halfOpenRight), false);
  assert.equal(isWithinRange(start, start, start, halfOpenLeft), false);
  assert.equal(isWithinRange(start, start, start, open), false);
});

test('isWithinRange handles Ethiopian New Year and Pagume crossings', () => {
  const start = { year: 2015, month: 12, day: 30 };
  const end = { year: 2016, month: 1, day: 2 };

  assert.equal(isWithinRange({ year: 2015, month: 13, day: 6 }, start, end, ETH), true);
  assert.equal(isWithinRange({ year: 2016, month: 1, day: 1 }, start, end, ETH), true);
  assert.equal(isWithinRange({ year: 2015, month: 12, day: 29 }, start, end, ETH), false);
  assert.equal(isWithinRange({ year: 2016, month: 1, day: 3 }, start, end, ETH), false);

  // Immutability check
  const snap = { ...start };
  isWithinRange({ year: 2016, month: 1, day: 1 }, start, end, ETH);
  assert.deepEqual(start, snap);
});

test('getDaysInRange counts calendar days accurately in O(1) including large ranges', () => {
  const start = '2026-10-10';
  const end = '2026-10-12';

  assert.equal(getDaysInRange(start, end, GREG), 3);
  assert.equal(getDaysInRange(start, end, { calendar: 'gregorian', inclusiveStart: true, inclusiveEnd: false }), 2);
  assert.equal(getDaysInRange(start, end, { calendar: 'gregorian', inclusiveStart: false, inclusiveEnd: true }), 2);
  assert.equal(getDaysInRange(start, end, { calendar: 'gregorian', inclusiveStart: false, inclusiveEnd: false }), 1);

  // Single-day ranges
  assert.equal(getDaysInRange(start, start, GREG), 1);
  assert.equal(getDaysInRange(start, start, { calendar: 'gregorian', inclusiveStart: true, inclusiveEnd: false }), 0);
  assert.equal(getDaysInRange(start, start, { calendar: 'gregorian', inclusiveStart: false, inclusiveEnd: true }), 0);
  assert.equal(getDaysInRange(start, start, { calendar: 'gregorian', inclusiveStart: false, inclusiveEnd: false }), 0);

  // Ethiopian leap vs common year
  assert.equal(getDaysInRange({ year: 2015, month: 1, day: 1 }, { year: 2015, month: 13, day: 6 }, ETH), 366);
  assert.equal(getDaysInRange({ year: 2016, month: 1, day: 1 }, { year: 2016, month: 13, day: 5 }, ETH), 365);

  // Full supported Gregorian span without array allocation (0001-01-01 to 9999-12-31)
  const fullSpan = getDaysInRange('0001-01-01', '9999-12-31', GREG);
  assert.equal(fullSpan, diffDays('0001-01-01', '9999-12-31', GREG) + 1);
  assert.equal(fullSpan, 3_652_059);
});

test('Range utilities reject reversed ranges, invalid dates, and invalid options', () => {
  // Reversed ranges
  assert.throws(
    () => isWithinRange('2026-10-12', '2026-10-16', '2026-10-10', GREG),
    (err) => err instanceof RangeError && err.message.includes('start date')
  );
  assert.throws(
    () => getDaysInRange('2026-10-16', '2026-10-10', GREG),
    (err) => err instanceof RangeError && err.message.includes('start date')
  );

  // Invalid option types
  assert.throws(() => isWithinRange('2026-10-12', '2026-10-10', '2026-10-16'), (err) => err instanceof TypeError);
  assert.throws(
    () => isWithinRange('2026-10-12', '2026-10-10', '2026-10-16', { calendar: 'gregorian', inclusiveStart: 'yes' }),
    (err) => err instanceof TypeError
  );
  assert.throws(
    () => getDaysInRange('2026-10-10', '2026-10-16', { calendar: 'gregorian', inclusiveEnd: 0 }),
    (err) => err instanceof TypeError
  );
  assert.throws(
    () => getDaysInRange('2026-10-10', '2026-10-16', { calendar: 'invalid' }),
    (err) => err instanceof RangeError
  );

  // Invalid calendar dates
  assert.throws(() => isWithinRange('2023-02-29', '2023-01-01', '2023-12-31', GREG), (err) => err instanceof RangeError);
  assert.throws(() => getDaysInRange({ year: 2016, month: 13, day: 6 }, { year: 2017, month: 1, day: 1 }, ETH), (err) => err instanceof RangeError);
});
