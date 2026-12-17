import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as ethioDate from '../dist/index.js';

test('Standalone playground files exist and stay decoupled from npm package tarball', () => {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.equal(pkg.files.includes('playground'), false);

  for (const rel of [
    'playground/index.html',
    'playground/styles.css',
    'playground/app.js',
    'playground/README.md',
  ]) {
    assert.equal(fs.existsSync(path.resolve(rel)), true, `Missing ${rel}`);
  }
});

test('Playground DOM element IDs and ethio-date imports match actual HTML and exports', () => {
  const html = fs.readFileSync('playground/index.html', 'utf8');
  const js = fs.readFileSync('playground/app.js', 'utf8');

  // Verify every el('...') lookup in app.js has a matching id="..." in index.html
  const idLookups = [...js.matchAll(/el\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(idLookups.length > 10);
  for (const id of new Set(idLookups)) {
    assert.ok(
      html.includes(`id="${id}"`),
      `Playground HTML is missing element id="${id}" referenced in app.js`
    );
  }

  // Verify every destructured export from api in app.js exists in dist/index.js
  const destructureMatch = js.match(/const\s*\{([^}]+)\}\s*=\s*api;/);
  assert.ok(destructureMatch, 'Expected api destructuring in playground/app.js');
  const importedNames = destructureMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const name of importedNames) {
    assert.ok(
      name in ethioDate,
      `Playground imports "${name}" which is not exported by dist/index.js`
    );
  }

  // Ensure conversion logic is not duplicated in playground/app.js
  assert.equal(js.includes('1724221'), false);
  assert.equal(js.includes('gregorianToJDN'), false);
});
