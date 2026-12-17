# Changelog

All notable changes to `ethio-date` are documented in this file.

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
