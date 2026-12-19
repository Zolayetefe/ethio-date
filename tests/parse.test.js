import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseEthiopian,
  parseGregorian,
  parseDateInput,
  formatEthiopian,
  formatDate,
  SUPPORTED_LOCALES,
  ETHIOPIAN_MONTH_NAMES_OM,
  getEthiopianDaysInMonth,
} from '../dist/index.js';

test('parseEthiopian parses numeric patterns strictly', () => {
  assert.deepEqual(parseEthiopian('01/01/2019', 'DD/MM/YYYY'), { year: 2019, month: 1, day: 1 });
  assert.deepEqual(parseEthiopian('2019-02-06', 'YYYY-MM-DD'), { year: 2019, month: 2, day: 6 });
  assert.deepEqual(parseEthiopian('02/06/2019', 'MM/DD/YYYY'), { year: 2019, month: 2, day: 6 });
  assert.deepEqual(parseEthiopian('2019/02/06', 'YYYY/MM/DD'), { year: 2019, month: 2, day: 6 });
  assert.deepEqual(parseEthiopian('8/4/2019', 'D/M/YYYY'), { year: 2019, month: 4, day: 8 });
  assert.deepEqual(parseEthiopian('08/04/2019', 'D/M/YYYY'), { year: 2019, month: 4, day: 8 });
  assert.deepEqual(parseEthiopian('20190206', 'YYYYMMDD'), { year: 2019, month: 2, day: 6 });
  assert.deepEqual(parseEthiopian('06022019', 'DDMMYYYY'), { year: 2019, month: 2, day: 6 });
  assert.deepEqual(parseEthiopian('0008-01-01', 'YYYY-MM-DD'), { year: 8, month: 1, day: 1 });
});

test('parseGregorian parses numeric and English named patterns strictly', () => {
  assert.deepEqual(parseGregorian('2026-10-16', 'YYYY-MM-DD'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseGregorian('16/10/2026', 'DD/MM/YYYY'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseGregorian('10/16/2026', 'MM/DD/YYYY'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseGregorian('20261016', 'YYYYMMDD'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseGregorian('0008-08-27', 'YYYY-MM-DD'), { year: 8, month: 8, day: 27 });
  assert.deepEqual(parseGregorian('2024-02-29', 'YYYY-MM-DD'), { year: 2024, month: 2, day: 29 });
  assert.deepEqual(parseGregorian('2000-02-29', 'YYYY-MM-DD'), { year: 2000, month: 2, day: 29 });

  // English month names and case normalization
  assert.deepEqual(parseGregorian('16 October 2026', 'D MMMM YYYY'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseGregorian('16 october 2026', 'D MMMM YYYY'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseGregorian('SEPTEMBER 12, 2023', 'MMMM D, YYYY'), { year: 2023, month: 9, day: 12 });
  assert.deepEqual(
    parseGregorian('Friday, 16 October 2026', 'EEEE, D MMMM YYYY'),
    { year: 2026, month: 10, day: 16 }
  );
  assert.deepEqual(
    parseGregorian('friday, 16 october 2026', 'EEEE, D MMMM YYYY'),
    { year: 2026, month: 10, day: 16 }
  );
});

test('parseEthiopian supports localized month and weekday names across en, am, ti, om', () => {
  assert.deepEqual(
    parseEthiopian('8 Tahsas 2019', 'D MMMM YYYY', { lang: 'en' }),
    { year: 2019, month: 4, day: 8 }
  );
  assert.deepEqual(
    parseEthiopian('8 tahsas 2019', 'D MMMM YYYY', { lang: 'en' }),
    { year: 2019, month: 4, day: 8 }
  );
  assert.deepEqual(
    parseEthiopian('8 TAHSAS 2019', 'D MMMM YYYY', { lang: 'en' }),
    { year: 2019, month: 4, day: 8 }
  );
  assert.deepEqual(
    parseEthiopian('ሐሙስ፣ 8 ታኅሣሥ 2019 ዓ.ም.', 'EEEE፣ D MMMM YYYY ዓ.ም.', { lang: 'am' }),
    { year: 2019, month: 4, day: 8 }
  );
  assert.deepEqual(
    parseEthiopian('ሓሙስ፣ 8 ታሕሳስ 2019', 'EEEE፣ D MMMM YYYY', { lang: 'ti' }),
    { year: 2019, month: 4, day: 8 }
  );
  assert.deepEqual(
    parseEthiopian('Kamisa, 8 Muddee 2019', 'EEEE, D MMMM YYYY', { lang: 'om' }),
    { year: 2019, month: 4, day: 8 }
  );

  // Afan Oromo Pagume supports curly (’), straight ('), and Unicode modifier apostrophes (ʻ, ʿ)
  const omCurly = ETHIOPIAN_MONTH_NAMES_OM[13];
  assert.deepEqual(
    parseEthiopian(`6 ${omCurly} 2015`, 'D MMMM YYYY', { lang: 'om' }),
    { year: 2015, month: 13, day: 6 }
  );
  assert.deepEqual(
    parseEthiopian("6 Qaam'ee 2015", 'D MMMM YYYY', { lang: 'om' }),
    { year: 2015, month: 13, day: 6 }
  );
  assert.deepEqual(
    parseEthiopian('6 Qaam\u02bbee 2015', 'D MMMM YYYY', { lang: 'om' }),
    { year: 2015, month: 13, day: 6 }
  );
  assert.deepEqual(
    parseEthiopian('6 Qaam\u02bfee 2015', 'D MMMM YYYY', { lang: 'om' }),
    { year: 2015, month: 13, day: 6 }
  );
  assert.deepEqual(
    parseEthiopian("6 qaam'ee 2015", 'D MMMM YYYY', { lang: 'om' }),
    { year: 2015, month: 13, day: 6 }
  );
});

test('parseEthiopian supports Ge\'ez numerals and rejects invalid Ge\'ez values', () => {
  assert.deepEqual(
    parseEthiopian('፲፯ ታኅሣሥ ፳፻፲፱', 'D MMMM YYYY', { lang: 'am', geez: true }),
    { year: 2019, month: 4, day: 17 }
  );
  assert.deepEqual(
    parseEthiopian('ቅዳሜ፣ ፲፯ ታኅሣሥ ፳፻፲፱ ዓ.ም.', 'EEEE፣ D MMMM YYYY ዓ.ም.', { lang: 'am', geez: true }),
    { year: 2019, month: 4, day: 17 }
  );
  assert.deepEqual(
    parseEthiopian('፲፯/፬/፳፻፲፱', 'DD/MM/YYYY', { geez: true }),
    { year: 2019, month: 4, day: 17 }
  );

  // Non-canonical Ge'ez numerals must fail
  assert.throws(
    () => parseEthiopian('፩/፩/፩፻', 'D/M/YYYY', { geez: true }),
    (err) => err instanceof RangeError
  );
  // Western digits must fail when geez: true
  assert.throws(
    () => parseEthiopian('17 ታኅሣሥ 2019', 'D MMMM YYYY', { lang: 'am', geez: true }),
    (err) => err instanceof RangeError
  );
  // Ge'ez digits must fail when geez is false (default)
  assert.throws(
    () => parseEthiopian('፲፯/፬/፳፻፲፱', 'DD/MM/YYYY'),
    (err) => err instanceof RangeError
  );
});

test('parseEthiopian and parseGregorian validate leap years, Pagume, and literal words', () => {
  // Pagume 5 & 6 boundaries
  assert.deepEqual(parseEthiopian('05/13/2016', 'DD/MM/YYYY'), { year: 2016, month: 13, day: 5 });
  assert.deepEqual(parseEthiopian('06/13/2015', 'DD/MM/YYYY'), { year: 2015, month: 13, day: 6 });
  assert.throws(() => parseEthiopian('06/13/2016', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('07/13/2015', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('31/01/2019', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('01/14/2019', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('00/01/2019', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('01/01/0000', 'DD/MM/YYYY'), (err) => err instanceof RangeError);

  // Gregorian leap-year boundaries
  assert.throws(() => parseGregorian('2023-02-29', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('1900-02-29', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2024-02-30', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2024-04-31', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2024-13-01', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('0000-01-01', 'YYYY-MM-DD'), (err) => err instanceof RangeError);

  // Literal words containing token letters (Day, of)
  assert.deepEqual(
    parseEthiopian('Day 1 of Meskerem 2016', 'Day D of MMMM YYYY'),
    { year: 2016, month: 1, day: 1 }
  );
  assert.deepEqual(
    parseGregorian('Day 16 of October 2026', 'Day D of MMMM YYYY'),
    { year: 2026, month: 10, day: 16 }
  );
});

test('parseEthiopian and parseGregorian reject incomplete input, extra chars, and bad weekdays', () => {
  assert.throws(() => parseEthiopian('01/01/201', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('1/01/2019', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('01/01/2019 ', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian(' 01/01/2019', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('01/01/20191', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('01-01-2019', 'DD/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('2019-01', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('201902069', 'YYYYMMDD'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('2019020', 'YYYYMMDD'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('8 Unknown 2019', 'D MMMM YYYY'), (err) => err instanceof RangeError);

  assert.throws(() => parseGregorian('2026-10-16 extra', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2026/10/16', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2026-1-5', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('16 NotAMonth 2026', 'D MMMM YYYY'), (err) => err instanceof RangeError);

  // Mismatched weekday
  assert.throws(
    () => parseEthiopian('Monday, 8 Tahsas 2019', 'EEEE, D MMMM YYYY'),
    (err) => err instanceof RangeError && err.message.includes('Weekday mismatch')
  );
  assert.throws(
    () => parseGregorian('Monday, 16 October 2026', 'EEEE, D MMMM YYYY'),
    (err) => err instanceof RangeError && err.message.includes('Weekday mismatch')
  );

  // Conflicting duplicate tokens & missing required tokens
  assert.throws(() => parseEthiopian('01/02/2019', 'MM/MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('01/2019', 'MM/YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('2019', 'YYYY'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('', ''), (err) => err instanceof RangeError);

  // Argument type errors
  assert.throws(() => parseEthiopian(123, 'YYYY-MM-DD'), (err) => err instanceof TypeError);
  assert.throws(() => parseEthiopian('2019-01-01', 123), (err) => err instanceof TypeError);
  assert.throws(() => parseEthiopian('2019-01-01', 'YYYY-MM-DD', null), (err) => err instanceof TypeError);
  assert.throws(() => parseEthiopian('2019-01-01', 'YYYY-MM-DD', { geez: 'yes' }), (err) => err instanceof TypeError);
  assert.throws(() => parseEthiopian('2019-01-01', 'YYYY-MM-DD', { lang: 'fr' }), (err) => err instanceof RangeError);

  assert.throws(() => parseGregorian(null, 'YYYY-MM-DD'), (err) => err instanceof TypeError);
  assert.throws(() => parseGregorian('2026-10-16', 'YYYY-MM-DD', { lang: 'am' }), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2026-10-16', 'YYYY-MM-DD', { lang: 123 }), (err) => err instanceof TypeError);
});

test('formatEthiopian and parseEthiopian round-trip across all locales and 13 months', () => {
  const sampleDates = [
    { year: 2015, month: 13, day: 6 },
    { year: 2016, month: 1, day: 1 },
    { year: 2016, month: 13, day: 5 },
    { year: 2019, month: 4, day: 8 },
  ];

  const patterns = ['YYYY-MM-DD', 'DD/MM/YYYY', 'D MMMM YYYY', 'MMMM D, YYYY', 'EEEE, D MMMM YYYY'];

  for (const lang of SUPPORTED_LOCALES) {
    for (const date of sampleDates) {
      for (const pattern of patterns) {
        const formatted = formatEthiopian(date, { lang, pattern });
        assert.deepEqual(
          parseEthiopian(formatted, pattern, { lang }),
          date,
          `Round-trip failed for lang=${lang}, pattern=${pattern}, formatted=${formatted}`
        );
      }

      const formattedGeez = formatEthiopian(date, { lang, pattern: 'D MMMM YYYY', geez: true });
      assert.deepEqual(
        parseEthiopian(formattedGeez, 'D MMMM YYYY', { lang, geez: true }),
        date
      );
    }

    // All 13 months in a leap year
    for (let m = 1; m <= 13; m++) {
      const d = getEthiopianDaysInMonth(2015, m);
      const target = { year: 2015, month: m, day: d };
      const text = formatEthiopian(target, { lang, pattern: 'D MMMM YYYY' });
      assert.deepEqual(parseEthiopian(text, 'D MMMM YYYY', { lang }), target);
    }
  }

  // Gregorian formatDate <-> parseGregorian round-trip
  const gDate = { year: 2026, month: 10, day: 16 };
  assert.deepEqual(parseGregorian(formatDate(gDate, 'YYYY-MM-DD'), 'YYYY-MM-DD'), gDate);
  assert.deepEqual(parseGregorian(formatDate(gDate, 'DD/MM/YYYY'), 'DD/MM/YYYY'), gDate);

  // Existing parseDateInput behavior remains intact
  assert.deepEqual(parseDateInput('2026-10-16'), { year: 2026, month: 10, day: 16 });
  assert.deepEqual(parseDateInput('2026-1-5'), { year: 2026, month: 1, day: 5 });
});

test('parseGregorian supports ISO 8601 expanded +YYYYYY-MM-DD years up to +010007-11-10', () => {
  assert.deepEqual(
    parseGregorian('+002026-10-16', '+YYYYYY-MM-DD'),
    { year: 2026, month: 10, day: 16 }
  );
  assert.deepEqual(
    parseGregorian('+010000-01-01', '+YYYYYY-MM-DD'),
    { year: 10000, month: 1, day: 1 }
  );
  assert.deepEqual(
    parseGregorian('+010000-02-29', '+YYYYYY-MM-DD'),
    { year: 10000, month: 2, day: 29 }
  );
  assert.deepEqual(
    parseGregorian('+010007-11-10', '+YYYYYY-MM-DD'),
    { year: 10007, month: 11, day: 10 }
  );

  // Reject invalid expanded dates and missing '+' sign
  assert.throws(() => parseGregorian('+010001-02-29', '+YYYYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('+010007-11-11', '+YYYYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('+010008-01-01', '+YYYYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('+000000-01-01', '+YYYYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('010007-11-10', 'YYYYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('2026-10-16', '+YYYYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseGregorian('+010007-11-10', 'YYYY-MM-DD'), (err) => err instanceof RangeError);
  assert.throws(() => parseEthiopian('+002019-04-08', '+YYYYYY-MM-DD'), (err) => err instanceof RangeError);
});
