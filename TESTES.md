# Como testar o Portus

Os testes desta entrega rodam pelo terminal. Eles executam funções do Portus e comparam o resultado recebido com o resultado esperado. Não é necessário abrir o site, iniciar o XAMPP, configurar `.env` ou instalar as dependências do sistema para executar esta suíte.

Use **Node.js 24**, que já inclui o npm e o executor de testes. A execução foi verificada com Node.js 24.7.0, inclusive numa cópia sem `node_modules` e sem `.env`.

## Primeiro contato

1. Abra a pasta `sistema-portus` no VS Code.
2. Clique em **Terminal > Novo Terminal**. O terminal deve estar na pasta que contém `package.json`.
3. Execute:

```powershell
npm run test:demo
```

A demonstração explica três exemplos, mostrando entrada, resultado esperado e resultado recebido:

- Regras válidas: o sistema aceita limite de duas reservas.
- Valor limite inválido: o sistema recusa limite de zero reservas.
- Falha simulada de leitura do banco: o código devolve um erro controlado e não tenta gravar um backup.

No segundo e no terceiro exemplos, **o teste passa quando o programa trata o erro corretamente**. A falha do banco é produzida por um mock somente durante o teste; nenhum defeito foi inserido no código do sistema.

## Executar todos os testes

```powershell
npm test
```

Resultado observado em 24/11/2026: **21 testes passaram e 0 falharam**. Cada linha com um sinal de sucesso corresponde a um caso aprovado. No final, `pass` é o total aprovado e `fail` é o total reprovado.

Se aparecer `MODULE_TYPELESS_PACKAGE_JSON`, é um aviso do Node sobre a identificação do formato de um arquivo JavaScript. Neste projeto ele não impediu a execução. Confira o total `fail` para saber se houve reprovação de testes.

## Onde estão os testes

| Comando | Arquivos | O que verificam |
| --- | --- | --- |
| `npm run test:unit` | `tests/unit/` | 13 casos: regras de reserva, montagem do snapshot e serviço de backup com dependências simuladas. |
| `npm run test:integration` | `tests/integration/backup-componentes.test.mjs` | 5 casos: os handlers, o serviço e a serialização trabalham juntos, com Prisma e autorização simulados. |
| `npm run test:contracts` | `tests/contracts/cancelamento-reserva.test.mjs` | 3 verificações estáticas das chamadas de reserva nas páginas. Não abrem um navegador. |
| `npm run test:coverage` | `coverage/resumo.txt` e `coverage/lcov.info` | Executa a suíte e grava a cobertura dos módulos executados. |

O relatório de cobertura aparece também no terminal. `line %` indica linhas executadas, `branch %` indica caminhos de decisão executados e `funcs %` indica funções executadas. Os números se referem aos três módulos de biblioteca carregados pela suíte; não são a cobertura de todo o Portus.

## Entendendo um teste de verdade

Abra `tests/unit/regras-reserva.test.mjs` e procure `U02`:

1. O teste monta uma configuração com `limiteReservasAtivas` igual a zero.
2. Chama a função real `validarDadosRegras`, de `lib/regrasReserva.js`.
3. Confere se ela devolve a mensagem de erro esperada e não devolve dados válidos.

Se a função passar a aceitar zero por engano, a comparação falhará. Isso protege a regra contra alterações futuras.

## O que o mock faz

Em `tests/integration/backup-componentes.test.mjs`, o objeto chamado `prisma` substitui a conexão real. Quando o serviço pede reservas, esse objeto devolve uma reserva fictícia. Quando o serviço tenta gravar um backup, o teste registra os dados enviados em memória.

O código real de `lib/reservaBackupApi.mjs` chama o serviço real de `lib/reservaBackup.mjs`, que monta o snapshot. O teste verifica o resultado conjunto desses componentes, inclusive as respostas JSON. A rota `app/api/porteiro/reservas/backups/route.js` usa esses mesmos handlers, mas recebe Prisma e autorização reais durante o uso normal do sistema.

Esses testes não exercitam a conexão MySQL, as restrições do banco, os cookies de login, o roteamento HTTP do Next.js nem a interface completa. São testes de integração entre componentes com dependências externas simuladas, não testes ponta a ponta.

## Roteiro curto para apresentar

1. Explique que o Portus gerencia operações de condomínio e que o grupo acrescentou testes sobre o código existente.
2. Rode `npm run test:demo` e explique o exemplo do limite zero.
3. Abra o teste `I01` e mostre a resposta simulada do banco e a conferência do backup gerado.
4. Rode `npm test` e mostre os totais.
5. Mostre o relatório de cobertura e explique seu escopo.
6. Use `docs/testes/relatorio-inicial.md` para explicar as duas chamadas incorretas que foram encontradas e corrigidas. Não é necessário recolocar o erro no código.

Dois critérios de negócio que podem ser discutidos pelo grupo são: uma configuração com limite zero deve ser recusada; uma consulta de reservas que falhou não deve produzir um backup marcado como concluído. Os exemplos automatizados comprovam esses comportamentos no escopo descrito acima. A aceitação pelos usuários e o sistema completo não foram avaliados nesta suíte.

## Para o professor executar

Entregue o código completo do Portus com as pastas `tests`, `lib`, `scripts`, `app`, este guia e `package.json`. Com Node.js 24 instalado, basta abrir um terminal na raiz do projeto e executar `npm test`. Para esta suíte, `npm install` não é necessário. Para abrir o sistema completo, continuam valendo as instruções do `README.md`, incluindo o banco.
