// Guards the "rebuild only for runtime dependency changes" setup.
//
// Apps and libs must not reach the build/test toolchain in the Nx project
// graph. If one does (e.g. a new `@angular-architects/native-federation` or
// `vitest` import without `// nx-ignore-next-line`), every toolchain bump or
// override would mark the MFEs affected again. Fails with the offending path.
import { createProjectGraphAsync } from '@nx/devkit';

const TOOLCHAIN = [
  '@angular/build',
  '@angular/compiler-cli',
  '@angular-architects/native-federation',
  'vite',
  'vitest',
  'esbuild',
  'postcss',
  'typescript',
];

const graph = await createProjectGraphAsync({ exitOnError: true });
const forbidden = new Set(
  Object.values(graph.externalNodes ?? {})
    .filter((node) => TOOLCHAIN.includes(node.data.packageName))
    .map((node) => node.name),
);

const failures = [];
for (const project of Object.keys(graph.nodes)) {
  const previous = new Map([[project, null]]);
  const queue = [project];
  let hit = null;
  while (queue.length > 0 && !hit) {
    const current = queue.shift();
    for (const { target } of graph.dependencies[current] ?? []) {
      if (previous.has(target)) continue;
      previous.set(target, current);
      if (forbidden.has(target)) {
        hit = target;
        break;
      }
      queue.push(target);
    }
  }
  if (hit) {
    const path = [];
    for (let node = hit; node; node = previous.get(node)) path.unshift(node);
    failures.push(path.join(' -> '));
  }
}

if (failures.length > 0) {
  console.error('Projects reach the build/test toolchain in the Nx graph:');
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(
    'Add `// nx-ignore-next-line` above imports of build/test-tool packages, ' +
      'and depend on tools/federation-runtime for the federation runtime.',
  );
  process.exit(1);
}
console.log(`Runtime graph OK: no project reaches ${TOOLCHAIN.join(', ')}.`);
