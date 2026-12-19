import { MAX_SUPPORTED_YEAR } from './constants.js';
import { toGregorian } from './converter.js';
import type {
  CalendarDate,
  DateInput,
  DateTuple,
} from './types.js';
import { resolveDateCoords } from './validation.js';

function convertEthiopianToGregorian(
  arg1: DateInput | number,
  arg2: number | undefined,
  arg3: number | undefined,
  fnName: string
): CalendarDate {
  const { year, month, day } = resolveDateCoords(arg1, arg2, arg3, fnName);
  return toGregorian(year, month, day);
}

/**
 * Converts an Ethiopian calendar date into an ISO 8601 Gregorian date-only string.
 *
 * - Gregorian years `1`–`9999` use standard 4-digit format: `YYYY-MM-DD` (e.g. `"2026-10-16"`).
 * - Gregorian years `10000`–`10007` (Ethiopian `9992-02-22`–`9999-13-06`) use ISO 8601
 *   expanded signed 6-digit year format: `+YYYYYY-MM-DD` (e.g. `"+010007-11-10"`), matching
 *   ECMAScript `Date.prototype.toISOString()`.
 *
 * Guaranteed timezone-independent with zero `Date` allocation.
 * Accepts ISO string (`"YYYY-MM-DD"`), date object (`{ year, month, day }`),
 * tuple (`[year, month, day]`), or positional `(year, month, day)` numbers.
 *
 * Examples:
 * - `toGregorianISO({ year: 2019, month: 2, day: 6 })` -> `"2026-10-16"`
 * - `toGregorianISO(2015, 13, 6)` -> `"2023-09-11"`
 * - `toGregorianISO(1, 1, 1)` -> `"0008-08-27"`
 * - `toGregorianISO(9999, 13, 6)` -> `"+010007-11-10"`
 *
 * @throws TypeError on invalid argument types or malformed input
 * @throws RangeError on invalid Ethiopian dates or years outside `[1, 9999]`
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
  const greg = convertEthiopianToGregorian(arg1, arg2, arg3, 'toGregorianISO');
  const mm = String(greg.month).padStart(2, '0');
  const dd = String(greg.day).padStart(2, '0');
  if (greg.year > MAX_SUPPORTED_YEAR) {
    return `+${String(greg.year).padStart(6, '0')}-${mm}-${dd}`;
  }
  return `${String(greg.year).padStart(4, '0')}-${mm}-${dd}`;
}

/**
 * Converts an Ethiopian calendar date into a new JavaScript `Date` representing
 * `00:00:00.000Z` (UTC midnight) on the equivalent Gregorian calendar date.
 *
 * **Date-only UTC convention:** The returned `Date` represents a UTC calendar-date anchor,
 * not a local midnight or timezone-specific instant.
 *
 * Supports the full Ethiopian calendar range (`1-01-01` through `9999-13-06`), corresponding
 * to Gregorian `0008-08-27T00:00:00.000Z` through `+010007-11-10T00:00:00.000Z`.
 * Correctly preserves Gregorian years `8`–`99` (avoids `Date.UTC()` mapping `0`–`99` to `1900`–`1999`).
 * Never mutates input objects.
 *
 * Examples:
 * - `toJSDate({ year: 2019, month: 2, day: 6 }).toISOString()` -> `"2026-10-16T00:00:00.000Z"`
 * - `toJSDate(1, 1, 1).toISOString()` -> `"0008-08-27T00:00:00.000Z"`
 * - `toJSDate(9999, 13, 6).toISOString()` -> `"+010007-11-10T00:00:00.000Z"`
 *
 * @throws TypeError on invalid argument types or malformed input
 * @throws RangeError on invalid Ethiopian dates or years outside `[1, 9999]`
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
  const greg = convertEthiopianToGregorian(arg1, arg2, arg3, 'toJSDate');
  // Start at Unix epoch (00:00:00.000Z) and set UTC date via setUTCFullYear so years 8–99
  // are NOT remapped to 1908–1999 by Date.UTC().
  const date = new Date(0);
  date.setUTCFullYear(greg.year, greg.month - 1, greg.day);
  return date;
}
