#!/usr/bin/env node
// team-web-standards: start the API (8000) and the web app (5173) with one command.
import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const services = [
  {
    name: 'api',
    color: 36,
    command: 'uv',
    args: ['run', '--directory', 'backend', 'uvicorn', '--factory', 'app.main:create_app', '--host', '127.0.0.1', '--port', '8000'],
  },
  { name: 'web', color: 35, command: 'npm', args: ['--prefix', 'frontend', 'run', 'dev'] },
];

const children = services.map(({ name, color, command, args }) => {
  // Windows needs a shell for npm/uv shims; one command line avoids Node's DEP0190 warning.
  const child = isWindows
    ? spawn([command, ...args].join(' '), { shell: true, stdio: ['ignore', 'pipe', 'pipe'] })
    : spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  const prefix = `\u001b[${color}m[${name}]\u001b[0m `;
  const forward = (stream, target) =>
    stream.on('data', (chunk) => {
      for (const line of chunk.toString().split(/\r?\n/)) {
        if (line.trim()) {
          target.write(`${prefix}${line}\n`);
        }
      }
    });
  forward(child.stdout, process.stdout);
  forward(child.stderr, process.stderr);
  child.on('exit', (code) => stop(code ?? 0, name));
  return child;
});

let stopping = false;
function stop(code, reason) {
  if (stopping) {
    return;
  }
  stopping = true;
  if (reason) {
    console.log(`[dev] ${reason} exited (${code}). Stopping the other service.`);
  }
  for (const child of children) {
    if (child.exitCode === null) {
      child.kill();
    }
  }
  setTimeout(() => process.exit(code), 500);
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
console.log('[dev] Web: http://localhost:5173   API: http://localhost:8000/api/health   (Ctrl+C to stop)');
