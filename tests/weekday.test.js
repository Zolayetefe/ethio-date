import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEthiopianWeekday,
  getEthiopianWeekdayName,
  toEthiopian,
  toGregorian,
  ETHIOPIAN_WEEKDAY_NAMES_EN,
  ETHIOPIAN_WEEKDAY_NAMES_AM,
  ETHIOPIAN_WEEKDAY_NAMES_TI,
  ETHIOPIAN_WEEKDAY_NAMES_OM,
} from '../dist/index.js';

test('Ethiopian weekday names match verified translations for en, am, ti, and om', () => {
  const expected = {
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    am: ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'],
    ti: ['ሰንበት', 'ሰኑይ', 'ሰሉስ', 'ረቡዕ', 'ሓሙስ', 'ዓርቢ', 'ቀዳም'],
    om: ['Dilbata', 'Wiixata', 'Kibxata', 'Roobii', 'Kamisa', 'Jimaata', 'Sanbata'],
  };

  assert.deepEqual(ETHIOPIAN_WEEKDAY_NAMES_EN, expected.en);
  assert.deepEqual(ETHIOPIAN_WEEKDAY_NAMES_AM, expected.am);
  assert.deepEqual(ETHIOPIAN_WEEKDAY_NAMES_TI, expected.ti);
  assert.deepEqual(ETHIOPIAN_WEEKDAY_NAMES_OM, expected.om);

  for (let i = 0; i < 7; i++) {
    assert.equal(getEthiopianWeekdayName(i), expected.en[i]);
    for (const lang of ['en', 'am', 'ti', 'om']) {
      assert.equal(getEthiopianWeekdayName(i, { lang }), expected[lang][i]);
    }
  }
});

test('getEthiopianWeekday and getEthiopianWeekdayName match known historical & modern dates', () => {
  const fixtures = [
    // [ethYear, ethMonth, ethDay, expectedWeekday, gregISO]
    [1888, 6, 23, 0, '1896-03-01'], // Battle of Adwa: Sunday
    [1999, 13, 6, 2, '2007-09-11'], // Millennium Eve (Pagume 6): Tuesday
    [2000, 1, 1, 3, '2007-09-12'],  // Ethiopian Millennium: Wednesday
    [2015, 13, 6, 1, '2023-09-11'], // Pagume 6, 2015: Monday
    [2016, 1, 1, 2, '2023-09-12'],  // Meskerem 1, 2016: Tuesday
    [2017, 1, 1, 3, '2024-09-11'],  // Meskerem 1, 2017: Wednesday
    [2019, 2, 6, 5, '2026-10-16'],  // Friday
    [2019, 4, 8, 4, '2026-12-17'],  // Thursday
  ];

  for (const [ey, em, ed, expectedDay, gregIso] of fixtures) {
    const jsDay = new Date(`${gregIso}T00:00:00.000Z`).getUTCDay();
    assert.equal(jsDay, expectedDay);

    assert.equal(getEthiopianWeekday(ey, em, ed), expectedDay);
    assert.equal(getEthiopianWeekday({ year: ey, month: em, day: ed }), expectedDay);
    assert.equal(
      getEthiopianWeekday(`${ey}-${String(em).padStart(2, '0')}-${String(ed).padStart(2, '0')}`),
      expectedDay
    );
    assert.equal(getEthiopianWeekday([ey, em, ed]), expectedDay);
  }

  assert.equal(getEthiopianWeekdayName('2019-02-06', { lang: 'am' }), 'ዓርብ');
  assert.equal(getEthiopianWeekdayName({ year: 2019, month: 2, day: 6 }, { lang: 'ti' }), 'ዓርቢ');
  assert.equal(getEthiopianWeekdayName([2019, 2, 6], { lang: 'om' }), 'Jimaata');
  assert.equal(getEthiopianWeekdayName(2019, 2, 6, { lang: 'en' }), 'Friday');
  assert.equal(getEthiopianWeekdayName(1888, 6, 23, { lang: 'am' }), 'እሑድ');
});

test('getEthiopianWeekday strictly matches Gregorian JS Date.getUTCDay across a 4-year cycle', () => {
  const start = Date.UTC(2023, 0, 1);
  const totalDays = 1465; // > 4 years including Gregorian 2024 leap and Ethiopian 2015 Pagume 6

  for (let offset = 0; offset < totalDays; offset++) {
    const d = new Date(start + offset * 86_400_000);
    const eth = toEthiopian(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    const gregBack = toGregorian(eth);
    assert.equal(gregBack.year, d.getUTCFullYear());
    assert.equal(getEthiopianWeekday(eth), d.getUTCDay());
  }
});

test('getEthiopianWeekday and getEthiopianWeekdayName reject invalid inputs', () => {
  // Invalid Ethiopian dates
  assert.throws(() => getEthiopianWeekday(2016, 13, 6), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianWeekday(2016, 14, 1), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianWeekday(2016, 1), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianWeekday('invalid'), (err) => err instanceof TypeError);

  // Invalid weekday indices
  assert.throws(() => getEthiopianWeekdayName(-1), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianWeekdayName(7), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianWeekdayName(1.5), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianWeekdayName(NaN), (err) => err instanceof TypeError);

  // Invalid positional arguments or options
  assert.throws(() => getEthiopianWeekdayName(2019, 2), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianWeekdayName(5, null), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianWeekdayName(5, []), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianWeekdayName(5, { lang: 123 }), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianWeekdayName(5, { lang: 'fr' }), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianWeekdayName('2019-02-06', { lang: 'de' }), (err) => err instanceof RangeError);
});
