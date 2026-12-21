const audiences={
  emagrecimento:["Emagrecimento","quem busca emagrecimento",briefs.emagrecimento],
  rotina:["Rotina de trabalho","quem trabalha em horários apertados",briefs.rotina],
  corrida:["Corrida","quem corre",briefs.corrida],
  hipertrofia:["Musculação","quem treina força",briefs.hipertrofia],
  geral:["Organização alimentar","quem quer organizar a alimentação",briefs.geral]
};
const formats=["Carrossel","Reel","Stories","Legenda"];
const purposes=["Educar","Mostrar a consulta","Criar conexão","Convidar"];
const consultationQuestions={
  rotina:["Quer montar seu plano B para a noite?","Quer organizar os almoços dentro do seu orçamento?","Quer encaixar o almoço entre as reuniões?","Vamos pensar em marmitas para o seu trabalho?","Quer planejar as refeições com a escala na mão?"],
  emagrecimento:["Vamos olhar juntos para a sua sexta-feira?","Quer incluir os encontros de sábado no seu planejamento?","Quer conversar sobre o doce sem julgamento?","Quer sair desse ciclo de recomeços?","Vamos fazer as compras combinarem com a sua semana?"],
  corrida:["Quer planejar a manhã dos seus primeiros 10 km?","Vai viajar para correr e quer organizar a alimentação?","Sua estratégia de prova cabe no cinto?","Vamos planejar a prova com o mapa na mesa?","Quer organizar a alimentação do próximo longão?"],
  hipertrofia:["Quer avaliar se o whey faz sentido para você?","Quer variar o café da manhã nos dias de treino?","Quer discutir opções de lanche para o seu trajeto?","Quer ajustar o lanche ao seu gosto?","Vamos simplificar o jantar depois do treino?"],
  geral:["Vamos montar sua lista com base nos dias em casa?","Quer mais opções com os ingredientes que você já tem?","Quer uma lista de feira que faça sentido para sua casa?","Quer variar as marmitas com uma só base?","Quer organizar as refeições de quem mora com você?"]
};
// Keep the first five IDs intact for existing drafts and calendar entries.
const consultFrames=[
  "Na consulta, podemos ", "A proposta é olhar o seu dia e ", "Vamos usar o seu exemplo para ",
  "Com a sua rotina em mãos, dá para ", "Um dos objetivos da consulta pode ser ",
  "Na prática, a gente vai ", "Podemos aproveitar esse ponto de partida para ",
  "Quero entender o que já funciona para você e ", "O primeiro passo que proponho é ",
  "No atendimento, a ideia é "
];
const saves=["Salve para consultar na próxima oportunidade.","Envie para quem divide essa rotina com você.",
  "Guarde a ideia para a próxima semana.","Leve essa dúvida ao próximo atendimento.","Salve para rever com calma."];
for(const [topic,groups] of Object.entries(topicCatalog)){
  for(let i=0;i<10;i++) groups.forEach(([category,context,goal,prop,[question,a,b,bridge,exercise],rows],g)=>{
    const [title,demo]=rows[i];
    const n=(i+g*3)%10;
    const service=consultFrames[n]+goal+".";
    const opening=["No consultório","Na primeira consulta","Para discutir com seu nutri","Na hora de montar o plano","Na avaliação"][i%5];
    briefs[topic].push([title,title,demo,opening+" · "+title,context,demo,exercise,service,
      question,a,b,"Mostre "+prop,saves[(i+g)%5],category]);
    consultationQuestions[topic].push(bridge);
  });
}
function openingLevel(v){
  const stage=readerStages.indexOf(v.approach);
  if(stage>0)return stage;
  if(Number(v.idea)>=5 && v.intent==="Educar")return 1;
  return [2,3,1,1][purposes.indexOf(v.intent)];
}
const readerStages=["Pelo objetivo","Ainda não identificou o problema","Já procura soluções","Quer marcar a consulta"];
function material(v){
  const bank=briefs[v.topic];
  const index=Number(v.idea)%bank.length;
  const [,curiosity,solution,booking,scene,demo,trial,service,question,a,b,shot,save]=bank[index];
  const goal=purposes.indexOf(v.intent);
  const level=openingLevel(v);
  const hook=v.hook.trim()||[null,curiosity,solution,booking][level];
  const inverted=index>=5&&hook===demo;
  const setup=inverted?curiosity:scene;
  const example=inverted?scene:demo;
  const poll=question+" Me conta nos comentários. "+a+" ou "+b.toLocaleLowerCase("pt-BR")+"?";
  const bridge=consultationQuestions[v.topic][index];
  const keyword=v.keyword.trim()||"AGENDA";
  const when=v.availability.trim();
  const invite=bridge+" Atendimento "+endPhrase(v.place)+"."+(when?" Horários disponíveis em "+endPhrase(when)+".":"")+
    " Envie “"+keyword+"” pelo link da bio para consultar a agenda.";
  const cta=[save,bridge+" Pelo link da bio, eu te explico como funciona a consulta.",poll,invite][goal];
  const clinic=goal===1||goal===3||level===3;
  const middle=clinic?service:trial;
  const slides=[hook,setup,example,middle,cta];
  const caption=[hook,example,clinic?service:"",cta].filter(Boolean).join("\n\n");
  if(v.format==="Carrossel"){
    return slides.map((s,i)=>"Slide "+(i+1)+"\n"+s).join("\n\n")+"\n\nLegenda\n"+caption;
  }
  if(v.format==="Reel"){
    const beats=[[shot,hook],["Contexto",setup],[inverted?"Explique o motivo":"Mostre como fazer",example],[clinic?"Explique a consulta":"Mostre o próximo passo",middle],["Olhe para a câmera",cta]];
    let start=0;
    const script=beats.map(([cue,s],i)=>{
      const end=start+Math.max(4,Math.ceil(s.split(/\s+/).length/2.5));
      const line=start+"–"+end+" s · "+cue+"\n"+s;
      start=end;
      return line;
    });
    return script.join("\n\n")+"\n\nLegenda\n"+caption;
  }
  if(v.format==="Stories"){
    // The poll is the interaction. Don't ask for the same vote on the last frame.
    return ["1 · "+shot+"\n"+hook+"\n"+setup,"2 · Enquete\n"+question+"\n"+a+" | "+b,
      "3 · "+(inverted?"Por que funciona":"Demonstração")+"\n"+example+(goal===3?"\n"+service:""),"4 · "+(goal===3?"Link da bio":"Fechamento")+"\n"+(goal===3?invite:middle+(goal===2?"":"\n"+cta))].join("\n\n");
  }
  return slides.join("\n\n");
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
  situation:"Pergunta que seu público se faz",method:"Na primeira consulta, nós…",tone:"Como responder",approach:"Quem vai ler",
  name:"Nome profissional",crn:"Registro com região e número",place:"Modalidade e cidade",phone:"WhatsApp com DDD",
  greeting:"Mensagem de quem clicar no link",topic:"Público",intent:"Objetivo",format:"Formato",hook:"Abertura personalizada (opcional)",
  availability:"Dias ou períodos disponíveis",keyword:"Palavra para contato",monthly:"Custo mensal e remuneração (R$)",hours:"Horas disponíveis por mês",
  duration:"Minutos de consulta",extra:"Preparo e registro (min)",occupancy:"Ocupação prevista (%)",variable:"Custo por consulta (R$)",tax:"Taxas (%)",
  price:"Preço cobrado (R$)",includes:"O que está incluído",payment:"Forma de pagamento",slot:"Primeiro horário",other:"Segundo horário",
  reason:"Situação",cancel:"Combinado de remarcação",channel:"Local ou canal de acesso",term:"Prazo",service:"Serviço",partner:"Profissional ou grupo",theme:"Tema da ação",count:"Número de sessões",support:"Suporte total (min)",area:"Área de atuação"
};
const cases={
  retomada:["Ficou caro","Vou pensar","Sem resposta após o pedido","Exame enviado pelo direct","Estou comparando","Tem desconto?"],
  confirmacao:["Ao marcar","Na véspera","No dia","Pedir aceite"],
  faltas:["Não compareceu","Solicitou remarcação","Preciso remarcar","Vaga solicitada"],
  retorno:["Retorno indicado","Contato combinado","Encerramento"],
  reativar:["Retorno em aberto","Aviso solicitado","Pausa ou recusa","Sem resposta ao convite"]
};
const toolFields={
  bio:["name","crn","area","place"],link:["phone","greeting"],consulta:["monthly","hours","duration","extra","occupancy","variable","tax","includes","price"],
  fixados:["name","crn","area","place","includes"],preco:["tone","price","duration","place","method","includes","payment"],
  horarios:["slot","other","place"],retomada:["reason","payment"],confirmacao:["reason","slot","channel","cancel"],faltas:["reason","slot","other"],
  retorno:["reason","term","channel"],indicacao:["name","crn","area","place","phone"],parceria:["name","partner","theme"],
  complemento:["service","count","duration","extra","support","term","price","includes"],reativar:["reason","name","availability"]
};
const ranges={monthly:[0,10000000],hours:[1,744],duration:[1,600],extra:[0,600],occupancy:[1,100],variable:[0,100000],tax:[0,99.99],price:[0.01,1000000],support:[0,10000],count:[1,100]};
const money=value=>value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
function contactLink(phone,greeting) {
  if (/[^+()\d.\s-]/.test(phone)) return "";
  const number=phone.replace(/\D/g,"").replace(/^55(?=\d{10,11}$)/,"");
  if (!/^[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(number)) return "";
  return "https://wa.me/55"+number+"?text="+encodeURIComponent(greeting.trim());
}
function calculate(v) { return forecast(v); }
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
    case "preco": return consultationReply(v);
    case "horarios":
      if (v.slot===v.other) throw Error("Escolha duas opções diferentes.");
      return "Tenho "+v.slot+" ou "+v.other+" para atendimento "+v.place+". Alguma dessas opções funciona para você? Se precisar de outro período, me avise.";
    case "retomada": return [
      "Entendo. O que pesa mais para você, o valor total ou a forma de pagamento? Aceito "+endPhrase(v.payment)+". Se agora não couber no orçamento, tudo bem.",
      "Claro, pode pensar com calma. Ficou alguma dúvida sobre o atendimento ou prefere me chamar quando decidir?",
      "Oi! Você tinha pedido informações sobre a primeira consulta. Ficou alguma dúvida que eu possa esclarecer? Se preferir deixar para depois, encerro por aqui.",
      "Para preservar sua privacidade, vamos tratar os exames no canal de atendimento combinado. Por aqui posso te ajudar com o horário.",
      "Faz sentido comparar. Na minha consulta, você recebe "+endPhrase(v.includes)+". O que mais importa para você na hora de escolher?",
      "O valor da consulta é "+money(+v.price)+" e inclui "+endPhrase(v.includes)+". Aceito "+endPhrase(v.payment)+". Alguma dessas formas de pagamento funciona para você?"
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
