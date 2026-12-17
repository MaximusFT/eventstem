import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assertVersionMetadata, versionedDocuments } from './release-version.mjs';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('package.json', root)));
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root)));
const tag = process.env.RELEASE_TAG;
assertVersionMetadata(manifest, lock, tag);
const changelog = readFileSync(new URL('CHANGELOG.md', root), 'utf8');
const first = changelog.match(/^## (\d+\.\d+\.\d+)[^\r\n]*\r?\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
assert.equal(first?.[1], manifest.version, 'Top changelog version must match package.json');
assert.match(first?.[2] ?? '', /^- .+/m, 'Add real release notes before publishing');
for (const path of versionedDocuments) assert.ok(readFileSync(new URL(path, root), 'utf8').includes(manifest.version), `${path}: current version missing`);
if (process.env.RELEASE_FROM_MAIN === 'true') {
  assert.ok(tag, 'RELEASE_TAG required');
  const git = args => execFileSync('git', args, { cwd: fileURLToPath(root), encoding: 'utf8' }).trim();
  assert.equal(git(['rev-parse', 'HEAD']), git(['rev-parse', `${tag}^{commit}`]), 'Checkout must match the release tag');
  git(['merge-base', '--is-ancestor', 'HEAD', 'origin/main']);
  assert.equal(git(['status', '--porcelain']), '', 'Release checkout must be clean');
}
console.log(`Release metadata passed: ${manifest.name}@${manifest.version}${tag ? ` (${tag})` : ''}.`);
