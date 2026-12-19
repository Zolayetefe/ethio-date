import { MAX_SUPPORTED_YEAR, MIN_SUPPORTED_YEAR } from './constants.js';
import {
  ethiopianToJDN,
  gregorianToJDN,
  jdnToEthiopian,
  jdnToGregorian,
} from './jdn.js';
import type {
  CalendarDate,
  CalendarOptions,
  CalendarSystem,
  DateInput,
} from './types.js';
import {
  assertValidEthiopianDate,
  assertValidGregorianDate,
  getEthiopianDaysInMonth,
  getGregorianDaysInMonth,
  parseDateInput,
} from './validation.js';

/**
 * Validates and extracts the explicit calendar system from options.
 *
 * @internal
 */
export function resolveCalendarSystem(options: unknown): CalendarSystem {
  if (typeof options !== 'object' || options === null || Array.isArray(options)) {
    throw new TypeError(
      'Expected options object with explicit calendar: { calendar: "ethiopian" | "gregorian" }.'
    );
  }
  const { calendar } = options as { calendar?: unknown };
  if (typeof calendar !== 'string') {
    throw new TypeError(
      'Expected options.calendar to be "ethiopian" or "gregorian".'
    );
  }
  if (calendar !== 'ethiopian' && calendar !== 'gregorian') {
    throw new RangeError(
      `Unsupported calendar system: "${calendar}". Expected "ethiopian" or "gregorian".`
    );
  }
  return calendar;
}

/**
 * Parses and validates a date input in the specified calendar system, returning its JDN.
 *
 * @internal
 */
export function toValidatedJDN(input: DateInput, calendar: CalendarSystem): number {
  const { year, month, day } = parseDateInput(input);
  if (calendar === 'ethiopian') {
    assertValidEthiopianDate(year, month, day);
    return ethiopianToJDN(year, month, day);
  }
  assertValidGregorianDate(year, month, day);
  return gregorianToJDN(year, month, day);
}

function assertSafeIntegerOffset(value: number, label: string): void {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isInteger(value)) {
    throw new TypeError(`${label} must be an integer, received: ${String(value)}.`);
  }
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} ${value} exceeds JavaScript safe integer precision.`);
  }
}

/**
 * Adds a signed number of days to a calendar date using pure O(1) JDN arithmetic.
 *
 * Supports positive, negative, and zero offsets. Crosses month, year, leap-year,
 * and Pagume boundaries accurately without mutating input objects or depending on
 * the host machine timezone.
 *
 * Examples:
 * - `addDays({ year: 2019, month: 2, day: 6 }, 10, { calendar: 'ethiopian' })` -> `{ year: 2019, month: 2, day: 16 }`
 * - `addDays('2024-02-28', 1, { calendar: 'gregorian' })` -> `{ year: 2024, month: 2, day: 29 }`
 *
 * @param date Starting date in the specified calendar
 * @param days Signed integer day offset (negative subtracts days)
 * @param options Explicit calendar selection (`{ calendar: 'ethiopian' | 'gregorian' }`)
 * @returns New {@link CalendarDate} in the same calendar system
 * @throws TypeError on invalid argument types, malformed input, or non-integer offsets
 * @throws RangeError on invalid dates, unsupported calendar, unsafe offsets, or out-of-range results
 */
export function addDays(
  date: DateInput,
  days: number,
  options: CalendarOptions
): CalendarDate {
  const calendar = resolveCalendarSystem(options);
  assertSafeIntegerOffset(days, 'Day offset');

  const startJdn = toValidatedJDN(date, calendar);
  const targetJdn = startJdn + days;
  if (!Number.isSafeInteger(targetJdn)) {
    throw new RangeError(
      `Resulting JDN (${targetJdn}) exceeds JavaScript safe integer precision.`
    );
  }

  const result = calendar === 'ethiopian'
    ? jdnToEthiopian(targetJdn)
    : jdnToGregorian(targetJdn);

  if (calendar === 'ethiopian') {
    assertValidEthiopianDate(result.year, result.month, result.day);
  } else {
    assertValidGregorianDate(result.year, result.month, result.day);
  }

  return result;
}

/**
 * Adds a signed number of months to a calendar date with month-end clamping.
 *
 * Uses the full calendar month count:
 * - **Ethiopian**: 13 months per year (Meskerem `1` through Pagume `13`).
 * - **Gregorian**: 12 months per year (January `1` through December `12`).
 *
 * When the original day exceeds the length of the target month, it is clamped
 * to the last valid day of that target month (e.g., Gregorian Jan 31 + 1 month → Feb 28/29,
 * Ethiopian Nehase 30 + 1 month → Pagume 5/6, Ethiopian Pagume 5 + 1 month → Meskerem 5 of next year).
 * Never mutates input objects.
 *
 * @param date Starting date in the specified calendar
 * @param months Signed integer month offset (negative subtracts months)
 * @param options Explicit calendar selection (`{ calendar: 'ethiopian' | 'gregorian' }`)
 * @returns New {@link CalendarDate} in the same calendar system
 * @throws TypeError on invalid argument types, malformed input, or non-integer offsets
 * @throws RangeError on invalid dates, unsupported calendar, unsafe offsets, or out-of-range target years
 */
export function addMonths(
  date: DateInput,
  months: number,
  options: CalendarOptions
): CalendarDate {
  const calendar = resolveCalendarSystem(options);
  assertSafeIntegerOffset(months, 'Month offset');

  const { year, month, day } = parseDateInput(date);
  if (calendar === 'ethiopian') {
    assertValidEthiopianDate(year, month, day);
  } else {
    assertValidGregorianDate(year, month, day);
  }

  const monthCount = calendar === 'ethiopian' ? 13 : 12;
  const totalMonths = year * monthCount + (month - 1) + months;
  if (!Number.isSafeInteger(totalMonths)) {
    throw new RangeError(
      `Resulting month index (${totalMonths}) exceeds JavaScript safe integer precision.`
    );
  }

  // Euclidean floor division ensures negative offsets map cleanly into [1, monthCount].
  const targetYear = Math.floor(totalMonths / monthCount);
  const targetMonth = totalMonths - targetYear * monthCount + 1;

  if (targetYear < MIN_SUPPORTED_YEAR || targetYear > MAX_SUPPORTED_YEAR) {
    throw new RangeError(
      `Resulting ${calendar} year ${targetYear} is outside supported range [${MIN_SUPPORTED_YEAR}, ${MAX_SUPPORTED_YEAR}].`
    );
  }

  const maxDay = calendar === 'ethiopian'
    ? getEthiopianDaysInMonth(targetYear, targetMonth)
    : getGregorianDaysInMonth(targetYear, targetMonth);

  return {
    year: targetYear,
    month: targetMonth,
    day: Math.min(day, maxDay),
  };
}

/**
 * Adds a signed number of years to a calendar date, clamping leap days when necessary.
 *
 * Preserves `month` and `day` when valid in the target year; otherwise clamps `day`
 * to the last valid day of that month:
 * - Gregorian Feb 29 in a leap year → Feb 28 in a common year.
 * - Ethiopian Pagume 6 in a leap year → Pagume 5 in a common year.
 *
 * Never mutates input objects.
 *
 * @param date Starting date in the specified calendar
 * @param years Signed integer year offset (negative subtracts years)
 * @param options Explicit calendar selection (`{ calendar: 'ethiopian' | 'gregorian' }`)
 * @returns New {@link CalendarDate} in the same calendar system
 * @throws TypeError on invalid argument types, malformed input, or non-integer offsets
 * @throws RangeError on invalid dates, unsupported calendar, unsafe offsets, or out-of-range target years
 */
export function addYears(
  date: DateInput,
  years: number,
  options: CalendarOptions
): CalendarDate {
  const calendar = resolveCalendarSystem(options);
  assertSafeIntegerOffset(years, 'Year offset');

  const { year, month, day } = parseDateInput(date);
  if (calendar === 'ethiopian') {
    assertValidEthiopianDate(year, month, day);
  } else {
    assertValidGregorianDate(year, month, day);
  }

  const targetYear = year + years;
  if (!Number.isSafeInteger(targetYear)) {
    throw new RangeError(
      `Resulting year (${targetYear}) exceeds JavaScript safe integer precision.`
    );
  }
  if (targetYear < MIN_SUPPORTED_YEAR || targetYear > MAX_SUPPORTED_YEAR) {
    throw new RangeError(
      `Resulting ${calendar} year ${targetYear} is outside supported range [${MIN_SUPPORTED_YEAR}, ${MAX_SUPPORTED_YEAR}].`
    );
  }

  const maxDay = calendar === 'ethiopian'
    ? getEthiopianDaysInMonth(targetYear, month)
    : getGregorianDaysInMonth(targetYear, month);

  return {
    year: targetYear,
    month,
    day: Math.min(day, maxDay),
  };
}

/**
 * Calculates the signed number of calendar days from `start` to `end` (`end - start`)
 * using O(1) JDN arithmetic.
 *
 * - Returns a positive integer when `end` is later than `start`.
 * - Returns `0` when both dates represent the same calendar day.
 * - Returns a negative integer when `end` is earlier than `start`.
 *
 * Guarantees `diffDays(a, b, opts) === -diffDays(b, a, opts)`.
 *
 * @param start Starting calendar date
 * @param end Ending calendar date
 * @param options Explicit calendar selection (`{ calendar: 'ethiopian' | 'gregorian' }`)
 * @returns Signed integer day difference (`endJDN - startJDN`)
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates or unsupported calendar
 */
export function diffDays(
  start: DateInput,
  end: DateInput,
  options: CalendarOptions
): number {
  const calendar = resolveCalendarSystem(options);
  const startJdn = toValidatedJDN(start, calendar);
  const endJdn = toValidatedJDN(end, calendar);
  return endJdn - startJdn;
}
