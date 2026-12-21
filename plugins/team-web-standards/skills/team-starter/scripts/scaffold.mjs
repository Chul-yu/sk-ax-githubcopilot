#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// team-web-standards golden path.
// Usage:
//   node scaffold.mjs [target-dir] [--name "App Name"] [--force]   create the starter
//   node scaffold.mjs [target-dir] --sync                           refresh team-owned files after a plugin update

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const starterRoot = resolve(here, '../assets/starter');
const profile = JSON.parse(readFileSync(resolve(here, '../references/team-profile.json'), 'utf8'));

// Dotfiles and .github/ are stored without the leading dot so they do not affect the plugin repository.
const RENAMES = new Map([
  ['gitignore', '.gitignore'],
  ['nvmrc', '.nvmrc'],
  ['python-version', '.python-version'],
]);
const MARKER = '.team/standard.json';

function parseArgs(argv) {
  const options = { target: '.', name: undefined, force: false, sync: false };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === '--force') {
      options.force = true;
    } else if (value === '--sync') {
      options.sync = true;
    } else if (value === '--name') {
      options.name = argv[index + 1];
      index += 1;
    } else if (value.startsWith('--name=')) {
      options.name = value.slice('--name='.length);
    } else if (!value.startsWith('-')) {
      options.target = value;
    }
  }
  return options;
}

function toPackageName(name) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'team-web-app';
}

function* walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else {
      yield full;
    }
  }
}

function mergeLines(existing, incoming) {
  const present = new Set(existing.split(/\r?\n/).map((line) => line.trim()));
  const missing = incoming.split(/\r?\n/).filter((line) => line.trim() && !present.has(line.trim()));
  if (missing.length === 0) {
    return existing;
  }
  const separator = existing.endsWith('\n') || existing.length === 0 ? '' : '\n';
  return `${existing}${separator}${missing.join('\n')}\n`;
}

function readMarker(target) {
  try {
    return JSON.parse(readFileSync(join(target, MARKER), 'utf8'));
  } catch {
    return undefined;
  }
}

function writeMarker(target, appName) {
  const marker = join(target, MARKER);
  mkdirSync(dirname(marker), { recursive: true });
  writeFileSync(
    marker,
    `${JSON.stringify({ standard: profile.name, version: profile.version, organization: profile.organization, appName }, null, 2)}\n`,
  );
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const target = resolve(options.target);
  const previous = readMarker(target);
  const appName = (options.name ?? previous?.appName ?? basename(target)).trim() || 'Team App';
  const packageName = toPackageName(appName);
  const escapedName = JSON.stringify(appName).slice(1, -1);
  const htmlName = appName.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
  const teamOwned = new Set(profile.teamOwnedFiles);

  mkdirSync(target, { recursive: true });
  const created = [];
  const skipped = [];
  const merged = [];

  for (const source of walk(starterRoot)) {
    const relativePath = relative(starterRoot, source).split('\\').join('/');
    const renamed = RENAMES.get(relativePath) ?? relativePath.replace(/^github\//, '.github/');
    if (options.sync && !teamOwned.has(renamed)) {
      continue;
    }
    const destination = join(target, renamed);
    const extension = extname(source);
    const name = extension === '.html' ? htmlName : ['.json', '.toml', '.py', '.tsx'].includes(extension) ? escapedName : appName;
    const content = readFileSync(source, 'utf8')
      .replaceAll('__PACKAGE_NAME__', packageName)
      .replaceAll('__APP_NAME__', () => name);

    if (existsSync(destination) && !options.force && !options.sync) {
      if (renamed === '.gitignore') {
        writeFileSync(destination, mergeLines(readFileSync(destination, 'utf8'), content));
        merged.push(renamed);
      } else {
        skipped.push(renamed);
      }
      continue;
    }
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, content);
    created.push(renamed);
  }
  writeMarker(target, appName);

  if (options.sync) {
    console.log(`${profile.name} ${previous?.version ?? '?'} → ${profile.version}: team-owned files synced in ${target}`);
    for (const file of created) {
      console.log(`  updated: ${file}`);
    }
    return;
  }

  console.log(`${profile.name} ${profile.version} golden path → ${target}`);
  console.log(`  created: ${created.length} files, merged: ${merged.join(', ') || '-'}`);
  if (skipped.length > 0) {
    console.log(`  skipped (already exist, use --force to overwrite): ${skipped.join(', ')}`);
  }
  console.log('');
  console.log('Next:');
  console.log('  npm run setup    # npm install (frontend) + uv sync (backend)');
  console.log(`  npm run dev      # web http://localhost:${profile.ports.web}, api http://localhost:${profile.ports.api}`);
}

main();
