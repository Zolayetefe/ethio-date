import {
  ETHIOPIAN_WEEKDAY_NAMES_EN,
  GREGORIAN_MONTH_DAYS,
  GREGORIAN_MONTH_NAMES_EN,
  MIN_SUPPORTED_YEAR,
} from './constants.js';
import { fromGeezNumerals } from './geez.js';
import { ethiopianToJDN, gregorianToJDN } from './jdn.js';
import { resolveEthiopianLocale } from './locales.js';
import type {
  DateFormatPattern,
  EthiopianDate,
  GregorianDate,
  ParseEthiopianOptions,
  ParseGregorianOptions,
} from './types.js';
import {
  assertValidEthiopianDate,
  assertValidGregorianDate,
} from './validation.js';

// Upper Gregorian date corresponding to Ethiopian 9999-13-06 (ISO expanded "+010007-11-10").
const MAX_EXPANDED_GREGORIAN_YEAR = 10007;
const MAX_EXPANDED_GREGORIAN_MONTH = 11;
const MAX_EXPANDED_GREGORIAN_DAY = 10;

type FormatToken = 'YYYYYY' | 'YYYY' | 'MMMM' | 'EEEE' | 'MM' | 'DD' | 'M' | 'D';

type PatternPart =
  | { readonly kind: 'token'; readonly value: FormatToken }
  | { readonly kind: 'literal'; readonly value: string };

const KNOWN_TOKENS: readonly FormatToken[] = [
  'YYYYYY',
  'YYYY',
  'MMMM',
  'EEEE',
  'MM',
  'DD',
  'M',
  'D',
];

function isAsciiWordChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (
    (code >= 48 && code <= 57) || // 0-9
    (code >= 65 && code <= 90) || // A-Z
    (code >= 97 && code <= 122) || // a-z
    code === 95 // _
  );
}

function isAsciiDigit(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 48 && code <= 57;
}

function isGeezNumeralChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 0x1369 && code <= 0x137c;
}

function decomposeWordRun(run: string): FormatToken[] | null {
  const tokens: FormatToken[] = [];
  let pos = 0;

  while (pos < run.length) {
    let matched: FormatToken | undefined;
    for (const token of KNOWN_TOKENS) {
      if (run.startsWith(token, pos)) {
        matched = token;
        break;
      }
    }
    if (!matched) {
      return null;
    }
    tokens.push(matched);
    pos += matched.length;
  }

  return tokens.length > 0 ? tokens : null;
}

/**
 * Tokenizes a date pattern left-to-right deterministically.
 *
 * Contiguous ASCII word runs (e.g. `YYYYMMDD`, `MMMM`, `EEEE`) are treated as tokens
 * only when the entire run decomposes into known format tokens. Otherwise, the run is
 * preserved as literal text (e.g. `Day`, `of`).
 */
function tokenizePattern(pattern: string): PatternPart[] {
  const parts: PatternPart[] = [];
  let i = 0;

  while (i < pattern.length) {
    const ch = pattern[i]!;
    if (isAsciiWordChar(ch)) {
      let end = i + 1;
      while (end < pattern.length && isAsciiWordChar(pattern[end]!)) {
        end++;
      }
      const run = pattern.slice(i, end);
      const decomposed = decomposeWordRun(run);
      if (decomposed) {
        for (const token of decomposed) {
          parts.push({ kind: 'token', value: token });
        }
      } else {
        parts.push({ kind: 'literal', value: run });
      }
      i = end;
      continue;
    }

    let end = i + 1;
    while (end < pattern.length && !isAsciiWordChar(pattern[end]!)) {
      end++;
    }
    parts.push({ kind: 'literal', value: pattern.slice(i, end) });
    i = end;
  }

  return parts;
}

function normalizeName(value: string): string {
  // Normalize apostrophe/glottal variants (', ’, ʻ, ʿ) for Afan Oromo month names like "Qaam’ee"
  return value.replace(/['\u02bb\u02bf]/g, '’').toLowerCase();
}

interface NameCandidate {
  readonly index: number;
  readonly normalized: string;
}

function buildNameCandidates(names: readonly string[], startIndex: number): NameCandidate[] {
  const candidates: NameCandidate[] = [];
  for (let i = startIndex; i < names.length; i++) {
    const name = names[i];
    if (name !== undefined && name.length > 0) {
      candidates.push({ index: i, normalized: normalizeName(name) });
    }
  }
  // Match longest candidate first to avoid prefix shadowing
  candidates.sort((a, b) => b.normalized.length - a.normalized.length);
  return candidates;
}

function matchNameAtCursor(
  input: string,
  cursor: number,
  candidates: readonly NameCandidate[]
): { readonly index: number; readonly nextCursor: number } | null {
  const remaining = normalizeName(input.slice(cursor));
  for (const candidate of candidates) {
    if (remaining.startsWith(candidate.normalized)) {
      return {
        index: candidate.index,
        nextCursor: cursor + candidate.normalized.length,
      };
    }
  }
  return null;
}

function readAsciiDigits(
  input: string,
  cursor: number,
  minLen: number,
  maxLen: number,
  token: FormatToken
): { readonly value: number; readonly nextCursor: number } {
  let end = cursor;
  while (end < input.length && end - cursor < maxLen && isAsciiDigit(input[end]!)) {
    end++;
  }

  const len = end - cursor;
  if (len < minLen) {
    const found = input.slice(cursor, cursor + Math.max(1, maxLen));
    throw new RangeError(
      `Invalid value for token "${token}" at index ${cursor} in "${input}": expected ${minLen === maxLen ? `${minLen}` : `${minLen}-${maxLen}`} digits, found "${found}".`
    );
  }

  // Reject extra immediately-following digits when this is a fixed-width standalone token
  if (minLen === maxLen && end < input.length && isAsciiDigit(input[end]!)) {
    throw new RangeError(
      `Unexpected extra digit for token "${token}" at index ${end} in "${input}".`
    );
  }

  return {
    value: Number.parseInt(input.slice(cursor, end), 10),
    nextCursor: end,
  };
}

function readGeezNumber(
  input: string,
  cursor: number,
  token: FormatToken
): { readonly value: number; readonly nextCursor: number } {
  let end = cursor;
  while (end < input.length && isGeezNumeralChar(input[end]!)) {
    end++;
  }

  if (end === cursor) {
    throw new RangeError(
      `Invalid Ge'ez numeral for token "${token}" at index ${cursor} in "${input}".`
    );
  }

  const slice = input.slice(cursor, end);
  const value = fromGeezNumerals(slice);
  return { value, nextCursor: end };
}

function assignComponent(
  current: number | undefined,
  next: number,
  label: string,
  input: string
): number {
  if (current !== undefined && current !== next) {
    throw new RangeError(
      `Conflicting ${label} values (${current} vs ${next}) in "${input}".`
    );
  }
  return next;
}

function validateParseArgs(
  input: unknown,
  pattern: unknown,
  options: unknown
): { readonly input: string; readonly pattern: string } {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected date string to parse, received: ${typeof input}.`);
  }
  if (typeof pattern !== 'string') {
    throw new TypeError(`Expected format pattern string, received: ${typeof pattern}.`);
  }
  if (pattern.length === 0) {
    throw new RangeError('Format pattern must not be empty.');
  }
  if (
    options !== undefined &&
    (typeof options !== 'object' || options === null || Array.isArray(options))
  ) {
    throw new TypeError('Expected options to be an object.');
  }
  return { input, pattern };
}

interface ParsedFields {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly weekday: number | undefined;
  readonly usedExpandedYear: boolean;
}

function parseWithPattern(
  input: string,
  pattern: string,
  monthNames: readonly string[],
  weekdayNames: readonly string[],
  useGeez: boolean,
  calendarLabel: string
): ParsedFields {
  const parts = tokenizePattern(pattern);

  let hasYear = false;
  let hasMonth = false;
  let hasDay = false;
  for (const part of parts) {
    if (part.kind !== 'token') continue;
    if (part.value === 'YYYY' || part.value === 'YYYYYY') hasYear = true;
    else if (part.value === 'MM' || part.value === 'M' || part.value === 'MMMM') hasMonth = true;
    else if (part.value === 'DD' || part.value === 'D') hasDay = true;
  }

  if (!hasYear || !hasMonth || !hasDay) {
    const missing: string[] = [];
    if (!hasYear) missing.push('year (YYYY or +YYYYYY)');
    if (!hasMonth) missing.push('month (M, MM, or MMMM)');
    if (!hasDay) missing.push('day (D or DD)');
    throw new RangeError(
      `Format pattern "${pattern}" is missing required token(s): ${missing.join(', ')}.`
    );
  }

  const monthCandidates = buildNameCandidates(monthNames, 1);
  const weekdayCandidates = buildNameCandidates(weekdayNames, 0);

  let cursor = 0;
  let year: number | undefined;
  let month: number | undefined;
  let day: number | undefined;
  let weekday: number | undefined;
  let usedExpandedYear = false;

  for (let p = 0; p < parts.length; p++) {
    const part = parts[p]!;
    if (part.kind === 'literal') {
      if (!input.startsWith(part.value, cursor)) {
        const found = input.slice(cursor, cursor + part.value.length);
        throw new RangeError(
          `Expected "${part.value}" at index ${cursor} in "${input}" for pattern "${pattern}", found "${found}".`
        );
      }
      cursor += part.value.length;
      continue;
    }

    const token = part.value;
    if (token === 'MMMM') {
      const match = matchNameAtCursor(input, cursor, monthCandidates);
      if (!match) {
        throw new RangeError(
          `Unrecognized ${calendarLabel} month name at index ${cursor} in "${input}" for pattern "${pattern}".`
        );
      }
      month = assignComponent(month, match.index, 'month', input);
      cursor = match.nextCursor;
      continue;
    }

    if (token === 'EEEE') {
      const match = matchNameAtCursor(input, cursor, weekdayCandidates);
      if (!match) {
        throw new RangeError(
          `Unrecognized ${calendarLabel} weekday name at index ${cursor} in "${input}" for pattern "${pattern}".`
        );
      }
      weekday = assignComponent(weekday, match.index, 'weekday', input);
      cursor = match.nextCursor;
      continue;
    }

    const nextPart = parts[p + 1];
    const isAdjacentFixedDigit =
      !useGeez &&
      nextPart?.kind === 'token' &&
      (nextPart.value === 'YYYYYY' || nextPart.value === 'YYYY' || nextPart.value === 'MM' || nextPart.value === 'DD');

    let numResult: { readonly value: number; readonly nextCursor: number };
    if (token === 'YYYYYY') {
      if (calendarLabel !== 'Gregorian') {
        throw new RangeError(
          `Expanded 6-digit year token "YYYYYY" is only supported by parseGregorian().`
        );
      }
      const prevPart = parts[p - 1];
      if (!prevPart || prevPart.kind !== 'literal' || !prevPart.value.endsWith('+')) {
        throw new RangeError(
          `ISO 8601 expanded year token "YYYYYY" must be preceded by "+" (e.g. "+YYYYYY-MM-DD").`
        );
      }
      if (useGeez) {
        throw new RangeError(`Expanded year token "YYYYYY" does not support Ge'ez numerals.`);
      }
      usedExpandedYear = true;
      numResult = isAdjacentFixedDigit
        ? readAdjacentFixedDigits(input, cursor, 6, token)
        : readAsciiDigits(input, cursor, 6, 6, token);
    } else if (useGeez) {
      numResult = readGeezNumber(input, cursor, token);
    } else if (token === 'YYYY') {
      if (isAdjacentFixedDigit) {
        numResult = readAdjacentFixedDigits(input, cursor, 4, token);
      } else {
        numResult = readAsciiDigits(input, cursor, 4, 4, token);
      }
    } else if (token === 'MM' || token === 'DD') {
      if (isAdjacentFixedDigit) {
        numResult = readAdjacentFixedDigits(input, cursor, 2, token);
      } else {
        numResult = readAsciiDigits(input, cursor, 2, 2, token);
      }
    } else {
      numResult = readAsciiDigits(input, cursor, 1, 2, token);
    }

    if (token === 'YYYY' || token === 'YYYYYY') {
      year = assignComponent(year, numResult.value, 'year', input);
    } else if (token === 'MM' || token === 'M') {
      month = assignComponent(month, numResult.value, 'month', input);
    } else {
      day = assignComponent(day, numResult.value, 'day', input);
    }
    cursor = numResult.nextCursor;
  }

  if (cursor !== input.length) {
    throw new RangeError(
      `Unexpected trailing characters "${input.slice(cursor)}" at index ${cursor} in "${input}" for pattern "${pattern}".`
    );
  }

  return {
    year: year!,
    month: month!,
    day: day!,
    weekday,
    usedExpandedYear,
  };
}

function readAdjacentFixedDigits(
  input: string,
  cursor: number,
  width: number,
  token: FormatToken
): { readonly value: number; readonly nextCursor: number } {
  let end = cursor;
  while (end < input.length && end - cursor < width && isAsciiDigit(input[end]!)) {
    end++;
  }
  if (end - cursor !== width) {
    const found = input.slice(cursor, cursor + width);
    throw new RangeError(
      `Invalid value for token "${token}" at index ${cursor} in "${input}": expected ${width} digits, found "${found}".`
    );
  }
  return {
    value: Number.parseInt(input.slice(cursor, end), 10),
    nextCursor: end,
  };
}

/**
 * Strictly parses an Ethiopian date string using an explicit format pattern.
 *
 * Supported tokens: `YYYY`, `MMMM`, `MM`, `M`, `DD`, `D`, `EEEE`.
 * Rejects invalid dates, invalid Pagume days, incomplete input, unexpected characters,
 * and mismatched weekday names. Never silently normalizes invalid dates.
 *
 * Examples:
 * - `parseEthiopian('01/01/2019', 'DD/MM/YYYY')` -> `{ year: 2019, month: 1, day: 1 }`
 * - `parseEthiopian('8 Tahsas 2019', 'D MMMM YYYY', { lang: 'en' })` -> `{ year: 2019, month: 4, day: 8 }`
 * - `parseEthiopian('፲፯ ታኅሣሥ ፳፻፲፱', 'D MMMM YYYY', { lang: 'am', geez: true })` -> `{ year: 2019, month: 4, day: 17 }`
 *
 * @param input Date string to parse
 * @param pattern Explicit format pattern matching `input`
 * @param options Parsing options (`lang`, `geez`)
 * @returns Validated {@link EthiopianDate}
 * @throws TypeError on invalid argument types
 * @throws RangeError on format mismatch, unsupported locale, invalid date, or weekday mismatch
 */
export function parseEthiopian(
  input: string,
  pattern: DateFormatPattern,
  options?: ParseEthiopianOptions
): EthiopianDate {
  const args = validateParseArgs(input, pattern, options);
  const locale = resolveEthiopianLocale(options);

  if (options?.geez !== undefined && typeof options.geez !== 'boolean') {
    throw new TypeError('Expected options.geez to be a boolean.');
  }
  const useGeez = options?.geez ?? false;

  const parsed = parseWithPattern(
    args.input,
    args.pattern,
    locale.months,
    locale.weekdays,
    useGeez,
    'Ethiopian'
  );

  assertValidEthiopianDate(parsed.year, parsed.month, parsed.day);

  if (parsed.weekday !== undefined) {
    const actualWeekday = (ethiopianToJDN(parsed.year, parsed.month, parsed.day) + 1) % 7;
    if (actualWeekday !== parsed.weekday) {
      const expectedName = locale.weekdays[actualWeekday] ?? String(actualWeekday);
      const givenName = locale.weekdays[parsed.weekday] ?? String(parsed.weekday);
      throw new RangeError(
        `Weekday mismatch for Ethiopian date ${String(parsed.year).padStart(4, '0')}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}: expected "${expectedName}", found "${givenName}".`
      );
    }
  }

  return { year: parsed.year, month: parsed.month, day: parsed.day };
}

function assertValidGregorianExpandedDate(year: number, month: number, day: number): void {
  if (year < MIN_SUPPORTED_YEAR || year > MAX_EXPANDED_GREGORIAN_YEAR) {
    throw new RangeError(
      `Expanded Gregorian year ${year} is outside supported range [${MIN_SUPPORTED_YEAR}, ${MAX_EXPANDED_GREGORIAN_YEAR}].`
    );
  }
  if (month < 1 || month > 12) {
    throw new RangeError(`Invalid Gregorian month: ${month}. Must be between 1 and 12.`);
  }
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const maxDay = month === 2 ? (isLeap ? 29 : 28) : (GREGORIAN_MONTH_DAYS[month] ?? 30);
  if (day < 1 || day > maxDay) {
    throw new RangeError(
      `Invalid day ${day} for Gregorian month ${month} in year ${year}. Month has ${maxDay} days.`
    );
  }
  if (
    year === MAX_EXPANDED_GREGORIAN_YEAR &&
    (month > MAX_EXPANDED_GREGORIAN_MONTH ||
      (month === MAX_EXPANDED_GREGORIAN_MONTH && day > MAX_EXPANDED_GREGORIAN_DAY))
  ) {
    throw new RangeError(
      `Expanded Gregorian date +${String(year).padStart(6, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} exceeds the maximum supported Ethiopian-equivalent date (+010007-11-10).`
    );
  }
}

/**
 * Strictly parses a Gregorian date string using an explicit format pattern.
 *
 * Supported tokens: `YYYY`, `+YYYYYY` (ISO 8601 expanded year up to `+010007-11-10`),
 * `MMMM` (English), `MM`, `M`, `DD`, `D`, `EEEE` (English).
 * Rejects invalid dates (including invalid Feb 29), incomplete input, unexpected characters,
 * and mismatched weekday names. Does not rely on `Date.parse()`.
 *
 * Examples:
 * - `parseGregorian('2026-10-16', 'YYYY-MM-DD')` -> `{ year: 2026, month: 10, day: 16 }`
 * - `parseGregorian('+010007-11-10', '+YYYYYY-MM-DD')` -> `{ year: 10007, month: 11, day: 10 }`
 * - `parseGregorian('16 October 2026', 'D MMMM YYYY')` -> `{ year: 2026, month: 10, day: 16 }`
 *
 * @param input Date string to parse
 * @param pattern Explicit format pattern matching `input`
 * @param options Parsing options (`lang`, currently only `'en'`)
 * @returns Validated {@link GregorianDate}
 * @throws TypeError on invalid argument types
 * @throws RangeError on format mismatch, unsupported locale, invalid date, or weekday mismatch
 */
export function parseGregorian(
  input: string,
  pattern: DateFormatPattern,
  options?: ParseGregorianOptions
): GregorianDate {
  const args = validateParseArgs(input, pattern, options);

  const lang = options?.lang ?? 'en';
  if (typeof lang !== 'string') {
    throw new TypeError('Expected options.lang to be a string.');
  }
  if (lang !== 'en') {
    throw new RangeError(
      `Unsupported locale for parseGregorian: "${lang}". Currently supported locale: en.`
    );
  }

  const parsed = parseWithPattern(
    args.input,
    args.pattern,
    GREGORIAN_MONTH_NAMES_EN,
    ETHIOPIAN_WEEKDAY_NAMES_EN,
    false,
    'Gregorian'
  );

  if (parsed.usedExpandedYear) {
    assertValidGregorianExpandedDate(parsed.year, parsed.month, parsed.day);
  } else {
    assertValidGregorianDate(parsed.year, parsed.month, parsed.day);
  }

  if (parsed.weekday !== undefined) {
    const actualWeekday = (gregorianToJDN(parsed.year, parsed.month, parsed.day) + 1) % 7;
    if (actualWeekday !== parsed.weekday) {
      const expectedName = ETHIOPIAN_WEEKDAY_NAMES_EN[actualWeekday] ?? String(actualWeekday);
      const givenName = ETHIOPIAN_WEEKDAY_NAMES_EN[parsed.weekday] ?? String(parsed.weekday);
      throw new RangeError(
        `Weekday mismatch for Gregorian date ${String(parsed.year).padStart(4, '0')}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}: expected "${expectedName}", found "${givenName}".`
      );
    }
  }

  return { year: parsed.year, month: parsed.month, day: parsed.day };
}
