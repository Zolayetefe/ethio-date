import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareDates,
  isBefore,
  isAfter,
  isSameDay,
  diffDays,
  ethiopianToJDN,
  gregorianToJDN,
} from '../dist/index.js';

const ETH = { calendar: 'ethiopian' };
const GREG = { calendar: 'gregorian' };

test('compareDates, isBefore, isAfter, and isSameDay across Ethiopian boundaries', () => {
  const pagume6 = { year: 2015, month: 13, day: 6 };
  const newYear = { year: 2016, month: 1, day: 1 };
  const sameAsNewYearStr = '2016-01-01';
  const sameAsNewYearTuple = [2016, 1, 1];

  assert.equal(compareDates(pagume6, newYear, ETH), -1);
  assert.equal(compareDates(newYear, pagume6, ETH), 1);
  assert.equal(compareDates(newYear, sameAsNewYearStr, ETH), 0);
  assert.equal(compareDates(newYear, sameAsNewYearTuple, ETH), 0);

  assert.equal(isBefore(pagume6, newYear, ETH), true);
  assert.equal(isBefore(newYear, pagume6, ETH), false);
  assert.equal(isBefore(newYear, sameAsNewYearStr, ETH), false);

  assert.equal(isAfter(newYear, pagume6, ETH), true);
  assert.equal(isAfter(pagume6, newYear, ETH), false);
  assert.equal(isAfter(newYear, sameAsNewYearTuple, ETH), false);

  assert.equal(isSameDay(newYear, sameAsNewYearStr, ETH), true);
  assert.equal(isSameDay(newYear, sameAsNewYearTuple, ETH), true);
  assert.equal(isSameDay(pagume6, newYear, ETH), false);
});

test('Comparison functions work on Gregorian dates across years and leap boundaries', () => {
  assert.equal(compareDates('2024-02-28', '2024-02-29', GREG), -1);
  assert.equal(compareDates('2024-02-29', '2024-03-01', GREG), -1);
  assert.equal(compareDates('2024-03-01', '2024-02-29', GREG), 1);
  assert.equal(compareDates('2024-2-29', [2024, 2, 29], GREG), 0);
  assert.equal(compareDates('0008-08-27', '0099-01-01', GREG), -1);

  assert.equal(isBefore('2023-12-31', '2024-01-01', GREG), true);
  assert.equal(isAfter('2024-01-01', '2023-12-31', GREG), true);
  assert.equal(isSameDay('2024-01-01', { year: 2024, month: 1, day: 1 }, GREG), true);
});

test('Comparisons agree with JDN ordering, diffDays, and never mutate inputs', () => {
  const ethDates = [
    { year: 1, month: 1, day: 1 },
    { year: 2015, month: 12, day: 30 },
    { year: 2015, month: 13, day: 6 },
    { year: 2016, month: 1, day: 1 },
    { year: 2016, month: 13, day: 5 },
    { year: 2017, month: 1, day: 1 },
  ];
  const snapshots = ethDates.map((d) => ({ ...d }));

  for (let i = 0; i < ethDates.length; i++) {
    for (let j = 0; j < ethDates.length; j++) {
      const a = ethDates[i];
      const b = ethDates[j];
      const cmp = compareDates(a, b, ETH);
      const diff = diffDays(a, b, ETH);
      const jdnA = ethiopianToJDN(a.year, a.month, a.day);
      const jdnB = ethiopianToJDN(b.year, b.month, b.day);

      assert.equal(cmp, Math.sign(jdnA - jdnB));
      assert.equal(cmp, diff === 0 ? 0 : Math.sign(-diff));
      assert.equal(isBefore(a, b, ETH), jdnA < jdnB);
      assert.equal(isAfter(a, b, ETH), jdnA > jdnB);
      assert.equal(isSameDay(a, b, ETH), diff === 0);
    }
  }
  assert.deepEqual(ethDates, snapshots);

  // Gregorian sanity check against JDN
  const gA = { year: 2024, month: 2, day: 29 };
  const gB = { year: 2024, month: 3, day: 1 };
  assert.equal(compareDates(gA, gB, GREG), Math.sign(gregorianToJDN(2024, 2, 29) - gregorianToJDN(2024, 3, 1)));
});

test('Comparison functions validate options and date inputs consistently', () => {
  assert.throws(() => compareDates('2026-10-16', '2026-10-17'), (err) => err instanceof TypeError);
  assert.throws(() => isBefore('2026-10-16', '2026-10-17', null), (err) => err instanceof TypeError);
  assert.throws(() => isAfter('2026-10-16', '2026-10-17', { calendar: 'invalid' }), (err) => err instanceof RangeError);
  assert.throws(() => isSameDay('2026-10-16', '2026-10-17', { calendar: 123 }), (err) => err instanceof TypeError);

  assert.throws(() => compareDates({ year: 2016, month: 13, day: 6 }, { year: 2017, month: 1, day: 1 }, ETH), (err) => err instanceof RangeError);
  assert.throws(() => isBefore('2023-02-29', '2023-03-01', GREG), (err) => err instanceof RangeError);
  assert.throws(() => isAfter('2026-10-16', 'not-a-date', GREG), (err) => err instanceof TypeError);
  assert.throws(() => isSameDay(new Date(), '2026-10-16', GREG), (err) => err instanceof TypeError);
});
