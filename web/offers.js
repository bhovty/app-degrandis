// Work with the same paid-slot assumption as the pricing guide.
function economics(v,occupancy=+v.occupancy){
  const minutes=+v.duration + +v.extra;
  const capacity=Math.floor(v.hours*60/minutes);
  const paid=Math.floor(capacity*occupancy/100);
  const net=1-v.tax/100;
  if (![minutes,capacity,paid,net].every(Number.isFinite)||minutes<=0||paid<1||paid>capacity||net<=0) {
    throw Error("Ajuste as horas ou a ocupação para ter pelo menos uma consulta paga.");
  }
  const floor=(v.monthly/paid + +v.variable)/net;
  const unit=v.price*net-v.variable;
  const target=unit>0?Math.ceil(v.monthly/unit-1e-9):null;
  const balance=unit*paid-v.monthly;
  return {minutes,capacity,paid,net,floor,unit,target,balance};
}
// Internal sensitivity check. No discount is applied to the offer.
function priceComparison(v){
  const price=Math.round(Number(v.price)*90)/100;
  if(!price||price>=Number(v.price))return "";
  const current=economics(v),alt=economics({...v,price});
  const delta=current.balance-alt.balance;
  const goal=alt.target===null?"Esse preço não cobre o custo variável após as taxas.":
    "Para atingir a meta seriam necessárias "+alt.target+" consultas pagas."+
    (alt.target>alt.capacity?" A agenda comporta apenas "+alt.capacity+".":alt.target>alt.paid?" Isso exige mais "+(alt.target-alt.paid)+" do que a previsão.":" A previsão cobre a meta.");
  return "Simulação interna · 10% a menos no preço\nA "+money(price)+", com as mesmas "+alt.paid+" consultas pagas, a contribuição mensal cairia "+money(delta)+". "+goal;
}
function forecast(v) {
  const {minutes,capacity,paid,floor,unit,target,balance}=economics(v);
  const rows=[...new Set([40,+v.occupancy,80,100])].sort((a,b)=>a-b).map(pct=>{
    if(Math.floor(capacity*pct/100)<1)return "";
    const row=economics(v,pct);
    return pct+"% · "+row.paid+" pagas · "+money(row.floor)+" por consulta";
  }).filter(Boolean);
  const goal=target===null?"O preço não cobre o custo variável depois das taxas.":target>capacity?
    "A meta exige "+target+" consultas. Só cabem "+capacity+". Revise o preço, o custo ou as horas disponíveis.":
    "Para cobrir a meta, você precisa de "+target+" consultas pagas."+(target>paid?" Faltam "+(target-paid)+" na previsão.":"");
  return [
    "Preço de referência por consulta: "+money(floor),
    capacity+" horários possíveis no mês · "+paid+" consultas pagas previstas.\n"+minutes+" min por atendimento, com preparo e registro.",
    v.price?"Com o preço de "+money(+v.price)+"\nCada consulta contribui com "+money(unit)+" após taxas e custo variável.\n"+
      (balance<-.005?"Faltam "+money(-balance)+" para a meta mensal.":Math.abs(balance)<.005?"A previsão cobre a meta mensal.":"Sobram "+money(balance)+" além da meta mensal.")+"\n"+goal:"",
    priceComparison(v),
    "Se a ocupação mudar\n"+rows.join("\n"),
    "Conta usada\n("+money(+v.monthly)+" ÷ "+paid+" + "+money(+v.variable)+") ÷ (1 − "+v.tax+"%). Valores arredondados.",
    "Antes de apresentar o valor\nO que a pessoa leva da consulta? "+endPhrase(v.includes)+". Confira se o tempo de preparo e de suporte prometido está na conta."
  ].filter(Boolean).join("\n\n");
}
function packageNote(v,settings){
  const minutes=v.count*(+v.duration + +v.extra)+ +v.support;
  const baseline=minutes+" min de trabalho · "+money(v.price*60/minutes)+"/h brutos.";
  if(!settings.simulation)return baseline+" Simule a consulta para comparar os custos.";
  const s=settings.simulation;
  const {paid,net,minutes:slot}=economics(s);
  const estimate=(s.monthly*minutes/(paid*slot)+s.variable*v.count)/net;
  return baseline+" Referência para o serviço inteiro, com o custo por minuto e as taxas da sua simulação: "+money(estimate)+". "+(+v.price<estimate?"Abaixo da referência.":"Cobre a referência.");
}
const proposals={
  rotina:["A reunião termina tarde e o jantar fica para a última hora?", "revisamos o trajeto do trabalho até em casa e escolhemos alternativas para os dias em que você sai mais tarde", "um roteiro de jantar para os dias normais e os de hora extra"],
  corrida:["A prova começa antes do café do hotel?", "comparamos a manhã do treino com a da prova e decidimos o que testar antes da viagem", "um roteiro de horários para discutir e testar nos treinos"],
  hipertrofia:["Você sai do trabalho e vai direto para o treino?", "olhamos o intervalo entre o trabalho e a academia e avaliamos as opções que cabem nele", "um plano para os dias de treino e de descanso"],
  emagrecimento:["O que muda no seu planejamento quando chega o fim de semana?", "revisamos como são as refeições em casa e fora e escolhemos uma mudança que caiba nos dois cenários", "um plano que considera as refeições em família"],
  geral:["Você faz as compras no domingo e ainda improvisa na quarta?", "cruzamos sua lista de compras com os dias em que você realmente come em casa", "uma lista de prioridades para organizar as refeições da semana"]
};
function introTools(topic){
  const [situation,method,includes]=proposals[topic];
  return {topic,situation,method,includes};
}
const endPhrase=s=>s.trim().replace(/[.!;,]+$/,"");
function consultationReply(v) {
  const price="A primeira consulta custa "+money(+v.price)+" e dura "+v.duration+" minutos.";
  const delivery="O valor inclui "+endPhrase(v.includes)+".";
  const how=v.method?" Juntos, "+endPhrase(v.method)+".":"";
  const detail="Atendimento "+endPhrase(v.place)+". Pagamento por "+endPhrase(v.payment)+".";
  const next="Qual período costuma funcionar melhor para você?";
  if(v.tone==="Curta") return "Oi! "+price+" "+delivery+"\n\n"+detail+" "+next;
  if(v.tone==="Como funciona") return "Oi!"+(how||" Vamos começar pela sua rotina.")+" "+delivery+"\n\n"+price+" "+detail+"\n\n"+next;
  return "Oi! "+price+" "+delivery+"\n\n"+(how?how.trim()+"\n\n":"")+detail+"\n\n"+next;
}
const offerLabels=["Convite","Quanto custa?","Achei caro","Vou pensar","Estou comparando","Tem desconto?"];
function salesKit(v){
  const question=endPhrase(v.situation);
  const method=endPhrase(v.method);
  const output=endPhrase(v.includes);
  const prompt="Me envie “"+(v.keyword.trim()||"AGENDA")+"” pelo link da bio para consultar os horários.";
  return [
    ["Convite",question+(question.endsWith("?")?"":".")+"\n\nNa primeira consulta, "+method+".\n\nVocê recebe "+output+". Atendimento "+endPhrase(v.place)+".\n\n"+prompt],
    [offerLabels[1],consultationReply(v)],
    [offerLabels[2],"Entendo. O que pesa mais agora, o valor total ou a forma de pagamento? Aceito "+endPhrase(v.payment)+". Se ficou alguma dúvida sobre a entrega, posso explicar como trabalhamos na consulta."],
    [offerLabels[3],"Claro, pode pensar com calma. Ficou alguma dúvida sobre como funciona o atendimento ou você prefere me chamar quando decidir?"],
    [offerLabels[4],"Faz sentido comparar. No meu atendimento, "+method+". Você recebe "+output+". Qual ponto é mais importante para você na escolha de um profissional?"],
    [offerLabels[5],"Para essa consulta de "+v.duration+" minutos, o valor é "+money(+v.price)+", com "+output+". Aceito "+endPhrase(v.payment)+". Alguma dessas formas de pagamento funciona para você?"]
  ];
}
function offerTexts(saved){
  if(!saved?.texts)return null;
  const texts=saved.texts.slice();
  if(texts.length<offerLabels.length){
    const generated=salesKit(saved.inputs);
    texts.push(...generated.slice(texts.length).map(pair=>pair[1]));
  }
  return texts;
}
function offerStrip(){
  const kit=readWorkspace().offer;
  return `<section class="offer-strip">
    <i class="swatch peach">${icon("target")}</i><div><strong>${kit?"Minha oferta · "+escape(audiences[kit.inputs.topic][0]):"Como apresentar sua consulta?"}</strong>
    <p>${kit?"Convite, resposta de preço e conversa sobre orçamento.":"Prepare um convite e cinco respostas de WhatsApp com o que você entrega."}</p></div>
    <button class="button dark" data-offer>${kit?"Abrir oferta":"Montar oferta"}</button></section>`;
}
function openOffer(seed){
  const data=readWorkspace();
  const saved=data.offer;
  const def=defaults("post");
  const topic=data.settings.lastTopic||def.topic;
  const {duration,price,payment,place,keyword}=data.settings;
  const values={...def,...introTools(topic),duration:duration||60,price:price||"",payment:payment||"",place:place||def.place,keyword:keyword||"AGENDA",...saved?.inputs,...seed};
  const labels=offerLabels;
  const inputs=["topic","place","situation","method","includes","duration","price","payment","keyword"];
  modal("Minha oferta",`<div class="editor">
    <form id="offer-form"><div class="grid-fields">${inputs.map(k=>toolInput(k,values[k],"offer")).join("")}</div>
    <p class="meta">Ajuste o exemplo ao seu atendimento. Inclua só o que você entrega de fato.</p>
    <button class="button primary">Gerar os 6 textos</button><p role="alert" class="form-error"></p></form>
    <section class="output offer-output"><h3>Textos da consulta</h3>
      <div class="choice-row">${labels.map((s,i)=>`<button data-piece="${i}">${s}</button>`).join("")}</div>
      <textarea aria-label="Texto da oferta" rows="11" maxlength="3500"></textarea>
      <p class="meta" id="destination"></p>
      <div class="button-group"><button class="button" id="copy-offer">Copiar</button><button class="button dark" id="save-offer">Salvar oferta</button></div>
      <button class="mini" id="export-offer">${icon("download")} Baixar os 6 textos</button>
      <p role="status" class="meta"></p></section></div>`,"1 consulta · 6 textos");
  const find=s=>taskContent.querySelector(s);
  const form=find("#offer-form"),area=find(".offer-output textarea"),status=find("[role=status]");
  const tabs=[...taskContent.querySelectorAll("[data-piece]")];
  let texts=seed?null:offerTexts(saved),active=0,dirty=false;
  function select(i){
    active=i;
    area.value=texts?.[i]||"";
    area.disabled=!texts;
    area.placeholder="Confira o exemplo e preencha o preço e a forma de pagamento.";
    tabs.forEach((b,n)=>b.setAttribute("aria-pressed",n===i));
    find("#destination").textContent=i?"Mensagem privada. Revise antes de enviar.":"Convite público sem preço. Confira o link da bio.";
    for(const el of taskContent.querySelectorAll(".offer-output button"))el.disabled=!texts||dirty;
  }
  tabs.forEach((b,i)=>b.onclick=()=>select(i));
  area.oninput=()=>{texts[active]=area.value;status.textContent="Alteração ainda não salva.";};
  form.oninput=e=>{
    if(e.target.name==="topic") {
      for(const [k,v] of Object.entries(introTools(e.target.value))) form.elements[k].value=v;
    }
    dirty=true;select(active);area.disabled=true;
    status.textContent="Gere os textos para aplicar os novos dados.";
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    const error=find("[role=alert]");
    error.textContent="";
    if(inputs.some(k=>k!=="keyword"&&!fields[k].trim())) {error.textContent="Confira os campos em branco.";return;}
    Object.assign(values,fields);
    texts=salesKit(values).map(pair=>pair[1]);dirty=false;select(0);
    status.textContent="Revise os seis textos e salve a oferta.";
    if(matchMedia("(max-width:760px)").matches)find(".offer-output").scrollIntoView({block:"start"});
  };
  find("#copy-offer").onclick=async()=>{
    try{await navigator.clipboard.writeText(area.value);status.textContent="Texto copiado.";}
    catch{area.select();status.textContent="Texto selecionado. Copie para usar.";}
  };
  find("#save-offer").onclick=()=>{
    if(texts.some(s=>!s.trim())){status.textContent="Complete os seis textos antes de salvar.";return;}
    const fields=Object.fromEntries(inputs.map(k=>[k,values[k]]));
    changeWorkspace(d=>{
      d.offer={inputs:fields,texts};
      for(const k of ["price","duration","place","includes","payment","keyword","method"])d.settings[k]=values[k];
      d.settings.lastTopic=fields.topic;
    });
    render();status.textContent="Salvo neste navegador. Abra em Minha oferta para editar.";
  };
  find("#export-offer").onclick=()=>saveFile(new Blob([texts.map((t,i)=>labels[i].toUpperCase()+"\n\n"+t).join("\n\n———\n\n")],{type:"text/plain;charset=utf-8"}),"minha-oferta.txt");
  select(0);
  if(!texts&&form.matches(":valid"))form.requestSubmit();
}
