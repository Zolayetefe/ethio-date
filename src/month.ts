import { resolveCalendarSystem } from './arithmetic.js';
import { ethiopianToJDN, gregorianToJDN } from './jdn.js';
import type { CalendarOptions, MonthInfo, Weekday } from './types.js';
import {
  assertValidEthiopianDate,
  assertValidGregorianDate,
  getEthiopianDaysInMonth,
  getGregorianDaysInMonth,
} from './validation.js';

/**
 * Returns structural metadata for a calendar month (day count and boundary weekdays).
 *
 * Reuses existing month-length helpers and computes both boundary weekdays from a
 * single JDN conversion. Strictly validates `year`, `month`, and `options.calendar`.
 *
 * Examples:
 * - `getMonthInfo(2015, 13, { calendar: 'ethiopian' })` -> `{ calendar: 'ethiopian', year: 2015, month: 13, daysInMonth: 6, firstWeekday: 3, lastWeekday: 1 }`
 * - `getMonthInfo(2024, 2, { calendar: 'gregorian' })` -> `{ calendar: 'gregorian', year: 2024, month: 2, daysInMonth: 29, firstWeekday: 4, lastWeekday: 4 }`
 *
 * @param year Full calendar year (`1`–`9999`)
 * @param month 1-based month number (`1`–`13` for Ethiopian, `1`–`12` for Gregorian)
 * @param options Explicit calendar selection (`{ calendar: 'ethiopian' | 'gregorian' }`)
 * @returns {@link MonthInfo} object
 * @throws TypeError on invalid argument types or non-integer year/month
 * @throws RangeError on out-of-range year/month or unsupported calendar
 */
export function getMonthInfo(
  year: number,
  month: number,
  options: CalendarOptions
): MonthInfo {
  const calendar = resolveCalendarSystem(options);

  let daysInMonth: number;
  let firstJdn: number;

  if (calendar === 'ethiopian') {
    // Validate both year and month explicitly (getEthiopianDaysInMonth only validates month)
    assertValidEthiopianDate(year, month, 1);
    daysInMonth = getEthiopianDaysInMonth(year, month);
    firstJdn = ethiopianToJDN(year, month, 1);
  } else {
    assertValidGregorianDate(year, month, 1);
    daysInMonth = getGregorianDaysInMonth(year, month);
    firstJdn = gregorianToJDN(year, month, 1);
  }

  const firstWeekday = ((firstJdn + 1) % 7) as Weekday;
  // lastJdn = firstJdn + daysInMonth - 1, so (lastJdn + 1) % 7 === (firstJdn + daysInMonth) % 7
  const lastWeekday = ((firstJdn + daysInMonth) % 7) as Weekday;

  return {
    calendar,
    year,
    month,
    daysInMonth,
    firstWeekday,
    lastWeekday,
  };
}
