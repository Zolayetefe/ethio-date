import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toEthiopian,
  toGregorian,
  toEthiopianFromJSDate,
  jdnToEthiopian,
  jdnToGregorian,
  gregorianToJDN,
  ethiopianToJDN,
  isEthiopianLeapYear,
  isGregorianLeapYear,
  getEthiopianDaysInMonth,
  ETHIOPIAN_EPOCH_JDN,
} from '../dist/index.js';

test('Epoch boundary: August 27, 8 CE is Ethiopian Year 1 Meskerem 1', () => {
  assert.deepEqual(toEthiopian(8, 8, 27), { year: 1, month: 1, day: 1 });
  assert.deepEqual(toGregorian(1, 1, 1), { year: 8, month: 8, day: 27 });
  assert.equal(gregorianToJDN(8, 8, 27), ETHIOPIAN_EPOCH_JDN);
  assert.equal(ethiopianToJDN(1, 1, 1), ETHIOPIAN_EPOCH_JDN);
  assert.deepEqual(toEthiopian(8, 8, 28), { year: 1, month: 1, day: 2 });
});

test('Pre-epoch Gregorian dates throw RangeError instead of returning negative Ethiopian dates', () => {
  const preEpochDates = [
    [8, 8, 26],
    [8, 1, 1],
    [1, 1, 1],
  ];

  for (const [y, m, d] of preEpochDates) {
    assert.throws(
      () => toEthiopian(y, m, d),
      (err) => err instanceof RangeError && err.message.includes('epoch')
    );
    assert.throws(
      () => toEthiopian({ year: y, month: m, day: d }),
      (err) => err instanceof RangeError && err.message.includes('epoch')
    );
  }

  assert.throws(
    () => toEthiopian('0008-08-26'),
    (err) => err instanceof RangeError && err.message.includes('epoch')
  );
});

test('jdnToEthiopian and jdnToGregorian reject non-integers and out-of-range JDNs', () => {
  assert.throws(() => jdnToEthiopian(1.5), (err) => err instanceof TypeError);
  assert.throws(() => jdnToEthiopian(NaN), (err) => err instanceof TypeError);
  assert.throws(
    () => jdnToEthiopian(ETHIOPIAN_EPOCH_JDN - 1),
    (err) => err instanceof RangeError
  );

  assert.throws(() => jdnToGregorian(1.5), (err) => err instanceof TypeError);
  assert.throws(() => jdnToGregorian(-1), (err) => err instanceof RangeError);
});

test('Gregorian century boundaries and Ethiopian New Year drift across centuries', () => {
  const anchors = [
    // Gregorian leap century 1600
    [1600, 2, 29],
    [1600, 3, 1],
    // Gregorian non-leap century 1700, 1800, 1900
    [1700, 2, 28],
    [1700, 3, 1],
    [1800, 2, 28],
    [1800, 3, 1],
    [1900, 2, 28],
    [1900, 3, 1],
    // Gregorian leap century 2000
    [2000, 2, 29],
    [2000, 3, 1],
    // Gregorian non-leap century 2100 shifts Ethiopian New Year forward
    [2100, 2, 28],
    [2100, 3, 1],
    [2100, 9, 11],
    [2100, 9, 12],
    // Max supported Gregorian date
    [9999, 12, 31],
  ];

  for (const [gy, gm, gd] of anchors) {
    const eth = toEthiopian(gy, gm, gd);
    const back = toGregorian(eth);
    assert.deepEqual(back, { year: gy, month: gm, day: gd });
  }

  // Verify 2100-09-11 is still Pagume 5, 2092 (common) and 2100-09-12 is Meskerem 1, 2093
  assert.equal(isGregorianLeapYear(2100), false);
  assert.equal(isEthiopianLeapYear(2092), false);
  assert.deepEqual(toEthiopian(2100, 9, 11), { year: 2092, month: 13, day: 5 });
  assert.deepEqual(toEthiopian(2100, 9, 12), { year: 2093, month: 1, day: 1 });

  // Verify Ethiopian year 9999 Pagume 6 converts deterministically without overflow
  assert.equal(isEthiopianLeapYear(9999), true);
  assert.equal(getEthiopianDaysInMonth(9999, 13), 6);
  const maxEthGreg = toGregorian(9999, 13, 6);
  assert.equal(maxEthGreg.year, 10007);
});

test('toEthiopianFromJSDate handles BCE dates, epoch midnight boundaries, DST, and invalid options', () => {
  // BCE dates must throw RangeError in both UTC and non-UTC timezones
  const bceDate = new Date('-000001-01-01T12:00:00.000Z');
  assert.throws(
    () => toEthiopianFromJSDate(bceDate, { timeZone: 'UTC' }),
    (err) => err instanceof RangeError
  );
  assert.throws(
    () => toEthiopianFromJSDate(bceDate, { timeZone: 'Africa/Addis_Ababa' }),
    (err) => err instanceof RangeError
  );

  // Midnight boundary right at the Ethiopian Epoch (8 CE Aug 26 22:00 UTC = Aug 27 01:00 EAT)
  const epochMidnight = new Date('0008-08-26T22:00:00.000Z');
  assert.throws(
    () => toEthiopianFromJSDate(epochMidnight, { timeZone: 'UTC' }),
    (err) => err instanceof RangeError && err.message.includes('epoch')
  );
  assert.deepEqual(
    toEthiopianFromJSDate(epochMidnight, { timeZone: 'Africa/Addis_Ababa' }),
    { year: 1, month: 1, day: 1 }
  );

  // DST boundary check in America/New_York (EDT UTC-4 vs EST UTC-5)
  const summer = new Date('2026-07-01T03:30:00.000Z'); // 23:30 EDT on June 30
  assert.deepEqual(
    toEthiopianFromJSDate(summer, { timeZone: 'America/New_York' }),
    toEthiopian(2026, 6, 30)
  );
  const winter = new Date('2026-01-01T04:30:00.000Z'); // 23:30 EST on Dec 31, 2025
  assert.deepEqual(
    toEthiopianFromJSDate(winter, { timeZone: 'America/New_York' }),
    toEthiopian(2025, 12, 31)
  );

  // Invalid options handling
  const valid = new Date('2026-10-16T12:00:00.000Z');
  assert.throws(() => toEthiopianFromJSDate(valid, null), (err) => err instanceof TypeError);
  assert.throws(() => toEthiopianFromJSDate(valid, []), (err) => err instanceof TypeError);
  assert.throws(() => toEthiopianFromJSDate(valid, { timeZone: 123 }), (err) => err instanceof TypeError);
  assert.throws(() => toEthiopianFromJSDate(valid, { timeZone: '' }), (err) => err instanceof RangeError);
  assert.throws(() => toEthiopianFromJSDate(valid, { timeZone: 'Invalid/Zone' }), (err) => err instanceof RangeError);
});
