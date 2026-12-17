import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Run through npm run release:prepare');
const run = args => execFileSync(process.execPath, [npmCli, ...args], { cwd: root, stdio: 'inherit' });
run(['run', 'check:all']);
run(['run', 'docs:check']);
mkdirSync(new URL('../artifacts/', import.meta.url), { recursive: true });
run(['pack', '--ignore-scripts', '--pack-destination', 'artifacts']);
console.log('Verified release tarball is in artifacts/. This command does not publish or create a tag.');
