import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const pasta = new URL('../coverage/', import.meta.url);
mkdirSync(pasta, { recursive: true });

const execucao = spawnSync(process.execPath, [
  '--test', '--experimental-test-coverage',
  '--test-reporter=spec', '--test-reporter-destination=stdout',
  '--test-reporter=lcov', '--test-reporter-destination=coverage/lcov.info',
  'tests/unit/*.test.mjs', 'tests/contracts/*.test.mjs', 'tests/integration/*.test.mjs',
], { cwd: raiz, encoding: 'utf8' });

const aviso = 'Cobertura apenas dos modulos executados pelos testes; nao representa todo o Portus.\n';
writeFileSync(new URL('resumo.txt', pasta), aviso + (execucao.stdout || ''), 'utf8');
process.stdout.write(aviso + (execucao.stdout || ''));
if (execucao.stderr) process.stderr.write(execucao.stderr);
if (execucao.error) console.error('Nao foi possivel executar a cobertura:', execucao.error.message);
process.exitCode = execucao.status ?? 1;
