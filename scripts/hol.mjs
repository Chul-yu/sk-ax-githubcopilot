#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// hol: Github-Copilot Lab helper. Run `hol help` for commands.

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const LAB_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = join(LAB_ROOT, 'workspace');
const RUNS = join(LAB_ROOT, '.runs');
const REFERENCE = join(LAB_ROOT, 'reference', 'agent-control-tower');
const SPEC_DIR = '001-agent-control-tower';
const LAB_DATA = join(LAB_ROOT, 'lab', 'data');
const LAB_PLUGIN = join(LAB_ROOT, 'plugins', 'team-web-standards');
/** Lab inputs restored from the original fixture between runs. */
const LAB_INPUTS = ['data'];
const KEEP_IN_WORKSPACE = new Set([...LAB_INPUTS, '.git', '.vscode']);
/** The team preset declares speckit_version >=1.4.0; the lab pins v1.4.9. */
const MIN_SPEC_KIT = '1.4.0';
const PLUGIN_NAME = 'team-web-standards';
const APP_NAME = 'Agent Control Tower';
const isWindows = process.platform === 'win32';

const color = (code, text) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\u001b[${code}m${text}\u001b[0m` : text);
const ok = (text) => console.log(`${color('32', 'OK  ')} ${text}`);
const warn = (text) => console.log(`${color('33', 'WARN')} ${text}`);
const fail = (text) => console.log(`${color('31', 'FAIL')} ${text}`);

/** Windows needs a shell for npm/uv shims; pass one quoted command line to avoid DEP0190. */
function commandLine(command, args) {
  return [command, ...args].map((arg) => (/[\s"]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg)).join(' ');
}

function spawnPortable(command, args, options) {
  return isWindows ? spawnSync(commandLine(command, args), { ...options, shell: true }) : spawnSync(command, args, options);
}

function run(command, args, options = {}) {
  const result = spawnPortable(command, args, { encoding: 'utf8', ...options });
  return { ok: result.status === 0, out: `${result.stdout ?? ''}${result.stderr ?? ''}`.trim() || result.error?.message || '', status: result.status };
}

function runVisible(command, args, cwd) {
  console.log(color('2', `$ ${[command, ...args].join(' ')}`));
  const result = spawnPortable(command, args, { cwd, stdio: 'inherit' });
  return result.status === 0;
}

function version(command, args = ['--version']) {
  const result = run(command, args);
  return result.ok ? result.out.split(/\r?\n/)[0] : undefined;
}

function workspaceEntries() {
  return existsSync(WORKSPACE) ? readdirSync(WORKSPACE).filter((name) => !KEEP_IN_WORKSPACE.has(name)) : [];
}

function gitCommit(directory, message) {
  function gitStep(args, step = args[0]) {
    const result = run('git', args, { cwd: directory });
    if (!result.ok) {
      fail(`git ${step}: ${result.out || `exit ${result.status}`}`);
    }
    return result.ok;
  }

  // Never commit into a parent repository (for example a git repo in the home folder).
  if (!existsSync(join(directory, '.git')) && !gitStep(['init', '-q', '-b', 'main'])) return false;
  if (!gitStep(['add', '-A'])) return false;
  const identity = run('git', ['config', 'user.email'], { cwd: directory }).ok
    ? []
    : ['-c', 'user.name=GHCP Lab', '-c', 'user.email=lab@example.com'];
  return gitStep([...identity, 'commit', '-q', '-m', message, '--allow-empty'], 'commit');
}

function gitInit(directory) {
  return gitCommit(directory, 'chore: start lab workspace');
}

function hasGitHead(directory) {
  return existsSync(join(directory, '.git')) && run('git', ['rev-parse', '--verify', 'HEAD'], { cwd: directory }).ok;
}

/** Finds an installed team-web-standards plugin, falling back to the copy in this repository. */
function findPlugin() {
  if (process.env.TEAM_WEB_STANDARDS_PLUGIN && existsSync(join(process.env.TEAM_WEB_STANDARDS_PLUGIN, 'plugin.json'))) {
    return { root: process.env.TEAM_WEB_STANDARDS_PLUGIN, source: 'TEAM_WEB_STANDARDS_PLUGIN' };
  }
  const home = homedir();
  const roots = [
    join(home, '.copilot', 'installed-plugins'),
    join(home, '.vscode-server'),
    join(home, '.vscode-remote'),
    join(home, '.vscode'),
    process.env.APPDATA ? join(process.env.APPDATA, 'Code') : '',
  ].filter((root) => root && existsSync(root));
  for (const root of roots) {
    const found = searchPlugin(root, 6);
    if (found) {
      return { root: found, source: 'installed plugin' };
    }
  }
  return { root: LAB_PLUGIN, source: 'lab repository copy' };
}

function searchPlugin(directory, depth) {
  if (depth < 0) {
    return undefined;
  }
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch {
    return undefined;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === 'node_modules' || entry.name.startsWith('.git')) {
      continue;
    }
    const candidate = join(directory, entry.name);
    if (entry.name === PLUGIN_NAME && existsSync(join(candidate, 'plugin.json')) && existsSync(join(candidate, 'speckit-preset'))) {
      return candidate;
    }
    const nested = searchPlugin(candidate, depth - 1);
    if (nested) {
      return nested;
    }
  }
  return undefined;
}

async function loadRules(pluginRoot) {
  return import(pathToFileURL(join(pluginRoot, 'skills', 'team-check', 'scripts', 'rules.mjs')).href);
}

/** True when the first x.y.z in `text` is at least `minimum`. */
function atLeast(text, minimum) {
  const found = /(\d+)\.(\d+)\.(\d+)/.exec(text);
  if (!found) {
    return true;
  }
  const have = found.slice(1).map(Number);
  const need = minimum.split('.').map(Number);
  for (let index = 0; index < 3; index += 1) {
    if (have[index] !== need[index]) {
      return have[index] > need[index];
    }
  }
  return true;
}

/**
 * Spec Kit scripts read the team preset's templates with Python 3 and PyYAML. Without PyYAML,
 * /speckit-specify, /speckit-plan and /speckit-tasks fail at their first script and the agent
 * starts improvising. Pick the interpreter the way Spec Kit's common.sh and common.ps1 do.
 */
function specKitPython() {
  const isPython3 = (command, args) => run(command, [...args, '-c', 'import sys; raise SystemExit(sys.version_info.major != 3)']).ok;
  const hasYaml = (command, args) => run(command, [...args, '-c', 'import yaml']).ok;
  const override = process.env.SPECKIT_PYTHON_EXECUTABLE || process.env.SPECKIT_PYTHON;
  if (override && isPython3(override, []) && hasYaml(override, [])) {
    return { label: override, yaml: true };
  }
  let picked;
  if (isWindows) {
    // common.ps1 takes python3 as soon as the command exists, even the Microsoft Store shortcut.
    if (run('where', ['python3']).ok) picked = ['python3', []];
    else if (isPython3('python', [])) picked = ['python', []];
    else if (isPython3('py', ['-3'])) picked = ['py', ['-3']];
  } else if (isPython3('python3', [])) {
    picked = ['python3', []];
  } else if (isPython3('python', [])) {
    picked = ['python', []];
  }
  if (!picked) {
    return undefined;
  }
  return { label: [picked[0], ...picked[1]].join(' '), yaml: hasYaml(...picked) };
}

function specKitPythonProblem() {
  const python = specKitPython();
  const fix = isWindows
    ? 'PyYAML이 있는 Python을 지정합니다: `py -3 -m pip install pyyaml`, `setx SPECKIT_PYTHON_EXECUTABLE <그 python.exe 경로>` 뒤 VS Code를 다시 엽니다'
    : '`python3 -m pip install --user pyyaml`';
  if (!python) {
    return `Spec Kit script가 쓸 Python 3을 찾지 못했습니다. ${fix}`;
  }
  if (!python.yaml) {
    return `Spec Kit script가 쓸 Python(${python.label})에 PyYAML이 없습니다. team preset template을 읽지 못해 /speckit-* 단계가 실패합니다. 해결: ${fix}`;
  }
  return undefined;
}

function doctor() {
  let failures = 0;
  const node = process.versions.node.split('.').map(Number);
  if (node[0] > 22 || (node[0] === 22 && node[1] >= 12)) {
    ok(`Node.js ${process.versions.node}`);
  } else {
    fail(`Node.js ${process.versions.node} (22.12 이상 필요)`);
    failures += 1;
  }
  const checks = [
    ['npm', ['--version'], true, 'npm'],
    ['git', ['--version'], true, 'git'],
    ['uv', ['--version'], true, 'uv (backend Python 환경)'],
    ['specify', ['--version'], true, 'Spec Kit CLI (specify)'],
    ['copilot', ['--version'], false, 'GitHub Copilot CLI (선택)'],
  ];
  for (const [command, args, required, label] of checks) {
    const found = version(command, args);
    if (found && command === 'specify' && !atLeast(found, MIN_SPEC_KIT)) {
      // Older Spec Kit skips the team preset with only a warning, so the constitution stays generic.
      fail(`${label}: ${found} (${MIN_SPEC_KIT} 이상 필요: uv tool install specify-cli --force --from git+https://github.com/github/spec-kit.git@v1.4.9)`);
      failures += 1;
    } else if (found) {
      ok(`${label}: ${found}`);
    } else if (required) {
      fail(`${label}: 찾을 수 없음`);
      failures += 1;
    } else {
      warn(`${label}: 찾을 수 없음 (VS Code Chat으로 진행하면 필요 없음)`);
    }
  }
  const python = run('uv', ['run', '--no-project', '--python', '3.12', 'python', '--version']);
  if (python.ok) {
    ok(`Python: ${python.out.split(/\r?\n/).pop()}`);
  } else {
    warn('Python 3.12를 uv로 찾지 못했습니다. `uv python install 3.12`를 실행하세요.');
  }
  const specKitProblem = specKitPythonProblem();
  if (specKitProblem) {
    // The team preset replaces specify/plan/tasks/implement with commands that run no script;
    // only the optional /speckit-clarify, /speckit-analyze, /speckit-checklist read templates through Python.
    warn(`${specKitProblem} (실습의 4단계에는 영향 없음, 선택 단계에서만 필요)`);
  } else {
    ok(`Spec Kit script용 Python: ${specKitPython().label} (PyYAML 있음)`);
  }
  if (hasGitHead(WORKSPACE)) {
    const extra = workspaceEntries();
    ok(`workspace: ${relative(LAB_ROOT, WORKSPACE)} (${extra.length ? `${extra.length}개 항목` : '깨끗함'})`);
  } else {
    fail('workspace가 준비되지 않았습니다. `hol setup`을 실행하세요.');
    failures += 1;
  }
  const plugin = findPlugin();
  if (plugin.source === 'installed plugin') {
    ok(`team-web-standards plugin 설치됨: ${plugin.root}`);
  } else {
    warn('team-web-standards plugin은 아직 설치 전입니다 (Lab 02에서 설치).');
  }
  console.log('');
  console.log(failures ? color('31', `점검 실패 ${failures}건. facilitator에게 알려 주세요.`) : color('32', '모든 필수 항목이 준비됐습니다.'));
  process.exitCode = failures ? 1 : 0;
}

function setup() {
  mkdirSync(WORKSPACE, { recursive: true });
  if (!existsSync(join(WORKSPACE, 'data'))) {
    cpSync(LAB_DATA, join(WORKSPACE, 'data'), { recursive: true });
  }
  if (!hasGitHead(WORKSPACE)) {
    if (!gitInit(WORKSPACE)) {
      process.exitCode = 1;
      return;
    }
    ok(`workspace 준비: ${WORKSPACE}`);
  } else {
    ok(`workspace 이미 준비됨: ${WORKSPACE}`);
  }
}

function park(name, force) {
  if (!name || !/^\w+(?:[.-][\w-]+)*$/.test(name)) {
    fail('사용법: hol park <이름>   예: hol park run-a');
    process.exitCode = 1;
    return;
  }
  const entries = workspaceEntries();
  if (entries.length === 0) {
    warn('workspace에 옮길 결과가 없습니다.');
    return;
  }
  const destination = join(RUNS, name);
  if (existsSync(destination) && !force) {
    fail(`${relative(LAB_ROOT, destination)}이 이미 있습니다. 기존 결과를 남기려면 다른 이름을 쓰세요.`);
    process.exitCode = 1;
    return;
  }

  let staging;
  let keepStaging = false;
  const moves = [];
  function move(from, to) {
    renameSync(from, to);
    moves.push([from, to]);
  }
  try {
    mkdirSync(RUNS, { recursive: true });
    if (!lstatSync(RUNS).isDirectory()) {
      throw new Error('.runs는 실제 디렉터리여야 합니다.');
    }
    staging = mkdtempSync(join(RUNS, '.park-'));
    const archived = join(staging, 'archive');
    const next = join(staging, 'next-workspace');
    mkdirSync(archived);
    mkdirSync(next);
    cpSync(LAB_DATA, join(next, 'data'), { recursive: true });
    if (!existsSync(join(next, 'data', 'agents.csv'))) {
      throw new Error('lab/data/agents.csv가 없습니다.');
    }
    if (!gitInit(next)) {
      throw new Error('새 workspace의 Git 초기화에 실패했습니다.');
    }
    for (const entry of [...entries, ...LAB_INPUTS, '.git']) {
      const source = join(WORKSPACE, entry);
      if (existsSync(source)) move(source, join(archived, entry));
    }
    for (const entry of readdirSync(next)) {
      move(join(next, entry), join(WORKSPACE, entry));
    }
    if (existsSync(destination)) {
      if (!force) throw new Error(`${relative(LAB_ROOT, destination)}이 이미 있습니다.`);
      move(destination, join(staging, 'previous'));
    }
    move(archived, destination);
  } catch (error) {
    for (const [from, to] of moves.reverse()) {
      try {
        renameSync(to, from);
      } catch (restoreError) {
        keepStaging = true;
        fail(`복구하지 못했습니다: ${restoreError.message}`);
      }
    }
    fail(`보관하지 못했습니다: ${error.message}`);
    if (keepStaging) fail(`다시 실행하기 전에 복구할 파일을 확인하세요: ${staging}`);
    process.exitCode = 1;
    return;
  } finally {
    if (staging && !keepStaging) {
      try {
        rmSync(staging, { recursive: true, force: true });
      } catch (error) {
        warn(`임시 보관 폴더를 정리하지 못했습니다: ${error.message}`);
      }
    }
  }
  ok(`${entries.length}개 항목을 ${relative(LAB_ROOT, destination)}로 옮겼습니다.`);
  ok('workspace를 원본 data/로 초기화했습니다.');
}

function checkInitWorkspace(hasStarter) {
  const packagePath = join(WORKSPACE, 'package.json');
  if (!hasStarter && !workspaceEntries().includes('package.json')) {
    return true;
  }
  let reason = 'workspace/package.json이 이미 있습니다.';
  if (hasStarter) {
    try {
      const setupScript = JSON.parse(readFileSync(packagePath, 'utf8'))?.scripts?.setup;
      if (typeof setupScript === 'string' && setupScript.trim()) {
        return true;
      }
      reason = 'workspace/package.json에 팀 starter의 setup 스크립트가 없습니다.';
    } catch (error) {
      reason = `workspace/package.json을 읽을 수 없습니다: ${error.message}`;
    }
  }
  const archive = hasStarter || existsSync(join(RUNS, 'run-a')) ? 'run-a-recovery' : 'run-a';
  fail(`${reason} 먼저 앱 서버를 멈추고 hol park ${archive}로 보관한 뒤 hol init을 다시 실행하세요.`);
  return false;
}

function init() {
  const hasStarter = existsSync(join(WORKSPACE, '.team', 'standard.json'));
  if (!checkInitWorkspace(hasStarter)) {
    process.exitCode = 1;
    return;
  }
  if (!version('specify')) {
    fail('specify CLI가 없습니다. hol doctor로 환경을 확인하세요.');
    process.exitCode = 1;
    return;
  }
  const plugin = findPlugin();
  const preset = join(plugin.root, 'speckit-preset');
  console.log(`team preset: ${preset} (${plugin.source})`);
  if (plugin.source !== 'installed plugin') {
    warn('설치된 plugin을 찾지 못해 lab 저장소의 같은 version을 사용합니다.');
  }
  const args = ['init', '--here', '--force', '--non-interactive', '--integration', 'copilot', '--script', isWindows ? 'ps' : 'sh', '--preset', preset];
  if (!runVisible('specify', args, WORKSPACE)) {
    fail('specify init이 실패했습니다. 위 출력을 확인하세요.');
    process.exitCode = 1;
    return;
  }
  const constitution = join(WORKSPACE, '.specify', 'memory', 'constitution.md');
  const text = existsSync(constitution) ? readFileSync(constitution, 'utf8') : '';
  const skills = existsSync(join(WORKSPACE, '.github', 'skills'))
    ? readdirSync(join(WORKSPACE, '.github', 'skills')).filter((name) => name.startsWith('speckit-'))
    : [];
  console.log('');
  if (text.includes('team-web-standards')) {
    ok('팀 constitution이 배치됐습니다: .specify/memory/constitution.md');
  } else {
    fail('constitution에 팀 원칙이 없습니다. Spec Kit이 team preset을 건너뛴 것입니다(오래된 specify). hol doctor로 버전을 확인하세요.');
    process.exitCode = 1;
  }
  if (skills.length > 0) {
    ok(`Spec Kit skill ${skills.length}개: ${skills.map((name) => `/${name}`).join(', ')}`);
  } else {
    fail('.github/skills/speckit-* 가 없습니다.');
    process.exitCode = 1;
  }
  const plan = join(WORKSPACE, '.github', 'skills', 'speckit-plan', 'SKILL.md');
  if (existsSync(plan) && readFileSync(plan, 'utf8').includes('preset:team-web-standards')) {
    ok('specify, plan, tasks, implement는 팀 버전 command입니다 (team preset).');
  } else {
    fail('/speckit-plan이 팀 버전이 아닙니다. team preset의 command가 적용되지 않았습니다.');
    process.exitCode = 1;
  }
  if (process.exitCode) {
    return;
  }

  // Golden path: the team starter (UI kit, insight builders, gates) is ready before the first prompt.
  console.log('');
  if (hasStarter) {
    ok('team starter가 이미 있습니다.');
  } else {
    const scaffold = join(plugin.root, 'skills', 'team-starter', 'scripts', 'scaffold.mjs');
    if (!runVisible(process.execPath, [scaffold, WORKSPACE, '--name', APP_NAME], WORKSPACE)) {
      fail('team starter scaffold가 실패했습니다.');
      process.exitCode = 1;
      return;
    }
  }
  if (!runVisible('npm', ['run', 'setup'], WORKSPACE)) {
    fail('npm run setup이 실패했습니다. 위 npm 또는 uv 오류를 해결한 뒤 hol init을 다시 실행하세요.');
    process.exitCode = 1;
    return;
  }
  if (!gitCommit(WORKSPACE, 'chore: team preset and golden path')) {
    process.exitCode = 1;
    return;
  }
  ok('team starter와 의존성이 준비됐습니다.');
  console.log('\n다음: Copilot Chat에서 /speckit-specify 를 실행합니다 (labs/03-spec-plan-tasks.md).');
}

async function check(target, extra) {
  const plugin = findPlugin();
  const script = join(plugin.root, 'skills', 'team-check', 'scripts', 'check.mjs');
  const directory = resolve(target ?? WORKSPACE);
  const result = spawnSync(process.execPath, [script, directory, ...extra], { stdio: 'inherit' });
  process.exitCode = result.status ?? 1;
}

function scoreChecks(runChecks, directory, runTests) {
  const rows = runChecks(directory, { runTests }).map((result, index) => ({
    number: String(index + 1).padStart(2, '0'),
    title: result.title,
    status: !runTests && result.id === 'tests' ? 'SKIP' : result.pass ? 'PASS' : 'FAIL',
  }));
  const failed = rows.filter((row) => row.status === 'FAIL').map((row) => row.number);
  const passed = rows.filter((row) => row.status === 'PASS').length;
  return { rows, failed, score: `${passed}/${passed + failed.length}`, mode: runTests ? 'verified' : 'static' };
}

async function compare(left, right, runTests) {
  const plugin = findPlugin();
  const { runChecks, loadProfile } = await loadRules(plugin.root);
  const a = resolve(left ?? join(RUNS, 'run-a'));
  const b = resolve(right ?? WORKSPACE);
  for (const directory of [a, b]) {
    if (!existsSync(directory)) {
      fail(`${directory}가 없습니다. 먼저 hol park run-a 로 Run A를 보관하세요.`);
      process.exitCode = 1;
      return;
    }
  }
  const profile = loadProfile();
  const resultsA = scoreChecks(runChecks, a, runTests);
  const resultsB = scoreChecks(runChecks, b, runTests);
  const nameA = relative(LAB_ROOT, a) || a;
  const nameB = relative(LAB_ROOT, b) || b;
  const mark = (status) => color({ PASS: '32', FAIL: '31', SKIP: '33' }[status], status);
  console.log(`Team Check 비교 — ${profile.name} ${profile.version} (mode=${resultsA.mode})\n`);
  console.log(`      A: ${nameA}\n      B: ${nameB}\n`);
  console.log(' #   A     B     항목');
  resultsA.rows.forEach((row, index) => {
    console.log(`${row.number}  ${mark(row.status)}  ${mark(resultsB.rows[index].status)}  ${row.title}`);
  });
  console.log(`\n점수  A ${resultsA.score}   B ${resultsB.score}`);
  console.log(`\n결과를 facilitator에게 보내려면: hol report${runTests ? '' : ' --fast'}`);
}

/** One line per run that a participant pastes into the class chat; `hol tally` reads them back. */
function resultLine(run, { failed, score, mode }) {
  return `HOL-RESULT run=${run} score=${score} fail=${failed.length ? failed.join(',') : '-'} mode=${mode}`;
}

async function report(runTests) {
  const plugin = findPlugin();
  const { runChecks } = await loadRules(plugin.root);
  const runs = [
    ['A', join(RUNS, 'run-a')],
    ['B', WORKSPACE],
  ].filter(([, directory]) => existsSync(directory) && readdirSync(directory).some((name) => !KEEP_IN_WORKSPACE.has(name)));
  if (runs.length === 0) {
    warn('보고할 결과가 없습니다. Run A는 .runs/run-a, Run B는 workspace에 있어야 합니다.');
    return;
  }
  console.log('아래 줄을 그대로 복사해 실습 채팅에 붙여 넣으세요.\n');
  for (const [run, directory] of runs) {
    console.log(resultLine(run, scoreChecks(runChecks, directory, runTests)));
  }
}

function median(values) {
  const sorted = [...values].sort((x, y) => x - y);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Facilitator view: score distribution and the most common failures per run, from pasted result lines. */
function tally(file) {
  if (!file || !existsSync(file)) {
    fail('사용법: hol tally <파일>   (채팅에서 HOL-RESULT 줄을 모아 저장한 텍스트 파일)');
    process.exitCode = 1;
    return;
  }
  const pattern = /HOL-RESULT run=([AB]) score=(\d+)\/(\d+) fail=([\d,-]+)(?: mode=(verified|static)\b|(?! mode=))/g;
  const groups = new Map();
  for (const [, run, score, max, failList, mode = 'legacy'] of readFileSync(file, 'utf8').matchAll(pattern)) {
    const key = `${run}:${mode}:${max}`;
    const group = groups.get(key) ?? { run, mode, total: Number(max), rows: [] };
    group.rows.push({ score: Number(score), failed: failList === '-' ? [] : failList.split(',') });
    groups.set(key, group);
  }
  for (const key of [...groups.keys()].sort()) {
    const { run, mode, total, rows } = groups.get(key);
    const scores = rows.map((row) => row.score);
    const atLeast10 = scores.filter((score) => score >= 10).length;
    console.log(`\nRun ${run}  n=${rows.length}  중앙값 ${median(scores)}/${total}  최소 ${Math.min(...scores)}  최대 ${Math.max(...scores)}  10점 이상 ${atLeast10}명 (${Math.round((atLeast10 / rows.length) * 100)}%)  mode=${mode}`);
    for (let score = total; score >= Math.min(...scores); score -= 1) {
      const count = scores.filter((value) => value === score).length;
      console.log(`  ${String(score).padStart(2)} | ${'█'.repeat(count)}${count ? ` ${count}` : ''}`);
    }
    const failures = new Map();
    for (const row of rows) {
      for (const item of row.failed) {
        failures.set(item, (failures.get(item) ?? 0) + 1);
      }
    }
    const top = [...failures.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3);
    if (top.length > 0) {
      console.log(`  자주 실패한 항목: ${top.map(([item, count]) => `#${item} (${count}명)`).join(', ')}`);
    }
  }
  if (groups.size === 0) {
    warn('HOL-RESULT 줄을 찾지 못했습니다.');
  }
}

function checkpoint(stage) {
  if (stage === 'plan') {
    const target = join(WORKSPACE, 'specs', SPEC_DIR);
    mkdirSync(target, { recursive: true });
    for (const file of ['spec.md', 'plan.md']) {
      cpSync(join(REFERENCE, 'specs', SPEC_DIR, file), join(target, file));
    }
    ok(`specs/${SPEC_DIR}/spec.md, plan.md를 복사했습니다. 이어서 /speckit-tasks 를 실행하세요.`);
    return;
  }
  if (stage === 'app') {
    const skip = (path) => /(^|[\\/])(node_modules|\.venv|dist|__pycache__)([\\/]|$)/.test(path) || /^backend[\\/]data([\\/]|$)/.test(path);
    const entries = readdirSync(REFERENCE).filter((entry) => !skip(entry));
    const existing = entries.filter((entry) => existsSync(join(WORKSPACE, entry)));
    if (existing.length) {
      mkdirSync(RUNS, { recursive: true });
      if (!lstatSync(RUNS).isDirectory()) {
        fail('.runs는 실제 디렉터리여야 합니다.');
        process.exitCode = 1;
        return;
      }
      const backup = mkdtempSync(join(RUNS, 'checkpoint-'));
      for (const entry of existing) {
        cpSync(join(WORKSPACE, entry), join(backup, entry), {
          recursive: true,
          filter: (source) => !skip(relative(WORKSPACE, source)),
        });
      }
      ok(`교체될 수 있는 기존 파일을 ${relative(LAB_ROOT, backup)}에 보관했습니다.`);
    }
    for (const entry of entries) {
      cpSync(join(REFERENCE, entry), join(WORKSPACE, entry), {
        recursive: true,
        force: true,
        filter: (source) => !skip(relative(REFERENCE, source)),
      });
    }
    ok(`완성본(${relative(LAB_ROOT, REFERENCE)})을 workspace에 복사했습니다.`);
    if (!runVisible('npm', ['run', 'setup'], WORKSPACE)) {
      fail('npm run setup이 실패했습니다. 위 출력을 확인한 뒤 workspace에서 npm run setup을 다시 실행하세요.');
      process.exitCode = 1;
      return;
    }
    console.log('\n다음: npm run dev 로 화면을 확인하고 /team-check 를 실행하세요.');
    return;
  }
  fail('사용법: hol checkpoint plan | app');
  process.exitCode = 1;
}

function help() {
  console.log(`hol — Github-Copilot Lab helper

  hol doctor              실습 환경 점검
  hol setup               workspace 준비 (data/, git)
  hol park <이름>         workspace 결과를 .runs/<이름>으로 보관하고 처음 상태로 되돌림
  hol init                Spec Kit + team preset 초기화 (specify init --preset)
  hol check [폴더]        Team Check 12항목 (기본: workspace, --fast 로 테스트 실행 생략)
  hol compare [A] [B]     두 결과를 나란히 비교 (기본: .runs/run-a 와 workspace)
  hol report              실습 채팅에 붙여 넣을 결과 한 줄 (Run A, Run B)
                          compare/report의 --fast는 테스트 항목을 점수에서 제외
  hol tally <파일>        (facilitator) 모은 결과 줄로 점수 분포와 자주 실패한 항목
  hol checkpoint plan     완성된 spec.md, plan.md로 합류
  hol checkpoint app      완성된 앱으로 합류 (구현이 늦을 때)
`);
}

const [command, ...rest] = process.argv.slice(2);
const flags = rest.filter((value) => value.startsWith('-'));
const positional = rest.filter((value) => !value.startsWith('-'));

switch (command) {
  case 'doctor':
    doctor();
    break;
  case 'setup':
    setup();
    break;
  case 'park':
    park(positional[0], flags.includes('--force'));
    break;
  case 'init':
    init();
    break;
  case 'check':
    await check(positional[0], flags);
    break;
  case 'compare':
    await compare(positional[0], positional[1], !flags.includes('--fast'));
    break;
  case 'report':
    await report(!flags.includes('--fast'));
    break;
  case 'tally':
    tally(positional[0]);
    break;
  case 'checkpoint':
    checkpoint(positional[0]);
    break;
  default:
    help();
}
