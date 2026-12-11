# Acelerador Agenda Cheia

MVP de execução guiada do método Agenda Cheia para Nutris. A área de trabalho inclui diagnóstico, tarefa recomendada, plano de quatro semanas, progresso e editor de rascunhos.

## Executar no computador

Com Node.js 24, abra a pasta e execute:

```sh
node scripts/build.mjs
node scripts/preview.mjs
```

Abra `http://127.0.0.1:4173`. Na prévia, o botão de entrada cria uma sessão local de demonstração. O banco da prévia fica em `.local/agenda.sqlite`; os dados são independentes do ambiente hospedado.

## Publicar na Vercel

Para testar agora, importe `bhovty/app-degrandis` na Vercel e publique com o preset **Other**. Sem as duas variáveis do Supabase, o app abre em demonstração e salva o diagnóstico, as tarefas e os rascunhos no navegador.

### Ativar contas individuais depois

1. Crie ou selecione um projeto no Supabase. No Editor SQL, aplique a migração em `supabase/migrations/20261211000100_acelerador.sql`.
2. Em Authentication, habilite e-mail e senha e desabilite o cadastro público para o piloto. Crie usuários de teste em **Authentication → Users** com e-mail e senha. O app tem uma tela de login para contas provisionadas. O checkout e a criação de contas de compradores ficam fora deste MVP.
3. Importe `bhovty/app-degrandis` na Vercel com a raiz do repositório e o preset **Other**. O `vercel.json` seleciona o comando de build e a pasta estática.
4. Adicione `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` nas variáveis do projeto, de acordo com `.env.example`. Use a chave publicável do Supabase. Faça o deploy e teste com um usuário criado no passo 2.

O Supabase autentica as contas e aplica políticas por usuário às tabelas de progresso e rascunhos. O banco da Vercel começa vazio. Para transferir dados da prévia privada, será necessário mapear os usuários do ChatGPT para as novas contas do Supabase.

## Prévia privada no Sites

O build gera um Worker sem dependências em `dist/server/index.js`. O Sites fornece o login do ChatGPT. O banco D1 vinculado como `DB` recebe a migração em `drizzle/0000_acelerador.sql` antes da primeira execução. Preferências, tarefas concluídas e rascunhos são consultados por conta.

O editor abre com o modelo editável de cada tarefa e usa as opções do diagnóstico quando pertinentes. Os rascunhos podem ser copiados e salvos na conta.

Arquivos principais

- `worker/method.js` contém a trilha e a seleção da próxima tarefa.
- `worker/index.js` contém as rotas compartilhadas e as regras do app.
- `web/` contém as telas responsivas e as imagens usadas no Acelerador.
