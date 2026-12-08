import assert from 'node:assert/strict';
import { validarDadosRegras } from '../lib/regrasReserva.js';
import { criarHandlersBackupReservas } from '../lib/reservaBackupApi.mjs';

const entrada = {
  antecedenciaMinimaReserva: 24, antecedenciaMinCancelamento: 12,
  limiteReservasAtivas: 2, duracaoReserva: 4,
  horarioPermitidoInicio: '08:00', horarioPermitidoFim: '22:00',
};

console.log('\nEXEMPLO 1 - Regra valida');
console.log('Entrada: limite de 2 reservas e horario das 08:00 as 22:00.');
console.log('Esperado: o Portus aceita a configuracao.');
const valido = validarDadosRegras(entrada);
assert.equal(valido.error, undefined);
assert.equal(valido.dados.limiteReservasAtivas, 2);
console.log('Recebido: configuracao aceita. PASSOU.');

console.log('\nEXEMPLO 2 - Valor limite invalido');
console.log('Entrada: limite de 0 reservas.');
console.log('Esperado: o Portus recusa a configuracao.');
const invalido = validarDadosRegras({ ...entrada, limiteReservasAtivas: 0 });
assert.match(invalido.error, /maiores que zero/);
console.log('Recebido: ' + invalido.error);
console.log('PASSOU: rejeitar a entrada invalida era o comportamento esperado.');

console.log('\nEXEMPLO 3 - Falha de banco simulada por um mock');
console.log('Entrada: o mock lanca um erro ao tentar consultar reservas.');
console.log('Esperado: resposta 500 controlada, sem gravar um backup.');
let gravacoes = 0;
const prismaMock = {
  reserva: { findMany: async () => { throw new Error('Falha simulada'); } },
  backupReserva: { create: async () => { gravacoes++; } },
};
const autorizarMock = async () => ({ session: { user: { name: 'Gestor de teste' } } });
const resposta = await criarHandlersBackupReservas(prismaMock, autorizarMock).POST();
assert.equal(resposta.status, 500);
assert.equal(gravacoes, 0);
console.log('Recebido: ' + resposta.status + ', gravacoes: ' + gravacoes + '. PASSOU.');
console.log('\nOs tres exemplos executaram codigo do Portus. Nenhuma conexao de banco foi aberta.');
