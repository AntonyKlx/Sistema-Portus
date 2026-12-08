# Prompt para montar a apresentação do Portus

Copie o texto abaixo para a ferramenta que vai criar os slides. Ele descreve o estado verificado do projeto em 24/11/2026.

---

Crie uma apresentação acadêmica em português para a disciplina DCC061 — Engenharia de Software, da UFJF. Os temas do grupo são Qualidade de Software e Testes de Software. Queremos uma apresentação simples, com explicações que um aluno consiga entender e falar naturalmente, usando o sistema Portus como exemplo prático.

Entregue o conteúdo de 12 slides, com título, texto curto, sugestão visual e notas do apresentador. Inclua um roteiro de demonstração com os comandos prontos para copiar. Se puder gerar o arquivo, faça uma apresentação editável e um PDF. Não invente imagens do sistema, resultados de testes, nomes dos integrantes ou referências bibliográficas. Use campos para preencher nomes e matrículas.

## O que o professor pediu

- Trabalho de 40 pontos: 20 pelo documento teórico e 20 pela implementação prática.
- Para os temas Testes e Qualidade, acrescentar diferentes tipos de testes ao código existente e explicar como contribuem para a qualidade.
- O professor autorizou reaproveitar um sistema de semestre anterior.
- Apresentação total de 15 a 20 minutos, incluindo teoria e demonstração prática.
- Entrega do documento em DOCX ou PDF, código compartilhado em projeto Git ou enviado como arquivo pelo Classroom e slides em PDF.
- Não foi definida uma quantidade mínima de testes nem exigida demonstração pela interface do sistema.

## O projeto real

Portus é um sistema web para gestão de condomínio: moradores, unidades, encomendas e reservas de áreas comuns. Usa JavaScript, React/Next.js, Prisma e MySQL. Tem login por NextAuth e notificações por e-mail. O foco deste trabalho é testar regras de reserva e componentes de backup, além de verificar chamadas entre páginas e rotas.

O sistema completo continua usando banco. A suíte acadêmica foi preparada para rodar sem MySQL, sem XAMPP, sem arquivo `.env` e sem instalar dependências, usando Node.js 24. Foi executada também numa cópia sem `.env` e sem `node_modules`.

Usamos o executor nativo `node:test` e as verificações de `node:assert/strict`. Não usamos Jest, Playwright, Selenium ou Cucumber nesta implementação. Eles podem ser citados como ferramentas da fundamentação teórica, mas não como ferramentas utilizadas.

## Implementação efetivamente realizada

São 21 casos automatizados, todos aprovados na execução verificada em 24/11/2026:

| Grupo | Quantidade | Conteúdo |
| --- | ---: | --- |
| Validação de regras | 8 | U01 aceita configuração válida; U02 rejeita limite zero; U03 rejeita duração fracionária; U04 rejeita hora 24:00; U05 rejeita início igual ao fim; U06 rejeita fim anterior ao início; U07 aplica duração padrão de 4 quando omitida; U08 rejeita antecedência não numérica. |
| Snapshot de reservas | 2 | U09 preserva relações e converte datas para texto ISO; U10 trata relações opcionais ausentes com valores nulos. |
| Serviço de backup | 3 | Prepara snapshot e pede persistência; solicita ordenação do mais recente ao mais antigo; serializa datas. Esses três testes já existiam e foram reorganizados. |
| Integração entre componentes | 5 | I01 cria backup juntando handler, serviço e serialização; I02 lista os metadados; I03 respeita recusas de autorização; I04 trata falha de consulta sem gravar backup; I05 não apresenta falha de gravação como sucesso. |
| Contratos estáticos entre arquivos | 3 | Confere se as chamadas de cancelamento nas duas páginas apontam para uma rota com DELETE; confere se a consulta de próprias reservas usa a rota e o filtro esperados. |

Total: 13 testes unitários, 5 de integração entre componentes e 3 verificações estáticas de contrato. Os mocks substituem Prisma e autorização; os handlers, serviço e serializador usados nos testes de integração são código real do Portus. Nenhuma conexão de banco é aberta pela suíte.

As verificações estáticas leem os arquivos das páginas: não executam cliques, JavaScript da interface ou requisições HTTP. Os testes de autorização conferem que uma recusa simulada interrompe o fluxo; não comprovam o login real ou a matriz completa de perfis.

## Exemplo de código para mostrar: U02

Arquivo: `tests/unit/regras-reserva.test.mjs`.

```javascript
test('U02: rejeita limite de reservas igual a zero', () => {
  const resultado = validarDadosRegras(regras({ limiteReservasAtivas: '0' }))
  assert.match(resultado.error, /maiores que zero/)
  assert.equal(resultado.dados, undefined)
})
```

A função auxiliar `regras` fornece uma configuração válida e permite mudar apenas o campo de interesse. A função real `validarDadosRegras`, em `lib/regrasReserva.js`, inclui a condição `limiteReservasAtivas <= 0` e devolve um erro para campos numéricos inválidos.

Fala sugerida: “Enviamos zero como limite e esperamos que o sistema recuse. O teste passa quando o programa rejeita corretamente a entrada inválida. Se essa validação for quebrada no futuro, o teste pode avisar.”

Esse é um exemplo de valor limite e de comparação entre resultado esperado e recebido. Não afirmar que todos os limites possíveis foram cobertos.

## Exemplo de integração e mock: I04

Arquivo: `tests/integration/backup-componentes.test.mjs`.

O teste configura `prisma.reserva.findMany` para lançar um erro simulado. Em seguida, chama `handlers.POST()` e confere status 500, mensagem controlada e zero chamadas de gravação. Mostre essa sequência em poucas linhas ou em um diagrama compacto.

Fala sugerida: “O banco é substituído por um objeto de teste. Aqui ele simula uma falha de consulta. Queremos confirmar que o sistema trata o erro e não registra um backup incompleto como concluído.”

O erro simulado está no mock, não é um defeito introduzido no código do Portus. Um status 500 esperado nesse cenário pode produzir um teste aprovado.

## Problemas encontrados e corrigidos

Em `app/porteiro/reservas/page.js`:

1. O cancelamento chamava `/api/reservas/${id}`, que não tem rota implementada. Foi ajustado para `/api/porteiro/reservas/${id}`, cuja rota contém DELETE.
2. A consulta de próprias reservas chamava `/api/porteiro/reservas/backups`. Foi ajustada para `/api/porteiro/reservas?minhas=true`.

Antes das correções, o conjunto de contratos tinha 2 falhas e 1 aprovação. Depois, os três passaram. Isso foi verificado por análise automatizada dos arquivos, não por execução do fluxo no navegador. Mostre o antes/depois em uma tabela; não recolocar defeitos no código para apresentar.

A lógica da API de backups foi extraída para `lib/reservaBackupApi.mjs`, permitindo passar dependências simuladas nos testes e reais na aplicação. A rota passou a usar a autorização existente para backups e o nome do solicitante vindo da sessão. Preserve essa distinção ao explicar a mudança.

## Cobertura medida

| Módulo carregado pelos testes | Linhas | Ramos | Funções |
| --- | ---: | ---: | ---: |
| `lib/regrasReserva.js` | 100,00% | 93,10% | 100,00% |
| `lib/reservaBackup.mjs` | 100,00% | 88,00% | 100,00% |
| `lib/reservaBackupApi.mjs` | 100,00% | 100,00% | 100,00% |
| Total dos módulos executados | 100,00% | 92,19% | 100,00% |

Escreva claramente no slide: “Cobertura dos três módulos executados, não do sistema inteiro”. Cobertura indica execução, não ausência de defeitos. O relatório é gerado em `coverage/resumo.txt` e `coverage/lcov.info`.

## Relação com qualidade

- Adequação funcional: regras e dados são verificados contra resultados esperados.
- Confiabilidade: casos inválidos e falhas simuladas recebem tratamento controlado.
- Manutenibilidade e prevenção de regressões: a suíte pode ser repetida após alterações.
- Integridade: uma falha de consulta não deve gerar um backup apresentado como concluído.
- Segurança, no escopo limitado: recusas devolvidas pela autorização interrompem operações; não foi realizada uma auditoria completa.

Conecte cada característica a um exemplo do Portus. Evite frases genéricas como “o sistema ficou totalmente seguro”.

## Estrutura e duração sugeridas

| Slide | Conteúdo | Tempo |
| --- | --- | --- |
| 1 | Título, disciplina e integrantes | 30 s |
| 2 | O Portus e o objetivo do trabalho | 1 min |
| 3 | Qualidade: o que queremos verificar no sistema | 1 min 30 s |
| 4 | Níveis de teste; distinguir os implementados dos apenas estudados | 1 min 30 s |
| 5 | Técnicas: entradas válidas/inválidas, valor limite, mocks e regressão | 1 min |
| 6 | Organização dos 21 casos, arquivos e ferramenta usada | 1 min |
| 7 | Exemplo unitário U02: regra e teste | 2 min |
| 8 | Exemplo de integração I04: falha simulada e tratamento | 2 min |
| 9 | Chamadas incorretas: evidência e correção | 1 min 30 s |
| 10 | Demonstração ao vivo com roteiro pronto | 3 min |
| 11 | Resultados e cobertura com escopo explícito | 1 min |
| 12 | Limitações, contribuição para qualidade e fontes utilizadas | 1 min |

Total aproximado: 17 minutos. Os exemplos de código dos slides 7 e 8 podem ser apresentados no editor. Não ler os 21 testes individualmente. A demonstração deve repetir os exemplos centrais e mostrar o resumo da suíte.

## Comandos para o apresentador copiar

Executar na pasta que contém `package.json`:

```powershell
# Um único caso fácil de explicar
node --test --test-name-pattern="U02" tests/unit/regras-reserva.test.mjs

# Demonstração narrada: três exemplos com entrada, esperado e recebido
npm run test:demo

# Todos os casos: resultado observado de 21 aprovados e 0 falhas
npm test

# Executa a suíte e gera o relatório de cobertura
npm run test:coverage
```

Para conferir em grupos antes da apresentação: `npm run test:unit` (13), `npm run test:integration` (5) e `npm run test:contracts` (3). Não é necessário executar todos esses comandos na apresentação. Use o roteiro de três minutos e mantenha o restante como apoio.

Explique o significado de `pass` e `fail`. O aviso `MODULE_TYPELESS_PACKAGE_JSON`, caso apareça, é sobre identificação do formato de um módulo e não é uma reprovação de teste.

## Limites que os slides devem respeitar

- Não foram executados testes de sistema completo, navegador, MySQL real, desempenho ou aceitação com usuários reais.
- O escopo final foi simplificado; o planejamento inicial de testes ponta a ponta e carga não virou implementação.
- Não chamar integração com mocks de teste ponta a ponta.
- Não apresentar uma inspeção estática de URL como evidência de cliques na interface.
- Não afirmar uso de TDD no desenvolvimento original, conformidade ou certificação ISO, nem ausência de defeitos.
- A ISO/IEC/IEEE 29119 consta da fundamentação teórica fornecida pelo grupo; se mencionada, limitar a uma referência para organizar processos, casos e resultados de testes. Não inventar conformidade ou detalhes de versões.
- Para referências, usar os documentos e fontes reais fornecidos pelo grupo. Caso não estejam disponíveis, deixar indicação para inserir a bibliografia do documento teórico.

## Estilo e notas de fala

Use fonte simples, fundo claro, uma cor de destaque e pouco texto por slide. Evite imagens decorativas e blocos longos de código. As notas devem explicar os conceitos em linguagem de aluno, inclusive o que é um mock, o que é uma asserção e por que um teste pode passar quando o programa devolve um erro esperado.

Inclua respostas curtas para: “Por que não usamos o banco?”, “O código testado é real?”, “100% de linhas significa sistema sem erros?” e “O que ainda não foi testado?”. As respostas devem respeitar os fatos acima.
