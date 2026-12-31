import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const core = read('../packages/mcp-server/package.json');
const cli = read('../packages/stdio-server/package.json');
const expected = process.env.CONTEXT_FIRST_RELEASE_VERSION;
if (!expected || core.version !== expected || cli.version !== expected) {
  console.error('Release blocked: explicitly set CONTEXT_FIRST_RELEASE_VERSION after reconciling the published working tree; both package manifests must match it.');
  console.error('Source core:', core.version, 'Source CLI:', cli.version, 'Expected:', expected || '(unset)');
  process.exit(1);
}
const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=normal'], { cwd: root, encoding:'utf8' });
if (status.trim()) {
  console.error('Release blocked: commit all intended source changes first. Published gitHead must identify the actual source tree.');
  process.exit(1);
}
console.log('Release version and clean-source checks passed:', expected);
