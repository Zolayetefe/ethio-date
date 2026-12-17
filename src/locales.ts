import {
  ETHIOPIAN_MONTH_NAMES_AM,
  ETHIOPIAN_MONTH_NAMES_EN,
  ETHIOPIAN_MONTH_NAMES_OM,
  ETHIOPIAN_MONTH_NAMES_TI,
  ETHIOPIAN_WEEKDAY_NAMES_AM,
  ETHIOPIAN_WEEKDAY_NAMES_EN,
  ETHIOPIAN_WEEKDAY_NAMES_OM,
  ETHIOPIAN_WEEKDAY_NAMES_TI,
} from './constants.js';
import type { EthiopianDateStyle, SupportedLocale } from './types.js';

/**
 * Cultural formatting labels associated with a locale.
 */
export interface EthiopianLocaleLabels {
  /** Optional word placed after the day number in long dates (e.g. Amharic `"ቀን"`). */
  readonly dayMarker?: string;
  /** Optional era suffix (e.g. Amharic `"ዓ.ም."`). */
  readonly era?: string;
}

/**
 * Complete localization bundle for an Ethiopian calendar language.
 * Separated from date-conversion arithmetic so new languages can be added declaratively.
 */
export interface EthiopianLocaleData {
  /** BCP-47 / ISO 639-1 language code. */
  readonly code: SupportedLocale | (string & {});
  /** Human-readable language name. */
  readonly name: string;
  /** 1-indexed Ethiopian month names (index 0 is empty string; 1–13 are Meskerem–Pagume). */
  readonly months: readonly string[];
  /** 0-indexed weekday names (`0` = Sunday through `6` = Saturday). */
  readonly weekdays: readonly string[];
  /** Optional cultural day/era labels. */
  readonly labels: EthiopianLocaleLabels;
  /** Preset formatting patterns for `'short'`, `'medium'`, `'long'`, and `'full'`. */
  readonly patterns: Readonly<Record<EthiopianDateStyle, string>>;
  /** Indicates whether months, weekdays, and cultural formatting labels are fully established. */
  readonly complete: boolean;
  /** Transparency note documenting partial coverage or spelling variants. */
  readonly notes?: string;
}

/**
 * Ordered list of built-in supported locale codes.
 */
export const SUPPORTED_LOCALES: readonly SupportedLocale[] = ['en', 'am', 'ti', 'om'];

/**
 * Centralized localization registry for Ethiopian calendar formatting, month names, and weekdays.
 */
export const ETHIOPIAN_LOCALES: Readonly<Record<SupportedLocale, EthiopianLocaleData>> = {
  en: {
    code: 'en',
    name: 'English',
    months: ETHIOPIAN_MONTH_NAMES_EN,
    weekdays: ETHIOPIAN_WEEKDAY_NAMES_EN,
    labels: {},
    patterns: {
      short: 'DD/MM/YYYY',
      medium: 'D MMMM YYYY',
      long: 'MMMM D, YYYY',
      full: 'EEEE, D MMMM YYYY',
    },
    complete: true,
  },
  am: {
    code: 'am',
    name: 'Amharic',
    months: ETHIOPIAN_MONTH_NAMES_AM,
    weekdays: ETHIOPIAN_WEEKDAY_NAMES_AM,
    labels: {
      dayMarker: 'ቀን',
      era: 'ዓ.ም.',
    },
    patterns: {
      short: 'DD/MM/YYYY',
      medium: 'D MMMM YYYY',
      long: 'MMMM D ቀን YYYY ዓ.ም.',
      full: 'EEEE፣ D MMMM YYYY ዓ.ም.',
    },
    complete: true,
  },
  ti: {
    code: 'ti',
    name: 'Tigrinya',
    months: ETHIOPIAN_MONTH_NAMES_TI,
    weekdays: ETHIOPIAN_WEEKDAY_NAMES_TI,
    labels: {},
    patterns: {
      short: 'DD/MM/YYYY',
      medium: 'D MMMM YYYY',
      long: 'MMMM D, YYYY',
      full: 'EEEE፣ D MMMM YYYY',
    },
    complete: false,
    notes:
      'Month and weekday names are aligned with Unicode CLDR (ti-u-ca-ethiopic); localized day/era suffix labels are omitted.',
  },
  om: {
    code: 'om',
    name: 'Afan Oromo',
    months: ETHIOPIAN_MONTH_NAMES_OM,
    weekdays: ETHIOPIAN_WEEKDAY_NAMES_OM,
    labels: {},
    patterns: {
      short: 'DD/MM/YYYY',
      medium: 'D MMMM YYYY',
      long: 'MMMM D, YYYY',
      full: 'EEEE, D MMMM YYYY',
    },
    complete: false,
    notes:
      "Weekdays match Unicode CLDR (om) and months follow standard Ethiopian calendar order (Fulbaana–Qaam’ee); localized day/era suffix labels are omitted and dialectal orthography variants exist.",
  },
};

/**
 * Validates and resolves an {@link EthiopianLocaleData} entry from a locale code
 * or an options object `{ lang? }`. Defaults to `'en'`.
 *
 * @throws TypeError if `options` or `lang` has an invalid type
 * @throws RangeError if the requested locale code is not supported
 */
export function resolveEthiopianLocale(
  options?: { readonly lang?: unknown }
): EthiopianLocaleData {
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

  if (!Object.prototype.hasOwnProperty.call(ETHIOPIAN_LOCALES, lang)) {
    throw new RangeError(
      `Unsupported locale: "${lang}". Supported locales are: ${SUPPORTED_LOCALES.join(', ')}.`
    );
  }

  return ETHIOPIAN_LOCALES[lang as SupportedLocale];
}

/**
 * Returns the {@link EthiopianLocaleData} bundle for a supported locale code.
 *
 * @throws TypeError if `lang` is not a string
 * @throws RangeError if `lang` is not in {@link SUPPORTED_LOCALES}
 */
export function getEthiopianLocale(lang: SupportedLocale | string = 'en'): EthiopianLocaleData {
  if (typeof lang !== 'string') {
    throw new TypeError(`Expected locale code to be a string, received: ${typeof lang}.`);
  }
  return resolveEthiopianLocale({ lang });
}
