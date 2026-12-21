// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// team-web-standards rules shared by the Team Check (check.mjs) and the plugin hooks.
// Node.js built-ins only, so it runs anywhere Node.js 22+ is installed.

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const starterSkill = resolve(here, '../../team-starter');
export const STARTER_ROOT = join(starterSkill, 'assets/starter');

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.git',
  '.github',
  '.specify',
  '.venv',
  'venv',
  '__pycache__',
  '.pytest_cache',
  '.vscode',
  '.next',
]);
const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css']);

export function loadProfile() {
  return JSON.parse(readFileSync(join(starterSkill, 'references/team-profile.json'), 'utf8'));
}

export function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

/** Parses JSON or JSONC (comments and trailing commas), returning undefined on failure. */
export function readJsonc(path) {
  const text = readText(path);
  if (text === undefined) {
    return undefined;
  }
  const withoutComments = text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (match, quoted) => quoted ?? '');
  try {
    return JSON.parse(withoutComments.replace(/,\s*([}\]])/g, '$1'));
  } catch {
    return undefined;
  }
}

function isDirectory(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function subdirectories(path) {
  return isDirectory(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !IGNORED_DIRS.has(entry.name))
        .map((entry) => entry.name)
    : [];
}

export function listFiles(root) {
  const files = [];
  if (!isDirectory(root)) {
    return files;
  }
  const stack = [root];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) {
          stack.push(join(current, entry.name));
        }
      } else {
        files.push(relative(root, join(current, entry.name)).split('\\').join('/'));
      }
    }
  }
  return files.sort();
}

/** A project opts in to team enforcement through the starter marker or a team constitution. */
export function isTeamProject(root) {
  if (existsSync(join(root, '.team', 'standard.json'))) {
    return true;
  }
  const constitution = readText(join(root, '.specify', 'memory', 'constitution.md'));
  return constitution !== undefined && constitution.includes('team-web-standards');
}

/** Finds the project root for a hook working directory. */
export function findProjectRoot(start) {
  let current = resolve(start);
  for (;;) {
    for (const marker of ['.team', '.specify', '.git']) {
      if (existsSync(join(current, marker))) {
        return current;
      }
    }
    const parent = dirname(current);
    if (parent === current) {
      return resolve(start);
    }
    current = parent;
  }
}

/** npm package name from a spec such as react@19 or @types/react@^19. */
export function npmPackageName(spec) {
  if (spec.startsWith('@')) {
    const [scope, rest = ''] = spec.split('/');
    return `${scope}/${rest.split('@')[0]}`;
  }
  return spec.split('@')[0];
}

/** Normalized Python distribution name from a requirement such as uvicorn[standard]>=0.30. */
export function pythonPackageName(requirement) {
  const match = String(requirement).trim().match(/^([A-Za-z0-9][A-Za-z0-9._-]*)/);
  return match ? match[1].toLowerCase().replace(/[._]+/g, '-') : '';
}

export function unapprovedNpm(names, profile = loadProfile()) {
  const approved = new Set(profile.approvedPackages.npm);
  return names.filter((name) => !approved.has(name));
}

export function unapprovedPython(names, profile = loadProfile()) {
  const approved = new Set(profile.approvedPackages.python);
  return names.filter((name) => name && !approved.has(name));
}

/** Reads requires-python and every dependency array from a pyproject.toml without a TOML library. */
export function readPyproject(path) {
  const text = readText(path);
  if (text === undefined) {
    return undefined;
  }
  let section = '';
  const dependencies = [];
  let requiresPython;
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].replace(/#.*$/, '').trim();
    const header = line.match(/^\[([^\]]+)\]$/);
    if (header) {
      section = header[1].trim();
      continue;
    }
    const requires = line.match(/^requires-python\s*=\s*["']([^"']+)["']/);
    if (requires && section === 'project') {
      requiresPython = requires[1];
    }
    const arrayStart = line.match(/^([\w-]+)\s*=\s*\[(.*)$/);
    const collects =
      arrayStart &&
      ((section === 'project' && arrayStart[1] === 'dependencies') ||
        section === 'dependency-groups' ||
        section === 'project.optional-dependencies');
    if (collects) {
      let body = arrayStart[2];
      while (!body.includes(']') && index + 1 < lines.length) {
        index += 1;
        body += lines[index].replace(/#.*$/, '');
      }
      for (const match of body.matchAll(/["']([^"']+)["']/g)) {
        dependencies.push(pythonPackageName(match[1]));
      }
    }
  }
  return { requiresPython, dependencies };
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function collect(text, pattern, rule, message) {
  const findings = [];
  for (const match of text.matchAll(pattern)) {
    findings.push({ rule, message, line: lineOf(text, match.index ?? 0) });
  }
  return findings;
}

const SECRET_PATTERNS = [
  /\b(?:api[_-]?key|apiKey|client[_-]?secret|clientSecret|password|access[_-]?token|accessToken)\s*[:=]\s*['"`][^'"`\s]{12,}['"`]/gi,
  /\bghp_[A-Za-z0-9]{20,}\b/g,
  /\bsk-[A-Za-z0-9]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
];

/**
 * Static checks for one frontend source file. `path` is relative to the project root.
 * Returns findings for safe code, accessibility, design token usage, and API client usage.
 */
export function scanSource(path, text) {
  const extension = extname(path);
  const findings = [];
  if (!SOURCE_EXTENSIONS.has(extension)) {
    return findings;
  }
  const isFeatureOrApp = /(^|\/)src\/(features|app)\//.test(path);
  const isTest = /\.test\.[jt]sx?$/.test(path);

  if (extension !== '.css') {
    findings.push(
      ...collect(text, /(?::\s*any\b|\bas\s+any\b|<any>|\bany\[\])/g, 'safe-code', 'any 타입 사용 금지'),
      ...collect(text, /dangerouslySetInnerHTML/g, 'safe-code', 'dangerouslySetInnerHTML 사용 금지'),
      ...collect(text, /\beval\s*\(|\bnew\s+Function\s*\(/g, 'safe-code', 'eval/new Function 사용 금지'),
      ...collect(text, /\.innerHTML\s*=/g, 'safe-code', 'innerHTML 대입 금지'),
    );
    for (const pattern of SECRET_PATTERNS) {
      findings.push(...collect(text, pattern, 'safe-code', '코드에 secret으로 보이는 값이 있음'));
    }
    if (extension === '.tsx' || extension === '.jsx') {
      findings.push(
        ...collect(text, /<img\b(?![^>]*\balt=)[^>]*>/g, 'a11y', 'img에 alt 속성이 없음'),
        ...collect(text, /<div\b[^>]*\bonClick=/g, 'a11y', 'div onClick 대신 Button 사용'),
      );
    }
    if (isFeatureOrApp) {
      findings.push(...collect(text, /['"`]#[0-9a-fA-F]{3,8}['"`]/g, 'design-tokens', 'hex color 대신 var(--ct-*) token 사용'));
    }
    if (!isTest && !/(^|\/)src\/shared\/api\//.test(path)) {
      findings.push(...collect(text, /\bfetch\s*\(/g, 'api-client', 'fetch 대신 shared/api/client.ts 사용'));
    }
  } else if (isFeatureOrApp) {
    findings.push(
      ...collect(
        text,
        /:[^;{}]*(?:#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\()/g,
        'design-tokens',
        'raw color 대신 var(--ct-*) token 사용',
      ),
    );
  }
  return findings;
}

function normalize(text) {
  return text.replace(/\r\n/g, '\n').trim();
}

function minimumVersion(range) {
  const match = String(range ?? '').match(/(\d+)(?:\.(\d+))?/);
  return match ? { major: Number(match[1]), minor: Number(match[2] ?? 0) } : undefined;
}

function check(id, title, pass, detail) {
  return { id, title, pass, detail };
}

function run(command, args, cwd) {
  const options = { cwd, encoding: 'utf8', timeout: 240_000, env: { ...process.env, CI: 'true', NO_COLOR: '1' } };
  // Windows needs a shell for npm/uv shims; one command line avoids Node's DEP0190 warning.
  const result =
    process.platform === 'win32'
      ? spawnSync([command, ...args].join(' '), { ...options, shell: true })
      : spawnSync(command, args, options);
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim().split(/\r?\n/);
  return { ok: result.status === 0, tail: output.slice(-1)[0] ?? String(result.error ?? '') };
}

/**
 * Runs the 12 team-web-standards checks against a project directory.
 * options.runTests=false skips executing pytest and Vitest (static mode).
 */
export function runChecks(rootInput, options = {}) {
  const root = resolve(rootInput);
  const runTests = options.runTests ?? true;
  const profile = loadProfile();
  const files = listFiles(root);
  const text = (file) => readText(join(root, file)) ?? '';
  const frontendSrc = files.filter((file) => file.startsWith('frontend/src/'));
  const findings = frontendSrc.flatMap((file) => scanSource(file, text(file)).map((finding) => ({ ...finding, file })));
  const findingsFor = (rule) => findings.filter((finding) => finding.rule === rule).map((finding) => `${finding.file}:${finding.line}`);

  const webPkg = readJsonc(join(root, 'frontend/package.json'));
  const rootPkg = readJsonc(join(root, 'package.json'));
  const webDeps = { ...(webPkg?.dependencies ?? {}), ...(webPkg?.devDependencies ?? {}) };
  const pyproject = readPyproject(join(root, 'backend/pyproject.toml'));
  const results = [];

  // 01 Frontend stack
  const missingWeb = ['react', 'react-dom', 'vite', 'typescript', '@vitejs/plugin-react'].filter((name) => !(name in webDeps));
  const strict = files
    .filter((file) => /^frontend\/tsconfig(\.[\w-]+)?\.json$/.test(file))
    .some((file) => readJsonc(join(root, file))?.compilerOptions?.strict === true);
  const unsafe = findingsFor('safe-code');
  results.push(
    check(
      'frontend-stack',
      'Frontend: React + Vite + TypeScript strict, 안전한 코드',
      webPkg !== undefined && missingWeb.length === 0 && strict && unsafe.length === 0,
      !webPkg
        ? 'frontend/package.json 없음'
        : missingWeb.length
          ? `누락: ${missingWeb.join(', ')}`
          : !strict
            ? 'tsconfig strict 아님'
            : unsafe.length
              ? `any/innerHTML/eval/secret: ${unsafe.slice(0, 3).join(', ')}`
              : 'React, Vite, TypeScript strict',
    ),
  );

  // 02 Backend stack
  const pyDeps = pyproject?.dependencies ?? [];
  const missingPy = ['fastapi', 'sqlalchemy'].filter((name) => !pyDeps.includes(name));
  const usesSqlite = files.some((file) => file.startsWith('backend/app/') && file.endsWith('.py') && /sqlite/.test(text(file)));
  results.push(
    check(
      'backend-stack',
      'Backend: FastAPI + SQLAlchemy 2 + SQLite',
      pyproject !== undefined && missingPy.length === 0 && usesSqlite,
      !pyproject ? 'backend/pyproject.toml 없음' : missingPy.length ? `누락: ${missingPy.join(', ')}` : usesSqlite ? 'FastAPI, SQLAlchemy, SQLite' : 'SQLite 사용 없음',
    ),
  );

  // 03 Runtime policy
  const node = minimumVersion(rootPkg?.engines?.node ?? webPkg?.engines?.node);
  const python = minimumVersion(pyproject?.requiresPython);
  const nodeOk = node !== undefined && node.major >= profile.runtime.minimumNodeMajor;
  const pythonOk = python !== undefined && (python.major > 3 || (python.major === 3 && python.minor >= profile.runtime.minimumPythonMinor));
  const nvmrc = existsSync(join(root, '.nvmrc'));
  results.push(
    check(
      'runtime',
      'Runtime 하한: Node.js 22+, Python 3.12+',
      nodeOk && pythonOk && nvmrc,
      `engines.node=${rootPkg?.engines?.node ?? webPkg?.engines?.node ?? '없음'}, requires-python=${pyproject?.requiresPython ?? '없음'}, .nvmrc=${nvmrc ? 'yes' : 'no'}`,
    ),
  );

  // 04 Approved packages
  const npmNames = [
    ...Object.keys(webDeps),
    ...Object.keys({ ...(rootPkg?.dependencies ?? {}), ...(rootPkg?.devDependencies ?? {}) }),
  ];
  const requirementNames = files
    .filter((file) => /(^|\/)requirements[\w.-]*\.txt$/.test(file))
    .flatMap((file) => text(file).split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith('#') && !line.trim().startsWith('-')).map(pythonPackageName));
  const otherManifests = files.filter((file) => /(^|\/)package\.json$/.test(file) && !['package.json', 'frontend/package.json'].includes(file));
  for (const manifest of otherManifests) {
    const pkg = readJsonc(join(root, manifest));
    npmNames.push(...Object.keys({ ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) }));
  }
  const unapproved = [...new Set([...unapprovedNpm(npmNames, profile), ...unapprovedPython([...pyDeps, ...requirementNames], profile)])];
  const hasManifest =
    webPkg !== undefined || rootPkg !== undefined || pyproject !== undefined || otherManifests.length > 0 || requirementNames.length > 0;
  results.push(
    check(
      'approved-packages',
      '승인된 패키지만 사용',
      hasManifest && unapproved.length === 0,
      !hasManifest ? 'package manifest 없음' : unapproved.length ? `미승인: ${unapproved.slice(0, 6).join(', ')}` : '모두 승인됨',
    ),
  );

  // 05 Domain structure
  const domains = subdirectories(join(root, 'backend/app')).filter((name) => name !== 'health');
  const completeDomain = domains.find((name) =>
    ['routes.py', 'service.py', 'repository.py', 'schemas.py'].every((file) => existsSync(join(root, 'backend/app', name, file))),
  );
  const features = subdirectories(join(root, 'frontend/src/features'));
  results.push(
    check(
      'structure',
      'Domain 구조: backend/app/<domain>, frontend/src/features',
      completeDomain !== undefined && features.length > 0,
      completeDomain ? `backend: ${completeDomain}, features: ${features.join(', ') || '없음'}` : 'backend/app/<domain>/{routes,service,repository,schemas}.py 없음',
    ),
  );

  // 06 Ports and one-line dev
  const viteConfig = files.find((file) => /^frontend\/vite\.config\.[cm]?[jt]s$/.test(file));
  const webPort = viteConfig !== undefined && text(viteConfig).includes(String(profile.ports.web));
  const devScript = String(rootPkg?.scripts?.dev ?? '');
  const devSource = devScript + (existsSync(join(root, 'scripts/dev.mjs')) ? text('scripts/dev.mjs') : '');
  const apiPort = devSource.includes(String(profile.ports.api));
  results.push(
    check(
      'ports',
      `Port ${profile.ports.web}/${profile.ports.api}, 루트 npm run dev`,
      webPort && devScript !== '' && apiPort,
      `web ${webPort ? 'OK' : '미설정'}, dev script ${devScript ? 'OK' : '없음'}, api ${apiPort ? 'OK' : '미설정'}`,
    ),
  );

  // 07 Error envelope
  const errors = text('backend/app/errors.py');
  const envelope = /["']error["']/.test(errors) && /["']code["']/.test(errors) && /["']message["']/.test(errors);
  const registered = /register_error_handlers|exception_handler/.test(text('backend/app/main.py'));
  const rawHttp = files.filter((file) => file.startsWith('backend/app/') && file.endsWith('.py') && /raise\s+HTTPException\b/.test(text(file)));
  results.push(
    check(
      'error-envelope',
      'Error 응답 형식 {"error": {code, message}}',
      envelope && registered && rawHttp.length === 0,
      !envelope ? 'backend/app/errors.py에 팀 envelope 없음' : !registered ? 'main.py에 handler 등록 없음' : rawHttp.length ? `HTTPException 직접 사용: ${rawHttp.join(', ')}` : 'OK',
    ),
  );

  // 08 API client
  const directFetch = findingsFor('api-client');
  const hasClient = existsSync(join(root, 'frontend/src/shared/api/client.ts'));
  results.push(
    check(
      'api-client',
      'API 호출은 shared/api/client.ts만 경유',
      hasClient && directFetch.length === 0,
      !hasClient ? 'frontend/src/shared/api/client.ts 없음' : directFetch.length ? `직접 fetch: ${directFetch.slice(0, 3).join(', ')}` : 'OK',
    ),
  );

  // 09 Design tokens
  const tokensPath = 'frontend/src/shared/styles/tokens.css';
  const tokens = readText(join(root, tokensPath));
  const teamTokens = readText(join(STARTER_ROOT, tokensPath));
  const tokensIntact = tokens !== undefined && teamTokens !== undefined && normalize(tokens) === normalize(teamTokens);
  const rawColors = findingsFor('design-tokens');
  results.push(
    check(
      'design-tokens',
      '색상은 token 변수만 (tokens.css = 팀 배포본)',
      tokensIntact && rawColors.length === 0,
      !tokens
        ? `${tokensPath} 없음`
        : !tokensIntact
          ? `tokens.css가 ${profile.name} ${profile.version} 배포본과 다름 → team-starter scaffold.mjs --sync`
          : rawColors.length
            ? `raw color: ${rawColors.slice(0, 3).join(', ')}`
            : `${profile.name} ${profile.version}`,
    ),
  );

  // 10 UI standard
  const shell = frontendSrc.some((file) => file.startsWith('frontend/src/app/') && !/\.test\./.test(file) && text(file).includes('<AppShell'));
  const featureSource = frontendSrc.filter((file) => file.startsWith('frontend/src/features/') && !/\.test\./.test(file));
  const states = featureSource.some((file) => text(file).includes('StatusMessage'));
  const lang = /<html[^>]*\blang=["'][a-z-]+["']/i.test(text('frontend/index.html'));
  const a11y = findingsFor('a11y');
  results.push(
    check(
      'ui-standard',
      'AppShell, 상태 표시(StatusMessage), 접근성 기본',
      shell && states && lang && a11y.length === 0,
      !shell ? 'src/app에서 <AppShell> 사용 없음' : !states ? 'features에서 StatusMessage 사용 없음' : !lang ? 'index.html lang 없음' : a11y.length ? a11y.slice(0, 3).join(', ') : 'OK',
    ),
  );

  // 11 Acceptance tests
  const apiTests = files.filter((file) => /^backend\/tests\/(.+\/)?test_[\w-]+\.py$/.test(file) && !file.endsWith('test_platform.py'));
  const webTests = files.filter((file) => /^frontend\/src\/features\/.+\.test\.tsx?$/.test(file));
  let testDetail = `backend tests: ${apiTests.length}, frontend feature tests: ${webTests.length}`;
  let testsPass = apiTests.length > 0 && webTests.length > 0;
  if (testsPass && runTests) {
    if (!existsSync(join(root, 'frontend/node_modules'))) {
      testsPass = false;
      testDetail += ', frontend 의존성 미설치 (npm run setup)';
    } else {
      const api = run('uv', ['run', '--directory', 'backend', 'pytest', '-q'], root);
      const web = run('npm', ['--prefix', 'frontend', 'test'], root);
      testsPass = api.ok && web.ok;
      testDetail += `, pytest ${api.ok ? 'PASS' : `FAIL (${api.tail})`}, vitest ${web.ok ? 'PASS' : `FAIL (${web.tail})`}`;
    }
  } else if (testsPass) {
    testDetail += ' (실행 생략)';
  }
  results.push(check('tests', '수용 기준 테스트 (pytest, Vitest) 통과', testsPass, testDetail));

  // 12 Spec traceability
  const specDirs = subdirectories(join(root, 'specs'));
  const openTaskCount = (name) => (text(`specs/${name}/tasks.md`).match(/^\s*- \[ \]/gm) ?? []).length;
  const completeSpecs = specDirs.filter((name) => ['spec.md', 'plan.md', 'tasks.md'].every((file) => existsSync(join(root, 'specs', name, file))));
  const specDir = completeSpecs.find((name) => openTaskCount(name) === 0) ?? completeSpecs[0];
  const openTasks = specDir ? openTaskCount(specDir) : 0;
  const readmeOk = /npm run dev/.test(text('README.md'));
  results.push(
    check(
      'spec-traceability',
      'Spec 추적성: spec, plan, tasks 완료, README',
      specDir !== undefined && openTasks === 0 && readmeOk,
      !specDir ? 'specs/<feature>/{spec,plan,tasks}.md 없음' : openTasks ? `specs/${specDir}/tasks.md 미완료 ${openTasks}개` : readmeOk ? `specs/${specDir}` : 'README에 실행 방법 없음',
    ),
  );

  return results;
}
