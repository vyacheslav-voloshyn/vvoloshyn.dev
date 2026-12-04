import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

const SOURCE = join(dirname(fileURLToPath(import.meta.url)), 'check-private.mjs');
const dirs: string[] = [];

function repo(files: Record<string, string>, privateList?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'check-private-'));
  dirs.push(dir);
  spawnSync('git', ['init', '-q'], { cwd: dir });
  for (const [name, text] of Object.entries(files)) {
    const file = join(dir, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  if (privateList !== undefined) {
    mkdirSync(join(dir, '.private'));
    writeFileSync(join(dir, '.private', 'prusa-sources.md'), privateList);
  }
  mkdirSync(join(dir, 'scripts'));
  copyFileSync(SOURCE, join(dir, 'scripts', 'check-private.mjs'));
  spawnSync('git', ['add', '-f', ...Object.keys(files)], { cwd: dir });
  return dir;
}

function run(dir: string) {
  const result = spawnSync('node', [join(dir, 'scripts', 'check-private.mjs')], {
    cwd: dir,
    encoding: 'utf8',
  });
  return { code: result.status, out: result.stdout + result.stderr };
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const LIST = 'Sources:\n- ~/src/example.org/acme/secret-api\n';

describe('check-private', () => {
  it('fails and names file:line when a tracked file holds a denied path', () => {
    const dir = repo({ 'a.md': 'one\ntwo acme/secret-api here\n' }, LIST);
    const { code, out } = run(dir);
    expect(code).toBe(1);
    expect(out).toContain('a.md:2');
  });

  it('passes on the public repository name', () => {
    const dir = repo({ 'a.md': 'github.com/prusa3d/prusa-connect\n' }, LIST);
    expect(run(dir).code).toBe(0);
  });

  it('ignores prose lines and allow-listed paths', () => {
    const dir = repo(
      { '.gitignore': '/zeta/other-thing/\n' },
      `${LIST}\nUnredacted screenshots: zeta/other-thing\n`
    );
    expect(run(dir).code).toBe(0);
  });

  it('does not treat a shorter public name as a hit', () => {
    const dir = repo({ 'a.md': 'tool-suite\n' }, '- acme/tool-suite-extra\n');
    expect(run(dir).code).toBe(0);
  });

  it('is skipped when the private list is absent', () => {
    const dir = repo({ 'a.md': 'acme/secret-api\n' });
    const { code, out } = run(dir);
    expect(code).toBe(0);
    expect(out).toContain('skipped');
  });
});
