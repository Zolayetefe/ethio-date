// Core conversion functions
export {
  nowEthiopian,
  nowGregorian,
  toEthiopian,
  toEthiopianBatch,
  toEthiopianFromJSDate,
  toGregorian,
  toGregorianBatch,
} from './converter.js';

// Validation, assertion, and leap-year rules
export {
  assertValidEthiopianDate,
  assertValidGregorianDate,
  getEthiopianDaysInMonth,
  getGregorianDaysInMonth,
  isEthiopianLeapYear,
  isGregorianLeapYear,
  isValidEthiopianDate,
  isValidGregorianDate,
  parseDateInput,
} from './validation.js';

// Strict pattern-based parsing
export {
  parseEthiopian,
  parseGregorian,
} from './parse.js';

// JavaScript and ISO interoperability
export {
  toGregorianISO,
  toJSDate,
} from './interop.js';

// Calendar-aware date arithmetic
export {
  addDays,
  addMonths,
  addYears,
  diffDays,
} from './arithmetic.js';

// Date comparison utilities
export {
  compareDates,
  isAfter,
  isBefore,
  isSameDay,
} from './comparison.js';

// Date range utilities
export {
  getDaysInRange,
  isWithinRange,
} from './range.js';

// Calendar month information
export {
  getMonthInfo,
} from './month.js';

// Formatting helpers
export {
  formatDate,
  formatEthiopian,
  formatEthiopianText,
  formatGregorianText,
  getEthiopianMonthName,
  type EthiopianFormatOptions,
  type FormatEthiopianOptions,
  type FormatLocale,
  type MonthNameOptions,
} from './format.js';

// Ge'ez numeral conversion
export {
  fromGeezNumerals,
  toGeezNumerals,
} from './geez.js';

// Low-level JDN calendar arithmetic
export {
  ethiopianToJDN,
  gregorianToJDN,
  jdnToEthiopian,
  jdnToGregorian,
} from './jdn.js';

// Weekday calculation and localization
export {
  getEthiopianWeekday,
  getEthiopianWeekdayName,
} from './weekday.js';

// Localization architecture
export {
  ETHIOPIAN_LOCALES,
  getEthiopianLocale,
  resolveEthiopianLocale,
  SUPPORTED_LOCALES,
  type EthiopianLocaleData,
  type EthiopianLocaleLabels,
} from './locales.js';

// Constants and metadata
export {
  ETHIOPIAN_EPOCH_JDN,
  ETHIOPIAN_MONTH_NAMES_AM,
  ETHIOPIAN_MONTH_NAMES_EN,
  ETHIOPIAN_MONTH_NAMES_OM,
  ETHIOPIAN_MONTH_NAMES_TI,
  ETHIOPIAN_WEEKDAY_NAMES_AM,
  ETHIOPIAN_WEEKDAY_NAMES_EN,
  ETHIOPIAN_WEEKDAY_NAMES_OM,
  ETHIOPIAN_WEEKDAY_NAMES_TI,
  GREGORIAN_MONTH_DAYS,
  GREGORIAN_MONTH_NAMES_EN,
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
} from './constants.js';

// Domain types
export type {
  CalendarDate,
  CalendarOptions,
  CalendarSystem,
  ComparisonResult,
  DateFormatPattern,
  DateInput,
  DateTuple,
  EthiopianDate,
  EthiopianDateStyle,
  EthiopianMonth,
  GregorianDate,
  GregorianMonth,
  JSDateOptions,
  MonthInfo,
  ParseEthiopianOptions,
  ParseGregorianOptions,
  RangeOptions,
  SupportedLocale,
  Weekday,
  WeekdayNameOptions,
} from './types.js';
