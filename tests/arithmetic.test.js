import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  diffDays,
  toEthiopian,
  toGregorian,
} from '../dist/index.js';

const ETH = { calendar: 'ethiopian' };
const GREG = { calendar: 'gregorian' };

test('addDays handles positive, negative, and zero offsets across Ethiopian boundaries', () => {
  // Normal addition and subtraction
  assert.deepEqual(addDays({ year: 2019, month: 2, day: 6 }, 10, ETH), { year: 2019, month: 2, day: 16 });
  assert.deepEqual(addDays('2019-02-06', -10, ETH), { year: 2019, month: 1, day: 26 });
  assert.deepEqual(addDays([2019, 2, 6], 0, ETH), { year: 2019, month: 2, day: 6 });

  // Leap year 2015: Nehase 30 -> Pagume 1..6 -> Meskerem 1, 2016
  assert.deepEqual(addDays({ year: 2015, month: 12, day: 30 }, 1, ETH), { year: 2015, month: 13, day: 1 });
  assert.deepEqual(addDays({ year: 2015, month: 12, day: 30 }, 6, ETH), { year: 2015, month: 13, day: 6 });
  assert.deepEqual(addDays({ year: 2015, month: 12, day: 30 }, 7, ETH), { year: 2016, month: 1, day: 1 });
  assert.deepEqual(addDays({ year: 2016, month: 1, day: 1 }, -1, ETH), { year: 2015, month: 13, day: 6 });

  // Common year 2016: Nehase 30 -> Pagume 1..5 -> Meskerem 1, 2017
  assert.deepEqual(addDays({ year: 2016, month: 13, day: 5 }, 1, ETH), { year: 2017, month: 1, day: 1 });
  assert.deepEqual(addDays({ year: 2017, month: 1, day: 1 }, -1, ETH), { year: 2016, month: 13, day: 5 });

  // Full year offsets
  assert.deepEqual(addDays({ year: 2015, month: 1, day: 1 }, 366, ETH), { year: 2016, month: 1, day: 1 });
  assert.deepEqual(addDays({ year: 2016, month: 1, day: 1 }, 365, ETH), { year: 2017, month: 1, day: 1 });
});

test('addDays handles positive, negative, and zero offsets across Gregorian boundaries', () => {
  // Leap year 2024 Feb 28 -> Feb 29 -> Mar 1
  assert.deepEqual(addDays('2024-02-28', 1, GREG), { year: 2024, month: 2, day: 29 });
  assert.deepEqual(addDays('2024-02-29', 1, GREG), { year: 2024, month: 3, day: 1 });
  assert.deepEqual(addDays('2024-03-01', -1, GREG), { year: 2024, month: 2, day: 29 });

  // Common year 2023 Feb 28 -> Mar 1
  assert.deepEqual(addDays('2023-02-28', 1, GREG), { year: 2023, month: 3, day: 1 });
  assert.deepEqual(addDays('2023-03-01', -1, GREG), { year: 2023, month: 2, day: 28 });

  // Century non-leap 1900 vs leap 2000
  assert.deepEqual(addDays('1900-02-28', 1, GREG), { year: 1900, month: 3, day: 1 });
  assert.deepEqual(addDays('2000-02-28', 1, GREG), { year: 2000, month: 2, day: 29 });

  // Year rollover
  assert.deepEqual(addDays('2026-12-31', 1, GREG), { year: 2027, month: 1, day: 1 });
  assert.deepEqual(addDays('2027-01-01', -1, GREG), { year: 2026, month: 12, day: 31 });

  // Large multi-century offset stays synchronized across calendars
  const startG = { year: 1900, month: 1, day: 1 };
  const endG = addDays(startG, 50_000, GREG);
  const startE = toEthiopian(startG);
  const endE = addDays(startE, 50_000, ETH);
  assert.deepEqual(toGregorian(endE), endG);
});

test('diffDays computes signed day differences accurately and symmetrically', () => {
  assert.equal(diffDays('2026-10-10', '2026-10-16', GREG), 6);
  assert.equal(diffDays('2026-10-16', '2026-10-10', GREG), -6);
  assert.equal(diffDays('2026-10-16', '2026-10-16', GREG), 0);

  // Across Ethiopian New Year (leap vs common)
  assert.equal(diffDays({ year: 2015, month: 1, day: 1 }, { year: 2016, month: 1, day: 1 }, ETH), 366);
  assert.equal(diffDays({ year: 2016, month: 1, day: 1 }, { year: 2017, month: 1, day: 1 }, ETH), 365);
  assert.equal(diffDays({ year: 2017, month: 1, day: 1 }, { year: 2016, month: 1, day: 1 }, ETH), -365);

  // Real-world: 90-day loan term across Ethiopian New Year
  const start = { year: 2016, month: 12, day: 1 };
  const due = addDays(start, 90, ETH);
  assert.equal(diffDays(start, due, ETH), 90);
  assert.equal(diffDays(toGregorian(start), toGregorian(due), GREG), 90);
});

test('Day arithmetic invariants and immutability', () => {
  const eth = { year: 2015, month: 13, day: 6 };
  const ethSnap = { ...eth };
  const same = addDays(eth, 0, ETH);
  assert.notEqual(same, eth);
  assert.deepEqual(same, eth);
  assert.deepEqual(eth, ethSnap);

  const offsets = [-1461, -366, -30, -1, 0, 1, 30, 365, 1461];
  for (const n of offsets) {
    const movedE = addDays(eth, n, ETH);
    assert.deepEqual(addDays(movedE, -n, ETH), eth);
    assert.equal(diffDays(eth, movedE, ETH), n);
    assert.equal(diffDays(movedE, eth, ETH), n === 0 ? 0 : -n);
    assert.ok(diffDays(eth, movedE, ETH) === -diffDays(movedE, eth, ETH));
  }
  assert.deepEqual(eth, ethSnap);

  const greg = { year: 2024, month: 2, day: 29 };
  const gregSnap = { ...greg };
  for (const n of offsets) {
    const movedG = addDays(greg, n, GREG);
    assert.deepEqual(addDays(movedG, -n, GREG), greg);
    assert.equal(diffDays(greg, movedG, GREG), n);
    assert.equal(diffDays(movedG, greg, GREG), n === 0 ? 0 : -n);
    assert.ok(diffDays(greg, movedG, GREG) === -diffDays(movedG, greg, GREG));
  }
  assert.deepEqual(greg, gregSnap);
});

test('addDays and diffDays validate options, offsets, and supported ranges', () => {
  // Missing / invalid calendar options
  assert.throws(() => addDays('2026-10-16', 1), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', 1, null), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', 1, {}), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', 1, { calendar: 'julian' }), (err) => err instanceof RangeError);
  assert.throws(() => diffDays('2026-10-16', '2026-10-17', { calendar: 'julian' }), (err) => err instanceof RangeError);

  // Invalid offsets
  assert.throws(() => addDays('2026-10-16', 1.5, GREG), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', NaN, GREG), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', Infinity, GREG), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', '5', GREG), (err) => err instanceof TypeError);
  assert.throws(() => addDays('2026-10-16', Number.MAX_SAFE_INTEGER + 1, GREG), (err) => err instanceof RangeError);
  assert.throws(() => addDays('2026-10-16', Number.MAX_SAFE_INTEGER, GREG), (err) => err instanceof RangeError);

  // Invalid dates
  assert.throws(() => addDays({ year: 2016, month: 13, day: 6 }, 1, ETH), (err) => err instanceof RangeError);
  assert.throws(() => addDays('2023-02-29', 1, GREG), (err) => err instanceof RangeError);
  assert.throws(() => diffDays('2023-02-29', '2023-03-01', GREG), (err) => err instanceof RangeError);

  // Range boundaries
  assert.throws(() => addDays({ year: 1, month: 1, day: 1 }, -1, ETH), (err) => err instanceof RangeError);
  assert.throws(() => addDays({ year: 9999, month: 13, day: 6 }, 1, ETH), (err) => err instanceof RangeError);
  assert.throws(() => addDays('0001-01-01', -1, GREG), (err) => err instanceof RangeError);
  assert.throws(() => addDays('9999-12-31', 1, GREG), (err) => err instanceof RangeError);
});
