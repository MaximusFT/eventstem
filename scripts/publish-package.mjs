import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertVersionMetadata } from './release-version.mjs';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('package.json', root)));
assertVersionMetadata(manifest, JSON.parse(readFileSync(new URL('package-lock.json', root))), process.env.RELEASE_TAG);
assert.ok(process.env.RELEASE_TAG, 'Publish only a checked version tag');
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Run through npm run release:publish');
const artifact = fileURLToPath(new URL(`artifacts/${manifest.name.replace(/^@/, '').replace('/', '-')}-${manifest.version}.tgz`, root));
assert.ok(existsSync(artifact), 'Checked release artifact is missing');
const spec = `${manifest.name}@${manifest.version}`;
try {
  const existing = execFileSync(process.execPath, [npmCli, 'view', spec, 'version', '--json', '--registry=https://registry.npmjs.org/'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.equal(JSON.parse(existing), manifest.version);
  console.log(`${spec} already exists. It will not be republished; the registry verification job must validate it.`);
} catch (error) {
  let code;
  try { code = JSON.parse(error.stdout?.toString() ?? '').error?.code; } catch { /* Not a registry JSON response. */ }
  if (code !== 'E404') throw error;
  execFileSync(process.execPath, [npmCli, 'publish', artifact, '--access', 'public', '--provenance', '--ignore-scripts'], { cwd: fileURLToPath(root), stdio: 'inherit' });
}
