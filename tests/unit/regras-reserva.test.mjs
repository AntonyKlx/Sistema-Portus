import assert from 'node:assert/strict'
import test from 'node:test'
import { validarDadosRegras } from '../../lib/regrasReserva.js'

function regras(alteracoes = {}) {
  return {
    antecedenciaMinimaReserva: '24',
    antecedenciaMinCancelamento: '12',
    limiteReservasAtivas: '2',
    duracaoReserva: '4',
    horarioPermitidoInicio: '08:00',
    horarioPermitidoFim: '22:00',
    ...alteracoes,
  }
}

test('U01: converte regras validas para os tipos persistidos', () => {
  const { dados, error } = validarDadosRegras(regras())

  assert.equal(error, undefined)
  assert.equal(dados.antecedenciaMinimaReserva, 24)
  assert.equal(dados.antecedenciaMinCancelamento, 12)
  assert.equal(dados.limiteReservasAtivas, 2)
  assert.equal(dados.duracaoReserva, 4)
  assert.equal(dados.horarioPermitidoInicio.toISOString(), '2000-01-01T08:00:00.000Z')
  assert.equal(dados.horarioPermitidoFim.toISOString(), '2000-01-01T22:00:00.000Z')
})


test('U02: rejeita limite de reservas igual a zero', () => {
  const resultado = validarDadosRegras(regras({ limiteReservasAtivas: '0' }))
  assert.match(resultado.error, /maiores que zero/)
  assert.equal(resultado.dados, undefined)
})


test('U03: rejeita duracao fracionaria', () => {
  assert.match(validarDadosRegras(regras({ duracaoReserva: '1.5' })).error, /maiores que zero/)
})

test('U04: rejeita hora inexistente', () => {
  assert.match(validarDadosRegras(regras({ horarioPermitidoInicio: '24:00' })).error, /horarios permitidos/)
})

test('U05: rejeita inicio e fim iguais', () => {
  assert.match(validarDadosRegras(regras({ horarioPermitidoFim: '08:00' })).error, /fim deve ser maior/)
})

test('U06: rejeita fim anterior ao inicio', () => {
  assert.match(validarDadosRegras(regras({ horarioPermitidoFim: '07:59' })).error, /fim deve ser maior/)
})

test('U07: usa duracao padrao quando o campo nao e enviado', () => {
  const entrada = regras()
  delete entrada.duracaoReserva
  assert.equal(validarDadosRegras(entrada).dados.duracaoReserva, 4)
})

test('U08: rejeita antecedencia nao numerica', () => {
  assert.match(validarDadosRegras(regras({ antecedenciaMinimaReserva: 'abc' })).error, /maiores que zero/)
})
