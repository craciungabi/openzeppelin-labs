const { readdirSync, existsSync } = require('node:fs');
const { join, resolve, relative } = require('node:path');
const { spawnSync } = require('node:child_process');

const root = resolve(__dirname, '..');
const ignored = new Set(['node_modules', 'build', 'vendor', 'dist', 'coverage']);

function installExperiments(parent) {
  for (const entry of readdirSync(parent, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || ignored.has(entry.name)) continue;
    const cwd = join(parent, entry.name);
    if (!existsSync(join(cwd, 'package.json'))) {
      installExperiments(cwd);
      continue;
    }
    console.log('Installing ' + relative(root, cwd));
    const result = spawnSync(process.execPath, [
      process.env.npm_execpath, 'ci', '--ignore-scripts', '--no-fund', '--no-audit',
    ], { cwd, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}

installExperiments(root);
