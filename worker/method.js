export const stages = [
  { id:"organizar", label:"Organizar", subtitle:"Perfil, link e ficha de atendimento." },
  { id:"atrair", label:"Atrair", subtitle:"Pauta, convite e origem dos contatos." },
  { id:"agendar", label:"Agendar", subtitle:"Da primeira pergunta à confirmação." },
  { id:"acompanhar", label:"Acompanhar", subtitle:"Retornos e ajustes para a próxima semana." },
];

export const topics = {
  corrida: "quem está começando a correr",
  rotina: "adultos que querem organizar a alimentação na rotina de trabalho",
  hipertrofia: "quem treina força e quer organizar a alimentação",
  geral: "[preencha o público que você atende]",
};

export const modes = { presencial:"Presencial em [cidade]", online:"On-line", ambos:"Presencial em [cidade] e on-line" };
const make = (id,phase,title,desc,minutes,steps,source,template,bonus=false) =>
  ({id,phase,title,desc,minutes,steps,source,template,bonus});

export const tasks = [
  make("bio","organizar","Deixe sua bio pronta para agendar","Mostre quem você atende e dê um caminho claro para pedir um horário.",15,
    ["Preencha seu CRN e confirme a modalidade.","Coloque o link profissional como primeira ação.","Publique e abra o perfil em outro celular."],"Entregável 01 · p. 4–5",
    p=>`Nutrição para ${topics[p.topic]}\nNutricionista · CRN [região e número]\n${modes[p.mode]}\nVeja como funciona a primeira consulta no link ↓`),
  make("link","organizar","Teste o link de agendamento","Abra a conversa em outro celular e confirme se a mensagem chega ao destino certo.",10,
    ["Coloque o link de atendimento no primeiro botão.","Teste o caminho fora da sua conta.","Confira se a resposta orienta o próximo passo."],"Entregável 01 · p. 5",
    ()=>"Texto do botão: Ver horários de consulta\nMensagem que abre no WhatsApp: Oi, quero saber como funciona a primeira consulta.\nResposta fora do horário: Oi! Respondo de [dias] das [hora] às [hora]. Se quiser entender a consulta ou ver opções de horário, me conta por aqui."),
  make("consulta","organizar","Monte a ficha da primeira consulta","Defina as informações que você precisa ter à mão quando alguém perguntar como funciona.",20,
    ["Liste duração, modalidade e entregas reais.","Anote valores e condições para informar em particular.","Revise tempo de preparo, registro e suporte."],"Entregável 03 · p. 3",
    p=>`Modalidade: ${modes[p.mode]}\nDuração: [tempo] | Preparo e registro: [tempo]\nInclui: [etapas e entregas reais]\nValor privado: R$ [valor] e [forma de pagamento]\nRemarcação: [condições e prazo]`),
  make("fixados","organizar","Organize os três posts fixados","Ajude quem já está considerando a consulta a achar as respostas certas.",15,
    ["Rascunhe uma apresentação com nome, CRN e público.","Explique a consulta em três etapas.","Prepare o post com o caminho para agendar."],"Entregável 01 · p. 6",
    p=>`1. Quem eu atendo: ${topics[p.topic]}. [Nome e CRN]\n2. Como é a consulta: [primeira etapa], [avaliação], [próximo passo].\n3. Como agendar: ${modes[p.mode]}. Consulte os horários no link da bio.`),
  make("post","atrair","Prepare um post que abre conversa","Transforme uma pergunta de verdade em abertura, corpo e chamada.",20,
    ["Escolha uma pergunta que o público costuma fazer.","Mostre um passo de planejamento ou do atendimento.","Publique com uma só chamada e registre a origem dos contatos."],"Entregável 02 · p. 2–4",
    p=>`Público: ${topics[p.topic]}.\nAbertura: O que vale observar quando sua semana muda e a alimentação vira improviso?\nCorpo: Olhe sua agenda, marque o dia mais apertado e identifique onde dá para fazer uma pausa. Use isso como ponto de partida.\nChamada: Quer entender como a rotina entra na avaliação? Me chama com a palavra ROTINA.`),
  make("stories","atrair","Grave quatro Stories sobre um assunto","Use uma cena real, uma pergunta e um link para quem quiser saber mais.",15,
    ["Mostre a agenda ou um roteiro em branco.","Faça uma enquete e abra espaço para dúvidas gerais.","Finalize com o link e registre a origem das conversas."],"Entregável 02 · p. 8",
    ()=>"1. Em que dia sua rotina mais muda?\n2. Enquete: dias corridos ou fim de semana?\n3. Qual parte do planejamento mais complica sua semana? (Dúvidas gerais, sem dados de saúde.)\n4. Quer ver como isso entra na consulta? Toque no link."),
  make("convite","atrair","Publique um convite com horários reais","Mostre que tipo de atendimento você oferece e como a pessoa pode consultar sua disponibilidade.",10,
    ["Confira os períodos que realmente pode oferecer.","Escolha uma única chamada.","Atualize o post se a disponibilidade mudar."],"Entregável 02 · p. 7",
    p=>`Atendo ${topics[p.topic]} em [modalidade/cidade]. Tenho horários em [períodos disponíveis]. Se você quiser entender a consulta e ver as opções, me chama pelo link.`),
  make("origem","atrair","Comece a registrar a origem dos contatos","Use uma pergunta curta e acompanhe o que chegou do conteúdo à agenda.",10,
    ["Pergunte como a pessoa encontrou seu trabalho.","Registre apenas a categoria e o total.","Compare publicações na mesma janela de tempo."],"Entregável 02 · p. 11",
    ()=>"Como você conheceu meu trabalho?\nCategorias: post, stories, indicação, parceria ou origem não informada.\nRegistro semanal: conversas, primeiras marcações e comparecimentos."),
  make("preco","agendar","Salve a resposta de preço e escopo","Responda em particular com o valor, o que a consulta inclui e a próxima ação.",15,
    ["Preencha o valor e as entregas da sua ficha.","Finalize com uma pergunta sobre horários.","Simule a conversa antes de salvar."],"Entregável 03 · p. 4 e 7",
    ()=>"Oi, [nome]. A primeira consulta [modalidade] custa R$ [valor], dura [tempo] e inclui [entregas reais]. A gente avalia sua rotina e combina os primeiros passos. Quer ver os horários desta semana?"),
  make("horarios","agendar","Ofereça duas opções de horário","Transforme interesse em uma escolha clara, com dia, horário e modalidade.",10,
    ["Escolha duas opções reais.","Inclua data, modalidade e fuso se necessário.","Aguarde o aceite antes de confirmar."],"Entregável 03 · p. 4 e 6",
    ()=>"Tenho [data] às [hora] ou [data] às [hora], em [modalidade]. Algum te serve? Se precisar de outro período, me diz qual."),
  make("retomada","agendar","Prepare sua resposta para uma dúvida","Acolha uma objeção e deixe a próxima ação com quem está escolhendo.",15,
    ["Identifique se faltou uma informação ou se é questão de orçamento.","Combine o próximo contato apenas se a pessoa quiser.","Encerre se houver recusa ou pedido de pausa."],"Entregável 03 · p. 5",
    ()=>"Entendo. Quer que eu explique o que está incluído ou a questão agora é o orçamento? Posso te passar as formas de pagamento disponíveis, se ajudar."),
  make("confirmacao","agendar","Prepare a confirmação e o lembrete","Dê instruções claras para chegar, acessar ou pedir remarcação.",15,
    ["Salve a confirmação com data, modalidade e condição acordada.","Prepare texto para a véspera e referência de acesso.","Use o canal já combinado."],"Entregável 04 · p. 2–4",
    ()=>"Confirmação: [Nome], sua consulta ficou marcada para [data] às [hora], em [local/modalidade]. Se precisar mudar, me avise por [canal] conforme o combinado.\nLembrete: Oi, [nome]. Lembrando do nosso horário amanhã às [hora]. Pode confirmar que recebeu?"),
  make("faltas","acompanhar","Organize como responder a uma falta","Deixe um próximo passo simples quando a consulta não acontecer.",10,
    ["Separe falta de cancelamento informado.","Ofereça alternativas quando a pessoa quiser remarcar.","Anote a causa só quando ela for conhecida."],"Entregável 04 · p. 4 e 6",
    ()=>"Oi, [nome]. Nossa consulta de [data] não aconteceu. Se você quiser remarcar ou tiver dúvida sobre o que combinamos, eu posso ajudar por aqui."),
  make("retorno","acompanhar","Deixe o próximo passo da consulta por escrito","Quando o retorno for indicado, combine por que e em qual janela faz sentido reavaliar.",10,
    ["Registre o próximo passo e a janela sugerida.","Pergunte se prefere marcar agora ou falar depois.","Use o canal combinado para questões clínicas."],"Bônus 02 · p. 2–4",
    ()=>"[Nome], hoje combinamos [próximo passo]. Sugiro revisar em [prazo] para conversar sobre [critério]. Se quiser deixar marcado, tenho [opções]."),
  make("parceria","acompanhar","Proponha uma primeira parceria","Convide um profissional complementar para uma ação educativa de escopo pequeno.",15,
    ["Selecione alguém com uma demanda em comum.","Proponha um assunto, uma duração e papéis separados.","Combine como as pessoas podem buscar atendimento por conta própria."],"Bônus 03 · p. 3–4",
    p=>`Oi, [nome]. Sou [nome], nutricionista. Atendo ${topics[p.topic]} e pensei numa conversa educativa de 20 minutos sobre [tema]. Cada profissional fala da própria área. Você tem 15 minutos para ver se encaixa?`,true),
  make("indicacao","acompanhar","Deixe seu cartão de indicação pronto","Facilite o repasse do seu contato quando alguém pedir.",10,
    ["Inclua nome profissional, CRN e link público.","Teste se o cartão cabe em uma mensagem.","Deixe a pessoa interessada iniciar a conversa."],"Bônus 01 · p. 2–4",
    p=>`[Nome completo] · Nutricionista · CRN [região e número]\nAtendimento para ${topics[p.topic]}\n${modes[p.mode]}\nInformações e agendamento: [link profissional]`,true),
  make("complemento","acompanhar","Descreva um serviço complementar","Explique o escopo de uma opção que faça sentido para o caso, em particular.",15,
    ["Identifique a necessidade que ficou fora do serviço contratado.","Explique o que inclui, o valor total e o prazo.","Deixe a decisão e as alternativas claras."],"Bônus 04 · p. 2–4",
    ()=>"Uma opção para trabalhar [objetivo] é [serviço]. Inclui [escopo], tem duração de [prazo] e custa R$ [total]. Quer que eu explique como funciona para você avaliar?",true),
  make("reativar","acompanhar","Prepare um convite de retomada","Use apenas quando havia retorno em aberto ou aviso solicitado.",10,
    ["Revise o motivo e o canal de contato.","Escreva individualmente sem incluir detalhes de saúde.","Encerre se houver recusa ou silêncio após o convite."],"Bônus 05 · p. 2–4",
    ()=>"Oi, [nome], aqui é [nome] do consultório. Tínhamos combinado de conversar sobre um próximo horário. Você ainda quer receber opções? Se preferir deixar para outro momento, tudo bem.",true),
];

export function activeTasks(profile) {
  return tasks.filter(task => task.id !== "reativar" || profile.stage === "atende");
}

export function chooseTask(profile, completed) {
  const preferred = {perfil:["bio","link"], conteudo:["post","convite"], conversao:["preco","horarios"], faltas:["confirmacao","faltas"]};
  const priority = preferred[profile.goal] || [];
  const queue = activeTasks(profile).filter(task => !task.bonus);
  const first = priority.map(id => queue.find(task => task.id === id)).filter(Boolean);
  return [...first, ...queue.filter(task => !priority.includes(task.id))].find(task => !completed.includes(task.id)) ?? null;
}

export function publicTask(task) {
  const { template, source, ...fields } = task;
  return fields;
}
