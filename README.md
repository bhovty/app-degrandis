# Acelerador Agenda Cheia

MVP de execução guiada do método Agenda Cheia para Nutris. A área de trabalho inclui diagnóstico, tarefa recomendada, plano de quatro semanas, progresso e editor de rascunhos. Cada tarefa aponta para a página do guia que lhe deu origem.

## Executar no computador

Com Node.js 24, abra a pasta e execute:

```sh
node scripts/build.mjs
node scripts/preview.mjs
```

Abra `http://127.0.0.1:4173`. Na prévia, o botão de entrada cria uma sessão local de demonstração. O banco da prévia fica em `.local/agenda.sqlite`; os dados são independentes do ambiente hospedado.

## Ambiente hospedado

O build gera um Worker sem dependências em `dist/server/index.js`. O Sites fornece o login do ChatGPT. O banco D1 vinculado como `DB` recebe a migração em `drizzle/0000_acelerador.sql` antes da primeira execução. Preferências, tarefas concluídas, rascunhos e limite de geração são consultados por conta.

Configure `OPENAI_API_KEY` como segredo do servidor para habilitar **Gerar com IA**. `OPENAI_MODEL` é opcional, com padrão `gpt-5.4-mini`. O servidor usa o modelo da tarefa e as opções profissionais do diagnóstico. Na ausência da credencial, todos os modelos dos guias podem ser editados, copiados e salvos.

Arquivos principais

- `worker/method.js` contém a trilha e a seleção da próxima tarefa.
- `worker/index.js` contém as rotas, a persistência e a geração de rascunhos.
- `web/` contém as telas responsivas e as imagens usadas no Acelerador.
