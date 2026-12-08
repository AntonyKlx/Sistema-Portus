import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { criarHandlersBackupReservas } from '../../lib/reservaBackupApi.mjs';

function ambiente() {
  const prisma = {
    reserva: {
      findMany: mock.fn(async () => [{
        id: 8,
        status: 'Pendente',
        dataHora: new Date('2026-12-10T18:00:00.000Z'),
        criadoEm: new Date('2026-11-24T10:00:00.000Z'),
        justificativa: null,
        morador: {
          id: 3,
          usuario: { nome: 'Morador de teste', email: 'morador@example.invalid' },
          unidade: { bloco: 'A', andar: 2, numero: '204' },
        },
        areaComum: { id: 2, nome: 'Salao', descricao: null },
      }]),
    },
    backupReserva: {
      create: mock.fn(async ({ data, select }) => {
        const registro = { id: 1, mensagemErro: null, ...data };
        return Object.fromEntries(Object.keys(select).map(chave => [chave, registro[chave]]));
      }),
      findMany: mock.fn(async () => [{
        id: 1, status: 'Concluido', totalReservas: 1,
        solicitadoEm: new Date('2026-11-24T10:00:00.000Z'),
      }]),
    },
  };
  const autorizar = mock.fn(async recurso => {
    assert.equal(recurso, 'backups');
    return { session: { user: { name: 'Gestor de teste', perfil: 'adminMaster' } } };
  });
  return { prisma, autorizar, handlers: criarHandlersBackupReservas(prisma, autorizar) };
}

test('I01: handler, servico e serializador criam backup com banco simulado', async () => {
  const { prisma, handlers } = ambiente();
  const resposta = await handlers.POST();
  const corpo = await resposta.json();

  assert.equal(resposta.status, 201);
  assert.equal(corpo.status, 'Concluido');
  assert.equal(corpo.totalReservas, 1);
  assert.equal(corpo.solicitadoPor, 'Gestor de teste');
  assert.equal(typeof corpo.solicitadoEm, 'string');
  assert.equal(corpo.conteudo, undefined, 'Resposta nao deve devolver dados pessoais do snapshot');
  assert.equal(prisma.backupReserva.create.mock.callCount(), 1);
  const enviado = prisma.backupReserva.create.mock.calls[0].arguments[0].data;
  assert.equal(enviado.conteudo.reservas[0].dataHora, '2026-12-10T18:00:00.000Z');
  assert.equal(enviado.conteudo.reservas[0].morador.unidade.numero, '204');
});

test('I02: listagem integra handler e servico e converte datas para JSON', async () => {
  const { prisma, handlers } = ambiente();
  const resposta = await handlers.GET();

  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), [{
    id: 1, status: 'Concluido', totalReservas: 1, solicitadoEm: '2026-11-24T10:00:00.000Z',
  }]);
  assert.deepEqual(prisma.backupReserva.findMany.mock.calls[0].arguments[0].orderBy, { solicitadoEm: 'desc' });
});

test('I03: recusas de autorizacao interrompem GET e POST antes de acessar dados', async () => {
  for (const status of [401, 403]) {
    for (const metodo of ['GET', 'POST']) {
      const { prisma } = ambiente();
      const autorizar = mock.fn(async recurso => {
        assert.equal(recurso, 'backups');
        return { response: Response.json({ error: 'Acesso recusado' }, { status }) };
      });
      const handlers = criarHandlersBackupReservas(prisma, autorizar);
      assert.equal((await handlers[metodo]()).status, status);
      assert.equal(autorizar.mock.callCount(), 1);
      assert.equal(prisma.reserva.findMany.mock.callCount(), 0);
      assert.equal(prisma.backupReserva.findMany.mock.callCount(), 0);
      assert.equal(prisma.backupReserva.create.mock.callCount(), 0);
    }
  }
});

test('I04: falha na consulta devolve erro controlado e impede gravacao de backup', async () => {
  const { prisma, handlers } = ambiente();
  prisma.reserva.findMany.mock.mockImplementation(async () => { throw new Error('Falha simulada de leitura'); });

  const resposta = await handlers.POST();
  assert.equal(resposta.status, 500); //Chama o handler de erro e devolve status 500
  assert.deepEqual(await resposta.json(), { error: 'Erro ao gerar backup de reservas' });
  assert.equal(prisma.backupReserva.create.mock.callCount(), 0); // Confere que a função de gravar backup foi chamada 0 vezes

  prisma.backupReserva.findMany.mock.mockImplementation(async () => { throw new Error('Falha simulada de listagem'); });
  const lista = await handlers.GET();
  assert.equal(lista.status, 500);
  assert.deepEqual(await lista.json(), { error: 'Erro ao buscar backups de reservas' });
});

test('I05: falha na gravacao nao e apresentada como backup concluido', async () => {
  const { prisma, handlers } = ambiente();
  prisma.backupReserva.create.mock.mockImplementation(async () => { throw new Error('Falha simulada de gravacao'); });

  const resposta = await handlers.POST();
  assert.equal(resposta.status, 500);
  assert.deepEqual(await resposta.json(), { error: 'Erro ao gerar backup de reservas' });
});
