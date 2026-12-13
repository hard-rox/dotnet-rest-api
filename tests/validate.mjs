import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, lstatSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'skills', 'aspnet-rest-api');
const files = ['SKILL.md', 'LICENSE', 'NOTICE.md', 'references/book-practices.md'];

assert.deepEqual(readFileSync(join(root, 'LICENSE')), readFileSync(join(skill, 'LICENSE')));

for (const file of ['README.md', 'CONTRIBUTING.md', ...files.filter((name) => name.endsWith('.md')).map((name) => `skills/aspnet-rest-api/${name}`)]) {
  const filePath = join(root, file);
  let inCodeBlock = false;
  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    for (const match of line.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = match[1];
      if (/^(?:https?:|mailto:|#)/.test(target)) continue;
      const path = resolve(dirname(filePath), decodeURIComponent(target.split('#')[0]));
      assert.doesNotThrow(() => realpathSync(path), `${file}: missing link ${target}`);
    }
  }
}

const temporary = mkdtempSync(join(tmpdir(), 'aspnet-skill-'));
try {
  const home = join(temporary, 'home');
  mkdirSync(home);
  const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: join(home, '.config'), DO_NOT_TRACK: '1' };
  const run = (args, cwd) => execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'skills@1.10.1', ...args], {
    cwd, env, encoding: 'utf8', shell: process.platform === 'win32',
  });

  const listing = stripVTControlCharacters(run(['add', root, '--list'], temporary));
  assert.match(listing, /Found 1 skill\b/);
  assert.match(listing, /aspnet-rest-api/);

  for (const mode of ['symlink', 'copy']) {
    if (mode === 'symlink' && process.platform === 'win32') continue;
    const project = join(temporary, mode);
    mkdirSync(project);
    writeFileSync(join(project, 'marker.txt'), 'unchanged');
    const args = ['add', root, '--skill', 'aspnet-rest-api', '-a', 'github-copilot', '-a', 'claude-code', '-a', 'cursor', '-y'];
    if (mode === 'copy') args.push('--copy');
    run(args, project);
    assert.equal(readFileSync(join(project, 'marker.txt'), 'utf8'), 'unchanged');
    for (const location of ['.agents/skills/aspnet-rest-api', '.claude/skills/aspnet-rest-api']) {
      const installed = join(project, location);
      for (const file of files) {
        assert.deepEqual(readFileSync(join(installed, file)), readFileSync(join(skill, file)), `${mode}: ${location}/${file}`);
      }
    }
    const claude = join(project, '.claude', 'skills', 'aspnet-rest-api');
    assert.equal(lstatSync(claude).isSymbolicLink(), mode === 'symlink');
    assert.equal(readdirSync(join(project, '.agents', 'skills')).length, 1);
    console.log(`Passed ${mode} installation`);
  }
  console.log('Passed discovery, relative links, and bundled license checks');
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
