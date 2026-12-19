import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  addMonths,
  addYears,
  diffDays,
  compareDates,
  isSameDay,
  isWithinRange,
  getDaysInRange,
  getMonthInfo,
  parseEthiopian,
  formatEthiopian,
  toEthiopian,
  toGregorian,
  toGregorianISO,
  toJSDate,
  toEthiopianFromJSDate,
} from '../dist/index.js';

const ETH = { calendar: 'ethiopian' };
const GREG = { calendar: 'gregorian' };

test('Real-world: Loan repayment schedules across Ethiopian New Year and Pagume', () => {
  const disbursed = parseEthiopian('2015-12-15', 'YYYY-MM-DD');
  const due30 = addDays(disbursed, 30, ETH);
  const due90 = addDays(disbursed, 90, ETH);

  // 2015 is a leap year (Pagume has 6 days):
  // 15 days left in Nehase + 6 days in Pagume + 9 days in Meskerem 2016 = 30 days
  assert.deepEqual(due30, { year: 2016, month: 1, day: 9 });
  assert.equal(diffDays(disbursed, due30, ETH), 30);
  assert.equal(diffDays(disbursed, due90, ETH), 90);
  assert.equal(diffDays(toGregorian(disbursed), toGregorian(due90), GREG), 90);
  assert.equal(getDaysInRange(disbursed, due30, ETH), 31);
  assert.equal(toGregorianISO(due30), toGregorianISO(toEthiopian(toGregorian(due30))));
});

test('Real-world: Monthly billing periods with month-end clamping', () => {
  // Gregorian subscription starting Jan 31, 2024 (leap year)
  const startG = { year: 2024, month: 1, day: 31 };
  const billFeb = addMonths(startG, 1, GREG);
  const billMar = addMonths(startG, 2, GREG);
  const billApr = addMonths(startG, 3, GREG);

  assert.deepEqual(billFeb, { year: 2024, month: 2, day: 29 });
  assert.deepEqual(billMar, { year: 2024, month: 3, day: 31 });
  assert.deepEqual(billApr, { year: 2024, month: 4, day: 30 });

  // Ethiopian subscription anchored on Nehase 30 (common year 2016)
  const startE = { year: 2016, month: 12, day: 30 };
  const billPagume = addMonths(startE, 1, ETH);
  const billNextYear = addMonths(startE, 2, ETH);
  assert.deepEqual(billPagume, { year: 2016, month: 13, day: 5 });
  assert.deepEqual(billNextYear, { year: 2017, month: 1, day: 30 });
});

test('Real-world: Annual contract renewals and document/payment expiry', () => {
  // Contract signed on Ethiopian leap day Pagume 6, 2015
  const signed = { year: 2015, month: 13, day: 6 };
  const renewal1 = addYears(signed, 1, ETH);
  const renewal4 = addYears(signed, 4, ETH);
  assert.deepEqual(renewal1, { year: 2016, month: 13, day: 5 });
  assert.deepEqual(renewal4, { year: 2019, month: 13, day: 6 });

  // Payment window: inclusive start, exclusive end [issued, expires)
  const issued = { year: 2019, month: 2, day: 1 };
  const expires = addDays(issued, 7, ETH);
  const windowOpts = { calendar: 'ethiopian', inclusiveStart: true, inclusiveEnd: false };

  assert.equal(isWithinRange(issued, issued, expires, windowOpts), true);
  assert.equal(isWithinRange(addDays(expires, -1, ETH), issued, expires, windowOpts), true);
  assert.equal(isWithinRange(expires, issued, expires, windowOpts), false);
  assert.equal(getDaysInRange(issued, expires, windowOpts), 7);

  // Document expiry check via compareDates and JS Date UTC anchor
  const docExpiry = { year: 2019, month: 13, day: 6 };
  assert.equal(compareDates(issued, docExpiry, ETH), -1);
  assert.deepEqual(toEthiopianFromJSDate(toJSDate(docExpiry), { timeZone: 'UTC' }), docExpiry);

  // Pagume month metadata for calendar rendering
  const pagumeInfo = getMonthInfo(2019, 13, ETH);
  assert.equal(pagumeInfo.daysInMonth, 6);

  // Formatting & strict parsing round-trip for invoice dates
  const printed = formatEthiopian(docExpiry, { lang: 'am', pattern: 'EEEE፣ D MMMM YYYY ዓ.ም.' });
  assert.deepEqual(
    parseEthiopian(printed, 'EEEE፣ D MMMM YYYY ዓ.ም.', { lang: 'am' }),
    docExpiry
  );
});

test('Real-world: Deterministic mathematical properties for v1.2 APIs', () => {
  const sampleEth = [
    { year: 1, month: 1, day: 1 },
    { year: 1888, month: 6, day: 23 },
    { year: 2015, month: 13, day: 6 },
    { year: 2016, month: 1, day: 1 },
    { year: 2016, month: 13, day: 5 },
    { year: 2019, month: 2, day: 6 },
    { year: 2019, month: 4, day: 8 },
  ];

  const snapshots = sampleEth.map((d) => ({ ...d }));

  for (const d of sampleEth) {
    // Adding 0 days preserves date and creates a new object
    const zero = addDays(d, 0, ETH);
    assert.deepEqual(zero, d);
    assert.notEqual(zero, d);

    // Adding N then subtracting N returns original date
    for (const n of [1, 7, 30, 365, 1461]) {
      assert.deepEqual(addDays(addDays(d, n, ETH), -n, ETH), d);
    }

    // Parse/format round-trip preserves valid dates
    assert.deepEqual(
      parseEthiopian(formatEthiopian(d, 'DD/MM/YYYY'), 'DD/MM/YYYY'),
      d
    );

    // Conversion round-trip within shared bidirectional range
    assert.deepEqual(toEthiopian(toGregorian(d)), d);
  }

  for (const a of sampleEth) {
    for (const b of sampleEth) {
      const dAB = diffDays(a, b, ETH);
      const dBA = diffDays(b, a, ETH);
      assert.ok(dAB === -dBA);
      assert.equal(isSameDay(a, b, ETH), dAB === 0);
      assert.equal(compareDates(a, b, ETH), dAB === 0 ? 0 : dAB > 0 ? -1 : 1);
    }
  }

  // Zero mutation across all operations
  assert.deepEqual(sampleEth, snapshots);
});
