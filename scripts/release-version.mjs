import assert from 'node:assert/strict';

/** Public policy deliberately resets minor/patch on major bumps, including 0.x. */
export function parseVersion(value) {
  assert.match(value, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$(?![\s\S])/, 'Expected a numeric MAJOR.MINOR.PATCH version');
  return value.split('.').map(Number);
}

export function assertVersionMetadata(manifest, lock, tag) {
  parseVersion(manifest.version);
  assert.equal(lock.version, manifest.version, 'package-lock version differs from package.json');
  assert.equal(lock.packages?.['']?.version, manifest.version, 'Lockfile root version differs from package.json');
  assert.equal(lock.name, manifest.name, 'Lockfile package name differs');
  if (tag !== undefined) assert.equal(tag, `v${manifest.version}`, 'Release tag must match package version exactly');
}

export const versionedDocuments = [
  'README.md', 'website/index.md', 'docs/ADAPTERS.md', 'docs/API.md', 'docs/CONFIGURATION.md',
  'docs/CONNECTIONS.md', 'docs/CONTRACT.md', 'docs/getting-started.md', 'docs/index.md',
  'docs/PLAYGROUND.md', 'docs/RELEASE.md', 'docs/WEBSITE.md',
];
