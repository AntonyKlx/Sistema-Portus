# Portus — primeiro ciclo de testes

Data: 24/11/2026.

## Escopo executado

- 10 testes unitarios novos das regras de reserva e do snapshot de reservas.
- 3 testes de contrato novos: as duas telas de cancelamento apontam para uma rota com DELETE e a consulta de minhas reservas aponta para a lista filtrada por morador.
- 3 testes preexistentes de backup, com Prisma simulado. Apesar do nome do arquivo, eles nao fazem requisicoes HTTP nem acessam o MySQL.

Comando: `npm test`. Resultado observado: **16 passaram, 0 falharam**.

## Defeito demonstrado

Antes da correcao, `npm run test:contracts` teve **2 falhas e 1 sucesso**:

1. `app/porteiro/reservas/page.js` chamava `DELETE /api/reservas/${id}`, mas nao existe `app/api/reservas/[id]/route.js`. O DELETE implementado fica em `app/api/porteiro/reservas/[id]/route.js`.
2. A mesma pagina buscava as reservas do morador em `/api/porteiro/reservas/backups`, cujo handler chama funcoes de backup. A consulta de reservas com filtro `minhas=true` esta em `app/api/porteiro/reservas/route.js`.

As duas chamadas da pagina foram corrigidas. Reexecutar `npm run test:contracts` passou nos **3 casos**. Trata-se de um teste automatizado de contrato entre arquivos; a jornada pelo navegador ainda nao foi executada.

## Cobertura observada

Comando: `npm run test:coverage` (relatorio no terminal do Node.js).

| Arquivo carregado pelos testes | Linhas | Ramos | Funcoes |
| --- | ---: | ---: | ---: |
| `lib/regrasReserva.js` | 100,00% | 93,10% | 100,00% |
| `lib/reservaBackup.mjs` | 100,00% | 87,50% | 100,00% |
| Total **dos arquivos carregados** | 100,00% | 90,57% | 100,00% |

**Esses percentuais nao sao a cobertura do sistema Portus.** O teste de contrato le os arquivos das paginas, mas nao os executa; as rotas, interfaces e demais bibliotecas ainda nao entraram no calculo.

## Atualização: escopo sem banco real

O grupo optou por executar a suíte sem configurar MySQL. Foram acrescentados cinco testes de integração entre handlers, serviço e serializador de backup, com Prisma e autorização simulados. Os três testes antigos foram movidos para `tests/unit/servico-backup.test.mjs` e seus nomes passaram a descrever as funções chamadas, sem sugerir requisições HTTP.

Resultado atualizado: **21 passaram, 0 falharam** (13 unitários, 5 de integração entre componentes e 3 verificações estáticas de contrato). A suíte também passou numa cópia temporária sem `.env` e sem `node_modules`, com Node.js 24.7.0.

Para permitir essa execução, a lógica dos handlers de backup foi extraída para `lib/reservaBackupApi.mjs`. A rota existente usa esse código com as dependências reais. Ela também passou a aplicar `autorizar('backups')`, cuja política existente admite `adminMaster`, e a obter o nome do solicitante da sessão. Os testes verificam que uma recusa devolvida pela autorização interrompe o fluxo; não testam o login real nem a matriz completa de perfis.

| Módulo executado | Linhas | Ramos | Funções |
| --- | ---: | ---: | ---: |
| `lib/regrasReserva.js` | 100,00% | 93,10% | 100,00% |
| `lib/reservaBackup.mjs` | 100,00% | 88,00% | 100,00% |
| `lib/reservaBackupApi.mjs` | 100,00% | 100,00% | 100,00% |
| Total dos módulos executados | 100,00% | 92,19% | 100,00% |

O comando `npm run test:coverage` grava `coverage/resumo.txt` e `coverage/lcov.info`. Esses números continuam restritos aos módulos executados, sem incluir o sistema inteiro.

O guia de execução e apresentação está em `TESTES.md`, na raiz do projeto. Não foram executados testes de sistema completo, navegador, MySQL real ou desempenho. A restrição de rede local observada anteriormente não precisa ser resolvida para rodar esta suíte.
