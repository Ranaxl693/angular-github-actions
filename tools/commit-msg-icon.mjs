// commit-msg hook: adds the icon for a Conventional Commits type, e.g.
// "feat(host): add nav" -> "✨ feat(host): add nav". The type -> icon table is read from
// COMMIT_CONVENTION.md, so the doc stays the single source of truth.
// Messages that already have an icon, aren't conventional, or use an unknown type are left as is.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const messageFile = process.argv[2];
if (!messageFile) process.exit(0);

const icons = new Map();
try {
  const convention = readFileSync(
    fileURLToPath(new URL('../COMMIT_CONVENTION.md', import.meta.url)),
    'utf8',
  );
  for (const [, icon, type] of convention.matchAll(/^\|\s*(\S+)\s*\|\s*`([a-z-]+)`\s*\|/gm)) {
    icons.set(type, icon);
  }
} catch {
  process.exit(0); // No convention file: never block a commit.
}

const lines = readFileSync(messageFile, 'utf8').split('\n');
const subject = lines.findIndex((line) => line.trim() && !line.startsWith('#'));
if (subject === -1) process.exit(0);

const line = lines[subject];
if (/^\p{Extended_Pictographic}/u.test(line)) process.exit(0); // Already has an icon.

const revert = /^Revert "/.test(line) && icons.get('revert');
const type = line.match(/^([a-z-]+)(\([^)]*\))?!?:\s/)?.[1];
const icon = revert || (type && icons.get(type));
if (!icon) process.exit(0);

lines[subject] = `${icon} ${line}`;
writeFileSync(messageFile, lines.join('\n'));
