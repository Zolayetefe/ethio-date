import { resolveCalendarSystem, toValidatedJDN } from './arithmetic.js';
import type {
  CalendarOptions,
  ComparisonResult,
  DateInput,
} from './types.js';

/**
 * Compares two calendar dates using pure O(1) JDN ordering.
 *
 * - Returns `-1` if `a` is earlier than `b`.
 * - Returns `0` if `a` and `b` represent the same calendar day.
 * - Returns `1` if `a` is later than `b`.
 *
 * Never compares formatted strings, mutates inputs, or depends on machine timezone.
 *
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates or unsupported calendar
 */
export function compareDates(
  a: DateInput,
  b: DateInput,
  options: CalendarOptions
): ComparisonResult {
  const calendar = resolveCalendarSystem(options);
  const jdnA = toValidatedJDN(a, calendar);
  const jdnB = toValidatedJDN(b, calendar);
  if (jdnA < jdnB) return -1;
  if (jdnA > jdnB) return 1;
  return 0;
}

/**
 * Returns `true` if date `a` is strictly earlier than date `b`.
 *
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates or unsupported calendar
 */
export function isBefore(
  a: DateInput,
  b: DateInput,
  options: CalendarOptions
): boolean {
  const calendar = resolveCalendarSystem(options);
  return toValidatedJDN(a, calendar) < toValidatedJDN(b, calendar);
}

/**
 * Returns `true` if date `a` is strictly later than date `b`.
 *
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates or unsupported calendar
 */
export function isAfter(
  a: DateInput,
  b: DateInput,
  options: CalendarOptions
): boolean {
  const calendar = resolveCalendarSystem(options);
  return toValidatedJDN(a, calendar) > toValidatedJDN(b, calendar);
}

/**
 * Returns `true` if dates `a` and `b` represent the exact same calendar day.
 *
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates or unsupported calendar
 */
export function isSameDay(
  a: DateInput,
  b: DateInput,
  options: CalendarOptions
): boolean {
  const calendar = resolveCalendarSystem(options);
  return toValidatedJDN(a, calendar) === toValidatedJDN(b, calendar);
}
