import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDate,
  formatEthiopian,
  formatEthiopianText,
  formatGregorianText,
  getEthiopianMonthName,
} from '../dist/index.js';

test('formatDate template patterns', () => {
  const date = { year: 2019, month: 2, day: 6 };

  assert.equal(formatDate(date), '2019-02-06');
  assert.equal(formatDate(date, 'YYYY-MM-DD'), '2019-02-06');
  assert.equal(formatDate(date, 'DD/MM/YYYY'), '06/02/2019');
  assert.equal(formatDate(date, 'MM/DD/YYYY'), '02/06/2019');
  assert.equal(formatDate(date, 'YYYY/MM/DD'), '2019/02/06');
  assert.equal(formatDate(date, 'M/D/YYYY'), '2/6/2019');
  assert.equal(formatDate(date, 'Day D of Month M, YYYY'), 'Day 6 of Month 2, 2019');
});

test('formatDate padding behavior', () => {
  assert.equal(formatDate({ year: 8, month: 1, day: 1 }), '0008-01-01');
  assert.equal(formatDate({ year: 999, month: 9, day: 9 }), '0999-09-09');
  assert.equal(formatDate({ year: 2026, month: 12, day: 31 }), '2026-12-31');
});

test('formatEthiopianText English and Amharic', () => {
  const date = { year: 2016, month: 1, day: 1 };
  assert.equal(formatEthiopianText(date), 'Meskerem 1, 2016');
  assert.equal(formatEthiopianText(date, { lang: 'en' }), 'Meskerem 1, 2016');
  assert.equal(formatEthiopianText(date, { lang: 'am' }), 'መስከረም 1 ቀን 2016 ዓ.ም.');

  const pagume = { year: 2015, month: 13, day: 6 };
  assert.equal(formatEthiopianText(pagume), 'Pagume 6, 2015');
  assert.equal(formatEthiopianText(pagume, { lang: 'am' }), 'ጳጉሜ 6 ቀን 2015 ዓ.ም.');
});

test('formatGregorianText English', () => {
  assert.equal(formatGregorianText({ year: 2023, month: 9, day: 12 }), 'September 12, 2023');
  assert.equal(formatGregorianText({ year: 2024, month: 1, day: 1 }), 'January 1, 2024');
});

test('formatDate error handling on invalid inputs', () => {
  assert.throws(() => formatDate(null), (err) => err instanceof TypeError);
  assert.throws(() => formatDate('2024-01-01'), (err) => err instanceof TypeError);
  assert.throws(() => formatDate({ year: '2024', month: 1, day: 1 }), (err) => err instanceof TypeError);
  assert.throws(() => formatEthiopianText({ year: 2016, month: 14, day: 1 }), (err) => err instanceof RangeError);
  assert.throws(() => formatEthiopianText(null), (err) => err instanceof TypeError);
  assert.throws(() => formatGregorianText(null), (err) => err instanceof TypeError);
});

test('getEthiopianMonthName returns localized names for months 1-13', () => {
  assert.equal(getEthiopianMonthName(1), 'Meskerem');
  assert.equal(getEthiopianMonthName(4), 'Tahsas');
  assert.equal(getEthiopianMonthName(13), 'Pagume');

  assert.equal(getEthiopianMonthName(1, { lang: 'am' }), 'መስከረም');
  assert.equal(getEthiopianMonthName(4, { lang: 'am' }), 'ታኅሣሥ');
  assert.equal(getEthiopianMonthName(13, { lang: 'am' }), 'ጳጉሜ');

  assert.throws(() => getEthiopianMonthName(0), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianMonthName(14), (err) => err instanceof RangeError);
  assert.throws(() => getEthiopianMonthName(1.5), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianMonthName('1'), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianMonthName(1, null), (err) => err instanceof TypeError);
  assert.throws(() => getEthiopianMonthName(1, { lang: 'fr' }), (err) => err instanceof RangeError);
});

test('formatEthiopian formats presets, components, and custom patterns without mutating input', () => {
  // 2019-04-08 Ethiopian = 2026-12-17 Gregorian (Thursday / ሐሙስ)
  const date = { year: 2019, month: 4, day: 8 };
  const snapshot = { ...date };

  // Medium default matches "D MMMM YYYY"
  assert.equal(formatEthiopian(date), '8 Tahsas 2019');
  assert.equal(formatEthiopian(date, { lang: 'am' }), '8 ታኅሣሥ 2019');

  // Prompt reference day 17 Tahsas 2019
  assert.equal(formatEthiopian({ year: 2019, month: 4, day: 17 }), '17 Tahsas 2019');
  assert.equal(formatEthiopian({ year: 2019, month: 4, day: 17 }, { lang: 'am' }), '17 ታኅሣሥ 2019');

  // Styles: short, medium, long, full
  assert.equal(formatEthiopian(date, { style: 'short' }), '08/04/2019');
  assert.equal(formatEthiopian(date, { style: 'medium' }), '8 Tahsas 2019');
  assert.equal(formatEthiopian(date, { style: 'long' }), 'Tahsas 8, 2019');
  assert.equal(formatEthiopian(date, { style: 'long', lang: 'am' }), 'ታኅሣሥ 8 ቀን 2019 ዓ.ም.');
  assert.equal(formatEthiopian(date, { style: 'full' }), 'Thursday, 8 Tahsas 2019');
  assert.equal(formatEthiopian(date, { style: 'full', lang: 'am' }), 'ሐሙስ፣ 8 ታኅሣሥ 2019 ዓ.ም.');

  // Individual components & custom patterns (including string and tuple inputs)
  assert.equal(formatEthiopian('2019-04-08', 'D'), '8');
  assert.equal(formatEthiopian('2019-04-08', 'DD'), '08');
  assert.equal(formatEthiopian([2019, 4, 8], 'MMMM'), 'Tahsas');
  assert.equal(formatEthiopian([2019, 4, 8], { pattern: 'MMMM', lang: 'am' }), 'ታኅሣሥ');
  assert.equal(formatEthiopian(date, 'YYYY'), '2019');
  assert.equal(formatEthiopian(date, 'YYYY-MM-DD'), '2019-04-08');
  assert.equal(formatEthiopian(2019, 4, 8), '8 Tahsas 2019');
  assert.equal(formatEthiopian(2019, 4, 8, { lang: 'am', style: 'full' }), 'ሐሙስ፣ 8 ታኅሣሥ 2019 ዓ.ም.');
  assert.equal(formatEthiopian(2019, 4, 8, 'DD/MM/YYYY'), '08/04/2019');
  assert.throws(() => formatEthiopian(2019, 4), (err) => err instanceof TypeError);
  assert.equal(formatEthiopian(date, { pattern: 'EEEE, D MMMM YYYY', lang: 'am' }), 'ሐሙስ, 8 ታኅሣሥ 2019');
  assert.equal(formatEthiopian(date, { pattern: 'EEEE፣ D MMMM YYYY', lang: 'am' }), 'ሐሙስ፣ 8 ታኅሣሥ 2019');

  // Single-pass token replacement must not corrupt month/weekday letters like M in Meskerem or D in Day
  assert.equal(formatEthiopian({ year: 2016, month: 1, day: 1 }, 'Day D of MMMM YYYY'), 'Day 1 of Meskerem 2016');

  // Pagume leap day
  assert.equal(formatEthiopian({ year: 2015, month: 13, day: 6 }, { style: 'full' }), 'Monday, 6 Pagume 2015');

  // Immutability check
  assert.deepEqual(date, snapshot);
});

test('formatEthiopian validates dates and formatting options strictly', () => {
  assert.throws(() => formatEthiopian({ year: 2016, month: 13, day: 6 }), (err) => err instanceof RangeError);
  assert.throws(() => formatEthiopian({ year: 2016, month: 14, day: 1 }), (err) => err instanceof RangeError);
  assert.throws(() => formatEthiopian('invalid-date'), (err) => err instanceof TypeError);
  assert.throws(() => formatEthiopian({ year: 2019, month: 4, day: 8 }, null), (err) => err instanceof TypeError);
  assert.throws(() => formatEthiopian({ year: 2019, month: 4, day: 8 }, { style: 'compact' }), (err) => err instanceof RangeError);
  assert.throws(() => formatEthiopian({ year: 2019, month: 4, day: 8 }, { lang: 'es' }), (err) => err instanceof RangeError);
  assert.throws(() => formatEthiopian({ year: 2019, month: 4, day: 8 }, { pattern: 123 }), (err) => err instanceof TypeError);
});
