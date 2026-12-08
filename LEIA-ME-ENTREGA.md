# Portus — entrega do código-fonte

Trabalho de DCC061 — Engenharia de Software (UFJF).
Temas: Testes de Software e Qualidade de Software.

Este pacote contém o código-fonte do Portus, os testes e as instruções para reproduzi-los.

## Executar os testes

1. Extraia o ZIP.
2. Com **Node.js 24** instalado, abra um terminal dentro da pasta `sistema-portus`, onde está `package.json`.
3. Execute:

```powershell
npm test
```

Resultado esperado para esta versão: **21 testes aprovados, nenhum reprovado**.
Para esta suíte, não é necessário executar `npm install`, configurar `.env`, iniciar XAMPP ou conectar MySQL.

Outros comandos úteis:

```powershell
npm run test:demo
npm run test:coverage
```

O primeiro mostra três exemplos explicados. O segundo executa a suíte e gera `coverage/resumo.txt` e `coverage/lcov.info`.
Um aviso `MODULE_TYPELESS_PACKAGE_JSON` pode aparecer; confira os totais de aprovação e reprovação ao final.

## Conteúdo e limites

- `tests/unit/`: 13 testes unitários.
- `tests/integration/`: 5 testes de integração entre componentes, com banco e autorização simulados.
- `tests/contracts/`: 3 verificações estáticas de chamadas de reserva no código das páginas.
- `TESTES.md`: explicação dos casos, comandos e roteiro de demonstração.
- `docs/testes/relatorio-inicial.md`: diagnóstico, alterações e relação com qualidade.
- `app/`, `components/`, `lib/`, `prisma/` e `public/`: código e recursos do sistema.

Os testes verificam regras de reserva, montagem e processamento de backups e algumas chamadas nas páginas. Não verificam o sistema inteiro, o navegador, a conexão MySQL ou a autenticação real. A cobertura se refere aos módulos executados pela suíte.

## Executar o sistema completo

Consulte `README.md`. Abrir o site exige instalar as dependências e configurar um banco MySQL e o arquivo `.env`, usando `.env.example` como modelo. Essa execução é independente dos testes acima e não foi validada como parte da conferência deste pacote.

O seed apaga registros antes de inserir exemplos: use somente um banco novo ou descartável.

O pacote não inclui credenciais locais, backups de banco, dependências instaladas ou arquivos de compilação. O documento teórico e os slides são entregáveis separados.
