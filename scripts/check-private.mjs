import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIST = join(ROOT, '.private', 'prusa-sources.md');

// Public names that may appear in tracked files.
const ALLOWED = new Set([
  'prusa-connect',
  'prusa3d',
  'prusa3d/prusa-connect',
  'github.com/prusa3d/prusa-connect',
  'design/screens',
  'design/prototype/img',
]);

// Wrapping characters go first, then the scheme; characters inside a token stay.
const clean = (token) =>
  token
    .replace(/^[<>()*_"'`[]+|[<>()*_"'`\],;:.]+$/g, '')
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .replace(/\/+$/, '')
    .toLowerCase();

/** Deny entries for one token of a list line; empty when it is not a repository entry. */
function entriesFor(raw) {
  const token = clean(raw);
  const hadScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw.replace(/^[<>()*_"'`[]+/, ''));
  if (token.length < 3) return [];
  if (!token.includes('/')) return token.includes('-') ? [token] : [];
  const segments = token
    .replace(/^~\/src\//, '')
    .split('/')
    .filter(Boolean);
  while (segments[0] === '.' || segments[0] === '..') segments.shift();
  let hosted = hadScheme || token.startsWith('~/src/');
  if (segments.length > 1 && segments[0].includes('.')) {
    segments.shift();
    hosted = true;
  }
  const full = segments.join('/');
  if (ALLOWED.has(full)) return [];
  const entries = [full, segments.slice(-2).join('/')];
  if (hosted) entries.push(segments[0]);
  for (const segment of segments) {
    if (segment.includes('-')) entries.push(segment);
  }
  return entries.filter((entry) => entry.length >= 3);
}

function denyList(text) {
  const deny = new Set();
  for (const line of text.split('\n')) {
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (!item) continue;
    for (const token of item[1].split(/\s+/)) {
      for (const entry of entriesFor(token)) {
        if (!ALLOWED.has(entry)) deny.add(entry);
      }
    }
  }
  return [...deny];
}

if (!existsSync(LIST)) {
  console.log('check-private: skipped, no private list');
  process.exit(0);
}

const deny = denyList(readFileSync(LIST, 'utf8'));
const files = execFileSync('git', ['-C', ROOT, 'ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

let hits = 0;
for (const file of files) {
  const path = join(ROOT, file);
  if (!existsSync(path)) continue;
  const buffer = readFileSync(path);
  if (buffer.includes(0)) continue;
  buffer
    .toString('utf8')
    .toLowerCase()
    .split('\n')
    .forEach((line, index) => {
      if (deny.some((entry) => line.includes(entry))) {
        console.log(`${file}:${index + 1}`);
        hits += 1;
      }
    });
}

if (hits > 0) {
  console.log(`check-private: ${hits} hit(s)`);
  process.exit(1);
}
console.log(`check-private: ok, ${files.length} files, ${deny.length} entries`);
