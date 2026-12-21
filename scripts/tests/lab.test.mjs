// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// Lab consistency: the shared requirement, the reference app, and the plugin starter stay in sync.
// Run: node --test scripts/tests/

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadProfile, runChecks } from '../../plugins/team-web-standards/skills/team-check/scripts/rules.mjs';
import { DATA_FILES, DATA_README, generateLabData } from '../generate-lab-data.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const starter = join(root, 'plugins/team-web-standards/skills/team-starter/assets/starter');
const reference = join(root, 'reference/agent-control-tower');
const RENAMES = new Map([
  ['gitignore', '.gitignore'],
  ['nvmrc', '.nvmrc'],
  ['python-version', '.python-version'],
]);
// Files the Agent Control Tower feature is expected to change after scaffolding.
const FEATURE_EDITS = new Set(['README.md', 'backend/app/main.py', 'frontend/src/app/App.tsx', 'frontend/src/app/App.test.tsx']);

function files(directory) {
  return readdirSync(directory, { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => statSync(join(directory, entry)).isFile())
    .map((entry) => entry.split('\\').join('/'));
}

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');

function tempLab(test, extraEnv = {}) {
  const directory = mkdtempSync(join(tmpdir(), 'ignite-hol-'));
  test.after(() => rmSync(directory, { recursive: true, force: true }));
  function write(file, text) {
    const target = join(directory, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  mkdirSync(join(directory, 'scripts'));
  copyFileSync(join(root, 'scripts', 'hol.mjs'), join(directory, 'scripts', 'hol.mjs'));
  function hol(...args) {
    return spawnSync(process.execPath, [join(directory, 'scripts', 'hol.mjs'), ...args], {
      cwd: directory,
      encoding: 'utf8',
      env: {
        ...process.env,
        TEAM_WEB_STANDARDS_PLUGIN: join(root, 'plugins', 'team-web-standards'),
        GIT_AUTHOR_NAME: 'Lab Test',
        GIT_AUTHOR_EMAIL: 'lab-test@example.com',
        GIT_COMMITTER_NAME: 'Lab Test',
        GIT_COMMITTER_EMAIL: 'lab-test@example.com',
        NO_COLOR: '1',
        ...extraEnv,
      },
    });
  }
  return { directory, hol, write };
}

describe('lab content', () => {
  it('gives Run A and Run B the same short request, and no requirement file', () => {
    const prompt = (file) => read(join(root, 'labs', file)).match(/^```text\n([\s\S]*?)\n```$/m)?.[1];
    const runA = prompt('01-run-a.md');
    assert.ok(runA?.startsWith('data/agents.csv'), 'Lab 01 prompt');
    assert.equal(prompt('03-spec-plan-tasks.md'), `/speckit-specify ${runA}`);
    assert.ok(!existsSync(join(root, 'workspace/REQUIREMENT.md')) && !existsSync(join(root, 'lab/REQUIREMENT.md')));
  });

  describe('hol init', () => {
    it('rejects a Run A manifest before mixing in Run B files', (test) => {
      const lab = tempLab(test);
      const manifest = '{"scripts":{"setup":"echo run-a-only"}}';
      lab.write('workspace/package.json', manifest);
      lab.write('workspace/data/agents.csv', 'run a\n');

      const result = lab.hol('init');

      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stdout, /hol park run-a(?!-)/);
      assert.deepEqual(readdirSync(join(lab.directory, 'workspace')).sort(), ['data', 'package.json']);
      assert.equal(read(join(lab.directory, 'workspace/package.json')), manifest);
      assert.ok(!existsSync(join(lab.directory, '.runs')));
    });

    it('protects an existing Run A archive when an earlier init left a conflicting manifest', (test) => {
      const lab = tempLab(test);
      lab.write('.runs/run-a/README.md', 'original Run A\n');
      lab.write('workspace/.team/standard.json', '{"standard":"team-web-standards","version":"1.0.0"}');
      lab.write('workspace/package.json', '{"scripts":{"start":"node server.mjs"}}');

      const result = lab.hol('init');

      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stdout, /hol park run-a-recovery/);
      assert.deepEqual(readdirSync(join(lab.directory, 'workspace')).sort(), ['.team', 'package.json']);
      assert.equal(read(join(lab.directory, '.runs/run-a/README.md')), 'original Run A\n');
    });
  });

  describe('hol park', () => {
    it('preserves Run A data in the archive and starts Run B with the lab CSV', (test) => {
      const lab = tempLab(test);
      lab.write('lab/data/agents.csv', 'original\n');
      lab.write('workspace/data/agents.csv', 'changed in Run A\n');
      lab.write('workspace/README.md', 'Run A\n');
      const result = lab.hol('park', 'run-a');
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(read(join(lab.directory, '.runs/run-a/README.md')), 'Run A\n');
      assert.equal(read(join(lab.directory, '.runs/run-a/data/agents.csv')), 'changed in Run A\n');
      assert.equal(read(join(lab.directory, 'workspace/data/agents.csv')), 'original\n');
      assert.deepEqual(readdirSync(join(lab.directory, 'workspace')).sort(), ['.git', 'data']);
    });

    it('leaves the existing archive and workspace intact when fresh input cannot be prepared', (test) => {
      const lab = tempLab(test);
      lab.write('.runs/run-a/README.md', 'old archive\n');
      lab.write('workspace/README.md', 'work in progress\n');
      const result = lab.hol('park', 'run-a', '--force');
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.equal(read(join(lab.directory, '.runs/run-a/README.md')), 'old archive\n');
      assert.equal(read(join(lab.directory, 'workspace/README.md')), 'work in progress\n');
      assert.deepEqual(readdirSync(join(lab.directory, '.runs')), ['run-a']);
    });

    it('rejects a non-portable archive name before moving workspace files', (test) => {
      const lab = tempLab(test);
      lab.write('lab/data/agents.csv', 'original\n');
      lab.write('workspace/README.md', 'Run A\n');
      assert.equal(lab.hol('park', 'run-a.').status, 1);
      assert.equal(read(join(lab.directory, 'workspace/README.md')), 'Run A\n');
    });
  });

  describe('hol scoring', () => {
    it('does not count unexecuted tests as passed in fast compare or report', (test) => {
      const lab = tempLab(test);
      lab.write('.runs/run-a/README.md', 'Run A\n');
      lab.write('workspace/backend/tests/test_agents.py', '# Backend test\n');
      lab.write('workspace/frontend/src/features/agents.test.tsx', '// Frontend test\n');
      const compare = lab.hol('compare', '--fast');
      assert.equal(compare.status, 0, compare.stderr);
      assert.match(compare.stdout, /11\s+SKIP\s+SKIP/);
      assert.match(compare.stdout, /B 0\/11/);
      const report = lab.hol('report', '--fast');
      assert.equal(report.status, 0, report.stderr);
      assert.match(report.stdout, /HOL-RESULT run=B score=0\/11 fail=01,02,03,04,05,06,07,08,09,10,12 mode=static/);
      assert.match(lab.hol('report').stdout, /HOL-RESULT run=B score=0\/12 fail=01,02,03,04,05,06,07,08,09,10,11,12 mode=verified/);
    });

    it('keeps scores from different validation modes out of the same distribution', (test) => {
      const lab = tempLab(test);
      lab.write('results.txt', [
        'HOL-RESULT run=B score=11/12 fail=11 mode=verified',
        'HOL-RESULT run=B score=11/11 fail=- mode=static',
        'HOL-RESULT run=B score=12/12 fail=-',
      ].join('\n'));
      const result = lab.hol('tally', 'results.txt');
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /Run B  n=1  중앙값 11\/12.*mode=verified/);
      assert.match(result.stdout, /Run B  n=1  중앙값 11\/11.*mode=static/);
      assert.match(result.stdout, /Run B  n=1  중앙값 12\/12.*mode=legacy/);
    });
  });

  it('fails setup if Git cannot create the workspace commit', (test) => {
    const lab = tempLab(test, { GIT_AUTHOR_NAME: '', GIT_COMMITTER_NAME: '' });
    lab.write('lab/data/agents.csv', 'id\n');
    const result = lab.hol('setup');
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /git commit/);
  });

  it('backs up participant files and reports a failed checkpoint installation', (test) => {
    const lab = tempLab(test);
    lab.write('workspace/frontend/src/App.tsx', 'participant work\n');
    lab.write('reference/agent-control-tower/frontend/src/App.tsx', 'reference app\n');
    lab.write('reference/agent-control-tower/package.json', JSON.stringify({ scripts: { setup: 'node -e "process.exit(7)"' } }));
    const result = lab.hol('checkpoint', 'app');
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.doesNotMatch(result.stdout, /npm run dev/);
    const runs = join(lab.directory, '.runs');
    const [backup] = readdirSync(runs);
    assert.match(backup, /^checkpoint-/);
    assert.equal(read(join(runs, backup, 'frontend/src/App.tsx')), 'participant work\n');
  });

  it('ships the generated CSV data unchanged to lab/, workspace/, and the reference app', () => {
    const generated = { ...generateLabData(), 'README.md': DATA_README };
    for (const name of [...DATA_FILES, 'README.md']) {
      const expected = generated[name].replace(/\r\n/g, '\n');
      for (const folder of ['lab/data', 'workspace/data', 'reference/agent-control-tower/data']) {
        assert.equal(read(join(root, folder, name)), expected, `${folder}/${name} is stale: run node scripts/generate-lab-data.mjs`);
      }
    }
  });

  it('keeps the reference app identical to the starter outside the feature edits', () => {
    for (const file of files(starter)) {
      const target = RENAMES.get(file) ?? file.replace(/^github\//, '.github/');
      if (FEATURE_EDITS.has(target)) {
        continue;
      }
      const expected = read(join(starter, file)).split('__APP_NAME__').join('Agent Control Tower').split('__PACKAGE_NAME__').join('agent-control-tower');
      assert.equal(read(join(reference, target)), expected, `${relative(root, join(reference, target))} drifted from the starter`);
    }
  });

  it('scores the reference app 12/12 in static mode', () => {
    const results = runChecks(reference, { runTests: false });
    const failed = results.filter((result) => !result.pass).map((result) => `${result.id}: ${result.detail}`);
    assert.deepEqual(failed, []);
  });

  it('records the current plugin version in the reference marker', () => {
    const marker = JSON.parse(read(join(reference, '.team/standard.json')));
    assert.equal(marker.version, loadProfile().version);
  });
});
