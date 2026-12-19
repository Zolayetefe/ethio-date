import { toGregorian } from './converter.js';
import { formatDate } from './format.js';
import type {
  CalendarDate,
  DateInput,
  DateTuple,
} from './types.js';
import {
  assertValidGregorianDate,
  resolveDateCoords,
} from './validation.js';

function convertEthiopianToBoundedGregorian(
  arg1: DateInput | number,
  arg2: number | undefined,
  arg3: number | undefined,
  fnName: string
): CalendarDate {
  const { year, month, day } = resolveDateCoords(arg1, arg2, arg3, fnName);
  const greg = toGregorian(year, month, day);
  // Enforce the shared 4-digit Gregorian upper bound (<= 9999) so ISO formatting
  // and round-trips via toEthiopian()/toEthiopianFromJSDate() remain consistent.
  assertValidGregorianDate(greg.year, greg.month, greg.day);
  return greg;
}

/**
 * Converts an Ethiopian calendar date into an ISO 8601 Gregorian date-only string (`YYYY-MM-DD`).
 *
 * Guaranteed timezone-independent with zero `Date` allocation.
 * Accepts ISO string (`"YYYY-MM-DD"`), date object (`{ year, month, day }`),
 * tuple (`[year, month, day]`), or positional `(year, month, day)` numbers.
 *
 * Examples:
 * - `toGregorianISO({ year: 2019, month: 2, day: 6 })` -> `"2026-10-16"`
 * - `toGregorianISO(2015, 13, 6)` -> `"2023-09-11"`
 * - `toGregorianISO(1, 1, 1)` -> `"0008-08-27"`
 *
 * @throws TypeError on invalid argument types or malformed input
 * @throws RangeError on invalid Ethiopian dates or dates whose Gregorian year exceeds 9999
 */
export function toGregorianISO(dateString: string): string;
export function toGregorianISO(dateObject: CalendarDate): string;
export function toGregorianISO(dateTuple: DateTuple): string;
export function toGregorianISO(input: DateInput): string;
export function toGregorianISO(year: number, month: number, day: number): string;
export function toGregorianISO(
  arg1: DateInput | number,
  arg2?: number,
  arg3?: number
): string {
  const greg = convertEthiopianToBoundedGregorian(arg1, arg2, arg3, 'toGregorianISO');
  return formatDate(greg, 'YYYY-MM-DD');
}

/**
 * Converts an Ethiopian calendar date into a new JavaScript `Date` representing
 * `00:00:00.000Z` (UTC midnight) on the equivalent Gregorian calendar date.
 *
 * **Date-only UTC convention:** The returned `Date` represents a UTC calendar-date anchor,
 * not a local midnight or timezone-specific instant. Pair it with `toEthiopianFromJSDate(date, { timeZone: 'UTC' })`
 * for lossless round-tripping.
 *
 * Correctly preserves Gregorian years `8`–`99` (avoids `Date.UTC()` mapping `0`–`99` to `1900`–`1999`).
 * Never mutates input objects.
 *
 * Examples:
 * - `toJSDate({ year: 2019, month: 2, day: 6 }).toISOString()` -> `"2026-10-16T00:00:00.000Z"`
 * - `toJSDate(1, 1, 1).toISOString()` -> `"0008-08-27T00:00:00.000Z"`
 *
 * @throws TypeError on invalid argument types or malformed input
 * @throws RangeError on invalid Ethiopian dates or dates whose Gregorian year exceeds 9999
 */
export function toJSDate(dateString: string): Date;
export function toJSDate(dateObject: CalendarDate): Date;
export function toJSDate(dateTuple: DateTuple): Date;
export function toJSDate(input: DateInput): Date;
export function toJSDate(year: number, month: number, day: number): Date;
export function toJSDate(
  arg1: DateInput | number,
  arg2?: number,
  arg3?: number
): Date {
  const greg = convertEthiopianToBoundedGregorian(arg1, arg2, arg3, 'toJSDate');
  // Start at Unix epoch (00:00:00.000Z) and set UTC date via setUTCFullYear so years 8–99
  // are NOT remapped to 1908–1999 by Date.UTC().
  const date = new Date(0);
  date.setUTCFullYear(greg.year, greg.month - 1, greg.day);
  return date;
}
