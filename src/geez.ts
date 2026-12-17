const GEEZ_ONES = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'] as const;
const GEEZ_TENS = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺'] as const;
const GEEZ_HUNDRED = '፻';
const GEEZ_TEN_THOUSAND = '፼';

const ONES_VALUE = new Map<string, number>([
  ['፩', 1],
  ['፪', 2],
  ['፫', 3],
  ['፬', 4],
  ['፭', 5],
  ['፮', 6],
  ['፯', 7],
  ['፰', 8],
  ['፱', 9],
]);

const TENS_VALUE = new Map<string, number>([
  ['፲', 10],
  ['፳', 20],
  ['፴', 30],
  ['፵', 40],
  ['፶', 50],
  ['፷', 60],
  ['፸', 70],
  ['፹', 80],
  ['፺', 90],
]);

function convertUnder100(n: number): string {
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${GEEZ_TENS[tens] ?? ''}${GEEZ_ONES[ones] ?? ''}`;
}

function convertPositiveInteger(n: number): string {
  if (n < 100) {
    return convertUnder100(n);
  }
  if (n < 10000) {
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    const prefix = hundreds === 1 ? '' : convertUnder100(hundreds);
    const suffix = rem > 0 ? convertUnder100(rem) : '';
    return `${prefix}${GEEZ_HUNDRED}${suffix}`;
  }
  const myriads = Math.floor(n / 10000);
  const rem = n % 10000;
  const prefix = myriads === 1 ? '' : convertPositiveInteger(myriads);
  const suffix = rem > 0 ? convertPositiveInteger(rem) : '';
  return `${prefix}${GEEZ_TEN_THOUSAND}${suffix}`;
}

/**
 * Converts a positive integer into traditional Ge'ez (Ethiopic) numerals.
 *
 * Ge'ez numerals do not have a symbol for zero and only represent positive integers (`>= 1`).
 *
 * Examples:
 * - `toGeezNumerals(1)` -> `"፩"`
 * - `toGeezNumerals(17)` -> `"፲፯"`
 * - `toGeezNumerals(100)` -> `"፻"`
 * - `toGeezNumerals(2019)` -> `"፳፻፲፱"`
 *
 * @param value Positive safe integer (`>= 1`)
 * @returns Ge'ez numeral string
 * @throws TypeError if `value` is not an integer
 * @throws RangeError if `value <= 0` or exceeds `Number.MAX_SAFE_INTEGER`
 */
export function toGeezNumerals(value: number): string {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isInteger(value)) {
    throw new TypeError(`Expected an integer, received: ${String(value)}`);
  }
  if (value === 0) {
    throw new RangeError(
      "Ge'ez numerals do not represent zero (expected a positive integer >= 1)."
    );
  }
  if (value < 1) {
    throw new RangeError(
      `Ge'ez numerals only support positive integers >= 1, received: ${value}.`
    );
  }
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(
      `Number ${value} exceeds JavaScript safe integer precision.`
    );
  }

  return convertPositiveInteger(value);
}

function parseUnder100(str: string, fullInput: string): number {
  if (str.length === 0 || str.length > 2) {
    throw new RangeError(`Malformed Ge'ez numeral segment "${str}" in "${fullInput}".`);
  }

  if (str.length === 1) {
    const ch = str[0]!;
    const ten = TENS_VALUE.get(ch);
    if (ten !== undefined) return ten;
    const one = ONES_VALUE.get(ch);
    if (one !== undefined) return one;
    throw new RangeError(`Invalid Ge'ez numeral character "${ch}" in "${fullInput}".`);
  }

  const first = str[0]!;
  const second = str[1]!;
  const ten = TENS_VALUE.get(first);
  const one = ONES_VALUE.get(second);
  if (ten === undefined || one === undefined) {
    throw new RangeError(`Malformed Ge'ez numeral segment "${str}" in "${fullInput}".`);
  }
  return ten + one;
}

function parseUnder10000(str: string, fullInput: string): number {
  const firstHundred = str.indexOf(GEEZ_HUNDRED);
  if (firstHundred === -1) {
    return parseUnder100(str, fullInput);
  }
  if (str.indexOf(GEEZ_HUNDRED, firstHundred + 1) !== -1) {
    throw new RangeError(`Repeated hundred marker "፻" in "${fullInput}".`);
  }

  const left = str.slice(0, firstHundred);
  const right = str.slice(firstHundred + 1);
  const hundreds = left === '' ? 1 : parseUnder100(left, fullInput);
  const rem = right === '' ? 0 : parseUnder100(right, fullInput);
  return hundreds * 100 + rem;
}

function parseGeezRecursive(str: string, fullInput: string): number {
  const lastMyriad = str.lastIndexOf(GEEZ_TEN_THOUSAND);
  if (lastMyriad === -1) {
    return parseUnder10000(str, fullInput);
  }

  const left = str.slice(0, lastMyriad);
  const right = str.slice(lastMyriad + 1);
  const myriads = left === '' ? 1 : parseGeezRecursive(left, fullInput);
  const rem = right === '' ? 0 : parseUnder10000(right, fullInput);
  return myriads * 10000 + rem;
}

/**
 * Parses a canonical Ge'ez (Ethiopic) numeral string back into a positive integer.
 *
 * Examples:
 * - `fromGeezNumerals("፩")` -> `1`
 * - `fromGeezNumerals("፻")` -> `100`
 * - `fromGeezNumerals("፳፻፲፱")` -> `2019`
 *
 * @param input Canonical Ge'ez numeral string
 * @returns Positive integer (`>= 1`)
 * @throws TypeError if `input` is not a string
 * @throws RangeError if `input` is empty, malformed, non-canonical, or overflows safe integers
 */
export function fromGeezNumerals(input: string): number {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected a Ge'ez numeral string, received: ${typeof input}.`);
  }

  const trimmed = input.trim();
  if (trimmed === '') {
    throw new RangeError("Ge'ez numeral string must not be empty.");
  }

  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code < 0x1369 || code > 0x137c) {
      throw new RangeError(
        `Invalid Ge'ez numeral character "${trimmed[i]}" in "${input}".`
      );
    }
  }

  const value = parseGeezRecursive(trimmed, input);
  if (!Number.isSafeInteger(value) || convertPositiveInteger(value) !== trimmed) {
    throw new RangeError(`Non-canonical or malformed Ge'ez numeral: "${input}".`);
  }

  return value;
}
