# Acelerador Agenda Cheia

O repositório de colaboração deste app é `https://github.com/bhovty/app-degrandis`. Use o remoto `github` para atualizar o código e mantenha a publicação do Sites no fluxo próprio.

## Ao concluir uma alteração solicitada

1. Verifique o diff, incluindo as alterações locais já existentes. Inclua no commit somente os arquivos e trechos da tarefa atual. Mantenha credenciais, dados locais e resultados de build fora do Git.
2. Execute as verificações apropriadas à alteração. Para código do app, rode `node scripts/build.mjs` e `node scripts/validate-artifact.mjs`.
3. Crie um commit com mensagem descritiva e envie o branch ao remoto `github`. Use `main` para as tarefas neste checkout, salvo quando o usuário solicitar outro fluxo. Se o GitHub exigir um PR ou houver alterações remotas conflitantes, preserve o histórico e siga o fluxo permitido pelo repositório.
4. Confirme o envio e informe o commit ao usuário. Quando houver bloqueio de autenticação ou de acesso, preserve o commit local e informe o bloqueio.
