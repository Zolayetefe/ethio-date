import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const tscBin = path.resolve('node_modules/typescript/bin/tsc');

function runTscCheck(moduleKind, entryRelPath, sourceCode) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ethio-date-ts-'));
  try {
    const isCjs = entryRelPath.endsWith('.d.cts');
    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({ name: 'ts-consumer-check', type: isCjs ? 'commonjs' : 'module' })
    );

    const resolvedDecl = path.resolve(entryRelPath).replace(/\\/g, '/');
    fs.writeFileSync(
      path.join(tmpDir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: moduleKind,
          moduleResolution: 'NodeNext',
          strict: true,
          exactOptionalPropertyTypes: true,
          noUncheckedIndexedAccess: true,
          noEmit: true,
          baseUrl: '.',
          paths: {
            'ethio-date': [resolvedDecl],
          },
        },
        include: ['consumer.ts'],
      })
    );

    fs.writeFileSync(path.join(tmpDir, 'consumer.ts'), sourceCode);
    execFileSync(process.execPath, [tscBin, '--project', path.join(tmpDir, 'tsconfig.json')], {
      stdio: 'pipe',
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const consumerFixture = `
import {
  toEthiopian,
  toGregorian,
  toEthiopianFromJSDate,
  toEthiopianBatch,
  toGregorianBatch,
  nowEthiopian,
  nowGregorian,
  formatDate,
  formatEthiopian,
  formatEthiopianText,
  formatGregorianText,
  getEthiopianMonthName,
  getEthiopianWeekday,
  getEthiopianWeekdayName,
  toGeezNumerals,
  fromGeezNumerals,
  isValidEthiopianDate,
  isValidGregorianDate,
  isEthiopianLeapYear,
  isGregorianLeapYear,
  getEthiopianDaysInMonth,
  getGregorianDaysInMonth,
  parseEthiopian,
  parseGregorian,
  toGregorianISO,
  toJSDate,
  addDays,
  addMonths,
  addYears,
  diffDays,
  compareDates,
  isBefore,
  isAfter,
  isSameDay,
  isWithinRange,
  getDaysInRange,
  getMonthInfo,
  ETHIOPIAN_LOCALES,
  SUPPORTED_LOCALES,
  getEthiopianLocale,
  type CalendarDate,
  type CalendarOptions,
  type CalendarSystem,
  type ComparisonResult,
  type DateInput,
  type EthiopianDate,
  type EthiopianDateStyle,
  type EthiopianLocaleData,
  type EthiopianMonth,
  type FormatEthiopianOptions,
  type GregorianDate,
  type JSDateOptions,
  type MonthInfo,
  type ParseEthiopianOptions,
  type ParseGregorianOptions,
  type RangeOptions,
  type SupportedLocale,
  type Weekday,
} from 'ethio-date';

const input: DateInput = '2026-10-16';
const eth: EthiopianDate = toEthiopian(input);
const greg: GregorianDate = toGregorian(eth.year, eth.month, eth.day);
const nowEth: EthiopianDate = nowEthiopian({ timeZone: 'Africa/Addis_Ababa' });
const nowGreg: GregorianDate = nowGregorian();
const fromJs: EthiopianDate = toEthiopianFromJSDate(new Date());
const batchEth: EthiopianDate[] = toEthiopianBatch([input, greg, [2026, 10, 16]]);
const batchGreg: GregorianDate[] = toGregorianBatch([eth]);

const style: EthiopianDateStyle = 'full';
const lang: SupportedLocale = 'am';
const opts: FormatEthiopianOptions = { lang, style, geez: true };
const formatted1: string = formatEthiopian(nowEth, opts);
const formatted2: string = formatEthiopian(2019, 4, 17, 'D MMMM YYYY');
const formatted3: string = formatDate(nowEth, 'YYYY-MM-DD');
const formatted4: string = formatEthiopianText(nowEth, { lang: 'ti' });
const formatted5: string = formatGregorianText(nowGreg);

const m: EthiopianMonth = 4;
const monthName: string = getEthiopianMonthName(m, { lang: 'om' });
const wd: Weekday = getEthiopianWeekday(nowEth);
const wdName: string = getEthiopianWeekdayName(wd, { lang });
const wdName2: string = getEthiopianWeekdayName(2019, 4, 17, { lang: 'ti' });

const geez: string = toGeezNumerals(2019);
const parsed: number = fromGeezNumerals(geez);

const validE: boolean = isValidEthiopianDate(2015, 13, 6);
const validG: boolean = isValidGregorianDate(2024, 2, 29);
const leapE: boolean = isEthiopianLeapYear(2015);
const leapG: boolean = isGregorianLeapYear(2024);
const daysE: number = getEthiopianDaysInMonth(2015, 13);
const daysG: number = getGregorianDaysInMonth(2024, 2);

const localeData: EthiopianLocaleData = getEthiopianLocale('am');
const localesCount: number = SUPPORTED_LOCALES.length;
const amEra: string | undefined = ETHIOPIAN_LOCALES.am.labels.era;

const jsOpts: JSDateOptions = { timeZone: 'UTC' };
const parseEthOpts: ParseEthiopianOptions = { lang: 'am', geez: true };
const parseGregOpts: ParseGregorianOptions = { lang: 'en' };
const parsedEth: EthiopianDate = parseEthiopian('፲፯ ታኅሣሥ ፳፻፲፱', 'D MMMM YYYY', parseEthOpts);
const parsedGreg: GregorianDate = parseGregorian('2026-10-16', 'YYYY-MM-DD', parseGregOpts);
const gregIso: string = toGregorianISO(parsedEth);
const jsDate: Date = toJSDate(parsedEth);
const calSys: CalendarSystem = 'ethiopian';
const calOpts: CalendarOptions = { calendar: calSys };
const nextDay: CalendarDate = addDays(parsedEth, 10, calOpts);
const nextMonth: CalendarDate = addMonths(parsedEth, 1, calOpts);
const nextYear: CalendarDate = addYears(parsedEth, 1, calOpts);
const deltaDays: number = diffDays(parsedEth, nextDay, calOpts);
const cmpRes: ComparisonResult = compareDates(parsedEth, nextDay, calOpts);
const beforeFlag: boolean = isBefore(parsedEth, nextDay, calOpts);
const afterFlag: boolean = isAfter(nextDay, parsedEth, calOpts);
const sameFlag: boolean = isSameDay(parsedEth, parsedEth, calOpts);
const rangeOpts: RangeOptions = { calendar: calSys, inclusiveStart: true, inclusiveEnd: false };
const inRange: boolean = isWithinRange(parsedEth, parsedEth, nextDay, rangeOpts);
const rangeCount: number = getDaysInRange(parsedEth, nextDay, rangeOpts);
const monthInfo: MonthInfo = getMonthInfo(2015, 13, calOpts);
const cal: CalendarDate = fromJs;

void [
  batchEth, batchGreg, formatted1, formatted2, formatted3, formatted4, formatted5,
  monthName, wdName, wdName2, parsed, validE, validG, leapE, leapG, daysE, daysG,
  localeData, localesCount, amEra, jsOpts, parsedEth, parsedGreg, gregIso, jsDate,
  nextMonth, nextYear, deltaDays, cmpRes, beforeFlag, afterFlag, sameFlag, inRange,
  rangeCount, monthInfo, cal,
];
`;

test('TypeScript strict NodeNext consumer compiles against ESM dist/index.d.ts', () => {
  assert.doesNotThrow(() => runTscCheck('NodeNext', 'dist/index.d.ts', consumerFixture));
});

test('TypeScript strict NodeNext consumer compiles against CommonJS dist/index.d.cts', () => {
  assert.doesNotThrow(() => runTscCheck('NodeNext', 'dist/index.d.cts', consumerFixture));
});
