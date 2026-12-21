#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// Team Check: 12-point team-web-standards scorecard.
// Usage: node check.mjs [project-dir] [--json] [--strict] [--fast]
//   --json    print machine-readable results
//   --strict  exit with code 1 unless every check passes
//   --fast    do not execute pytest and Vitest (static checks only)

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadProfile, runChecks } from './rules.mjs';

const args = process.argv.slice(2);
const target = resolve(args.find((value) => !value.startsWith('-')) ?? '.');
const asJson = args.includes('--json');
const strict = args.includes('--strict');

if (!existsSync(target)) {
  console.error(`Project directory not found: ${target}`);
  process.exit(2);
}

const profile = loadProfile();
const results = runChecks(target, { runTests: !args.includes('--fast') });
const passed = results.filter((result) => result.pass).length;
const total = results.length;

if (asJson) {
  console.log(JSON.stringify({ standard: `${profile.name} ${profile.version}`, target, passed, total, results }, null, 2));
} else {
  const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
  const paint = (code, value) => (useColor ? `\u001b[${code}m${value}\u001b[0m` : value);
  console.log(`Team Check — ${profile.name} ${profile.version}`);
  console.log(`대상: ${target}`);
  console.log('');
  results.forEach((result, index) => {
    const mark = result.pass ? paint('32', 'PASS') : paint('31', 'FAIL');
    console.log(`[${mark}] ${String(index + 1).padStart(2, '0')} ${result.title}`);
    console.log(`         ${result.detail}`);
  });
  console.log('');
  const summary = `점수: ${passed}/${total} (${Math.round((passed / total) * 100)}%)`;
  console.log(passed === total ? paint('32', summary) : paint('33', summary));
}

process.exitCode = strict && passed !== total ? 1 : 0;
