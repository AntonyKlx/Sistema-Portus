import assert from 'node:assert/strict'
import test from 'node:test'
import { montarSnapshotReservas } from '../../lib/reservaBackup.mjs'

test('U09: snapshot preserva vinculos e serializa datas', () => {
  const snapshot = montarSnapshotReservas([{
    id: 9,
    dataHora: new Date('2026-12-10T18:00:00.000Z'),
    criadoEm: new Date('2026-11-24T10:00:00.000Z'),
    status: 'Pendente',
    justificativa: null,
    morador: {
      id: 3,
      usuario: { nome: 'Pessoa de teste', email: 'teste@example.invalid' },
      unidade: { bloco: 'A', andar: 2, numero: '204' },
    },
    areaComum: { id: 2, nome: 'Salao', descricao: 'Area interna' },
  }], new Date('2026-11-24T11:00:00.000Z'))

  assert.equal(snapshot.totalReservas, 1)
  assert.equal(snapshot.geradoEm, '2026-11-24T11:00:00.000Z')
  assert.equal(snapshot.reservas[0].dataHora, '2026-12-10T18:00:00.000Z')
  assert.deepEqual(snapshot.reservas[0].morador.unidade, { bloco: 'A', andar: 2, numero: '204' })
  assert.equal(snapshot.reservas[0].areaComum.nome, 'Salao')
})

test('U10: snapshot tolera relacoes opcionais ausentes', () => {
  const snapshot = montarSnapshotReservas([{
    id: 10,
    dataHora: new Date('2026-12-10T18:00:00.000Z'),
    criadoEm: new Date('2026-11-24T10:00:00.000Z'),
    status: 'Cancelada',
    justificativa: null,
  }])

  assert.equal(snapshot.totalReservas, 1)
  assert.deepEqual(snapshot.reservas[0].morador, {
    id: null, nome: null, email: null, unidade: null,
  })
  assert.deepEqual(snapshot.reservas[0].areaComum, {
    id: null, nome: null, descricao: null,
  })
})
