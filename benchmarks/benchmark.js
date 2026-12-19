import {
  toEthiopian,
  toGregorian,
  toEthiopianBatch,
  toGregorianBatch,
  isValidEthiopianDate,
  isValidGregorianDate,
  formatDate,
  parseEthiopian,
  parseGregorian,
  toGregorianISO,
  toJSDate,
  addDays,
  addMonths,
  addYears,
  diffDays,
  compareDates,
  isWithinRange,
  getDaysInRange,
  getMonthInfo,
} from '../dist/index.js';

const ITERATIONS = 1_000_000;
const WARMUP = 50_000;

console.log('========================================================================');
console.log('                    ETHIO-DATE PERFORMANCE BENCHMARKS                  ');
console.log('========================================================================');
console.log(`Runtime: Node.js ${process.version} (${process.arch}-${process.platform})`);
console.log(`Iterations: ${ITERATIONS.toLocaleString()} per benchmark (Warmup: ${WARMUP.toLocaleString()})`);
console.log('------------------------------------------------------------------------\n');

const testGregorianDates = [
  { year: 2026, month: 10, day: 16 },
  { year: 2024, month: 1, day: 1 },
  { year: 2024, month: 2, day: 29 },
  { year: 2024, month: 9, day: 11 },
  { year: 2023, month: 9, day: 11 },
  { year: 2023, month: 9, day: 12 },
  { year: 2000, month: 2, day: 29 },
  { year: 1991, month: 5, day: 28 },
];

const testEthiopianDates = [
  { year: 2019, month: 2, day: 6 },
  { year: 2016, month: 4, day: 22 },
  { year: 2016, month: 6, day: 21 },
  { year: 2017, month: 1, day: 1 },
  { year: 2015, month: 13, day: 6 },
  { year: 2016, month: 1, day: 1 },
  { year: 1992, month: 6, day: 21 },
  { year: 1983, month: 9, day: 20 },
];

const testGregorianStrings = testGregorianDates.map(d => formatDate(d));
const testEthiopianStrings = testEthiopianDates.map(d => formatDate(d));

function runBenchmark(name, fn, iters = ITERATIONS, warmup = WARMUP) {
  // Warmup
  for (let i = 0; i < warmup; i++) {
    fn(i % testGregorianDates.length);
  }

  // Force garbage collection if flag available
  if (global.gc) global.gc();

  const start = performance.now();
  for (let i = 0; i < iters; i++) {
    fn(i % testGregorianDates.length);
  }
  const totalMs = performance.now() - start;
  const opsPerSec = Math.round((iters / totalMs) * 1000);
  const nsPerOp = ((totalMs * 1_000_000) / iters).toFixed(2);

  console.log(
    `${name.padEnd(46)}: ${(opsPerSec.toLocaleString()).padStart(14)} ops/sec  (${nsPerOp.padStart(7)} ns/op, ${totalMs.toFixed(1)} ms)`
  );

  return { name, opsPerSec, nsPerOp: Number(nsPerOp), totalMs };
}

console.log('--- 1. Gregorian -> Ethiopian Conversions ---');
runBenchmark('toEthiopian(y, m, d) [Positional / Fast Path]', (i) => {
  const d = testGregorianDates[i];
  toEthiopian(d.year, d.month, d.day);
});

runBenchmark('toEthiopian({ year, month, day }) [Object Input]', (i) => {
  const d = testGregorianDates[i];
  toEthiopian(d);
});

runBenchmark('toEthiopian("YYYY-MM-DD") [String Parsing + Conv]', (i) => {
  const s = testGregorianStrings[i];
  toEthiopian(s);
});

console.log('\n--- 2. Ethiopian -> Gregorian Conversions ---');
runBenchmark('toGregorian(y, m, d) [Positional / Fast Path]', (i) => {
  const d = testEthiopianDates[i];
  toGregorian(d.year, d.month, d.day);
});

runBenchmark('toGregorian({ year, month, day }) [Object Input]', (i) => {
  const d = testEthiopianDates[i];
  toGregorian(d);
});

runBenchmark('toGregorian("YYYY-MM-DD") [String Parsing + Conv]', (i) => {
  const s = testEthiopianStrings[i];
  toGregorian(s);
});

console.log('\n--- 3. Validation Performance ---');
runBenchmark('isValidGregorianDate(y, m, d)', (i) => {
  const d = testGregorianDates[i];
  isValidGregorianDate(d.year, d.month, d.day);
});

runBenchmark('isValidEthiopianDate(y, m, d)', (i) => {
  const d = testEthiopianDates[i];
  isValidEthiopianDate(d.year, d.month, d.day);
});

console.log('\n--- 4. Batch Conversions (Pre-allocated buffer) ---');
const batchSize = 10_000;
const largeBatchG = new Array(batchSize);
for (let i = 0; i < batchSize; i++) {
  largeBatchG[i] = testGregorianDates[i % testGregorianDates.length];
}

const largeBatchE = new Array(batchSize);
for (let i = 0; i < batchSize; i++) {
  largeBatchE[i] = testEthiopianDates[i % testEthiopianDates.length];
}

runBenchmark(`toEthiopianBatch (${batchSize.toLocaleString()} items per call)`, () => {
  toEthiopianBatch(largeBatchG);
}, 200, 10);

runBenchmark(`toGregorianBatch (${batchSize.toLocaleString()} items per call)`, () => {
  toGregorianBatch(largeBatchE);
}, 200, 10);

console.log('\n--- 5. String Formatting ---');
runBenchmark('formatDate({ year, month, day })', (i) => {
  const d = testGregorianDates[i];
  formatDate(d);
});

console.log('\n--- 6. v1.2 Utilities (Parsing, Interop, Arithmetic, Ranges, Month Info) ---');
const ethOpts = { calendar: 'ethiopian' };
const gregOpts = { calendar: 'gregorian' };
const rangeStart = { year: 2015, month: 1, day: 1 };
const rangeEnd = { year: 2020, month: 1, day: 1 };

runBenchmark('parseEthiopian("YYYY-MM-DD")', (i) => {
  parseEthiopian(testEthiopianStrings[i], 'YYYY-MM-DD');
}, 200_000);

runBenchmark('parseGregorian("YYYY-MM-DD")', (i) => {
  parseGregorian(testGregorianStrings[i], 'YYYY-MM-DD');
}, 200_000);

runBenchmark('toGregorianISO(ethDate)', (i) => {
  toGregorianISO(testEthiopianDates[i]);
});

runBenchmark('toJSDate(ethDate)', (i) => {
  toJSDate(testEthiopianDates[i]);
});

runBenchmark('addDays(ethDate, 30)', (i) => {
  addDays(testEthiopianDates[i], 30, ethOpts);
});

runBenchmark('addMonths(ethDate, 2)', (i) => {
  addMonths(testEthiopianDates[i], 2, ethOpts);
});

runBenchmark('addYears(ethDate, 1)', (i) => {
  addYears(testEthiopianDates[i], 1, ethOpts);
});

runBenchmark('diffDays(start, end, greg)', (i) => {
  diffDays(testGregorianDates[i], testGregorianDates[(i + 1) % testGregorianDates.length], gregOpts);
});

runBenchmark('compareDates(a, b, eth)', (i) => {
  compareDates(testEthiopianDates[i], testEthiopianDates[(i + 1) % testEthiopianDates.length], ethOpts);
});

runBenchmark('isWithinRange(d, start, end, eth)', (i) => {
  isWithinRange(testEthiopianDates[i], rangeStart, rangeEnd, ethOpts);
});

runBenchmark('getDaysInRange(start, end, eth)', () => {
  getDaysInRange(rangeStart, rangeEnd, ethOpts);
});

runBenchmark('getMonthInfo(year, month, eth)', (i) => {
  const d = testEthiopianDates[i];
  getMonthInfo(d.year, d.month, ethOpts);
});

console.log('\n========================================================================');
console.log('                          BENCHMARKS COMPLETE                           ');
console.log('========================================================================');
