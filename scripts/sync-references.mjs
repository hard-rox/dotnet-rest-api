import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const references = [
  {
    file: 'book-practices.md',
    targets: ['mvc-rest-api', 'rest-review', 'rest-convert', 'rest-init'],
  },
  {
    file: 'book-practices-guide.md',
    targets: ['mvc-rest-api', 'rest-review', 'rest-convert', 'rest-init'],
  },
  {
    file: 'endpoint-discovery.md',
    targets: ['rest-convert', 'rest-init'],
  },
];

export function syncReferences(root, { check = false } = {}) {
  const changed = [];
  for (const { file, targets } of references) {
    const source = join(root, 'skills', 'minimal-rest-api', 'references', file);
    const content = readFileSync(source);
    for (const name of targets) {
      const destination = join(root, 'skills', name, 'references', file);
      if (existsSync(destination) && content.equals(readFileSync(destination))) continue;
      changed.push(destination);
      if (!check) copyFileSync(source, destination);
    }
  }
  return changed;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== '--check') || args.length > 1) {
    console.error('Usage: node scripts/sync-references.mjs [--check]');
    process.exitCode = 1;
  } else {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    const check = args.includes('--check');
    const changed = syncReferences(root, { check });
    for (const file of changed) console.log(`${check ? 'Out of sync' : 'Updated'}: ${file}`);
    if (check && changed.length) process.exitCode = 1;
    else console.log('Shared references are synchronized.');
  }
}
