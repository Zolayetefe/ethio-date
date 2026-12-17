# ethio-date

> Zero-dependency, $O(1)$ Ethiopian ↔ Gregorian calendar converter, formatter, localization library (`en`, `am`, `ti`, `om`), and Ge'ez numeral utility with full TypeScript support.

[![CI](https://github.com/Zolayetefe/ethio-date/actions/workflows/ci.yml/badge.svg)](https://github.com/Zolayetefe/ethio-date/actions)
[![npm version](https://img.shields.io/npm/v/ethio-date?color=blue)](https://www.npmjs.com/package/ethio-date)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![TypeScript](https://img.shields.io/badge/types-TypeScript-blue.svg)](src/types.ts)
[![Live Playground](https://img.shields.io/badge/playground-live_demo-0f6b47.svg)](https://zolayetefe.github.io/ethio-date/playground/)

---

## Table of Contents

- [Why `ethio-date`?](#why-ethio-date)
- [Key Features](#key-features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Interactive Playground](#interactive-playground)
- [Gregorian to Ethiopian Conversion](#gregorian-to-ethiopian-conversion)
- [Ethiopian to Gregorian Conversion](#ethiopian-to-gregorian-conversion)
- [Getting Today's Ethiopian Date](#getting-todays-ethiopian-date)
- [Date Formatting](#date-formatting)
- [Localization (`en`, `am`, `ti`, `om`)](#localization-en-am-ti-om)
- [Ge'ez Numerals](#geez-numerals)
- [API Reference](#api-reference)
- [Error Handling](#error-handling)
- [Supported Environments](#supported-environments)
- [TypeScript Usage](#typescript-usage)
- [Performance & Supported Range](#performance--supported-range)
- [Contributing](#contributing)
- [License](#license)

---

## Why `ethio-date`?

Many JavaScript Ethiopian calendar snippets rely on loop-based year/month counting or `Date` mutations that silently shift dates across timezones or accept invalid Pagume days. `ethio-date` is built for production use:

| Capability | Typical Ad-Hoc Helpers | `ethio-date` v1.1 |
| :--- | :--- | :--- |
| Conversion Complexity | $O(\text{year})$ loops | **$O(1)$ JDN arithmetic** (~25M ops/sec) |
| Invalid Dates (e.g. Pagume 6 in common year) | Silent rollover / corrupt output | **Explicit `TypeError` / `RangeError`** |
| Pre-Epoch Dates (`< 8-08-27` CE) | Negative / broken months | **Explicit `RangeError`** |
| Timezone Safety | Depends on host `Date` offset | **Calendar-date parsing + explicit IANA `timeZone`** |
| Localization | English or Amharic only | **`en`, `am`, `ti`, `om` registry** (separated from math) |
| Ge'ez Numerals | Not included or forced | **Bidirectional (`toGeezNumerals` / `fromGeezNumerals`), opt-in** |
| Distribution | CJS-only or untyped | **Dual ESM + CJS with `.d.ts` & `.d.cts`** |
| Dependencies | Moment / Intl polyfills | **Zero runtime dependencies (`{}`)** |

---

## Key Features

- **Exact $O(1)$ Calendar Math**: Julian Day Number arithmetic verified across all 3,649,264 consecutive days from August 27, 8 CE to December 31, 9999 CE.
- **Strict Validation**: Handles 5-day and 6-day Pagume leap years (`(year + 1) % 4 === 0`), Gregorian century rules, and pre-epoch boundaries.
- **Timezone-Aware `nowEthiopian()` & `nowGregorian()`**: Get today's date in `'UTC'` (default) or any IANA timezone such as `'Africa/Addis_Ababa'` without mutating global `Date`.
- **Rich Formatting**: `formatEthiopian()` supports preset styles (`short`, `medium`, `long`, `full`), single-pass custom token patterns (`YYYY`, `MMMM`, `MM`, `M`, `DD`, `D`, `EEEE`), and optional Ge'ez numerals.
- **Multi-Locale Support**: Centralized localization tables for English (`en`), Amharic (`am`), Tigrinya (`ti`), and Afan Oromo (`om`), including weekdays (`getEthiopianWeekdayName`) and months (`getEthiopianMonthName`).
- **Bidirectional Ge'ez Numerals**: Convert integers to Ethiopic numerals (`toGeezNumerals`) and parse canonical Ge'ez numerals back (`fromGeezNumerals`).
- **Tree-Shakeable & Zero Dependencies**: Pure TypeScript compiled to dual ESM/CJS (`"sideEffects": false`).

---

## Installation

```bash
npm install ethio-date
# or
pnpm add ethio-date
# or
yarn add ethio-date
# or
bun add ethio-date
```

---

## Quick Start

```typescript
import {
  toEthiopian,
  toGregorian,
  nowEthiopian,
  formatEthiopian,
  toGeezNumerals,
} from 'ethio-date';

const eth = toEthiopian('2026-10-16');
// => { year: 2019, month: 2, day: 6 }

const greg = toGregorian(eth);
// => { year: 2026, month: 10, day: 16 }

const today = nowEthiopian({ timeZone: 'Africa/Addis_Ababa' });
console.log(formatEthiopian(today, { lang: 'am', style: 'full' }));
// e.g. "ሐሙስ፣ 8 ታኅሣሥ 2019 ዓ.ም."

console.log(toGeezNumerals(2019));
// => "፳፻፲፱"
```

---

## Interactive Playground

Try `ethio-date` directly in your browser (Gregorian ↔ Ethiopian conversion, live `nowEthiopian()` with timezone selection, `en`/`am`/`ti`/`om` locales, formatting presets, and Ge'ez numerals):

👉 **[Open the Live Interactive Playground](https://zolayetefe.github.io/ethio-date/playground/)**

See [playground/README.md](playground/README.md) to run it locally.

---

## Gregorian to Ethiopian Conversion

`toEthiopian` accepts ISO date strings (`"YYYY-MM-DD"`), `{ year, month, day }` objects, `[year, month, day]` tuples, or positional `(year, month, day)` numbers:

```typescript
import { toEthiopian, toEthiopianFromJSDate, toEthiopianBatch } from 'ethio-date';

toEthiopian('2026-10-16');                        // { year: 2019, month: 2, day: 6 }
toEthiopian({ year: 2026, month: 10, day: 16 });  // { year: 2019, month: 2, day: 6 }
toEthiopian([2026, 10, 16]);                      // { year: 2019, month: 2, day: 6 }
toEthiopian(2026, 10, 16);                        // { year: 2019, month: 2, day: 6 } (fastest)

// From a JavaScript Date instant with explicit timezone
const instant = new Date('2026-10-15T23:30:00.000Z');
toEthiopianFromJSDate(instant);                                       // { year: 2019, month: 2, day: 5 } (UTC)
toEthiopianFromJSDate(instant, { timeZone: 'Africa/Addis_Ababa' });   // { year: 2019, month: 2, day: 6 } (EAT)

// High-throughput batch conversion
toEthiopianBatch(['2024-01-01', '2024-09-11']);
```

---

## Ethiopian to Gregorian Conversion

`toGregorian` accepts the same four input shapes and validates Ethiopian month lengths (30 days for months 1–12; 5 or 6 days for Pagume):

```typescript
import { toGregorian, toGregorianBatch } from 'ethio-date';

toGregorian('2019-02-06');                       // { year: 2026, month: 10, day: 16 }
toGregorian({ year: 2019, month: 2, day: 6 });   // { year: 2026, month: 10, day: 16 }
toGregorian([2019, 2, 6]);                       // { year: 2026, month: 10, day: 16 }
toGregorian(2019, 2, 6);                         // { year: 2026, month: 10, day: 16 }

// Ethiopian leap year Pagume 6 -> September 11, 2023
toGregorian(2015, 13, 6);                        // { year: 2023, month: 9, day: 11 }

toGregorianBatch([{ year: 2019, month: 2, day: 6 }]);
```

---

## Getting Today's Ethiopian Date

Use `nowEthiopian(options?)` and `nowGregorian(options?)` to get today's calendar date. Both default to `'UTC'` for deterministic server behavior and accept any IANA timezone:

```typescript
import { nowEthiopian, nowGregorian } from 'ethio-date';

// Deterministic UTC date
const ethUtc = nowEthiopian();
const gregUtc = nowGregorian();

// Addis Ababa (Africa/Addis_Ababa, UTC+3)
const ethAddis = nowEthiopian({ timeZone: 'Africa/Addis_Ababa' });
const gregAddis = nowGregorian({ timeZone: 'Africa/Addis_Ababa' });

// Host local timezone (explicit)
const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const ethLocal = nowEthiopian({ timeZone: localZone });
```

---

## Date Formatting

`formatEthiopian` validates the Ethiopian date and supports preset styles, custom patterns, locales, and optional Ge'ez numerals:

```typescript
import { formatEthiopian, formatDate, formatEthiopianText, formatGregorianText } from 'ethio-date';

const date = { year: 2019, month: 4, day: 17 }; // Saturday, 17 Tahsas 2019

// Default style ('medium')
formatEthiopian(date);                                  // "17 Tahsas 2019"
formatEthiopian(date, { lang: 'am' });                  // "17 ታኅሣሥ 2019"

// Preset styles: 'short' | 'medium' | 'long' | 'full'
formatEthiopian(date, { style: 'short' });              // "17/04/2019"
formatEthiopian(date, { style: 'long' });               // "Tahsas 17, 2019"
formatEthiopian(date, { style: 'long', lang: 'am' });   // "ታኅሣሥ 17 ቀን 2019 ዓ.ም."
formatEthiopian(date, { style: 'full' });               // "Saturday, 17 Tahsas 2019"
formatEthiopian(date, { style: 'full', lang: 'am' });   // "ቅዳሜ፣ 17 ታኅሣሥ 2019 ዓ.ም."

// Custom patterns (supports YYYY, MMMM, MM, M, DD, D, EEEE)
formatEthiopian('2019-04-17', 'EEEE, D MMMM YYYY');     // "Saturday, 17 Tahsas 2019"
formatEthiopian(2019, 4, 17, 'YYYY-MM-DD');             // "2019-04-17"

// Backward-compatible v1.0 helpers
formatDate(date, 'YYYY-MM-DD');                         // "2019-04-17"
formatEthiopianText({ year: 2016, month: 1, day: 1 }, { lang: 'am' }); // "መስከረም 1 ቀን 2016 ዓ.ም."
formatGregorianText({ year: 2023, month: 9, day: 12 });                // "September 12, 2023"
```

---

## Localization (`en`, `am`, `ti`, `om`)

Localization data lives in `ETHIOPIAN_LOCALES`, separate from conversion arithmetic.

```typescript
import {
  getEthiopianMonthName,
  getEthiopianWeekday,
  getEthiopianWeekdayName,
  formatEthiopian,
  ETHIOPIAN_LOCALES,
} from 'ethio-date';

// Month names (1 = Meskerem ... 13 = Pagume)
getEthiopianMonthName(4, { lang: 'en' }); // "Tahsas"
getEthiopianMonthName(4, { lang: 'am' }); // "ታኅሣሥ"
getEthiopianMonthName(4, { lang: 'ti' }); // "ታሕሳስ"
getEthiopianMonthName(4, { lang: 'om' }); // "Muddee"

// Weekday index (0 = Sunday ... 6 = Saturday) and localized names
getEthiopianWeekday(2019, 4, 17);                      // 6 (Saturday)
getEthiopianWeekdayName(2019, 4, 17, { lang: 'en' });  // "Saturday"
getEthiopianWeekdayName(2019, 4, 17, { lang: 'am' });  // "ቅዳሜ"
getEthiopianWeekdayName(2019, 4, 17, { lang: 'ti' });  // "ቀዳም"
getEthiopianWeekdayName(2019, 4, 17, { lang: 'om' });  // "Sanbata"

// Full formatting in Tigrinya and Afan Oromo
formatEthiopian(2019, 4, 8, { lang: 'ti', style: 'full' }); // "ሓሙስ፣ 8 ታሕሳስ 2019"
formatEthiopian(2019, 4, 8, { lang: 'om', style: 'full' }); // "Kamisa, 8 Muddee 2019"

// Inspect locale completeness metadata
console.log(ETHIOPIAN_LOCALES.ti.complete); // false
console.log(ETHIOPIAN_LOCALES.ti.notes);
```

> **Localization Transparency Note**:
> - `en` and `am` are marked `complete: true` (including Amharic day/era labels `ቀን` and `ዓ.ም.`).
> - `ti` (`ETHIOPIAN_LOCALES.ti.complete === false`) uses Unicode CLDR (`ti-u-ca-ethiopic`) month and weekday names; localized day/era suffix labels are intentionally omitted rather than invented.
> - `om` (`ETHIOPIAN_LOCALES.om.complete === false`) uses Unicode CLDR (`om`) weekday names and standard Afan Oromo Ethiopian calendar month order (`Fulbaana`–`Qaam’ee`); localized day/era labels are omitted and dialectal orthography variants exist.

---

## Ge'ez Numerals

Ge'ez numerals are opt-in and never forced as the default formatting output.

```typescript
import { toGeezNumerals, fromGeezNumerals, formatEthiopian } from 'ethio-date';

toGeezNumerals(1);     // "፩"
toGeezNumerals(17);    // "፲፯"
toGeezNumerals(100);   // "፻"
toGeezNumerals(2019);  // "፳፻፲፱"

fromGeezNumerals('፳፻፲፱'); // 2019

// Opt-in Ge'ez numeral date formatting
formatEthiopian({ year: 2019, month: 4, day: 17 }, { lang: 'am', geez: true });
// => "፲፯ ታኅሣሥ ፳፻፲፱"

formatEthiopian({ year: 2019, month: 4, day: 17 }, { style: 'full', lang: 'am', geez: true });
// => "ቅዳሜ፣ ፲፯ ታኅሣሥ ፳፻፲፱ ዓ.ም."
```

Note: Ge'ez numerals do not have a zero digit (`0` throws `RangeError`), and `fromGeezNumerals` requires canonical Ethiopic grouping (e.g., `"፻"` for `100`, not `"፩፻"`).

---

## API Reference

### Conversion & Current Date

| Function | Signature | Description |
| :--- | :--- | :--- |
| `toEthiopian` | `(input: DateInput \| (y, m, d)) => EthiopianDate` | Converts Gregorian date to Ethiopian date |
| `toGregorian` | `(input: DateInput \| (y, m, d)) => GregorianDate` | Converts Ethiopian date to Gregorian date |
| `toEthiopianFromJSDate` | `(date: Date, options?: JSDateOptions) => EthiopianDate` | Converts JS `Date` using explicit IANA timezone (default `'UTC'`) |
| `nowEthiopian` | `(options?: JSDateOptions) => EthiopianDate` | Returns current Ethiopian date in target timezone |
| `nowGregorian` | `(options?: JSDateOptions) => GregorianDate` | Returns current Gregorian date in target timezone |
| `toEthiopianBatch` | `(inputs: readonly DateInput[]) => EthiopianDate[]` | Batch Gregorian → Ethiopian conversion |
| `toGregorianBatch` | `(inputs: readonly DateInput[]) => GregorianDate[]` | Batch Ethiopian → Gregorian conversion |

### Formatting, Weekdays, Localization & Numerals

| Function | Signature | Description |
| :--- | :--- | :--- |
| `formatEthiopian` | `(input: DateInput \| (y, m, d), optionsOrPattern?) => string` | Formats Ethiopian date with styles, patterns, locales, and optional `geez` |
| `formatDate` | `(date: CalendarDate, pattern?: string) => string` | Formats any `CalendarDate` using numeric tokens (`YYYY`, `MM`, `M`, `DD`, `D`) |
| `formatEthiopianText` | `(date: CalendarDate, options?: EthiopianFormatOptions) => string` | Formats Ethiopian date with localized month text |
| `formatGregorianText` | `(date: CalendarDate) => string` | Formats Gregorian date with English month name |
| `getEthiopianMonthName` | `(month: EthiopianMonth \| number, options?: MonthNameOptions) => string` | Returns localized Ethiopian month name (`1`–`13`) |
| `getEthiopianWeekday` | `(input: DateInput \| (y, m, d)) => Weekday` | Returns `0` (Sunday) through `6` (Saturday) |
| `getEthiopianWeekdayName` | `(weekdayOrDate, options?: WeekdayNameOptions) => string` | Returns localized weekday name (`en`, `am`, `ti`, `om`) |
| `toGeezNumerals` | `(value: number) => string` | Converts positive safe integer (`>= 1`) to Ge'ez numerals |
| `fromGeezNumerals` | `(input: string) => number` | Parses canonical Ge'ez numeral string to positive integer |
| `getEthiopianLocale` | `(lang?: SupportedLocale \| string) => EthiopianLocaleData` | Returns centralized locale bundle |
| `resolveEthiopianLocale` | `(options?: { lang?: unknown }) => EthiopianLocaleData` | Validates and resolves locale options |

### Validation, Leap Years & JDN

| Function | Signature | Description |
| :--- | :--- | :--- |
| `isValidEthiopianDate` | `(year, month, day) => boolean` | Non-throwing Ethiopian date predicate |
| `isValidGregorianDate` | `(year, month, day) => boolean` | Non-throwing Gregorian date predicate |
| `assertValidEthiopianDate` | `(year, month, day) => void` | Throws `TypeError` / `RangeError` if invalid Ethiopian date |
| `assertValidGregorianDate` | `(year, month, day) => void` | Throws `TypeError` / `RangeError` if invalid Gregorian date |
| `isEthiopianLeapYear` | `(year: number) => boolean` | `true` when `(year + 1) % 4 === 0` (6-day Pagume) |
| `isGregorianLeapYear` | `(year: number) => boolean` | Standard Gregorian leap-year predicate |
| `getEthiopianDaysInMonth` | `(year, month) => number` | `30`, `5`, or `6` |
| `getGregorianDaysInMonth` | `(year, month) => number` | `28`, `29`, `30`, or `31` |
| `parseDateInput` | `(input: unknown) => CalendarDate` | Parses ISO string, object, or tuple into `{ year, month, day }` |
| `gregorianToJDN` / `jdnToGregorian` | `(y, m, d) => number` / `(jdn) => GregorianDate` | Low-level proleptic Gregorian JDN math |
| `ethiopianToJDN` / `jdnToEthiopian` | `(y, m, d) => number` / `(jdn) => EthiopianDate` | Low-level Ethiopian JDN math |

---

## Error Handling

`ethio-date` never silently rolls over invalid dates or fails silently:

- **`TypeError`**: Wrong input types, non-integers (`NaN`, floats, strings where numbers are expected), malformed ISO date strings, passing a JS `Date` directly to `toEthiopian`/`toGregorian` (instructs to use `toEthiopianFromJSDate`), or invalid options objects.
- **`RangeError`**: Out-of-range months/days (e.g., Pagume 6 in a common year, Feb 29 in a common year), pre-epoch Gregorian dates (`< 8-08-27`), invalid IANA timezones, unsupported locale codes, `0` or negative values in `toGeezNumerals`, or malformed/non-canonical strings in `fromGeezNumerals`.

```typescript
import { toGregorian, toGeezNumerals } from 'ethio-date';

try {
  toGregorian(2016, 13, 6); // 2016 is a common Ethiopian year
} catch (err) {
  // RangeError: Invalid day 6 for Ethiopian month 13 (Pagume) in year 2016...
}

try {
  toGeezNumerals(0);
} catch (err) {
  // RangeError: Ge'ez numerals do not represent zero (expected a positive integer >= 1).
}
```

---

## Supported Environments

- **Node.js**: `>= 18.0.0` (both ESM `import` and CommonJS `require()`)
- **Runtimes & Bundlers**: Deno, Bun, Vite, Next.js, esbuild, Rollup, webpack, and modern browsers (uses standard `Intl.DateTimeFormat` for non-UTC timezones)
- **TypeScript**: `>= 4.7` (`NodeNext`, `Bundler`, and `Node` module resolution via conditional `exports` with `dist/index.d.ts` and `dist/index.d.cts`)

---

## TypeScript Usage

```typescript
import {
  nowEthiopian,
  formatEthiopian,
  getEthiopianWeekday,
  getEthiopianWeekdayName,
  type EthiopianDate,
  type FormatEthiopianOptions,
  type SupportedLocale,
  type Weekday,
} from 'ethio-date';

const today: EthiopianDate = nowEthiopian({ timeZone: 'Africa/Addis_Ababa' });
const weekday: Weekday = getEthiopianWeekday(today);
const lang: SupportedLocale = 'am';
const options: FormatEthiopianOptions = { lang, style: 'full', geez: true };

const label: string = formatEthiopian(today, options);
const dayName: string = getEthiopianWeekdayName(weekday, { lang });
console.log(label, dayName);
```

---

## Performance & Supported Range

- **Supported Ethiopian Range**: Year `1` Meskerem `1` to Year `9999` Pagume `6`
- **Supported Gregorian Range**: August `27`, `8` CE to December `31`, `9999` CE
  *(Note: Ethiopian years `9993`–`9999` map to Gregorian years `10000`–`10007`, so `toEthiopian(toGregorian(9999, 13, 6))` throws `RangeError` because Gregorian input is capped at `9999`.)*

Measured with `npm run benchmark` on Node.js `v25.2.1` (`x64-win32`, 1,000,000 iterations):

| Operation | Throughput | Latency |
| :--- | :--- | :--- |
| `toEthiopian(y, m, d)` | **25.2M ops/sec** | 39.70 ns |
| `toEthiopian({ year, month, day })` | **22.3M ops/sec** | 44.88 ns |
| `toEthiopian("YYYY-MM-DD")` | **5.4M ops/sec** | 186.04 ns |
| `toGregorian(y, m, d)` | **22.8M ops/sec** | 43.84 ns |
| `isValidGregorianDate(y, m, d)` | **157.0M ops/sec** | 6.37 ns |
| `isValidEthiopianDate(y, m, d)` | **138.4M ops/sec** | 7.23 ns |
| `toEthiopianBatch` (10,000 items) | **24.6M dates/sec** | 407 µs / batch |

---

## Contributing

1. Fork the repository and create a branch from `main`.
2. Install dependencies and verify baseline checks:
   ```bash
   npm ci
   npm run test:types
   npm run build
   npm test
   ```
3. Run the independent ground-truth audit and packed consumer checks before submitting a PR:
   ```bash
   npm run verify:audit
   npm run verify:pack
   ```
4. Keep localization updates backed by verifiable sources (such as Unicode CLDR or established linguistic references) and add unit tests for any new behavior or bug fix.

---

## License

[MIT](LICENSE) © [Zolayetefe](https://github.com/Zolayetefe)
