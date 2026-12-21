import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, lstatSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import { syncReferences } from '../scripts/sync-references.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const commonFiles = ['SKILL.md', 'LICENSE', 'NOTICE.md', 'references/book-practices.md', 'references/book-practices-guide.md'];
const skills = {
  'minimal-rest-api': ['references/minimal-api.md', 'references/endpoint-discovery.md'],
  'mvc-rest-api': ['references/controllers.md'],
  'rest-review': [],
  'rest-convert': ['references/endpoint-discovery.md'],
  'rest-init': ['references/bootstrap.md', 'references/endpoint-discovery.md'],
};
const names = Object.keys(skills);
const skillPath = (name) => join(root, 'skills', name);
const skillFiles = (name) => [...commonFiles, ...skills[name]];

assert.deepEqual(syncReferences(root, { check: true }), [], 'shared references are out of sync; run node scripts/sync-references.mjs');

for (const name of names) {
  assert.deepEqual(readFileSync(join(root, 'LICENSE')), readFileSync(join(skillPath(name), 'LICENSE')));
  for (const file of ['NOTICE.md', 'references/book-practices.md', 'references/book-practices-guide.md']) {
    assert.deepEqual(readFileSync(join(skillPath(name), file)), readFileSync(join(skillPath(names[0]), file)));
  }
}
for (const name of ['minimal-rest-api', 'rest-convert']) {
  assert.deepEqual(readFileSync(join(skillPath(name), 'references/endpoint-discovery.md')),
    readFileSync(join(skillPath('rest-init'), 'references/endpoint-discovery.md')));
}

function validateLinks(filePath, installedRoot) {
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
      assert.doesNotThrow(() => realpathSync(path), `${filePath}: missing link ${target}`);
      if (installedRoot) {
        const withinSkill = relative(realpathSync(installedRoot), realpathSync(path));
        assert.ok(withinSkill !== '..' && !withinSkill.startsWith(`..${sep}`) && !isAbsolute(withinSkill),
          `${filePath}: link escapes installed skill: ${target}`);
      }
    }
  }
}

const markdownFiles = names.flatMap((name) => skillFiles(name)
  .filter((file) => file.endsWith('.md')).map((file) => `skills/${name}/${file}`));
for (const file of ['README.md', 'CONTRIBUTING.md', ...markdownFiles]) {
  validateLinks(join(root, file));
}

const temporary = mkdtempSync(join(tmpdir(), 'aspnet-skill-'));
try {
  const fixture = join(temporary, 'sync-fixture');
  for (const name of names) {
    const references = join(fixture, 'skills', name, 'references');
    mkdirSync(references, { recursive: true });
    writeFileSync(join(references, 'book-practices.md'), 'book practices\n');
    writeFileSync(join(references, 'book-practices-guide.md'), 'book practices guide\n');
    if (skills[name].includes('references/endpoint-discovery.md')) {
      writeFileSync(join(references, 'endpoint-discovery.md'), 'endpoint discovery\n');
    }
  }
  assert.deepEqual(syncReferences(fixture, { check: true }), []);
  const drift = join(fixture, 'skills', 'rest-init', 'references', 'endpoint-discovery.md');
  writeFileSync(drift, 'changed\n');
  assert.deepEqual(syncReferences(fixture, { check: true }), [drift]);
  assert.equal(readFileSync(drift, 'utf8'), 'changed\n');
  assert.deepEqual(syncReferences(fixture), [drift]);
  assert.deepEqual(syncReferences(fixture, { check: true }), []);

  const home = join(temporary, 'home');
  mkdirSync(home);
  const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: join(home, '.config'), DO_NOT_TRACK: '1' };
  const run = (args, cwd) => execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'skills@1.10.1', ...args], {
    cwd, env, encoding: 'utf8', shell: process.platform === 'win32',
  });

  const listing = stripVTControlCharacters(run(['add', root, '--list'], temporary));
  assert.match(listing, /Found 5 skills\b/);
  for (const name of names) assert.ok(listing.includes(name), `discovery: missing ${name}`);

  for (const mode of ['symlink', 'copy']) {
    if (mode === 'symlink' && process.platform === 'win32') continue;
    const selections = [...names.map((name) => [name]), ['minimal-rest-api', 'rest-review']];
    for (const selected of selections) {
      const project = join(temporary, `${mode}-${selected.join('-')}`);
      mkdirSync(project);
      writeFileSync(join(project, 'marker.txt'), 'unchanged');
      const args = ['add', root, '--skill', ...selected, '-a', 'github-copilot', '-a', 'claude-code', '-a', 'cursor', '-y'];
      if (mode === 'copy') args.push('--copy');
      run(args, project);
      assert.equal(readFileSync(join(project, 'marker.txt'), 'utf8'), 'unchanged');
      assert.deepEqual(readdirSync(join(project, '.agents', 'skills')).sort(), [...selected].sort());
      assert.deepEqual(readdirSync(join(project, '.claude', 'skills')).sort(), [...selected].sort());
      for (const name of selected) {
        for (const location of [`.agents/skills/${name}`, `.claude/skills/${name}`]) {
          const installed = join(project, location);
          for (const file of skillFiles(name)) {
            assert.deepEqual(readFileSync(join(installed, file)), readFileSync(join(skillPath(name), file)), `${mode}: ${location}/${file}`);
            if (file.endsWith('.md')) validateLinks(join(installed, file), installed);
          }
        }
        assert.equal(lstatSync(join(project, '.claude', 'skills', name)).isSymbolicLink(), mode === 'symlink');
      }
      console.log(`Passed ${mode} installation: ${selected.join(', ')}`);
    }
  }
  console.log('Passed discovery, relative links, and shared reference checks');
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
