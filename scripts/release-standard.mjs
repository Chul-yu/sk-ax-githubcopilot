#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// Releases a new team-web-standards version in this repository (Lab 06 demo).
// Usage: node scripts/release-standard.mjs <version> [--brand teal|indigo] [--root <repo>]
// Updates every place the version lives, optionally switches the brand palette,
// and keeps reference/agent-control-tower in sync so the lab tests stay green.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PALETTES = {
  indigo: { brand: '#2f3fb8', strong: '#1f2a87', soft: '#e8eafc' },
  teal: { brand: '#0b6e69', strong: '#074f4b', soft: '#e0f3f1' },
};

const args = process.argv.slice(2);
const version = args.find((value) => /^\d+\.\d+\.\d+$/.test(value));
const option = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};
const root = resolve(option('--root') ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
const palette = option('--brand') ? PALETTES[option('--brand')] : undefined;

if (!version || (option('--brand') && !palette)) {
  console.error('Usage: node scripts/release-standard.mjs <version> [--brand teal|indigo] [--root <repo>]');
  process.exit(2);
}

const plugin = join(root, 'plugins/team-web-standards');
const starter = join(plugin, 'skills/team-starter/assets/starter');
const reference = join(root, 'reference/agent-control-tower');
const semver = /\d+\.\d+\.\d+/;
const changed = [];

function update(path, transform) {
  if (!existsSync(path)) {
    return;
  }
  const before = readFileSync(path, 'utf8');
  const after = transform(before);
  if (after !== before) {
    writeFileSync(path, after);
    changed.push(path.slice(root.length + 1).split('\\').join('/'));
  }
}

function json(path, mutate) {
  update(path, (text) => {
    const value = JSON.parse(text);
    mutate(value);
    return `${JSON.stringify(value, null, 2)}\n`;
  });
}

const replaceLabel = (text) => text.replace(new RegExp(`team-web-standards ${semver.source}`, 'g'), `team-web-standards ${version}`);

json(join(plugin, 'plugin.json'), (value) => {
  value.version = version;
});
json(join(root, '.github/plugin/marketplace.json'), (value) => {
  value.metadata.version = version;
  for (const entry of value.plugins) {
    if (entry.name === 'team-web-standards') {
      entry.version = version;
    }
  }
});
json(join(plugin, 'skills/team-starter/references/team-profile.json'), (value) => {
  value.version = version;
});
update(join(plugin, 'speckit-preset/preset.yml'), (text) => text.replace(/(\n {2}version: ")[^"]+(")/, `$1${version}$2`));
for (const skill of ['team-starter', 'team-ui', 'team-design', 'team-check']) {
  update(join(plugin, 'skills', skill, 'SKILL.md'), (text) => text.replace(/(\n {2}version: )\S+/, `$1${version}`));
}
for (const file of [
  join(plugin, 'speckit-preset/templates/constitution-template.md'),
  join(plugin, 'skills/team-starter/references/team-profile.md'),
  join(plugin, 'skills/team-starter/assets/starter/README.md'),
  join(reference, 'README.md'),
]) {
  update(file, replaceLabel);
}

for (const base of [starter, reference]) {
  update(join(base, 'frontend/src/shared/ui/standard.ts'), (text) => text.replace(/version: '[^']+'/, `version: '${version}'`));
  update(join(base, 'frontend/src/shared/styles/components.css'), replaceLabel);
  update(join(base, 'frontend/src/shared/styles/tokens.css'), (text) => {
    let next = replaceLabel(text);
    if (palette) {
      next = next
        .replace(/(--ct-color-brand:\s*)#[0-9a-fA-F]{6}/, `$1${palette.brand}`)
        .replace(/(--ct-color-brand-strong:\s*)#[0-9a-fA-F]{6}/, `$1${palette.strong}`)
        .replace(/(--ct-color-brand-soft:\s*)#[0-9a-fA-F]{6}/, `$1${palette.soft}`);
    }
    return next;
  });
  update(join(base, 'frontend/package.json'), replaceLabel);
  update(join(base, 'package.json'), replaceLabel);
  update(join(base, 'backend/pyproject.toml'), replaceLabel);
}
json(join(reference, '.team/standard.json'), (value) => {
  value.version = version;
});

console.log(`team-web-standards ${version}${palette ? ` (brand: ${option('--brand')})` : ''}`);
for (const file of changed) {
  console.log(`  updated ${file}`);
}
console.log('\nNext: node --test plugins/team-web-standards/tests/plugin.test.mjs scripts/tests/lab.test.mjs, then commit and push.');
