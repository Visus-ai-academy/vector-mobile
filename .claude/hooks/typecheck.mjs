// Hook Stop: roda o typecheck do app antes do Claude encerrar o turno.
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const input = JSON.parse(await readStdin());
// Evita loop: se o Claude já está continuando por causa deste hook, deixa parar.
if (input.stop_hook_active) process.exit(0);

const result = spawnSync('pnpm', ['exec', 'tsc', '--noEmit'], {
  cwd: process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
  encoding: 'utf8',
});

if (result.status !== 0) {
  process.stderr.write(
    `O typecheck falhou. Corrija os erros abaixo:\n${result.stdout}${result.stderr}`,
  );
  process.exit(2);
}

async function readStdin() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}
