import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toGeezNumerals,
  fromGeezNumerals,
  formatEthiopian,
} from '../dist/index.js';

test('toGeezNumerals converts reference values accurately', () => {
  const cases = [
    [1, '፩'],
    [2, '፪'],
    [3, '፫'],
    [9, '፱'],
    [10, '፲'],
    [17, '፲፯'],
    [20, '፳'],
    [30, '፴'],
    [99, '፺፱'],
    [100, '፻'],
    [101, '፻፩'],
    [117, '፻፲፯'],
    [200, '፪፻'],
    [1000, '፲፻'],
    [1888, '፲፰፻፹፰'],
    [1999, '፲፱፻፺፱'],
    [2000, '፳፻'],
    [2015, '፳፻፲፭'],
    [2016, '፳፻፲፮'],
    [2019, '፳፻፲፱'],
    [9999, '፺፱፻፺፱'],
    [10000, '፼'],
    [10001, '፼፩'],
    [10100, '፼፻'],
    [11111, '፼፲፩፻፲፩'],
    [20000, '፪፼'],
    [100000, '፲፼'],
    [1000000, '፻፼'],
    [100000000, '፼፼'],
  ];

  for (const [num, geez] of cases) {
    assert.equal(toGeezNumerals(num), geez, `toGeezNumerals(${num})`);
    assert.equal(fromGeezNumerals(geez), num, `fromGeezNumerals(${geez})`);
  }
});

test('toGeezNumerals and fromGeezNumerals round-trip across all calendar years (1..9999)', () => {
  for (let n = 1; n <= 9999; n++) {
    const geez = toGeezNumerals(n);
    assert.equal(fromGeezNumerals(geez), n);
  }
  assert.equal(fromGeezNumerals('  ፳፻፲፱  '), 2019);
});

test('formatEthiopian supports optional Ge\'ez numerals without changing default behavior', () => {
  const date = { year: 2019, month: 4, day: 17 }; // Saturday, 17 Tahsas 2019

  // Default remains Western Arabic numerals
  assert.equal(formatEthiopian(date), '17 Tahsas 2019');
  assert.equal(formatEthiopian(date, { lang: 'am' }), '17 ታኅሣሥ 2019');

  // Optional Ge'ez numerals
  assert.equal(
    formatEthiopian(date, { lang: 'am', geez: true }),
    '፲፯ ታኅሣሥ ፳፻፲፱'
  );
  assert.equal(
    formatEthiopian(date, { style: 'full', lang: 'am', geez: true }),
    'ቅዳሜ፣ ፲፯ ታኅሣሥ ፳፻፲፱ ዓ.ም.'
  );
  assert.equal(
    formatEthiopian(date, { style: 'short', geez: true }),
    '፲፯/፬/፳፻፲፱'
  );

  assert.throws(
    () => formatEthiopian(date, { geez: 'true' }),
    (err) => err instanceof TypeError
  );
});

test('toGeezNumerals and fromGeezNumerals reject zero and invalid inputs explicitly', () => {
  // Zero and non-positive integers
  assert.throws(
    () => toGeezNumerals(0),
    (err) => err instanceof RangeError && err.message.includes('zero')
  );
  assert.throws(() => toGeezNumerals(-1), (err) => err instanceof RangeError);
  assert.throws(() => toGeezNumerals(-2019), (err) => err instanceof RangeError);

  // Non-integers and non-numbers
  assert.throws(() => toGeezNumerals(1.5), (err) => err instanceof TypeError);
  assert.throws(() => toGeezNumerals(NaN), (err) => err instanceof TypeError);
  assert.throws(() => toGeezNumerals(Infinity), (err) => err instanceof TypeError);
  assert.throws(() => toGeezNumerals('10'), (err) => err instanceof TypeError);
  assert.throws(() => toGeezNumerals(null), (err) => err instanceof TypeError);
  assert.throws(
    () => toGeezNumerals(Number.MAX_SAFE_INTEGER + 1),
    (err) => err instanceof RangeError
  );

  // Invalid fromGeezNumerals inputs
  assert.throws(() => fromGeezNumerals(123), (err) => err instanceof TypeError);
  assert.throws(() => fromGeezNumerals(null), (err) => err instanceof TypeError);
  assert.throws(() => fromGeezNumerals(''), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('   '), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('0'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('2019'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('abc'), (err) => err instanceof RangeError);

  // Malformed or non-canonical Ge'ez sequences
  assert.throws(() => fromGeezNumerals('፩፲'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('፩፩'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('፲፳'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('፻፻'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('፩፻'), (err) => err instanceof RangeError);
  assert.throws(() => fromGeezNumerals('፩፼'), (err) => err instanceof RangeError);
});
