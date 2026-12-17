import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { assertVersionMetadata, parseVersion, versionedDocuments } from '../scripts/release-version.mjs';

test('release metadata rejects lock drift and a tag for another version', () => {
  const manifest = { name: '@example/events', version: '0.4.0' };
  const lock = { name: manifest.name, version: manifest.version, packages: { '': { version: manifest.version } } };
  assert.doesNotThrow(() => assertVersionMetadata(manifest, lock, 'v0.4.0'));
  assert.throws(() => assertVersionMetadata(manifest, { ...lock, version: '0.3.0' }), /differs/);
  assert.throws(() => assertVersionMetadata(manifest, { ...lock, packages: { '': { version: '0.3.0' } } }), /differs/);
  assert.throws(() => assertVersionMetadata(manifest, lock, 'v0.4.1'), /tag/);
});

test('release versions are exact numeric triples, including the development 0.x line', () => {
  assert.deepEqual(parseVersion('0.4.0'), [0, 4, 0]);
  for (const invalid of ['v0.4.0', '0.4', '00.4.0', '0.4.0-beta.1', '0.4.0\n']) assert.throws(() => parseVersion(invalid));
});

test('version sync updates active recipes, preserves historical measurements and does not create a tag', () => {
  const base = resolve(tmpdir());
  const root = mkdtempSync(join(base, 'events-release-fixture-'));
  try {
    const write = (path, value) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), value); };
    for (const script of ['sync-version.mjs', 'release-version.mjs']) write(`scripts/${script}`, readFileSync(new URL(`../scripts/${script}`, import.meta.url)));
    write('package.json', JSON.stringify({ name: 'fixture', version: '0.4.0', type: 'module' }));
    write('package-lock.json', JSON.stringify({ name: 'fixture', version: '0.4.0', packages: { '': { version: '0.4.0' } } }));
    write('CHANGELOG.md', '# Changelog\n\n## 0.3.0 — unreleased\n\n- Existing feature\n');
    for (const path of versionedDocuments) write(path, 'Current API 0.3.0; install package-0.3.0.tgz');
    write('docs/benchmarks/browser.json', '{"packageVersion":"0.3.0"}');
    execFileSync(process.execPath, [join(root, 'scripts/sync-version.mjs')]);
    for (const path of versionedDocuments) assert.equal(readFileSync(join(root, path), 'utf8'), 'Current API 0.4.0; install package-0.4.0.tgz');
    assert.match(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), /## 0.4.0 — unreleased\n\n- Existing feature/);
    assert.equal(readFileSync(join(root, 'docs/benchmarks/browser.json'), 'utf8'), '{"packageVersion":"0.3.0"}');
  } finally {
    assert.equal(dirname(resolve(root)), base);
    assert.ok(root.startsWith(join(base, 'events-release-fixture-')));
    rmSync(root, { recursive: true, force: true });
  }
});
