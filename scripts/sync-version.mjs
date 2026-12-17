import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { assertVersionMetadata, versionedDocuments } from './release-version.mjs';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('package.json', root)));
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root)));
assertVersionMetadata(manifest, lock);
const changelogFile = new URL('CHANGELOG.md', root);
const changelog = readFileSync(changelogFile, 'utf8');
const previous = changelog.match(/^## (\d+\.\d+\.\d+)([^\r\n]*)/m);
assert.ok(previous, 'CHANGELOG must have a version heading');
const oldVersion = previous[1];
const current = manifest.version;
if (oldVersion !== current) {
  for (const path of versionedDocuments) {
    const file = new URL(path, root);
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll(oldVersion, current));
  }
  const next = /unreleased/i.test(previous[2])
    ? changelog.replace(previous[0], `## ${current} — unreleased`)
    : changelog.replace(previous[0], `## ${current} — unreleased\n\n${previous[0]}`);
  writeFileSync(changelogFile, next);
}
console.log(`Prepared ${current}. Add the release notes, run checks, and tag only after merging. No tag was created.`);
