/**
 * Julian Day Number (JDN) of Ethiopian calendar epoch:
 * Year 1, Meskerem 1 corresponds to JDN 1,724,221
 * (August 29, 8 CE in the Julian proleptic calendar; August 27, 8 CE in proleptic Gregorian).
 */
export const ETHIOPIAN_EPOCH_JDN = 1724221;

/**
 * Minimum supported calendar year (proleptic Ethiopian year 1).
 */
export const MIN_SUPPORTED_YEAR = 1;

/**
 * Maximum supported calendar year for 4-digit arithmetic safety.
 */
export const MAX_SUPPORTED_YEAR = 9999;

/**
 * Standard days in Gregorian months (1-indexed, index 0 unused).
 * February (index 2) is 28 in common years, 29 in leap years.
 */
export const GREGORIAN_MONTH_DAYS: readonly number[] = [
  0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
];

/**
 * Standard transliterated English names of Ethiopian months (1-indexed).
 */
export const ETHIOPIAN_MONTH_NAMES_EN: readonly string[] = [
  '',
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Meyazya',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
];

/**
 * Ge'ez / Amharic names of Ethiopian months (1-indexed).
 */
export const ETHIOPIAN_MONTH_NAMES_AM: readonly string[] = [
  '',
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜ',
];

/**
 * Tigrinya names of Ethiopian months (1-indexed), aligned with Unicode CLDR (`ti-u-ca-ethiopic`).
 */
export const ETHIOPIAN_MONTH_NAMES_TI: readonly string[] = [
  '',
  'መስከረም',
  'ጥቅምቲ',
  'ሕዳር',
  'ታሕሳስ',
  'ጥሪ',
  'ለካቲት',
  'መጋቢት',
  'ሚያዚያ',
  'ጉንበት',
  'ሰነ',
  'ሓምለ',
  'ነሓሰ',
  'ጷጉሜ',
];

/**
 * Afan Oromo names of Ethiopian months (1-indexed).
 * Note: Ordered by the standard Ethiopian calendar sequence (Meskerem -> Pagume);
 * orthography variants exist across dialects.
 */
export const ETHIOPIAN_MONTH_NAMES_OM: readonly string[] = [
  '',
  'Fulbaana',
  'Onkoloolessa',
  'Sadaasa',
  'Muddee',
  'Amajjii',
  'Guraandhala',
  'Bitootessa',
  'Eebila',
  'Caamsaa',
  'Waxabajjii',
  'Adoolessa',
  'Hagayya',
  "Qaam’ee",
];

/**
 * Standard English names of Gregorian months (1-indexed).
 */
export const GREGORIAN_MONTH_NAMES_EN: readonly string[] = [
  '',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * English day-of-week names (0 = Sunday through 6 = Saturday).
 */
export const ETHIOPIAN_WEEKDAY_NAMES_EN: readonly string[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Amharic day-of-week names (0 = እሑድ/Sunday through 6 = ቅዳሜ/Saturday).
 */
export const ETHIOPIAN_WEEKDAY_NAMES_AM: readonly string[] = [
  'እሑድ',
  'ሰኞ',
  'ማክሰኞ',
  'ረቡዕ',
  'ሐሙስ',
  'ዓርብ',
  'ቅዳሜ',
];

/**
 * Tigrinya day-of-week names (0 = ሰንበት/Sunday through 6 = ቀዳም/Saturday).
 */
export const ETHIOPIAN_WEEKDAY_NAMES_TI: readonly string[] = [
  'ሰንበት',
  'ሰኑይ',
  'ሰሉስ',
  'ረቡዕ',
  'ሓሙስ',
  'ዓርቢ',
  'ቀዳም',
];

/**
 * Afan Oromo day-of-week names (0 = Dilbata/Sunday through 6 = Sanbata/Saturday).
 */
export const ETHIOPIAN_WEEKDAY_NAMES_OM: readonly string[] = [
  'Dilbata',
  'Wiixata',
  'Kibxata',
  'Roobii',
  'Kamisa',
  'Jimaata',
  'Sanbata',
];
