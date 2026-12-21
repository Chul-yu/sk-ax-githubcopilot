// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// team-web-standards hook policy.
// preToolUse, always: blocks destructive commands.
// preToolUse, team projects only (.team/standard.json or a team-web-standards constitution):
//   blocks unapproved npm/Python packages, third-party project generators, and edits to team-owned files.
// postToolUse, team projects only: returns quick-check findings for the edited files.

import { extname, isAbsolute, join, relative, resolve } from 'node:path';
import {
  findProjectRoot,
  isTeamProject,
  loadProfile,
  npmPackageName,
  pythonPackageName,
  readJsonc,
  readPyproject,
  readText,
  scanSource,
  unapprovedNpm,
  unapprovedPython,
} from '../../skills/team-check/scripts/rules.mjs';
import { EDIT_TOOLS, SHELL_TOOLS, commandOf, editedPaths, toolArgsOf, toolNameOf } from './hook-io.mjs';

const PREFIX = '[team-web-standards]';

const DANGEROUS_COMMANDS = [
  [
    /\brm\s+(?:-[a-zA-Z]+\s+)*-[a-zA-Z]*(?:rf|fr)[a-zA-Z]*\s+(?:-[a-zA-Z]+\s+)*(?:\/|~\/?|\$HOME\/?|\*|\.{1,2}\/?|\.git\/?)(?=\s|$|[;&|])/,
    '루트, 홈, 현재 폴더 전체를 지우는 rm -rf',
  ],
  [/\bgit\s+push\b[^;&|\n]*(?:--force\b|--force-with-lease\b|\s-f\b)/, 'git force push'],
  [/\bgit\s+reset\s+--hard\b/, 'git reset --hard'],
  [/\bgit\s+clean\s+-[a-zA-Z]*f/, 'git clean -f'],
  [/\b(?:curl|wget)\b[^|;\n]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/, '원격 스크립트를 shell로 바로 실행'],
  [/\b(?:iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^|;\n]*\|\s*(?:iex|Invoke-Expression)\b/i, '원격 스크립트를 PowerShell로 바로 실행'],
];

const NPM_INSTALL = {
  npm: new Set(['install', 'i', 'add', 'in', 'ins', 'isntall']),
  pnpm: new Set(['add', 'install', 'i']),
  yarn: new Set(['add']),
  bun: new Set(['add', 'install', 'i']),
};
const FLAGS_WITH_VALUE = new Set([
  '--prefix',
  '-C',
  '--directory',
  '--project',
  '--workspace',
  '-w',
  '--registry',
  '--tag',
  '--filter',
  '--cwd',
  '--group',
  '--index-url',
  '-i',
  '-r',
  '--requirement',
  '-c',
]);
const WRITE_OPERATORS =
  /(?:>|\bsed\s+-i|\btee\b|Set-Content|Out-File|Add-Content|\bcp\b|\bmv\b|Copy-Item|Move-Item|\brm\b|Remove-Item|\btruncate\b|\bperl\s+-pi)/i;
const QUICK_CHECK_EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

function segments(command) {
  return command
    .replace(/(?:`|\\)\r?\n\s*/g, ' ')
    .split(/&&|\|\||;|\r?\n|\|/)
    .map((segment) => segment.trim().split(/\s+/).filter(Boolean))
    .filter((tokens) => tokens.length > 0);
}

/** Positional arguments after `start`, skipping flags and their values. */
function positionals(tokens, start) {
  const values = [];
  for (let position = start; position < tokens.length; position += 1) {
    const token = tokens[position];
    if (FLAGS_WITH_VALUE.has(token)) {
      position += 1;
    } else if (!token.startsWith('-')) {
      values.push({ value: token.replace(/^['"]|['"]$/g, ''), position });
    }
  }
  return values;
}

function generatorMessage(tokens, index) {
  return `${PREFIX} '${tokens.slice(index, index + 3).join(' ')}' 대신 팀 golden path를 사용하세요: team-starter skill의 scripts/scaffold.mjs (constitution 원칙 II).`;
}

function unapprovedMessage(names, ecosystem, profile) {
  const approved = profile.approvedPackages[ecosystem].join(', ');
  return `${PREFIX} ${names.join(', ')}은(는) ${profile.name} ${profile.version} 승인 패키지가 아닙니다. 승인 목록(${ecosystem}): ${approved}. 스타일은 var(--ct-*) token과 UI kit, 차트는 UI kit의 QueryValue·Timeseries(events 깃발 포함)·TopList·DataTable, briefing과 조치 목록은 Briefing·ActionList·EventStream과 server의 app.insights, CSV는 app.ingest.read_csv, HTTP는 shared/api/client.ts를 사용하세요. 꼭 필요하면 설치하지 말고 plan의 Open questions에 근거를 남겨 팀 승인을 요청하세요.`;
}

/** Returns a denial reason for package installs or project generators that bypass the golden path. */
export function packagePolicyViolation(command, profile = loadProfile()) {
  for (const tokens of segments(command)) {
    const index = tokens.findIndex((token) => ['npm', 'pnpm', 'yarn', 'bun', 'npx', 'bunx', 'uv', 'pip', 'pip3', 'poetry', 'pipenv', 'python', 'python3'].includes(token));
    if (index < 0) {
      continue;
    }
    const tool = tokens[index];
    const args = positionals(tokens, index + 1);
    const sub = args[0]?.value ?? '';

    if (['npm', 'pnpm', 'yarn', 'bun', 'npx', 'bunx'].includes(tool)) {
      const runner = tool === 'npx' || tool === 'bunx' ? sub : ['exec', 'dlx', 'x'].includes(sub) ? (args[1]?.value ?? '') : '';
      const isGenerator =
        sub === 'create' ||
        (tool === 'npm' && sub === 'init' && args.length > 1) ||
        /^create-/.test(npmPackageName(runner)) ||
        ['degit', 'nuxi', 'giget'].includes(npmPackageName(runner));
      if (isGenerator) {
        return generatorMessage(tokens, index);
      }
      if (!NPM_INSTALL[tool]?.has(sub)) {
        continue;
      }
      const specs = args.slice(1).map((arg) => arg.value);
      const nonRegistry = specs.filter((spec) => /^(?:\.|\/|~|file:|git|https?:|link:)/.test(spec));
      const names = specs.filter((spec) => !nonRegistry.includes(spec)).map(npmPackageName);
      const unapproved = [...nonRegistry, ...unapprovedNpm(names, profile)];
      if (unapproved.length > 0) {
        return unapprovedMessage(unapproved, 'npm', profile);
      }
      continue;
    }

    // Python: pip install X, python -m pip install X, uv add X, uv pip install X, poetry add X, pipenv install X
    let specs = [];
    if ((tool === 'pip' || tool === 'pip3') && sub === 'install') {
      specs = args.slice(1);
    } else if ((tool === 'python' || tool === 'python3') && tokens.includes('-m') && args[0]?.value === 'pip' && args[1]?.value === 'install') {
      specs = args.slice(2);
    } else if (tool === 'uv' && sub === 'add') {
      specs = args.slice(1);
    } else if (tool === 'uv' && sub === 'pip' && args[1]?.value === 'install') {
      specs = args.slice(2);
    } else if ((tool === 'poetry' && sub === 'add') || (tool === 'pipenv' && sub === 'install')) {
      specs = args.slice(1);
    }
    const names = specs.map((arg) => arg.value).filter((value) => !/^(?:\.|\/|~|-e$)/.test(value)).map(pythonPackageName);
    const unapproved = unapprovedPython(names, profile);
    if (unapproved.length > 0) {
      return unapprovedMessage(unapproved, 'python', profile);
    }
  }
  return undefined;
}

function protectedFileMessage(file) {
  return `${PREFIX} ${file}은(는) 팀 소유 파일이라 프로젝트에서 수정할 수 없습니다. 기존 var(--ct-*) token과 UI kit을 조합하세요. 변경이 필요하면 team-web-standards 저장소에 PR로 요청하고, 새 version이 나오면 scaffold.mjs --sync로 갱신합니다.`;
}

function relativeToRoot(root, cwd, raw) {
  const absolute = isAbsolute(raw) ? raw : resolve(cwd, raw);
  return relative(root, absolute).split('\\').join('/');
}

function deny(reason) {
  return { permissionDecision: 'deny', permissionDecisionReason: reason };
}

/** Evaluates one preToolUse event and returns the hook output object. */
export function evaluatePreToolUse(event) {
  const tool = toolNameOf(event);
  const args = toolArgsOf(event);
  const cwd = String(event.cwd ?? process.cwd());
  const root = findProjectRoot(cwd);
  const team = isTeamProject(root);
  const profile = loadProfile();

  if (SHELL_TOOLS.has(tool)) {
    const command = commandOf(args);
    for (const [pattern, label] of DANGEROUS_COMMANDS) {
      if (pattern.test(command)) {
        return deny(`${PREFIX} 위험 명령 차단: ${label}`);
      }
    }
    if (team) {
      const violation = packagePolicyViolation(command, profile);
      if (violation) {
        return deny(violation);
      }
      const touched = profile.teamOwnedFiles.find((file) => command.includes(file.split('/').pop()));
      if (touched && WRITE_OPERATORS.test(command) && !/scaffold\.mjs\b/.test(command)) {
        return deny(protectedFileMessage(touched));
      }
    }
  }

  if (team && EDIT_TOOLS.has(tool)) {
    for (const raw of editedPaths(args)) {
      const file = relativeToRoot(root, cwd, raw);
      if (profile.teamOwnedFiles.includes(file)) {
        return deny(protectedFileMessage(file));
      }
    }
  }

  return {};
}

/** Evaluates one postToolUse event and returns additionalContext when edited files break the standard. */
export function evaluatePostToolUse(event) {
  const tool = toolNameOf(event);
  if (!EDIT_TOOLS.has(tool)) {
    return {};
  }
  const result = event.toolResult ?? event.tool_response;
  if (result && typeof result === 'object' && result.resultType && result.resultType !== 'success') {
    return {};
  }
  const cwd = String(event.cwd ?? process.cwd());
  const root = findProjectRoot(cwd);
  if (!isTeamProject(root)) {
    return {};
  }

  const profile = loadProfile();
  const problems = [];
  for (const raw of editedPaths(toolArgsOf(event))) {
    const file = relativeToRoot(root, cwd, raw);
    if (file.endsWith('package.json')) {
      const pkg = readJsonc(join(root, file));
      const unapproved = unapprovedNpm(Object.keys({ ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) }), profile);
      if (unapproved.length > 0) {
        problems.push(`- ${file}: 미승인 패키지 ${unapproved.join(', ')} 제거 필요`);
      }
    } else if (file.endsWith('pyproject.toml')) {
      const unapproved = unapprovedPython(readPyproject(join(root, file))?.dependencies ?? [], profile);
      if (unapproved.length > 0) {
        problems.push(`- ${file}: 미승인 패키지 ${unapproved.join(', ')} 제거 필요`);
      }
    } else if (file.startsWith('frontend/src/') && QUICK_CHECK_EXTENSIONS.has(extname(file))) {
      for (const finding of scanSource(file, readText(join(root, file)) ?? '')) {
        problems.push(`- ${file}:${finding.line} ${finding.message}`);
      }
    } else if (file.startsWith('backend/app/') && file.endsWith('.py') && /raise\s+HTTPException\b/.test(readText(join(root, file)) ?? '')) {
      problems.push(`- ${file}: HTTPException 대신 app.errors의 AppError 계열 사용`);
    }
  }
  if (problems.length === 0) {
    return {};
  }
  return {
    additionalContext: [
      `${PREFIX} 팀 표준 빠른 검사에서 문제를 찾았습니다. 다음 단계로 가기 전에 고치세요.`,
      ...problems.slice(0, 20),
      '전체 검사는 /team-check (team-check skill의 check.mjs)로 실행합니다.',
    ].join('\n'),
  };
}
