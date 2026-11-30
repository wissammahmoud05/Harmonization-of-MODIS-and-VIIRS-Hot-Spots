// Runs `ng build` and makes sure the process ends once the build output exists.
// Some CI environments (like Vercel) keep waiting after Angular prints "Output location"
// because a helper process (esbuild) stays alive. This script stops waiting in that case.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const OUT = 'dist/burnwise-step6-map/browser/index.html';
const child = spawn(process.execPath, ['node_modules/@angular/cli/bin/ng.js', 'build', '--configuration', 'production', '--no-progress'], {
  stdio: ['ignore', 'pipe', 'inherit'],
  env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
});

let finished = false;
const finish = (code) => {
  if (finished) return;
  finished = true;
  try { child.kill('SIGKILL'); } catch {}
  process.exit(code);
};

child.stdout.on('data', (d) => {
  process.stdout.write(d);
  if (d.toString().includes('Output location')) {
    // Give Angular a moment to exit by itself, then stop waiting.
    setTimeout(() => finish(existsSync(OUT) ? 0 : 1), 3000);
  }
});
child.on('exit', (code) => finish(code ?? 1));
