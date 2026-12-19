# Changelog

All notable changes to `ethio-date` are documented in this file.

## [1.2.0] - 2026-12-19

### Added

- **Strict Pattern-Based Parsing**: `parseEthiopian(input, pattern, options?)` and `parseGregorian(input, pattern, options?)` with deterministic left-to-right tokenization (`YYYY`, `+YYYYYY`, `MMMM`, `EEEE`, `MM`, `DD`, `M`, `D`), localized Ethiopian month/weekday names (`en`, `am`, `ti`, `om`), case normalization, Unicode apostrophe/glottal normalization (`'`, `’`, `ʻ`, `ʿ`) for Afan Oromo `Qaam’ee`, opt-in canonical Ge'ez numeral parsing (`{ geez: true }`), weekday mismatch rejection, and strict rejection of invalid dates, Pagume errors, incomplete input, and unexpected characters.
- **JavaScript & ISO Interoperability**: `toGregorianISO(input | (y, m, d))` returning `YYYY-MM-DD` (or ISO 8601 expanded `+YYYYYY-MM-DD` for Gregorian years `10000–10007`) with zero `Date` allocation and no timezone shift, and `toJSDate(input | (y, m, d))` returning a new `Date` at `00:00:00.000Z` via `setUTCFullYear()` across the full Ethiopian range (`1-01-01`–`9999-13-06`), preserving Gregorian years `8–99` (avoiding `Date.UTC()`'s 1900-offset quirk).
- **Calendar-Aware Date Arithmetic**: `addDays()`, `addMonths()`, `addYears()`, and `diffDays()` with explicit `CalendarOptions` (`{ calendar: 'ethiopian' | 'gregorian' }`). Supports signed safe integer offsets, Ethiopian 13-month cycle and Pagume clamping, Gregorian month-end and leap-day clamping, O(1) JDN arithmetic for day operations, and guaranteed immutability.
- **Date Comparison Utilities**: `compareDates()` (`-1 | 0 | 1`), `isBefore()`, `isAfter()`, and `isSameDay()` using O(1) JDN ordering.
- **Date Range Utilities**: `isWithinRange()` and `getDaysInRange()` supporting configurable `inclusiveStart` / `inclusiveEnd` boundaries (inclusive by default), O(1) zero-allocation day counting, and `RangeError` on reversed ranges.
- **Month Information**: `getMonthInfo(year, month, options)` returning `{ calendar, year, month, daysInMonth, firstWeekday, lastWeekday }` with strict year/month validation and a single JDN computation.
- **Completed `ti` and `om` Locales**: Added verified era suffixes (`ዓ/ም` for Tigrinya aligned with CLDR/ICU `ti-ET-u-ca-ethiopic`; `A.L.I.` — *Akka Lakkoofsa Itoophiyaatti* — for Afan Oromo), updated `long`/`full` patterns and `formatEthiopianText()`, and marked both `ti` and `om` as `complete: true` with transparent notes documenting optional day-marker and dialectal spelling variants.
- **Shared Types**: `CalendarSystem`, `CalendarOptions`, `ComparisonResult`, `MonthInfo`, `ParseEthiopianOptions`, `ParseGregorianOptions`, and `RangeOptions`.
- **Testing & Benchmarks**: Added `tests/parse.test.js`, `tests/interop.test.js`, `tests/arithmetic.test.js`, `tests/comparison.test.js`, `tests/range.test.js`, `tests/month.test.js`, and `tests/real-world.test.js`, expanded locale/expanded-year/DST/early-year/boundary tests, added v1.2 benchmark coverage with 3-run medians in `README.md`, and added a v1.2 utilities demo card to the playground.

### Fixed & Improved

- Replaced `formatDate()` inside `toGregorianISO()` with direct string formatting, lifting `toGregorianISO()` median throughput from ~556K ops/sec to ~2.79M ops/sec (~5× faster) and adding ISO 8601 expanded-year output (`+010000-01-01` through `+010007-11-10`).
- Extended the UTC fast-path in `toEthiopianFromJSDate()` to handle `Etc/UTC`, `GMT`, and `Etc/GMT` aliases without allocating `Intl.DateTimeFormat` instances.
- Fixed `benchmarks/benchmark.js` warmup count for batch benchmarks (`10` instead of `50,000`) so `npm run benchmark` finishes in seconds.

### Backward Compatibility Notes (v1.1 → v1.2)

- **Zero Breaking Changes**: All v1.0 and v1.1 public exports, signatures, and core behaviors remain intact, including `parseDateInput()`, `en`/`am` formatting output, `toGregorian(9999, 13, 6)` returning `{ year: 10007, month: 11, day: 10 }`, and `MAX_SUPPORTED_YEAR = 9999` for `isValidGregorianDate()` / `toEthiopian()` / `toEthiopianFromJSDate()`.
- **Locale Output Update (`ti` / `om`)**: `ti` `long`/`full`/`formatEthiopianText` now include verified era suffix `ዓ/ም`, and `om` now includes `A.L.I.`. Both locales are now `complete: true`.
- **Known Limitations**:
  - `parseGregorian()` currently supports English (`lang: 'en'`) month and weekday names only.
  - `toEthiopian()`, `toEthiopianFromJSDate()`, and `isValidGregorianDate()` remain capped at Gregorian `9999-12-31` (`MAX_SUPPORTED_YEAR = 9999`) to preserve v1.0/v1.1 compatibility verified by `tests/validation.test.js` and `scripts/independent-audit.js`.
  - Unseparated variable-width numeric or Ge'ez tokens (e.g., `DMYYYY`) are rejected as ambiguous by strict parsing.

## [1.1.0] - 2026-12-17

### Added

- **Current Date Helpers**: `nowEthiopian(options?)` and `nowGregorian(options?)` with optional IANA `timeZone` support (defaulting to `'UTC'`) via the shared conversion engine without mutating global `Date`.
- **Weekday Calculation & Localization**: `getEthiopianWeekday()` (`0` = Sunday through `6` = Saturday, synchronized with Gregorian JDN) and `getEthiopianWeekdayName()` supporting `'en'`, `'am'`, `'ti'`, and `'om'`, plus `ETHIOPIAN_WEEKDAY_NAMES_*` constants.
- **Enhanced Formatting**: `formatEthiopian(input, optionsOrPattern?)` supporting preset styles (`short`, `medium`, `long`, `full`), single-pass custom pattern tokens (`YYYY`, `MMMM`, `MM`, `M`, `DD`, `D`, `EEEE`), positional `(y, m, d)` arguments, and optional `geez?: boolean` numerals; plus `getEthiopianMonthName(month, options?)`.
- **Ge'ez Numeral Utilities**: Bidirectional `toGeezNumerals(value)` and `fromGeezNumerals(input)` with explicit rejection of `0`, negative/non-integer values, and malformed/non-canonical strings.
- **Centralized Localization Architecture**: `ETHIOPIAN_LOCALES`, `SUPPORTED_LOCALES`, `getEthiopianLocale()`, `resolveEthiopianLocale()`, and `ETHIOPIAN_MONTH_NAMES_TI` / `ETHIOPIAN_MONTH_NAMES_OM` separated from conversion arithmetic, with explicit completeness metadata (`complete`, `notes`).
- **Package & TypeScript Verification**: Conditional ESM/CJS `exports` (`import.types` / `require.types`), strict ESM + CommonJS TypeScript consumer tests, and expanded npm keywords.

### Fixed

- Pre-epoch Gregorian dates (`< 8-08-27` CE) in `toEthiopian()` and `jdnToEthiopian()` now throw an explicit `RangeError` instead of returning negative Ethiopian dates caused by negative modulo arithmetic.
- `jdnToGregorian()` now validates integer and non-negative JDN inputs.
- `toEthiopianFromJSDate()` now checks `era` in `Intl.DateTimeFormat` so BCE `Date` instances in non-UTC timezones fail range validation cleanly instead of converting as CE, validates `options` / `options.timeZone`, and caches `Intl.DateTimeFormat` instances.
- `formatEthiopianText()` and `formatGregorianText()` now validate non-null object inputs before destructuring.

### Backward Compatibility & Migration Notes (v1.0 → v1.1)

- **No Breaking Changes for Valid v1.0 Usage**: All v1.0 exports (`toEthiopian`, `toGregorian`, `toEthiopianFromJSDate`, `toEthiopianBatch`, `toGregorianBatch`, `formatDate`, `formatEthiopianText`, `formatGregorianText`, JDN helpers, and validation functions) retain their existing signatures and behavior.
- **Pre-Epoch Rejection**: Calling `toEthiopian()` or `jdnToEthiopian()` with dates before August 27, 8 CE previously returned invalid negative fields (e.g., `{ year: -3, month: 0, day: 0 }`) and now throws `RangeError` consistent with the documented supported range.
- **Formatting Migration**: Existing callers of `formatEthiopianText` and `formatDate` continue to work unchanged (and `formatEthiopianText` now also accepts `'ti'` and `'om'`). New integrations can adopt `formatEthiopian` for preset styles, weekday tokens, and opt-in Ge'ez numerals.

## [1.0.0]

- Initial production release of `ethio-date` with $O(1)$ JDN Ethiopian ↔ Gregorian conversion, strict validation, batch conversion, basic formatting, and dual ESM/CJS builds.
