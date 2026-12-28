// Validates manifest.json and creates dist/nJulius-<version>.zip containing only
// the files the extension uses.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';

process.chdir(new URL('..', import.meta.url).pathname);

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));

if (manifest.manifest_version !== 3) {
  throw new Error('manifest_version must be 3');
}
if (!/^\d+(\.\d+){0,3}$/.test(manifest.version)) {
  throw new Error(`Invalid version: ${manifest.version}`);
}

const files = new Set([
  'manifest.json',
  'LICENSE',
  ...Object.values(manifest.icons),
  ...manifest.content_scripts.flatMap(({ js }) => js),
  ...manifest.web_accessible_resources.flatMap(({ resources }) => resources),
]);

const missing = [...files].filter((file) => !existsSync(file));
if (missing.length > 0) {
  throw new Error(`Files referenced in manifest.json not found: ${missing.join(', ')}`);
}

const output = `dist/nJulius-${manifest.version}.zip`;
mkdirSync('dist', { recursive: true });
rmSync(output, { force: true });
execFileSync('zip', ['-X', '-q', output, ...files]);
console.log(output);
