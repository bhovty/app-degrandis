// Each brief is a small editorial sequence. Formats reuse its question and examples.
const audiences={
  emagrecimento:["Emagrecimento","quem busca emagrecimento com uma rotina possível",[
    ["Você monta a semana pensando só na segunda-feira?","O que muda entre o seu dia mais fácil e o mais difícil?","Escolha uma quinta-feira típica e descreva o caminho até o jantar.","Marque o ponto em que o planejamento deixa de caber na rotina.","Horários","Opções por perto"],
    ["A festa de sábado já está no calendário. E agora?","Quais momentos de convivência fazem parte da sua semana?","Anote os compromissos sociais que você gostaria de preservar.","Leve essa agenda à consulta para construir um plano que inclua esses momentos.","Almoço em família","Sair com amigos"],
    ["O plano funciona em casa. E no restaurante?","O que pesa na escolha de onde almoçar?","Compare duas opções de almoço perto do seu trabalho.","Inclua preço, tempo e preferências na conversa sobre o seu planejamento.","Fila longa","Custo do almoço"],
    ["O que vale levar para a primeira consulta?","Qual mudança você já conseguiu manter por um tempo?","Lembre de uma semana em que ela coube na sua vida.","Registre o que ajudou e o que ficou difícil depois.","Começar","Manter a rotina"],
    ["A compra do mês combina com a sua semana?","Que ingredientes você compra com frequência e acaba deixando de lado?","Confira o que sobrou no fim da semana.","Anote se faltou tempo, uma ideia de preparo ou vontade de comer aquilo.","Tempo de preparo","Falta de ideias"]
  ]],
  rotina:["Rotina de trabalho","quem trabalha em horários apertados",[
    ["O jantar vira improviso? Olhe para as 16h.","Que horas você consegue parar no trabalho?","Marque a última pausa possível antes de sair.","Veja o que fica aberto no caminho de casa.","Pausa no trabalho","Chegada em casa"],
    ["Quanto tempo sobra para almoçar de verdade?","Seu intervalo inclui deslocamento, fila e volta?","Cronometre o caminho de ida e volta em um dia comum.","Compare duas opções que estejam ao seu alcance.","Fila","Deslocamento"],
    ["Você planejou as compras para os dias de home office?","O que existe na cozinha quando a reunião termina?","Abra a agenda antes de fechar a lista de compras.","Separe os dias de comer em casa dos dias de ir ao escritório.","Home office","Escritório"],
    ["Sua marmita cabe no dia de reunião?","Você tem lugar para guardar e aquecer a comida?","Compare o dia no escritório com o dia em casa.","Pense numa alternativa para o dia em que a reunião se estende.","Reunião longa","Deslocamento"],
    ["Mudou de turno e perdeu a rotina?","Qual é o primeiro intervalo do turno novo?","Desenhe no papel a hora de acordar, o trajeto e as pausas.","Circule o intervalo mais difícil de organizar.","Turno cedo","Turno à noite"]
  ]],
  corrida:["Corrida","quem está começando a correr",[
    ["A primeira corrida de 10 km já tem data?","Quanto tempo você tem para testar sua rotina antes da prova?","Marque no calendário os treinos que se parecem com o dia do evento.","Registre horários e o que funcionou para conversar na avaliação.","Treinos curtos","Treinos longos"],
    ["Vai correr fora da sua cidade?","O café da manhã do hotel abre antes da largada?","Confira os horários de alimentação e transporte.","Leve para a consulta as opções disponíveis no destino.","Viagem","Horário da prova"],
    ["Sua primeira prova já tem data. E o ensaio da manhã?","Quanto tempo existe entre acordar e começar a correr?","Anote a hora da largada e o tempo de deslocamento.","Compare com um treino em que você se sentiu confortável.","Treino cedo","Treino à noite"],
    ["Você treina às 6h e corre a prova às 9h?","O que muda na sua manhã com essas três horas de diferença?","Coloque treino e prova em duas colunas.","Liste o que já testou e o que ainda precisa discutir na avaliação.","Horário da prova","Trajeto até lá"],
    ["O longão mudou de dia. O que muda na sua rotina?","Como é a noite anterior a cada treino?","Compare os compromissos de sexta e sábado.","Anote quais horários você realmente consegue repetir.","Sexta à noite","Sábado à noite"]
  ]],
  hipertrofia:["Musculação","quem treina força",[
    ["Treino de manhã ou à noite? A agenda também importa.","Qual horário você consegue sustentar durante a semana?","Abra o calendário e marque os treinos que realmente aconteceram.","Observe o que mudou nos dias em que faltou tempo.","Treino cedo","Treino tarde"],
    ["A rotina da academia cabe no sábado?","Onde você costuma estar depois do treino no fim de semana?","Compare com um treino em dia útil.","Liste as opções que você tem por perto em cada cenário.","Semana","Fim de semana"],
    ["Treino às 19h. Saída do trabalho às 18h30. E agora?","Onde você está na última pausa antes de treinar?","Abra a agenda e marque o tempo de deslocamento.","Compare o que está disponível no trabalho e na academia.","Última pausa","Volta do treino"],
    ["Whey ou comida? Antes, responda uma pergunta.","Em qual momento do dia você sente falta de uma opção prática?","Anote o que já costuma consumir nesse horário.","Leve para a consulta as opções que cabem no seu orçamento.","Praticidade","Orçamento"],
    ["Sua rotina funciona até chegar o dia de perna?","O treino termina sempre no mesmo horário?","Veja em quais dias você volta mais tarde.","Compare como organiza as compras nesses dias.","Tempo para cozinhar","Hora de voltar"]
  ]],
  geral:["Organização alimentar","quem quer organizar a alimentação",[
    ["Dá para organizar a semana em dez minutos?","Quais são os dois dias mais corridos?","Circule os horários que já estão ocupados.","Escolha uma alternativa possível para cada um desses dias.","Planejar","Executar"],
    ["A geladeira está cheia e você ainda não sabe o que fazer?","Quais alimentos você já sabe preparar?","Liste três preparos que funcionam na sua rotina.","Compare a lista com o que você comprou na última semana.","Fazer compras","Preparar"],
    ["Você compra para a semana que planejou ou para a que vive?","Quantas refeições você realmente faz em casa?","Marque no calendário os dias em que vai comer fora.","Confira o que sobrou antes de fazer uma nova lista.","Comprar demais","Faltar tempo"],
    ["A semana desanda na quarta?","Em qual dia o planejamento perde espaço?","Escolha o dia mais apertado e descreva a rotina real.","Anote uma alternativa que já funcionou nesse cenário.","Meio da semana","Fim de semana"],
    ["Por que a lista de compras fica na gaveta?","Quem participa das decisões de compra na sua casa?","Pergunte quais refeições todos compartilham.","Monte uma lista curta a partir desses momentos.","Combinar horários","Dividir as compras"]
  ]]
};
const formats=["Carrossel","Reel","Stories","Legenda"];
const purposes=["Educar","Mostrar a consulta","Criar conexão","Convidar"];
function material(values) {
  const [topic,people,bank]=audiences[values.topic];
  const [headline,question,first,second,a,b]=bank[values.idea%bank.length];
  const place=values.place;
  const keyword=values.keyword.trim() || "AGENDA";
  const hook=values.hook.trim() || headline;
  const approaches=[
    [question,first,second,"Salve para revisar antes da próxima semana."],
    ["Na primeira consulta, começo com uma pergunta. "+question,"Um exercício que ajuda a explicar a rotina é simples. "+first,second+" É daí que sai a primeira decisão que vamos avaliar juntos.","Quer entender como é a avaliação? Me chame pelo link da bio."],
    ["Quer ver como preparo uma conversa sobre "+topic.toLowerCase()+"?","Eu separo uma folha em dois lados. De um lado, o que estava planejado. Do outro, o que aconteceu.","Uma pergunta para preencher a segunda coluna. "+question,"O que pesa mais para você? "+a+" ou "+b.toLowerCase()+"?"],
    ["Atendo "+people+". "+question,"Na avaliação, vamos mapear os horários e as possibilidades da sua semana.","Atendimento "+place+"."+(values.availability.trim()?" Horários disponíveis em "+values.availability.trim()+".":""),"Envie “"+keyword+"” pelo link da bio para consultar horários."]
  ];
  const [intro,step,detail,cta]=approaches[purposes.indexOf(values.intent)];
  const slides=[hook,intro,step,detail,cta];
  const caption=slides.join("\n\n");
  const versions={
    Carrossel:slides.map((s,i)=>"Slide "+(i+1)+"\n"+s).join("\n\n")+"\n\nLegenda\n"+question+" "+cta,
    Reel:["0–4 s · Olhe para a câmera",hook,"\n4–12 s · Abra a agenda",intro,"\n12–24 s · Mostre um exemplo em branco",step+" "+detail,"\n24–30 s · Volte para a câmera",cta,"\nLegenda",hook+" "+cta].join("\n"),
    Stories:["1 · Filme a sua agenda\n"+hook,"2 · Enquete\nO que mais complica sua rotina?\n"+a+" | "+b,"3 · Fale para a câmera\n"+step+" "+detail,"4 · "+(values.intent==="Convidar"?"Adicione o link de agendamento":"Abra a conversa")+"\n"+cta].join("\n\n"),
    Legenda:caption
  };
  return versions[values.format];
}

const toolNames={
  bio:"Bio do Instagram",link:"Link do WhatsApp",consulta:"Preço da consulta",fixados:"Posts fixados",
  post:"Criar conteúdo",stories:"Sequência de Stories",convite:"Convite para consulta",origem:"Resultados da semana",
  preco:"Resposta de preço",horarios:"Opções de horário",retomada:"Dúvidas e objeções",confirmacao:"Confirmação e lembrete",
  faltas:"Faltas e remarcações",retorno:"Pós-consulta",parceria:"Proposta de parceria",indicacao:"Cartão de indicação",
  complemento:"Serviço complementar",reativar:"Reativação"
};
const messageIds=["preco","horarios","retomada","confirmacao","faltas","retorno","indicacao","parceria","complemento","reativar"];
const contentIds=["post","stories","convite"];
const inputLabels={
  name:"Nome profissional",crn:"Registro com região e número",place:"Modalidade e cidade",phone:"WhatsApp com DDD",
  greeting:"Mensagem de quem clicar no link",topic:"Público",intent:"Objetivo",format:"Formato",hook:"Abertura personalizada (opcional)",
  availability:"Dias ou períodos disponíveis",keyword:"Palavra para contato",monthly:"Custo mensal e remuneração (R$)",hours:"Horas disponíveis por mês",
  duration:"Minutos de consulta",extra:"Preparo e registro (min)",occupancy:"Ocupação prevista (%)",variable:"Custo por consulta (R$)",tax:"Taxas (%)",
  price:"Preço cobrado (R$)",includes:"O que está incluído",payment:"Forma de pagamento",slot:"Primeiro horário",other:"Segundo horário",
  reason:"Situação",cancel:"Combinado de remarcação",channel:"Local ou canal de acesso",term:"Prazo",service:"Serviço",partner:"Profissional ou grupo",theme:"Tema da ação",count:"Número de sessões",support:"Suporte total (min)",area:"Área de atuação"
};
const cases={
  retomada:["Ficou caro","Vou pensar","Sem resposta após o pedido","Exame enviado pelo direct"],
  confirmacao:["Ao marcar","Na véspera","No dia","Pedir aceite"],
  faltas:["Não compareceu","Solicitou remarcação","Preciso remarcar","Vaga solicitada"],
  retorno:["Retorno indicado","Contato combinado","Encerramento"],
  reativar:["Retorno em aberto","Aviso solicitado","Pausa ou recusa","Sem resposta ao convite"]
};
const toolFields={
  bio:["name","crn","area","place"],link:["phone","greeting"],consulta:["monthly","hours","duration","extra","occupancy","variable","tax","includes","price"],
  fixados:["name","crn","area","place","includes"],preco:["price","duration","place","includes","payment"],
  horarios:["slot","other","place"],retomada:["reason","payment"],confirmacao:["reason","slot","channel","cancel"],faltas:["reason","slot","other"],
  retorno:["reason","term","channel"],indicacao:["name","crn","area","place","phone"],parceria:["name","partner","theme"],
  complemento:["service","count","duration","extra","support","term","price","includes"],reativar:["reason","name","availability"]
};
const ranges={monthly:[0,10000000],hours:[1,744],duration:[1,600],extra:[0,600],occupancy:[1,100],variable:[0,100000],tax:[0,99.99],price:[0,1000000],support:[0,10000],count:[1,100]};
const money=value=>value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
function contactLink(phone,greeting) {
  if (/[^+()\d.\s-]/.test(phone)) return "";
  const number=phone.replace(/\D/g,"").replace(/^55(?=\d{10,11}$)/,"");
  if (!/^[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(number)) return "";
  return "https://wa.me/55"+number+"?text="+encodeURIComponent(greeting.trim());
}
function calculate(v) {
  const minutes=Number(v.duration)+Number(v.extra);
  const capacity=Math.floor(v.hours*60/minutes);
  const paid=Math.floor(capacity*v.occupancy/100);
  if (!paid) throw Error("Ajuste as horas ou a ocupação para ter pelo menos uma consulta paga.");
  const floor=(v.monthly/paid+Number(v.variable))/(1-v.tax/100);
  return [minutes+" min por atendimento, incluindo preparo e registro.",capacity+" horários possíveis no mês · "+paid+" consultas pagas previstas.",
    "Preço de referência por consulta: "+money(floor),"Cálculo: ("+money(+v.monthly)+" ÷ "+paid+" + "+money(+v.variable)+") ÷ (1 − "+v.tax+"%).",
    v.price?"Seu preço: "+money(+v.price)+". Diferença por consulta: "+money(v.price-floor)+".":"",
    "Entrega: "+v.includes].filter(Boolean).join("\n\n");
}
function compose(id,v) {
  if (contentIds.includes(id)) return material(v);
  const info=v.name+" · Nutricionista · "+v.crn;
  const link=contactLink(v.phone,v.greeting);
  if ((id==="link"||id==="indicacao")&&!link) throw Error("Informe o DDD e um telefone brasileiro válido.");
  switch(id) {
    case "link": return link;
    case "consulta": return calculate(v);
    case "bio": return [v.name+" | Nutricionista",v.area,v.crn+" · "+v.place,"Horários e agendamento ↓"].join("\n");
    case "fixados": return ["1 · Quem eu atendo\nSou "+info+". Meu trabalho é voltado a "+v.area+".","2 · Como é a consulta\nPrimeiro, conversamos sobre a rotina. Depois, avaliamos as opções e combinamos o primeiro passo. Inclui "+v.includes+".","3 · Como agendar\nAtendimento "+v.place+". Pelo link da bio você pode consultar os horários e tirar dúvidas."].join("\n\n");
    case "preco": return "Oi! A primeira consulta custa "+money(+v.price)+", dura "+v.duration+" minutos e inclui "+v.includes+". Atendimento "+v.place+". Pagamento por "+v.payment+". Quer que eu te passe dois horários?";
    case "horarios":
      if (v.slot===v.other) throw Error("Escolha duas opções diferentes.");
      return "Tenho "+v.slot+" ou "+v.other+" para atendimento "+v.place+". Alguma dessas opções funciona para você? Se precisar de outro período, me avise.";
    case "retomada": return [
      "Entendo. Ficou alguma dúvida sobre o que está incluído ou a questão é o orçamento? Se ajudar, aceito "+v.payment+".",
      "Claro! Quer que eu retome em algum dia específico ou prefere me chamar quando decidir?",
      "Oi! Faltou alguma informação sobre a primeira consulta ou os horários? Se ficou para outro momento, tudo bem.",
      "Para preservar sua privacidade, vamos tratar os exames no canal de atendimento combinado. Por aqui posso te ajudar com o horário."
    ][cases[id].indexOf(v.reason)];
    case "confirmacao": return [
      "Consulta confirmada para "+v.slot+". Acesso: "+v.channel+". Se precisar mudar, "+v.cancel+". Até lá!",
      "Oi! Lembrando da consulta de amanhã, "+v.slot+". Pode confirmar que recebeu? Se precisar remarcar, me avise por aqui.",
      "Oi! Te espero hoje, "+v.slot+". Acesso: "+v.channel+". Até já!",
      "Podemos reservar "+v.slot+"? Acesso: "+v.channel+". Para remarcar, "+v.cancel+". Está de acordo com essas condições?"
    ][cases[id].indexOf(v.reason)];
    case "faltas": return [
      "Oi! Nosso encontro de "+v.slot+" não aconteceu. Se quiser remarcar ou conversar sobre o combinado, me avise por aqui.",
      "Tudo bem, cancelei o horário de "+v.slot+". Posso te oferecer "+v.other+". Funciona ou prefere combinar depois?",
      "Preciso mudar nosso horário de "+v.slot+". Posso te atender em "+v.other+"? Se ficar difícil, buscamos outra opção.",
      "Oi! Como você pediu, estou avisando que abriu um horário em "+v.slot+". Quer que eu reserve?"
    ][cases[id].indexOf(v.reason)];
    case "retorno": return [
      "Como combinamos, a ideia é rever os primeiros passos em "+v.term+". Você prefere deixar o retorno agendado ou falar mais perto pelo canal "+v.channel+"?",
      "Oi! Passando no dia combinado. Como foi encaixar o primeiro passo na rotina? Se quiser entrar em detalhes, usamos "+v.channel+".",
      "Obrigado pela consulta! Vou enviar o material em "+v.term+" pelo canal "+v.channel+". Se surgir uma nova necessidade, fico à disposição."
    ][cases[id].indexOf(v.reason)];
    case "indicacao": return info+"\n"+v.area+" · "+v.place+"\nInformações e agendamento: "+link;
    case "parceria": return "Oi, "+v.partner+"! Sou "+v.name+", nutricionista. Pensei em uma conversa de 20 minutos sobre "+v.theme+". Eu mostro um exemplo de planejamento alimentar e você traz a perspectiva da sua área. Fechamos com perguntas do público. Tem 15 minutos esta semana para alinharmos o roteiro?";
    case "complemento": return "Se fizer sentido para você, podemos trabalhar com "+v.service+". São "+v.count+" sessões de "+v.duration+" minutos em "+v.term+", com "+v.support+" minutos de suporte no total. Inclui "+v.includes+". Valor total: "+money(+v.price)+". Se preferir, seguimos com o que já está combinado.";
    case "reativar":
      if (cases[id].indexOf(v.reason)>1) throw Error("Contato encerrado. Respeite a pausa e aguarde uma iniciativa da pessoa.");
      return "Oi! Aqui é "+v.name+", do consultório. "+(v.reason==="Aviso solicitado"?"Você pediu um aviso de disponibilidade. Tenho horários em "+v.availability+".":"Ficamos de conversar sobre um próximo horário.")+" Quer receber as opções? Se preferir deixar para depois, tudo bem.";
  }
}
