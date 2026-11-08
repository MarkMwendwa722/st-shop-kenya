import { spawn } from 'node:child_process';

const jobs = [
  ['pnpm', ['--filter', '@st-shop/api', 'dev']],
  ['pnpm', ['--filter', '@st-shop/admin', 'dev']],
  ['pnpm', ['exec', 'next', 'dev']],
];

const children = jobs.map(([command, args]) =>
  spawn(command, args, { stdio: 'inherit', shell: true }),
);

const stop = () => {
  for (const child of children) child.kill();
  process.exit(0);
};

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
