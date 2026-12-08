# Três cenários na interface do Portus

Os exemplos são executados no formulário existente de **Áreas Comuns**, usando a função real `validarDadosRegras`, também utilizada pela API e pelos testes unitários. São cenários manuais de validação na interface. Não alteram a contagem dos 21 testes automatizados da suíte.

## Abrir a tela

1. Inicie o Portus com `npm run dev`. Se o Turbopack apresentar erro de junction no Windows, use `npm run dev -- --webpack`.
2. Entre com uma conta autorizada a gerenciar áreas comuns (administrador, síndico ou Admin Master).
3. Abra **Áreas Comuns → Cadastrar Area**.

O acesso normal à aplicação e o cadastro dependem do banco e do login configurados. O botão **Conferir regras**, com a tela aberta, executa a validação localmente e não grava dados. Ele não substitui a validação e a autorização existentes na API.

## Preenchimento comum aos três exemplos

| Campo | Valor |
| --- | --- |
| Nome | Salão de festas — apresentação |
| Descrição | Exemplo para conferir as regras de reserva |
| Antecedência mínima para reserva | 24 |
| Antecedência mínima para cancelamento | 12 |
| Limite de reservas ativas | 2 |
| Horário permitido — início | 08:00 |
| Horário permitido — fim | 22:00 |

## 1. Limite zero: recusa esperada (U02)

Troque apenas o limite de reservas ativas para **0** e clique em **Conferir regras**.

Resultado esperado: **Regras recusadas**, com a mensagem de que os campos numéricos devem ser maiores que zero. Nada é enviado para salvar. O botão **Cadastrar** também bloqueia o envio enquanto essa regra estiver inválida.

Capture a tela com o valor zero e a mensagem visíveis. Fala: “Esta configuração é inválida. A validação recusou o valor, então o comportamento esperado foi observado.”

## 2. Horário final anterior ao inicial: recusa esperada (U06)

Restaure o limite para **2**. Mantenha o início às **08:00**, altere o fim para **07:00** e clique em **Conferir regras**.

Resultado esperado: **Regras recusadas**, indicando que o fim deve ser maior que o início. Nada é enviado para salvar.

Capture os dois horários e a mensagem. Fala: “Mesmo com valores numéricos válidos, a configuração precisa respeitar a relação entre os horários.”

## 3. Configuração válida: aceitação esperada (U01)

Mantenha o limite em **2**, restaure o horário final para **22:00** e clique em **Conferir regras**.

Resultado esperado: **Regras válidas**, com o resumo do limite e dos horários. Isso comprova a aceitação pela validação; **não significa que a área foi cadastrada no banco**. Nome duplicado, permissões e disponibilidade do banco ainda são verificados ao cadastrar.

Capture os campos e a confirmação roxa. Fala: “Ao corrigir os valores, a mesma função aceita a configuração. Conferir as regras não grava dados; o cadastro é uma etapa separada.”

## Uso nos slides

Apresente cada captura com entrada, resultado esperado e resultado observado. A recusa de uma entrada inválida é o comportamento correto, não uma reprovação do teste.

As mensagens desaparecem ao editar o formulário para não apresentar um resultado antigo junto a dados novos. Para mostrar persistência, use **Cadastrar** em um banco de desenvolvimento e aguarde a confirmação real; não apresente a mensagem “Regras válidas” como prova de persistência.

Na implementação desta alteração, a consulta de diagnóstico ao banco local falhou. Por isso, a demonstração de regras não deve ser descrita como validação do fluxo completo com MySQL.
