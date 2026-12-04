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

function run(dir: string, cwd = dir) {
  const result = spawnSync('node', [join(dir, 'scripts', 'check-private.mjs')], {
    cwd,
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

  it('ignores prose lines', () => {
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

  it('scans the whole repository when run from a subdirectory', () => {
    const dir = repo({ 'a.md': 'acme/secret-api\n', 'sub/b.md': 'clean\n' }, LIST);
    expect(run(dir, join(dir, 'sub')).code).toBe(1);
  });

  it('denies the owner, repository and path of a wrapped URL entry', () => {
    const list = '- <https://github.com/acme/secret-api>\n';
    expect(run(repo({ 'a.md': 'see acme\n' }, list)).code).toBe(1);
    expect(run(repo({ 'a.md': 'see secret-api\n' }, list)).code).toBe(1);
    expect(run(repo({ 'a.md': 'see https:\n' }, list)).code).toBe(0);
  });

  it('keeps characters inside a token', () => {
    const list = '- acme/my_repo-x\n';
    expect(run(repo({ 'a.md': 'my_repo-x\n' }, list)).code).toBe(1);
    expect(run(repo({ 'a.md': 'myrepo-x\n' }, list)).code).toBe(0);
  });

  it('does not deny the first segment of a host-less relative path', () => {
    const list = '- design/screens/x.png\n';
    expect(run(repo({ 'a.md': 'design\n' }, list)).code).toBe(0);
  });

  it('does not take a leading . or .. segment for a host', () => {
    expect(run(repo({ 'a.md': 'design\n' }, '- ./design/other/x.png\n')).code).toBe(0);
    expect(run(repo({ 'a.md': 'acme\n' }, '- ../acme/tool\n')).code).toBe(0);
  });

  it('is skipped when the private list is absent', () => {
    const dir = repo({ 'a.md': 'acme/secret-api\n' });
    const { code, out } = run(dir);
    expect(code).toBe(0);
    expect(out).toContain('skipped');
  });
});
