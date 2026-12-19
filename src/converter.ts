import { ETHIOPIAN_EPOCH_JDN } from './constants.js';
import {
  ethiopianToJDN,
  gregorianToJDN,
  jdnToEthiopian,
  jdnToGregorian,
} from './jdn.js';
import type {
  CalendarDate,
  DateInput,
  DateTuple,
  EthiopianDate,
  GregorianDate,
  JSDateOptions,
} from './types.js';
import {
  assertValidEthiopianDate,
  assertValidGregorianDate,
  parseDateInput,
} from './validation.js';

/**
 * Converts a Gregorian date to its corresponding Ethiopian calendar date.
 *
 * Supports three input formats:
 * - ISO string: `toEthiopian("2026-10-16")`
 * - Date object: `toEthiopian({ year: 2026, month: 10, day: 16 })`
 * - Positional numbers: `toEthiopian(2026, 10, 16)`
 *
 * Guaranteed timezone-independent calendar conversion.
 * Throws TypeError or RangeError on invalid input.
 */
export function toEthiopian(dateString: string): EthiopianDate;
export function toEthiopian(dateObject: CalendarDate): EthiopianDate;
export function toEthiopian(dateTuple: DateTuple): EthiopianDate;
export function toEthiopian(input: DateInput): EthiopianDate;
export function toEthiopian(year: number, month: number, day: number): EthiopianDate;
export function toEthiopian(
  arg1: DateInput | number,
  arg2?: number,
  arg3?: number
): EthiopianDate {
  let y: number;
  let m: number;
  let d: number;

  if (typeof arg1 === 'number') {
    if (typeof arg2 !== 'number' || typeof arg3 !== 'number') {
      throw new TypeError(
        'Positional arguments require 3 numbers: toEthiopian(year, month, day).'
      );
    }
    y = arg1;
    m = arg2;
    d = arg3;
  } else {
    const parsed = parseDateInput(arg1);
    y = parsed.year;
    m = parsed.month;
    d = parsed.day;
  }

  assertValidGregorianDate(y, m, d);
  const jdn = gregorianToJDN(y, m, d);
  if (jdn < ETHIOPIAN_EPOCH_JDN) {
    throw new RangeError(
      `Gregorian date ${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} precedes the Ethiopian calendar epoch (August 27, 8 CE).`
    );
  }
  return jdnToEthiopian(jdn);
}

/**
 * Converts an Ethiopian date to its corresponding Gregorian calendar date.
 *
 * Supports three input formats:
 * - ISO string: `toGregorian("2019-02-06")`
 * - Date object: `toGregorian({ year: 2019, month: 2, day: 6 })`
 * - Positional numbers: `toGregorian(2019, 2, 6)`
 *
 * Guaranteed timezone-independent calendar conversion.
 * Throws TypeError or RangeError on invalid input.
 */
export function toGregorian(dateString: string): GregorianDate;
export function toGregorian(dateObject: CalendarDate): GregorianDate;
export function toGregorian(dateTuple: DateTuple): GregorianDate;
export function toGregorian(input: DateInput): GregorianDate;
export function toGregorian(year: number, month: number, day: number): GregorianDate;
export function toGregorian(
  arg1: DateInput | number,
  arg2?: number,
  arg3?: number
): GregorianDate {
  let y: number;
  let m: number;
  let d: number;

  if (typeof arg1 === 'number') {
    if (typeof arg2 !== 'number' || typeof arg3 !== 'number') {
      throw new TypeError(
        'Positional arguments require 3 numbers: toGregorian(year, month, day).'
      );
    }
    y = arg1;
    m = arg2;
    d = arg3;
  } else {
    const parsed = parseDateInput(arg1);
    y = parsed.year;
    m = parsed.month;
    d = parsed.day;
  }

  assertValidEthiopianDate(y, m, d);
  const jdn = ethiopianToJDN(y, m, d);
  return jdnToGregorian(jdn);
}

const MAX_FORMATTER_CACHE = 64;
const tzFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getDatePartsFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = tzFormatterCache.get(timeZone);
  if (formatter) {
    return formatter;
  }

  formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    era: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });

  if (tzFormatterCache.size >= MAX_FORMATTER_CACHE) {
    const oldestKey = tzFormatterCache.keys().next().value;
    if (oldestKey !== undefined) {
      tzFormatterCache.delete(oldestKey);
    }
  }
  tzFormatterCache.set(timeZone, formatter);
  return formatter;
}

function resolveGregorianFromJSDate(
  date: Date,
  options: JSDateOptions = { timeZone: 'UTC' }
): GregorianDate {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('Expected a valid JavaScript Date instance.');
  }
  if (
    options !== undefined &&
    (typeof options !== 'object' || options === null || Array.isArray(options))
  ) {
    throw new TypeError('Expected options to be an object.');
  }
  if (options?.timeZone !== undefined && typeof options.timeZone !== 'string') {
    throw new TypeError('Expected options.timeZone to be a string.');
  }

  const timeZone = options?.timeZone ?? 'UTC';
  if (timeZone.trim() === '') {
    throw new RangeError('Invalid timeZone: time zone string must not be empty.');
  }

  const upperTz = timeZone.toUpperCase();
  if (
    upperTz === 'UTC' ||
    upperTz === 'ETC/UTC' ||
    upperTz === 'GMT' ||
    upperTz === 'ETC/GMT'
  ) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    assertValidGregorianDate(year, month, day);
    return { year, month, day };
  }

  // Use Intl.DateTimeFormat to reliably resolve target calendar parts without locale skew
  const formatter = getDatePartsFormatter(timeZone);

  const parts = formatter.formatToParts(date);
  let year = 0;
  let month = 0;
  let day = 0;
  let era = 'AD';

  for (const part of parts) {
    if (part.type === 'year') year = Number.parseInt(part.value, 10);
    else if (part.type === 'month') month = Number.parseInt(part.value, 10);
    else if (part.type === 'day') day = Number.parseInt(part.value, 10);
    else if (part.type === 'era') era = part.value;
  }

  if (era === 'BC' || era === 'BCE') {
    year = 1 - year;
  }

  assertValidGregorianDate(year, month, day);
  return { year, month, day };
}

/**
 * Converts a JavaScript `Date` instance to an Ethiopian calendar date with explicit
 * time zone resolution.
 *
 * @param date A JavaScript Date object
 * @param options Timezone configuration (defaults to 'UTC' for deterministic results)
 * @returns EthiopianDate object { year, month, day }
 */
export function toEthiopianFromJSDate(
  date: Date,
  options: JSDateOptions = { timeZone: 'UTC' }
): EthiopianDate {
  const { year, month, day } = resolveGregorianFromJSDate(date, options);
  return toEthiopian(year, month, day);
}

/**
 * Returns the current date in the Ethiopian calendar.
 *
 * Delegates to {@link toEthiopianFromJSDate} with `new Date()` so timezone resolution
 * and calendar conversion use the same engine without mutating global `Date`.
 *
 * @param options Timezone configuration (defaults to 'UTC'; e.g. `{ timeZone: 'Africa/Addis_Ababa' }`)
 * @returns Current EthiopianDate object `{ year, month, day }`
 */
export function nowEthiopian(options?: JSDateOptions): EthiopianDate {
  return toEthiopianFromJSDate(new Date(), options);
}

/**
 * Returns the current date in the Gregorian calendar.
 *
 * @param options Timezone configuration (defaults to 'UTC'; e.g. `{ timeZone: 'Africa/Addis_Ababa' }`)
 * @returns Current GregorianDate object `{ year, month, day }`
 */
export function nowGregorian(options?: JSDateOptions): GregorianDate {
  return resolveGregorianFromJSDate(new Date(), options);
}

/**
 * High-performance batch conversion from Gregorian to Ethiopian dates.
 * Pre-allocates result buffer for maximum throughput.
 *
 * @param inputs Array of DateInput items
 * @returns Array of converted EthiopianDate objects
 */
export function toEthiopianBatch(inputs: readonly DateInput[]): EthiopianDate[] {
  if (!Array.isArray(inputs)) {
    throw new TypeError('Expected an array of date inputs.');
  }
  const len = inputs.length;
  const results = new Array<EthiopianDate>(len);
  for (let i = 0; i < len; i++) {
    const item = inputs[i];
    if (item === undefined) {
      throw new TypeError(`Batch item at index ${i} is undefined.`);
    }
    results[i] = toEthiopian(item);
  }
  return results;
}

/**
 * High-performance batch conversion from Ethiopian to Gregorian dates.
 * Pre-allocates result buffer for maximum throughput.
 *
 * @param inputs Array of DateInput items
 * @returns Array of converted GregorianDate objects
 */
export function toGregorianBatch(inputs: readonly DateInput[]): GregorianDate[] {
  if (!Array.isArray(inputs)) {
    throw new TypeError('Expected an array of date inputs.');
  }
  const len = inputs.length;
  const results = new Array<GregorianDate>(len);
  for (let i = 0; i < len; i++) {
    const item = inputs[i];
    if (item === undefined) {
      throw new TypeError(`Batch item at index ${i} is undefined.`);
    }
    results[i] = toGregorian(item);
  }
  return results;
}
