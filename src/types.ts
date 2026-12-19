/**
 * Represents a calendar date with year, month, and day components.
 * Months are 1-based:
 * - Gregorian: 1 (January) through 12 (December)
 * - Ethiopian: 1 (Meskerem) through 13 (Pagume)
 */
export interface CalendarDate {
  /** Full calendar year (e.g., 2026 or 2019) */
  readonly year: number;
  /** 1-based calendar month */
  readonly month: number;
  /** 1-based calendar day of month */
  readonly day: number;
}

/**
 * An Ethiopian calendar date.
 * Meskerem = 1 ... Nehase = 12, Pagume = 13.
 */
export type EthiopianDate = CalendarDate;

/**
 * A Gregorian calendar date.
 * January = 1 ... December = 12.
 */
export type GregorianDate = CalendarDate;

/**
 * A 3-element tuple [year, month, day] representing a calendar date.
 */
export type DateTuple = readonly [year: number, month: number, day: number];

/**
 * Acceptable input representations for a date:
 * - ISO string: "YYYY-MM-DD" or "YYYY-M-D"
 * - Object: { year, month, day }
 * - Tuple: [year, month, day]
 */
export type DateInput = string | CalendarDate | DateTuple;

/**
 * 1-based Ethiopian month number:
 * 1: Meskerem, 2: Tikimt, 3: Hidar, 4: Tahsas, 5: Tir, 6: Yekatit,
 * 7: Megabit, 8: Meyazya, 9: Ginbot, 10: Sene, 11: Hamle, 12: Nehase, 13: Pagume.
 */
export type EthiopianMonth = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

/**
 * 1-based Gregorian month number:
 * 1: January ... 12: December.
 */
export type GregorianMonth = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * Options for converting from a JavaScript Date instance.
 */
export interface JSDateOptions {
  /**
   * Target IANA time zone (e.g., 'UTC', 'Africa/Addis_Ababa', 'America/New_York').
   * Defaults to 'UTC' to guarantee deterministic, machine-independent behavior.
   */
  readonly timeZone?: string;
}

/**
 * Common date formatting patterns.
 */
export type DateFormatPattern =
  | 'YYYY-MM-DD'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY/MM/DD'
  | 'D MMMM YYYY'
  | 'EEEE, D MMMM YYYY'
  | string;

/**
 * Named date formatting styles for Ethiopian dates.
 */
export type EthiopianDateStyle = 'full' | 'long' | 'medium' | 'short';

/**
 * Supported localization codes:
 * - `'en'`: English (transliterated Ethiopian names)
 * - `'am'`: Amharic
 * - `'ti'`: Tigrinya
 * - `'om'`: Afan Oromo
 */
export type SupportedLocale = 'en' | 'am' | 'ti' | 'om';

/**
 * Zero-based day of the week index matching JavaScript `Date.prototype.getDay()`:
 * `0` = Sunday, `1` = Monday, `2` = Tuesday, `3` = Wednesday,
 * `4` = Thursday, `5` = Friday, `6` = Saturday.
 */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Options for retrieving localized weekday names.
 */
export interface WeekdayNameOptions {
  /** Target locale (`'en'`, `'am'`, `'ti'`, or `'om'`). Defaults to `'en'`. */
  readonly lang?: SupportedLocale;
}

/**
 * Options for {@link parseEthiopian}.
 */
export interface ParseEthiopianOptions {
  /** Locale for localized month and weekday names (`'en'`, `'am'`, `'ti'`, or `'om'`). Defaults to `'en'`. */
  readonly lang?: SupportedLocale;
  /** Parse numeric tokens (`YYYY`, `MM`, `M`, `DD`, `D`) using canonical Ge'ez numerals. Defaults to `false`. */
  readonly geez?: boolean;
}

/**
 * Options for {@link parseGregorian}.
 */
export interface ParseGregorianOptions {
  /** Locale for Gregorian month and weekday names. Only `'en'` is currently supported. Defaults to `'en'`. */
  readonly lang?: 'en';
}

/**
 * Explicit calendar system identifier for calendar-aware operations.
 */
export type CalendarSystem = 'ethiopian' | 'gregorian';

/**
 * Options specifying which calendar system date inputs and outputs represent.
 */
export interface CalendarOptions {
  /** Target calendar system (`'ethiopian'` or `'gregorian'`). */
  readonly calendar: CalendarSystem;
}

/**
 * Ordering result returned by {@link compareDates}:
 * - `-1`: first date is earlier than the second
 * - `0`: both dates represent the same calendar day
 * - `1`: first date is later than the second
 */
export type ComparisonResult = -1 | 0 | 1;

/**
 * Options for range operations ({@link isWithinRange} and {@link getDaysInRange}).
 */
export interface RangeOptions extends CalendarOptions {
  /** Include the start boundary date in the range. Defaults to `true`. */
  readonly inclusiveStart?: boolean;
  /** Include the end boundary date in the range. Defaults to `true`. */
  readonly inclusiveEnd?: boolean;
}

/**
 * Metadata for a single calendar month returned by {@link getMonthInfo}.
 */
export interface MonthInfo {
  /** Calendar system of the described month. */
  readonly calendar: CalendarSystem;
  /** Full calendar year. */
  readonly year: number;
  /** 1-based month number (1–13 for Ethiopian, 1–12 for Gregorian). */
  readonly month: number;
  /** Total number of days in the month (28–31 for Gregorian; 30, 5, or 6 for Ethiopian). */
  readonly daysInMonth: number;
  /** 0-based weekday index (`0` = Sunday .. `6` = Saturday) of day 1. */
  readonly firstWeekday: Weekday;
  /** 0-based weekday index (`0` = Sunday .. `6` = Saturday) of the last day. */
  readonly lastWeekday: Weekday;
}
