import test from 'node:test';
import assert from 'node:assert/strict';
import {
  nowEthiopian,
  nowGregorian,
  toEthiopian,
  toGregorian,
  toEthiopianFromJSDate,
  isValidEthiopianDate,
  isValidGregorianDate,
  ethiopianToJDN,
  gregorianToJDN,
} from '../dist/index.js';

test('nowEthiopian and nowGregorian return valid current dates consistent with each other', () => {
  const before = new Date();
  const ethUtc = nowEthiopian();
  const gregUtc = nowGregorian();
  const after = new Date();

  assert.equal(isValidEthiopianDate(ethUtc.year, ethUtc.month, ethUtc.day), true);
  assert.equal(isValidGregorianDate(gregUtc.year, gregUtc.month, gregUtc.day), true);
  assert.deepEqual(toGregorian(ethUtc), gregUtc);
  assert.deepEqual(toEthiopian(gregUtc), ethUtc);

  const beforeEth = toEthiopianFromJSDate(before, { timeZone: 'UTC' });
  const afterEth = toEthiopianFromJSDate(after, { timeZone: 'UTC' });
  const jdn = ethiopianToJDN(ethUtc.year, ethUtc.month, ethUtc.day);
  const minJdn = ethiopianToJDN(beforeEth.year, beforeEth.month, beforeEth.day);
  const maxJdn = ethiopianToJDN(afterEth.year, afterEth.month, afterEth.day);
  assert.ok(jdn >= minJdn && jdn <= maxJdn);
});

test('nowEthiopian and nowGregorian respect explicit IANA timezones', () => {
  const zones = ['UTC', 'Africa/Addis_Ababa', 'America/New_York', 'Asia/Tokyo'];

  for (const timeZone of zones) {
    const eth = nowEthiopian({ timeZone });
    const greg = nowGregorian({ timeZone });
    assert.deepEqual(toEthiopian(greg), eth);
    assert.deepEqual(toGregorian(eth), greg);
  }

  // Pacific/Kiritimati (UTC+14) and Pacific/Midway (UTC-11) are 25 hours apart,
  // so their calendar dates are always at least 1 day apart.
  const kiritimati = nowEthiopian({ timeZone: 'Pacific/Kiritimati' });
  const midway = nowEthiopian({ timeZone: 'Pacific/Midway' });
  const kJdn = ethiopianToJDN(kiritimati.year, kiritimati.month, kiritimati.day);
  const mJdn = ethiopianToJDN(midway.year, midway.month, midway.day);
  assert.ok(kJdn - mJdn >= 1);
});

test('nowEthiopian handles midnight and Ethiopian New Year boundaries across timezones', () => {
  const OriginalDate = globalThis.Date;

  const withFixedNow = (isoString, fn) => {
    const fixedMs = OriginalDate.parse(isoString);
    class MockDate extends OriginalDate {
      constructor(...args) {
        if (args.length === 0) {
          super(fixedMs);
        } else {
          super(...args);
        }
      }
      static now() {
        return fixedMs;
      }
    }
    globalThis.Date = MockDate;
    try {
      fn();
    } finally {
      globalThis.Date = OriginalDate;
    }
  };

  // Regular midnight rollover: 2026-10-15T23:30Z -> EAT is 2026-10-16 02:30
  withFixedNow('2026-10-15T23:30:00.000Z', () => {
    assert.deepEqual(nowGregorian(), { year: 2026, month: 10, day: 15 });
    assert.deepEqual(nowEthiopian(), { year: 2019, month: 2, day: 5 });

    assert.deepEqual(
      nowGregorian({ timeZone: 'Africa/Addis_Ababa' }),
      { year: 2026, month: 10, day: 16 }
    );
    assert.deepEqual(
      nowEthiopian({ timeZone: 'Africa/Addis_Ababa' }),
      { year: 2019, month: 2, day: 6 }
    );
  });

  // Ethiopian New Year rollover after Leap Year 2015:
  // 2023-09-11T22:00Z -> UTC is Pagume 6, 2015; EAT (UTC+3) is Meskerem 1, 2016
  withFixedNow('2023-09-11T22:00:00.000Z', () => {
    assert.deepEqual(nowEthiopian({ timeZone: 'UTC' }), { year: 2015, month: 13, day: 6 });
    assert.deepEqual(
      nowEthiopian({ timeZone: 'Africa/Addis_Ababa' }),
      { year: 2016, month: 1, day: 1 }
    );
    assert.equal(
      gregorianToJDN(2023, 9, 12),
      ethiopianToJDN(2016, 1, 1)
    );
  });

  assert.equal(globalThis.Date, OriginalDate);
});

test('nowEthiopian and nowGregorian reject invalid options and timezones', () => {
  assert.throws(() => nowEthiopian(null), (err) => err instanceof TypeError);
  assert.throws(() => nowEthiopian([]), (err) => err instanceof TypeError);
  assert.throws(() => nowEthiopian({ timeZone: 123 }), (err) => err instanceof TypeError);
  assert.throws(() => nowEthiopian({ timeZone: '' }), (err) => err instanceof RangeError);
  assert.throws(() => nowEthiopian({ timeZone: 'Invalid/Zone' }), (err) => err instanceof RangeError);

  assert.throws(() => nowGregorian(null), (err) => err instanceof TypeError);
  assert.throws(() => nowGregorian({ timeZone: '' }), (err) => err instanceof RangeError);
  assert.throws(() => nowGregorian({ timeZone: 'Invalid/Zone' }), (err) => err instanceof RangeError);
});
