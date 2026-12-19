import { resolveCalendarSystem, toValidatedJDN } from './arithmetic.js';
import type {
  CalendarSystem,
  DateInput,
  RangeOptions,
} from './types.js';

interface ResolvedRangeOptions {
  readonly calendar: CalendarSystem;
  readonly inclusiveStart: boolean;
  readonly inclusiveEnd: boolean;
}

function resolveRangeOptions(options: unknown): ResolvedRangeOptions {
  const calendar = resolveCalendarSystem(options);
  const { inclusiveStart, inclusiveEnd } = options as {
    inclusiveStart?: unknown;
    inclusiveEnd?: unknown;
  };

  if (inclusiveStart !== undefined && typeof inclusiveStart !== 'boolean') {
    throw new TypeError('Expected options.inclusiveStart to be a boolean.');
  }
  if (inclusiveEnd !== undefined && typeof inclusiveEnd !== 'boolean') {
    throw new TypeError('Expected options.inclusiveEnd to be a boolean.');
  }

  return {
    calendar,
    inclusiveStart: inclusiveStart ?? true,
    inclusiveEnd: inclusiveEnd ?? true,
  };
}

/**
 * Checks whether a calendar date falls within `[start, end]` using O(1) JDN bounds.
 *
 * Boundaries are **inclusive by default** (`inclusiveStart: true`, `inclusiveEnd: true`).
 * Reversed ranges (`start > end`) throw a `RangeError`.
 * Never mutates inputs or depends on machine timezone.
 *
 * @param date Candidate calendar date to test
 * @param start Range start date
 * @param end Range end date (must be on or after `start`)
 * @param options Explicit calendar selection and optional boundary inclusivity flags
 * @returns `true` if `date` falls within the configured range
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates, unsupported calendar, or reversed range (`start > end`)
 */
export function isWithinRange(
  date: DateInput,
  start: DateInput,
  end: DateInput,
  options: RangeOptions
): boolean {
  const { calendar, inclusiveStart, inclusiveEnd } = resolveRangeOptions(options);
  const dateJdn = toValidatedJDN(date, calendar);
  const startJdn = toValidatedJDN(start, calendar);
  const endJdn = toValidatedJDN(end, calendar);

  if (startJdn > endJdn) {
    throw new RangeError(
      'Invalid date range: start date must be on or before end date.'
    );
  }

  const afterStart = inclusiveStart ? dateJdn >= startJdn : dateJdn > startJdn;
  const beforeEnd = inclusiveEnd ? dateJdn <= endJdn : dateJdn < endJdn;
  return afterStart && beforeEnd;
}

/**
 * Counts the number of calendar days in a range using O(1) JDN math with zero array allocation.
 *
 * Boundaries are **inclusive by default** (`inclusiveStart: true`, `inclusiveEnd: true`):
 * - `[d, d]` -> `1`
 * - `[d, d)`, `(d, d]`, `(d, d)` -> `0`
 * - `[2026-10-10, 2026-10-12]` -> `3`
 * - `[2026-10-10, 2026-10-12)` -> `2`
 * - `(2026-10-10, 2026-10-12)` -> `1`
 *
 * Reversed ranges (`start > end`) throw a `RangeError`.
 *
 * @param start Range start date
 * @param end Range end date (must be on or after `start`)
 * @param options Explicit calendar selection and optional boundary inclusivity flags
 * @returns Non-negative integer count of calendar days in the range
 * @throws TypeError on invalid argument types or malformed inputs
 * @throws RangeError on invalid dates, unsupported calendar, or reversed range (`start > end`)
 */
export function getDaysInRange(
  start: DateInput,
  end: DateInput,
  options: RangeOptions
): number {
  const { calendar, inclusiveStart, inclusiveEnd } = resolveRangeOptions(options);
  const startJdn = toValidatedJDN(start, calendar);
  const endJdn = toValidatedJDN(end, calendar);

  if (startJdn > endJdn) {
    throw new RangeError(
      'Invalid date range: start date must be on or before end date.'
    );
  }

  const count =
    endJdn -
    startJdn +
    1 -
    (inclusiveStart ? 0 : 1) -
    (inclusiveEnd ? 0 : 1);

  return count < 0 ? 0 : count;
}
