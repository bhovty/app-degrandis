# Acelerador Agenda Cheia

MVP de execução guiada do método Agenda Cheia para Nutris. A área de trabalho inclui diagnóstico, tarefa recomendada, plano de quatro semanas, progresso e editor de rascunhos.

## Executar no computador

Com Node.js 24, abra a pasta e execute:

```sh
node scripts/build.mjs
node scripts/preview.mjs
```

Abra `http://127.0.0.1:4173`. Na prévia, o botão de entrada cria uma sessão local de demonstração. O banco da prévia fica em `.local/agenda.sqlite`; os dados são independentes do ambiente hospedado.

## Ambiente hospedado

O build gera um Worker sem dependências em `dist/server/index.js`. O Sites fornece o login do ChatGPT. O banco D1 vinculado como `DB` recebe a migração em `drizzle/0000_acelerador.sql` antes da primeira execução. Preferências, tarefas concluídas e rascunhos são consultados por conta.

O editor abre com o modelo da tarefa e usa as opções do diagnóstico quando pertinentes. O botão **Copiar pedido para o Codex** reúne o modelo, os passos e as preferências profissionais. Cole o pedido em um chat do Codex para revisar o texto. O fluxo usa a área de transferência e dispensa credenciais de API.

Arquivos principais

- `worker/method.js` contém a trilha e a seleção da próxima tarefa.
- `worker/index.js` contém as rotas, a persistência e o pedido de revisão.
- `web/` contém as telas responsivas e as imagens usadas no Acelerador.
