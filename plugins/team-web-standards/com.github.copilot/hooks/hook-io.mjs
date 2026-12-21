// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// Shared input/output helpers for Copilot hook scripts (Copilot CLI and VS Code tool names).

export const SHELL_TOOLS = new Set(['bash', 'powershell', 'shell', 'execute', 'run_in_terminal']);
export const EDIT_TOOLS = new Set([
  'apply_patch',
  'create',
  'create_file',
  'edit',
  'edit_file',
  'editfiles',
  'insert_edit_into_file',
  'multi_edit',
  'multi_replace_string_in_file',
  'replace_string_in_file',
  'str_replace',
  'str_replace_editor',
  'write',
  'write_file',
]);

/** Reads one JSON event from stdin. Resolves to {} on timeout or invalid input (fail open). */
export function readHookEvent(timeoutMs = 2000) {
  return new Promise((resolvePromise) => {
    if (process.stdin.isTTY) {
      resolvePromise({});
      return;
    }
    let data = '';
    const finish = () => {
      clearTimeout(timer);
      try {
        const value = JSON.parse(data);
        resolvePromise(value && typeof value === 'object' ? value : {});
      } catch {
        resolvePromise({});
      }
    };
    const timer = setTimeout(finish, timeoutMs);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', finish);
    process.stdin.on('error', finish);
  });
}

/** Writes the single decision object and exits once stdout is flushed (pipes are async on Windows). */
export function respond(output) {
  process.stdout.write(`${JSON.stringify(output)}\n`, () => process.exit(0));
}

export function asObject(value) {
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' ? parsed : { command: value };
    } catch {
      return { command: value };
    }
  }
  return value && typeof value === 'object' ? value : {};
}

export function toolNameOf(event) {
  return String(event.toolName ?? event.tool_name ?? '').toLowerCase();
}

export function toolArgsOf(event) {
  return asObject(event.toolArgs ?? event.tool_input ?? {});
}

export function commandOf(args) {
  return String(args.command ?? args.cmd ?? args.script ?? '');
}

/** Extracts edited file paths from direct arguments, multi-edit lists, and patch bodies. */
export function editedPaths(args) {
  const paths = [];
  for (const key of ['path', 'file_path', 'filePath', 'file', 'target_file']) {
    if (typeof args[key] === 'string' && args[key]) {
      paths.push(args[key]);
    }
  }
  for (const key of ['replacements', 'edits', 'files']) {
    if (Array.isArray(args[key])) {
      for (const item of args[key]) {
        const candidate = item?.filePath ?? item?.file_path ?? item?.path;
        if (typeof candidate === 'string' && candidate) {
          paths.push(candidate);
        }
      }
    }
  }
  for (const value of Object.values(args)) {
    if (typeof value === 'string') {
      for (const match of value.matchAll(/^\*\*\* (?:Update|Add|Delete) File: (.+)$/gm)) {
        paths.push(match[1].trim());
      }
    }
  }
  return [...new Set(paths)];
}
