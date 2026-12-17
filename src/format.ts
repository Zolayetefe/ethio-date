import {
  ETHIOPIAN_MONTH_NAMES_AM,
  ETHIOPIAN_MONTH_NAMES_EN,
  GREGORIAN_MONTH_NAMES_EN,
} from './constants.js';
import { toGeezNumerals } from './geez.js';
import type {
  CalendarDate,
  DateFormatPattern,
  DateInput,
  EthiopianDateStyle,
} from './types.js';
import { assertValidEthiopianDate, parseDateInput } from './validation.js';
import { getEthiopianWeekdayName } from './weekday.js';

/**
 * Supported language codes for Ethiopian month and date formatting in this release.
 */
export type FormatLocale = 'en' | 'am';

/**
 * Options for retrieving a localized Ethiopian month name.
 */
export interface MonthNameOptions {
  /** Target language (`'en'` or `'am'`). Defaults to `'en'`. */
  readonly lang?: FormatLocale;
}

/**
 * Options for {@link formatEthiopian}.
 */
export interface FormatEthiopianOptions {
  /** Language for month and weekday names (`'en'` or `'am'`). Defaults to `'en'`. */
  readonly lang?: FormatLocale;
  /** Preset date format style (`'short'`, `'medium'`, `'long'`, or `'full'`). Defaults to `'medium'`. */
  readonly style?: EthiopianDateStyle;
  /** Custom token pattern (e.g. `'D MMMM YYYY'`, `'EEEE, DD/MM/YYYY'`). Overrides `style` when set. */
  readonly pattern?: DateFormatPattern;
  /** Render year, month, and day numbers using traditional Ge'ez numerals. Defaults to `false`. */
  readonly geez?: boolean;
}

/**
 * Options for localized Ethiopian date text formatting (v1.0 compatibility).
 */
export interface EthiopianFormatOptions {
  /** Language for month names: 'en' for transliterated English, 'am' for Ge'ez/Amharic. */
  readonly lang?: 'en' | 'am';
}

const MONTH_NAMES_BY_LOCALE: Record<FormatLocale, readonly string[]> = {
  en: ETHIOPIAN_MONTH_NAMES_EN,
  am: ETHIOPIAN_MONTH_NAMES_AM,
};

function resolveFormatLocale(options?: { readonly lang?: unknown }): FormatLocale {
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
  if (!(lang in MONTH_NAMES_BY_LOCALE)) {
    throw new RangeError(
      `Unsupported formatting locale: "${lang}". Supported locales are: en, am.`
    );
  }
  return lang as FormatLocale;
}

/**
 * Returns the localized name of an Ethiopian month (1 = Meskerem through 13 = Pagume).
 *
 * @param month 1-based Ethiopian month number (1–13)
 * @param options Localization options (`{ lang: 'en' | 'am' }`)
 * @returns Localized month name
 * @throws TypeError or RangeError on invalid month or unsupported locale
 */
export function getEthiopianMonthName(
  month: number,
  options?: MonthNameOptions
): string {
  if (typeof month !== 'number' || Number.isNaN(month) || !Number.isInteger(month)) {
    throw new TypeError(`Ethiopian month must be an integer, received: ${String(month)}`);
  }
  if (month < 1 || month > 13) {
    throw new RangeError(`Invalid Ethiopian month: ${month}. Must be between 1 and 13.`);
  }
  const locale = resolveFormatLocale(options);
  return MONTH_NAMES_BY_LOCALE[locale][month] ?? '';
}

/**
 * Formats a CalendarDate into a string according to a pattern.
 * Default pattern is 'YYYY-MM-DD'.
 *
 * Supported pattern tokens:
 * - `YYYY`: 4-digit year (padded to at least 4 digits, e.g. "2026")
 * - `MM`: 2-digit month (01-13)
 * - `M`: 1-2 digit month (1-13)
 * - `DD`: 2-digit day (01-30)
 * - `D`: 1-2 digit day (1-30)
 *
 * @param date CalendarDate object
 * @param pattern Formatting template (default 'YYYY-MM-DD')
 * @returns Formatted date string
 */
export function formatDate(
  date: CalendarDate,
  pattern: DateFormatPattern = 'YYYY-MM-DD'
): string {
  if (!date || typeof date !== 'object') {
    throw new TypeError('Expected a CalendarDate object { year, month, day }.');
  }

  const { year, month, day } = date;
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new TypeError('Date components { year, month, day } must be integers.');
  }

  const yyyy = String(year).padStart(4, '0');
  const mm = String(month).padStart(2, '0');
  const m = String(month);
  const dd = String(day).padStart(2, '0');
  const d = String(day);

  return pattern
    .replace(/\bYYYY\b/g, yyyy)
    .replace(/\bMM\b/g, mm)
    .replace(/\bM\b/g, m)
    .replace(/\bDD\b/g, dd)
    .replace(/\bD\b/g, d);
}

const ETHIOPIAN_STYLE_PATTERNS: Record<FormatLocale, Record<EthiopianDateStyle, string>> = {
  en: {
    short: 'DD/MM/YYYY',
    medium: 'D MMMM YYYY',
    long: 'MMMM D, YYYY',
    full: 'EEEE, D MMMM YYYY',
  },
  am: {
    short: 'DD/MM/YYYY',
    medium: 'D MMMM YYYY',
    long: 'MMMM D ቀን YYYY ዓ.ም.',
    full: 'EEEE፣ D MMMM YYYY ዓ.ም.',
  },
};

const ETHIOPIAN_TOKEN_REGEX = /\b(YYYY|MMMM|MM|M|DD|D|EEEE)\b/g;

/**
 * Formats a valid Ethiopian date using presets (`short`, `medium`, `long`, `full`)
 * or custom pattern tokens (`YYYY`, `MMMM`, `MM`, `M`, `DD`, `D`, `EEEE`).
 *
 * Examples:
 * - `formatEthiopian({ year: 2019, month: 4, day: 17 })` -> `"17 Tahsas 2019"`
 * - `formatEthiopian({ year: 2019, month: 4, day: 17 }, { lang: 'am' })` -> `"17 ታኅሣሥ 2019"`
 * - `formatEthiopian('2019-04-17', { style: 'short' })` -> `"17/04/2019"`
 * - `formatEthiopian('2019-04-17', { style: 'full', lang: 'am' })` -> `"ቅዳሜ፣ 17 ታኅሣሥ 2019 ዓ.ም."`
 *
 * @param input Ethiopian date (`string | CalendarDate | DateTuple`)
 * @param optionsOrPattern Formatting options or custom token pattern string
 * @returns Formatted Ethiopian date string
 * @throws TypeError or RangeError on invalid date, unsupported locale, or invalid style/pattern
 */
export function formatEthiopian(
  input: DateInput,
  optionsOrPattern?: FormatEthiopianOptions | DateFormatPattern
): string {
  const { year, month, day } = parseDateInput(input);
  assertValidEthiopianDate(year, month, day);

  let options: FormatEthiopianOptions;
  if (typeof optionsOrPattern === 'string') {
    options = { pattern: optionsOrPattern };
  } else if (optionsOrPattern === undefined) {
    options = {};
  } else if (
    typeof optionsOrPattern === 'object' &&
    optionsOrPattern !== null &&
    !Array.isArray(optionsOrPattern)
  ) {
    options = optionsOrPattern;
  } else {
    throw new TypeError('Expected formatting options object or pattern string.');
  }

  const locale = resolveFormatLocale(options);
  const style = options.style ?? 'medium';
  if (typeof style !== 'string' || !(style in ETHIOPIAN_STYLE_PATTERNS[locale])) {
    throw new RangeError(
      `Unsupported date style: "${String(style)}". Supported styles are: short, medium, long, full.`
    );
  }

  if (options.geez !== undefined && typeof options.geez !== 'boolean') {
    throw new TypeError('Expected options.geez to be a boolean.');
  }
  const useGeez = options.geez ?? false;

  let pattern: string;
  if (options.pattern !== undefined) {
    if (typeof options.pattern !== 'string') {
      throw new TypeError('Expected options.pattern to be a string.');
    }
    pattern = options.pattern;
  } else {
    pattern = ETHIOPIAN_STYLE_PATTERNS[locale][style];
  }

  const yyyy = useGeez ? toGeezNumerals(year) : String(year).padStart(4, '0');
  const mm = useGeez ? toGeezNumerals(month) : String(month).padStart(2, '0');
  const m = useGeez ? toGeezNumerals(month) : String(month);
  const dd = useGeez ? toGeezNumerals(day) : String(day).padStart(2, '0');
  const d = useGeez ? toGeezNumerals(day) : String(day);

  // Lazy-resolve localized names only when the pattern requests them
  let monthName: string | undefined;
  let weekdayName: string | undefined;

  return pattern.replace(ETHIOPIAN_TOKEN_REGEX, (token) => {
    switch (token) {
      case 'YYYY':
        return yyyy;
      case 'MMMM':
        if (monthName === undefined) {
          monthName = MONTH_NAMES_BY_LOCALE[locale][month] ?? '';
        }
        return monthName;
      case 'MM':
        return mm;
      case 'M':
        return m;
      case 'DD':
        return dd;
      case 'D':
        return d;
      case 'EEEE':
        if (weekdayName === undefined) {
          weekdayName = getEthiopianWeekdayName(year, month, day, { lang: locale });
        }
        return weekdayName;
      default:
        return token;
    }
  });
}

/**
 * Formats an Ethiopian date with its localized month name.
 * Example:
 * - English: "Meskerem 1, 2016"
 * - Amharic: "መስከረም 1 ቀን 2016 ዓ.ም."
 *
 * @param date Ethiopian date
 * @param options Localization options
 * @returns Formatted string
 */
export function formatEthiopianText(
  date: CalendarDate,
  options: EthiopianFormatOptions = { lang: 'en' }
): string {
  if (!date || typeof date !== 'object') {
    throw new TypeError('Expected a CalendarDate object { year, month, day }.');
  }

  const { year, month, day } = date;
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new TypeError('Date components { year, month, day } must be integers.');
  }
  if (month < 1 || month > 13) {
    throw new RangeError(`Invalid Ethiopian month: ${month}. Must be between 1 and 13.`);
  }

  if (options?.lang === 'am') {
    const monthName = ETHIOPIAN_MONTH_NAMES_AM[month] ?? '';
    return `${monthName} ${day} ቀን ${year} ዓ.ም.`;
  }

  const monthName = ETHIOPIAN_MONTH_NAMES_EN[month] ?? '';
  return `${monthName} ${day}, ${year}`;
}

/**
 * Formats a Gregorian date with its standard English month name.
 * Example: "September 12, 2023"
 */
export function formatGregorianText(date: CalendarDate): string {
  if (!date || typeof date !== 'object') {
    throw new TypeError('Expected a CalendarDate object { year, month, day }.');
  }

  const { year, month, day } = date;
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new TypeError('Date components { year, month, day } must be integers.');
  }
  if (month < 1 || month > 12) {
    throw new RangeError(`Invalid Gregorian month: ${month}. Must be between 1 and 12.`);
  }

  const monthName = GREGORIAN_MONTH_NAMES_EN[month] ?? '';
  return `${monthName} ${day}, ${year}`;
}
