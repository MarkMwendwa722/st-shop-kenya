import { spawn } from 'node:child_process';

const jobs = [
  ['pnpm', ['--filter', '@st-shop/api', 'start']],
  ['pnpm', ['--filter', '@st-shop/admin', 'start']],
  ['pnpm', ['exec', 'next', 'start', '--hostname', '0.0.0.0', '--port', '3000']],
];

let stopping = false;

function killTree(child) {
  if (!child.pid) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore', shell: true });
    return;
  }
  child.kill('SIGTERM');
}

const children = jobs.map(([command, args]) => spawn(command, args, { stdio: 'inherit', shell: true }));

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) killTree(child);
  setTimeout(() => process.exit(code), 250);
}

for (const child of children) {
  child.on('exit', (code, signal) => {
    if (stopping) return;
    stop(code ?? (signal ? 1 : 0));
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
