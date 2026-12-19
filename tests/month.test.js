import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMonthInfo,
  getEthiopianWeekday,
  getEthiopianDaysInMonth,
  getGregorianDaysInMonth,
} from '../dist/index.js';

const ETH = { calendar: 'ethiopian' };
const GREG = { calendar: 'gregorian' };

test('getMonthInfo returns accurate metadata for all 13 Ethiopian months (leap and common years)', () => {
  for (const year of [2015, 2016]) {
    for (let month = 1; month <= 13; month++) {
      const info = getMonthInfo(year, month, ETH);
      const expectedDays = getEthiopianDaysInMonth(year, month);
      assert.deepEqual(info, {
        calendar: 'ethiopian',
        year,
        month,
        daysInMonth: expectedDays,
        firstWeekday: getEthiopianWeekday(year, month, 1),
        lastWeekday: getEthiopianWeekday(year, month, expectedDays),
      });
    }
  }

  // Known Pagume anchors:
  // 2015 Pagume 1 = 2023-09-06 (Wednesday = 3), Pagume 6 = 2023-09-11 (Monday = 1)
  assert.deepEqual(getMonthInfo(2015, 13, ETH), {
    calendar: 'ethiopian',
    year: 2015,
    month: 13,
    daysInMonth: 6,
    firstWeekday: 3,
    lastWeekday: 1,
  });

  // 2016 Pagume 1 = 2024-09-06 (Friday = 5), Pagume 5 = 2024-09-10 (Tuesday = 2)
  assert.deepEqual(getMonthInfo(2016, 13, ETH), {
    calendar: 'ethiopian',
    year: 2016,
    month: 13,
    daysInMonth: 5,
    firstWeekday: 5,
    lastWeekday: 2,
  });
});

test('getMonthInfo returns accurate metadata for Gregorian months including leap and century rules', () => {
  for (const year of [1900, 2000, 2023, 2024]) {
    for (let month = 1; month <= 12; month++) {
      const info = getMonthInfo(year, month, GREG);
      const expectedDays = getGregorianDaysInMonth(year, month);
      const first = new Date(0);
      first.setUTCFullYear(year, month - 1, 1);
      const last = new Date(0);
      last.setUTCFullYear(year, month - 1, expectedDays);

      assert.deepEqual(info, {
        calendar: 'gregorian',
        year,
        month,
        daysInMonth: expectedDays,
        firstWeekday: first.getUTCDay(),
        lastWeekday: last.getUTCDay(),
      });
    }
  }

  // 2024-02-01 = Thursday (4), 2024-02-29 = Thursday (4)
  assert.deepEqual(getMonthInfo(2024, 2, GREG), {
    calendar: 'gregorian',
    year: 2024,
    month: 2,
    daysInMonth: 29,
    firstWeekday: 4,
    lastWeekday: 4,
  });
});

test('getMonthInfo strictly validates year, month, and calendar options', () => {
  // Missing / invalid calendar option
  assert.throws(() => getMonthInfo(2019, 1), (err) => err instanceof TypeError);
  assert.throws(() => getMonthInfo(2019, 1, null), (err) => err instanceof TypeError);
  assert.throws(() => getMonthInfo(2019, 1, { calendar: 'invalid' }), (err) => err instanceof RangeError);

  // Out-of-range years (strictly validated unlike raw get*DaysInMonth)
  assert.throws(() => getMonthInfo(0, 1, ETH), (err) => err instanceof RangeError);
  assert.throws(() => getMonthInfo(10000, 13, ETH), (err) => err instanceof RangeError);
  assert.throws(() => getMonthInfo(0, 2, GREG), (err) => err instanceof RangeError);
  assert.throws(() => getMonthInfo(10000, 2, GREG), (err) => err instanceof RangeError);

  // Invalid months
  assert.throws(() => getMonthInfo(2019, 0, ETH), (err) => err instanceof RangeError);
  assert.throws(() => getMonthInfo(2019, 14, ETH), (err) => err instanceof RangeError);
  assert.throws(() => getMonthInfo(2026, 0, GREG), (err) => err instanceof RangeError);
  assert.throws(() => getMonthInfo(2026, 13, GREG), (err) => err instanceof RangeError);

  // Non-integer types
  assert.throws(() => getMonthInfo(2019.5, 1, ETH), (err) => err instanceof TypeError);
  assert.throws(() => getMonthInfo(NaN, 1, ETH), (err) => err instanceof TypeError);
  assert.throws(() => getMonthInfo(2026, '2', GREG), (err) => err instanceof TypeError);
});
