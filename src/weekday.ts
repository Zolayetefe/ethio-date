import {
  ETHIOPIAN_WEEKDAY_NAMES_AM,
  ETHIOPIAN_WEEKDAY_NAMES_EN,
  ETHIOPIAN_WEEKDAY_NAMES_OM,
  ETHIOPIAN_WEEKDAY_NAMES_TI,
} from './constants.js';
import { ethiopianToJDN } from './jdn.js';
import type {
  CalendarDate,
  DateInput,
  DateTuple,
  SupportedLocale,
  Weekday,
  WeekdayNameOptions,
} from './types.js';
import { assertValidEthiopianDate, parseDateInput } from './validation.js';

const WEEKDAY_NAMES_BY_LOCALE: Record<SupportedLocale, readonly string[]> = {
  en: ETHIOPIAN_WEEKDAY_NAMES_EN,
  am: ETHIOPIAN_WEEKDAY_NAMES_AM,
  ti: ETHIOPIAN_WEEKDAY_NAMES_TI,
  om: ETHIOPIAN_WEEKDAY_NAMES_OM,
};

function resolveEthiopianCoords(
  arg1: DateInput | number,
  arg2?: number,
  arg3?: number,
  fnName = 'getEthiopianWeekday'
): { year: number; month: number; day: number } {
  if (typeof arg1 === 'number') {
    if (typeof arg2 !== 'number' || typeof arg3 !== 'number') {
      throw new TypeError(
        `Positional arguments require 3 numbers: ${fnName}(year, month, day).`
      );
    }
    return { year: arg1, month: arg2, day: arg3 };
  }
  return parseDateInput(arg1);
}

function resolveLocale(options?: WeekdayNameOptions): SupportedLocale {
  if (
    options !== undefined &&
    (typeof options !== 'object' || options === null || Array.isArray(options))
  ) {
    throw new TypeError('Expected options to be an object.');
  }
  const lang = options?.lang ?? 'en';
  if (typeof lang !== 'string') {
    throw new TypeError('Expected options.lang to be a string.');
  }
  if (!(lang in WEEKDAY_NAMES_BY_LOCALE)) {
    throw new RangeError(
      `Unsupported locale: "${lang}". Supported locales are: en, am, ti, om.`
    );
  }
  return lang as SupportedLocale;
}

/**
 * Returns the 0-based weekday index (`0` = Sunday through `6` = Saturday) for an
 * Ethiopian calendar date, mathematically synchronized with the Gregorian week via JDN.
 *
 * @throws TypeError or RangeError on invalid Ethiopian date input
 */
export function getEthiopianWeekday(dateString: string): Weekday;
export function getEthiopianWeekday(dateObject: CalendarDate): Weekday;
export function getEthiopianWeekday(dateTuple: DateTuple): Weekday;
export function getEthiopianWeekday(input: DateInput): Weekday;
export function getEthiopianWeekday(year: number, month: number, day: number): Weekday;
export function getEthiopianWeekday(
  arg1: DateInput | number,
  arg2?: number,
  arg3?: number
): Weekday {
  const { year, month, day } = resolveEthiopianCoords(arg1, arg2, arg3, 'getEthiopianWeekday');
  assertValidEthiopianDate(year, month, day);
  const jdn = ethiopianToJDN(year, month, day);
  return ((jdn + 1) % 7) as Weekday;
}

/**
 * Returns the localized Ethiopian day-of-week name for a weekday index (`0`–`6`)
 * or an Ethiopian calendar date.
 *
 * Supported locales: `'en'` (default), `'am'` (Amharic), `'ti'` (Tigrinya), `'om'` (Afan Oromo).
 *
 * @throws TypeError or RangeError on invalid date, weekday index, or unsupported locale
 */
export function getEthiopianWeekdayName(
  weekday: Weekday | number,
  options?: WeekdayNameOptions
): string;
export function getEthiopianWeekdayName(
  dateString: string,
  options?: WeekdayNameOptions
): string;
export function getEthiopianWeekdayName(
  dateObject: CalendarDate,
  options?: WeekdayNameOptions
): string;
export function getEthiopianWeekdayName(
  dateTuple: DateTuple,
  options?: WeekdayNameOptions
): string;
export function getEthiopianWeekdayName(
  input: DateInput,
  options?: WeekdayNameOptions
): string;
export function getEthiopianWeekdayName(
  year: number,
  month: number,
  day: number,
  options?: WeekdayNameOptions
): string;
export function getEthiopianWeekdayName(
  arg1: DateInput | number,
  arg2?: number | WeekdayNameOptions,
  arg3?: number,
  arg4?: WeekdayNameOptions
): string {
  let weekday: Weekday;
  let options: WeekdayNameOptions | undefined;

  if (typeof arg1 === 'number') {
    if (arg2 === undefined || typeof arg2 === 'object') {
      if (!Number.isInteger(arg1)) {
        throw new TypeError(`Weekday index must be an integer, received: ${String(arg1)}`);
      }
      if (arg1 < 0 || arg1 > 6) {
        throw new RangeError(`Invalid weekday index: ${arg1}. Must be between 0 (Sunday) and 6 (Saturday).`);
      }
      weekday = arg1 as Weekday;
      options = arg2 as WeekdayNameOptions | undefined;
    } else if (typeof arg2 === 'number' && typeof arg3 === 'number') {
      weekday = getEthiopianWeekday(arg1, arg2, arg3);
      options = arg4;
    } else {
      throw new TypeError(
        'Invalid arguments: expected getEthiopianWeekdayName(weekday, options?) or getEthiopianWeekdayName(year, month, day, options?).'
      );
    }
  } else {
    weekday = getEthiopianWeekday(arg1);
    options = arg2 as WeekdayNameOptions | undefined;
  }

  const locale = resolveLocale(options);
  const names = WEEKDAY_NAMES_BY_LOCALE[locale];
  return names[weekday] ?? '';
}
