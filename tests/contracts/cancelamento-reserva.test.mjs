import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import test from 'node:test'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

function rotaDeCancelamento(pagina) {
  const fonte = readFileSync(path.join(raiz, pagina), 'utf8')
  const funcao = fonte.match(/async function cancelarReserva\(id\)\s*\{([\s\S]*?)\n  \}/)?.[1]
  assert.ok(funcao, `Funcao cancelarReserva nao encontrada em ${pagina}`)

  const url = funcao.match(/fetch\(`(\/api\/[^`]+)`\s*,\s*\{\s*method:\s*["']DELETE["']/)?.[1]
  assert.ok(url, `Chamada DELETE nao encontrada em ${pagina}`)
  return url
}

for (const pagina of [
  'app/porteiro/reservas/page.js',
  'app/morador/reservas/page.js',
]) {
  test(`cancelamento em ${pagina} aponta para DELETE implementado`, () => {
    const url = rotaDeCancelamento(pagina)
    const rota = path.join(
      raiz,
      'app',
      ...url.replace(/^\/api\//, 'api/').replaceAll('${id}', '[id]').split('/'),
      'route.js',
    )

    assert.ok(existsSync(rota), `Rota chamada pela tela nao existe: ${url}`)
    assert.match(readFileSync(rota, 'utf8'), /export async function DELETE\s*\(/)
  })
}

test('lista de minhas reservas consulta reservas filtradas pelo morador', () => {
  const pagina = readFileSync(path.join(raiz, 'app/porteiro/reservas/page.js'), 'utf8')
  const funcao = pagina.match(/async function buscarMinhasReservas\(\)\s*\{([\s\S]*?)\n  \}/)?.[1]
  assert.ok(funcao, 'Funcao buscarMinhasReservas nao encontrada')

  const url = funcao.match(/fetch\(["'](\/api\/[^"']+)["']\)/)?.[1]
  assert.ok(url, 'Consulta de minhas reservas nao encontrada')
  const endereco = new URL(url, 'http://localhost')
  assert.equal(endereco.searchParams.get('minhas'), 'true')

  const rota = path.join(raiz, 'app', ...endereco.pathname.slice(1).split('/'), 'route.js')
  assert.ok(existsSync(rota), `Rota de consulta nao existe: ${url}`)
  assert.match(readFileSync(rota, 'utf8'), /prisma\.reserva\.findMany\s*\(/)
})
