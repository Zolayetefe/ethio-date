import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const testDir = path.join(rootDir, '.consumer-test');
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

console.log(`--- Verifying packed tarball (${pkg.name}@${pkg.version}) in isolated consumer project ---`);

if (fs.existsSync(testDir)) {
  fs.rmSync(testDir, { recursive: true, force: true });
}
fs.mkdirSync(testDir);

fs.writeFileSync(
  path.join(testDir, 'package.json'),
  JSON.stringify(
    {
      name: 'isolated-consumer-test',
      version: '1.0.0',
      type: 'module',
    },
    null,
    2
  )
);

const tarballPath = path.join(rootDir, `${pkg.name}-${pkg.version}.tgz`);
if (!fs.existsSync(tarballPath)) {
  console.log('Generating fresh npm package tarball via npm pack...');
  execSync('npm pack', { cwd: rootDir, stdio: 'inherit' });
}
console.log(`Installing ${tarballPath}...`);
execSync(`npm install "${tarballPath}"`, { cwd: testDir, stdio: 'inherit' });

// 1. ESM Consumer test
console.log('Testing ESM consumer import...');
const esmCode = [
  "import { toEthiopian, toGregorian, nowEthiopian, formatEthiopian, getEthiopianMonthName, getEthiopianWeekdayName, toGeezNumerals, fromGeezNumerals, isValidEthiopianDate } from 'ethio-date';",
  "const eth = toEthiopian('2026-10-16');",
  "if (eth.year !== 2019 || eth.month !== 2 || eth.day !== 6) throw new Error('ESM fail');",
  'const greg = toGregorian(eth);',
  "if (greg.year !== 2026 || greg.month !== 10 || greg.day !== 16) throw new Error('ESM reverse fail');",
  "if (!isValidEthiopianDate(2015, 13, 6)) throw new Error('Predicate fail');",
  "const now = nowEthiopian({ timeZone: 'Africa/Addis_Ababa' });",
  "if (!isValidEthiopianDate(now.year, now.month, now.day)) throw new Error('nowEthiopian fail');",
  "if (formatEthiopian({ year: 2019, month: 4, day: 17 }, { lang: 'am' }) !== '17 ታኅሣሥ 2019') throw new Error('formatEthiopian fail');",
  "if (getEthiopianMonthName(4, { lang: 'ti' }) !== 'ታሕሳስ') throw new Error('month fail');",
  "if (getEthiopianWeekdayName(5, { lang: 'om' }) !== 'Jimaata') throw new Error('weekday fail');",
  "if (fromGeezNumerals(toGeezNumerals(2019)) !== 2019) throw new Error('geez fail');",
  "console.log('✔ ESM consumer works!');",
].join('\n');

fs.writeFileSync(path.join(testDir, 'test-esm.js'), esmCode);
execSync('node test-esm.js', { cwd: testDir, stdio: 'inherit' });

// 2. CommonJS Consumer test
console.log('Testing CommonJS consumer require...');
const cjsCode = [
  "const { toEthiopian, toGregorian, isEthiopianLeapYear, formatEthiopian, toGeezNumerals } = require('ethio-date');",
  "const eth = toEthiopian(2026, 10, 16);",
  "if (eth.year !== 2019 || eth.month !== 2 || eth.day !== 6) throw new Error('CJS fail');",
  'const greg = toGregorian(eth);',
  "if (greg.year !== 2026 || greg.month !== 10 || greg.day !== 16) throw new Error('CJS reverse fail');",
  "if (!isEthiopianLeapYear(2015)) throw new Error('Leap year fail');",
  "if (formatEthiopian(2019, 4, 17, { geez: true }) !== '፲፯ Tahsas ፳፻፲፱') throw new Error('CJS format fail');",
  "if (toGeezNumerals(100) !== '፻') throw new Error('CJS geez fail');",
  "console.log('✔ CommonJS consumer works!');",
].join('\n');

fs.writeFileSync(path.join(testDir, 'test-cjs.cjs'), cjsCode);
execSync('node test-cjs.cjs', { cwd: testDir, stdio: 'inherit' });

// 3. TypeScript Consumer test (ESM + CommonJS)
console.log('Testing TypeScript consumer types...');
fs.writeFileSync(
  path.join(testDir, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        strict: true,
        noEmit: true,
      },
    },
    null,
    2
  )
);

const tsCode = [
  "import { toEthiopian, toGregorian, nowEthiopian, formatEthiopian, toGeezNumerals, type EthiopianDate, type GregorianDate } from 'ethio-date';",
  "const e: EthiopianDate = toEthiopian('2026-10-16');",
  'const g: GregorianDate = toGregorian(e);',
  'const n: EthiopianDate = nowEthiopian();',
  "const f: string = formatEthiopian(n, { lang: 'am', geez: true });",
  'const gz: string = toGeezNumerals(2019);',
  'void [g, f, gz];',
  "console.log('✔ TypeScript ESM typecheck passed for consumer!');",
].join('\n');

const ctsCode = [
  "import { toEthiopian, formatEthiopian, type EthiopianDate } from 'ethio-date';",
  'const e: EthiopianDate = toEthiopian(2026, 10, 16);',
  "const s: string = formatEthiopian(e, { style: 'full', lang: 'am' });",
  'void s;',
].join('\n');

fs.writeFileSync(path.join(testDir, 'test-ts.ts'), tsCode);
fs.writeFileSync(path.join(testDir, 'test-cts.cts'), ctsCode);
execSync('npx tsc --noEmit', { cwd: testDir, stdio: 'inherit' });

// 4. Cleanup
fs.rmSync(testDir, { recursive: true, force: true });
if (fs.existsSync(tarballPath)) {
  fs.unlinkSync(tarballPath);
}

console.log('✔ All consumer integration tests passed! Cleaned up temporary test artifacts.');
