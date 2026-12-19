import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cjs = require('../dist/index.cjs');

test('CommonJS bundle exports and functionality', () => {
  assert.equal(typeof cjs.toEthiopian, 'function');
  assert.equal(typeof cjs.toGregorian, 'function');
  assert.equal(typeof cjs.isValidEthiopianDate, 'function');
  assert.equal(typeof cjs.isValidGregorianDate, 'function');
  assert.equal(typeof cjs.isEthiopianLeapYear, 'function');
  assert.equal(typeof cjs.isGregorianLeapYear, 'function');

  // Convert Gregorian to Ethiopian
  const eth = cjs.toEthiopian(2026, 10, 16);
  assert.deepEqual(eth, { year: 2019, month: 2, day: 6 });

  // Convert Ethiopian to Gregorian
  const greg = cjs.toGregorian(2019, 2, 6);
  assert.deepEqual(greg, { year: 2026, month: 10, day: 16 });

  // CommonJS Leap year test
  assert.equal(cjs.isEthiopianLeapYear(2015), true);
  assert.equal(cjs.isEthiopianLeapYear(2016), false);

  // CommonJS validation
  assert.throws(() => cjs.toGregorian(2016, 13, 6), (err) => err instanceof RangeError);

  // CommonJS v1.1 API surface
  assert.equal(typeof cjs.nowEthiopian, 'function');
  assert.equal(typeof cjs.nowGregorian, 'function');
  assert.equal(typeof cjs.getEthiopianWeekday, 'function');
  assert.equal(typeof cjs.getEthiopianWeekdayName, 'function');
  assert.equal(typeof cjs.getEthiopianMonthName, 'function');
  assert.equal(typeof cjs.formatEthiopian, 'function');
  assert.equal(typeof cjs.toGeezNumerals, 'function');
  assert.equal(typeof cjs.fromGeezNumerals, 'function');
  assert.equal(typeof cjs.getEthiopianLocale, 'function');
  assert.deepEqual(cjs.SUPPORTED_LOCALES, ['en', 'am', 'ti', 'om']);

  assert.equal(cjs.formatEthiopian(2019, 4, 17, { lang: 'am' }), '17 ታኅሣሥ 2019');
  assert.equal(cjs.getEthiopianWeekdayName(2019, 4, 8, { lang: 'am' }), 'ሐሙስ');
  assert.equal(cjs.fromGeezNumerals(cjs.toGeezNumerals(2019)), 2019);

  // CommonJS v1.2 strict parsing
  assert.equal(typeof cjs.parseEthiopian, 'function');
  assert.equal(typeof cjs.parseGregorian, 'function');
  assert.deepEqual(cjs.parseEthiopian('08/04/2019', 'DD/MM/YYYY'), { year: 2019, month: 4, day: 8 });
  assert.deepEqual(cjs.parseGregorian('2026-10-16', 'YYYY-MM-DD'), { year: 2026, month: 10, day: 16 });

  // CommonJS v1.2 date interoperability
  assert.equal(typeof cjs.toGregorianISO, 'function');
  assert.equal(typeof cjs.toJSDate, 'function');
  assert.equal(cjs.toGregorianISO(2019, 2, 6), '2026-10-16');
  assert.equal(cjs.toJSDate(1, 1, 1).toISOString(), '0008-08-27T00:00:00.000Z');

  // CommonJS v1.2 day, month, and year arithmetic
  assert.equal(typeof cjs.addDays, 'function');
  assert.equal(typeof cjs.addMonths, 'function');
  assert.equal(typeof cjs.addYears, 'function');
  assert.equal(typeof cjs.diffDays, 'function');
  assert.deepEqual(cjs.addDays({ year: 2015, month: 13, day: 6 }, 1, { calendar: 'ethiopian' }), { year: 2016, month: 1, day: 1 });
  assert.deepEqual(cjs.addMonths({ year: 2016, month: 12, day: 30 }, 1, { calendar: 'ethiopian' }), { year: 2016, month: 13, day: 5 });
  assert.deepEqual(cjs.addYears({ year: 2015, month: 13, day: 6 }, 1, { calendar: 'ethiopian' }), { year: 2016, month: 13, day: 5 });
  assert.equal(cjs.diffDays('2026-10-10', '2026-10-16', { calendar: 'gregorian' }), 6);

  // CommonJS v1.2 date comparisons
  assert.equal(typeof cjs.compareDates, 'function');
  assert.equal(typeof cjs.isBefore, 'function');
  assert.equal(typeof cjs.isAfter, 'function');
  assert.equal(typeof cjs.isSameDay, 'function');
  assert.equal(cjs.compareDates('2026-10-10', '2026-10-16', { calendar: 'gregorian' }), -1);
  assert.equal(cjs.isSameDay([2016, 1, 1], { year: 2016, month: 1, day: 1 }, { calendar: 'ethiopian' }), true);

  // CommonJS v1.2 date ranges
  assert.equal(typeof cjs.isWithinRange, 'function');
  assert.equal(typeof cjs.getDaysInRange, 'function');
  assert.equal(cjs.isWithinRange('2026-10-12', '2026-10-10', '2026-10-16', { calendar: 'gregorian' }), true);
  assert.equal(cjs.getDaysInRange({ year: 2015, month: 1, day: 1 }, { year: 2015, month: 13, day: 6 }, { calendar: 'ethiopian' }), 366);

  // CommonJS v1.2 month information
  assert.equal(typeof cjs.getMonthInfo, 'function');
  assert.deepEqual(cjs.getMonthInfo(2015, 13, { calendar: 'ethiopian' }), {
    calendar: 'ethiopian',
    year: 2015,
    month: 13,
    daysInMonth: 6,
    firstWeekday: 3,
    lastWeekday: 1,
  });
});
