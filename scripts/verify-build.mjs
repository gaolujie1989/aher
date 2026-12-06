import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const output = 'dist/aher.user.js';
assert.deepEqual(readdirSync('dist'), ['aher.user.js']);

const bundle = readFileSync(output, 'utf8');
const header = bundle.match(/^\/\/ ==UserScript==\r?\n[\s\S]*?\r?\n\/\/ ==\/UserScript==/)?.[0];
assert.ok(header, 'Missing userscript metadata at the beginning of the bundle');
const field = (name) => header.match(new RegExp(`^// @${name}[^\\S\\r\\n]+([^\\r\\n]*)`, 'm'))?.[1].trim();

assert.equal(field('version'), version);
assert.equal(field('match'), 'https://*.missav.ai/*');
assert.equal(field('run-at'), 'document-end');
assert.equal(field('grant'), 'none');
assert.match(header, /^\/\/ @noframes[^\S\r\n]*$/m);
assert.doesNotMatch(header, /^\/\/ @(?:require|resource)\s/m);
assert.ok(bundle.slice(header.length).trim(), 'Missing bundled JavaScript');
execFileSync(process.execPath, ['--check', output], { stdio: 'inherit' });
