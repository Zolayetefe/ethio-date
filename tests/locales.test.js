import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ETHIOPIAN_LOCALES,
  SUPPORTED_LOCALES,
  getEthiopianLocale,
  resolveEthiopianLocale,
  getEthiopianMonthName,
  getEthiopianWeekdayName,
  formatEthiopian,
  formatEthiopianText,
  toGregorian,
  toEthiopian,
} from '../dist/index.js';

test('ETHIOPIAN_LOCALES defines complete structures for en, am, ti, and om', () => {
  assert.deepEqual(SUPPORTED_LOCALES, ['en', 'am', 'ti', 'om']);

  for (const code of SUPPORTED_LOCALES) {
    const loc = ETHIOPIAN_LOCALES[code];
    assert.equal(loc.code, code);
    assert.equal(loc.months.length, 14);
    assert.equal(loc.months[0], '');
    for (let m = 1; m <= 13; m++) {
      assert.ok(loc.months[m].length > 0, `${code} month ${m} must be non-empty`);
    }
    assert.equal(loc.weekdays.length, 7);
    for (let w = 0; w < 7; w++) {
      assert.ok(loc.weekdays[w].length > 0, `${code} weekday ${w} must be non-empty`);
    }
    assert.ok(loc.patterns.short && loc.patterns.medium && loc.patterns.long && loc.patterns.full);
    if (!loc.complete) {
      assert.ok(typeof loc.notes === 'string' && loc.notes.length > 0);
    }
  }

  assert.equal(ETHIOPIAN_LOCALES.en.complete, true);
  assert.equal(ETHIOPIAN_LOCALES.am.complete, true);
  assert.equal(ETHIOPIAN_LOCALES.ti.complete, false);
  assert.equal(ETHIOPIAN_LOCALES.om.complete, false);
});

test('getEthiopianMonthName, formatEthiopian, and formatEthiopianText support ti and om locales', () => {
  // Tigrinya
  assert.equal(getEthiopianMonthName(3, { lang: 'ti' }), 'ሕዳር');
  assert.equal(getEthiopianMonthName(13, { lang: 'ti' }), 'ጷጉሜ');
  assert.equal(
    formatEthiopian({ year: 2019, month: 4, day: 8 }, { lang: 'ti', style: 'full' }),
    'ሓሙስ፣ 8 ታሕሳስ 2019'
  );
  assert.equal(
    formatEthiopianText({ year: 2016, month: 1, day: 1 }, { lang: 'ti' }),
    'መስከረም 1, 2016'
  );

  // Afan Oromo
  assert.equal(getEthiopianMonthName(1, { lang: 'om' }), 'Fulbaana');
  assert.equal(getEthiopianMonthName(13, { lang: 'om' }), 'Qaam’ee');
  assert.equal(
    formatEthiopian({ year: 2019, month: 4, day: 8 }, { lang: 'om', style: 'full' }),
    'Kamisa, 8 Muddee 2019'
  );
  assert.equal(
    formatEthiopianText({ year: 2016, month: 1, day: 1 }, { lang: 'om' }),
    'Fulbaana 1, 2016'
  );
});

test('getEthiopianLocale and resolveEthiopianLocale handle defaults, prototypes, and errors', () => {
  assert.equal(getEthiopianLocale().code, 'en');
  assert.equal(getEthiopianLocale('am').code, 'am');
  assert.equal(resolveEthiopianLocale().code, 'en');
  assert.equal(resolveEthiopianLocale({ lang: 'ti' }).code, 'ti');

  // Prototype property names must not pass as valid locales
  assert.throws(() => getEthiopianLocale('toString'), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianLocale('constructor'), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianLocale('fr'), (err) => err instanceof RangeError);

  assert.throws(() => getEthiopianLocale(123), (err) => err instanceof TypeError);
  assert.throws(() => resolveEthiopianLocale(null), (err) => err instanceof TypeError);
  assert.throws(() => resolveEthiopianLocale({ lang: 42 }), (err) => err instanceof TypeError);
});

test('Localization operations never mutate or alter date conversion results', () => {
  const eth = { year: 2019, month: 4, day: 17 };
  const gregBefore = toGregorian(eth);

  for (const lang of SUPPORTED_LOCALES) {
    formatEthiopian(eth, { lang, style: 'full' });
    getEthiopianMonthName(eth.month, { lang });
    getEthiopianWeekdayName(eth, { lang });
  }

  const gregAfter = toGregorian(eth);
  assert.deepEqual(gregAfter, gregBefore);
  assert.deepEqual(toEthiopian(gregAfter), eth);
});
