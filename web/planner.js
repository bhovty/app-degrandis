const calendarDay=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"});
const todayKey=()=>calendarDay.format(new Date());
const localDay=value=>new Date(value+"T12:00:00Z");
const dayLabel=(value,options)=>localDay(value).toLocaleDateString("pt-BR",{...options,timeZone:"UTC"});
function plusDays(value,amount) {
  const date=localDay(value);
  date.setUTCDate(date.getUTCDate()+amount);
  return date.toISOString().slice(0,10);
}
const monday=value=>plusDays(value,-((localDay(value).getUTCDay()+6)%7));
let selectedDay=todayKey();
function localKey() {
  return "agenda.v2."+(demoMode?"demo":state.account);
}
function readWorkspace() {
  const blank={events:[],stats:{},settings:{},savedInputs:{}};
  return {...blank,...JSON.parse(localStorage.getItem(localKey())||"{}")};
}
function changeWorkspace(edit) {
  const data=readWorkspace();
  edit(data);
  localStorage.setItem(localKey(),JSON.stringify(data));
}
function saveFile(blob,filename) {
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function downloadCalendar(events) {
  const clean=text=>text.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/[,;]/g,part=>"\\"+part);
  const stamp=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d+Z/,"Z");
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Agenda Cheia//Planner//PT"];
  for(const entry of events) {
    const start=new Date(entry.date+"T"+entry.time+":00-03:00");
    lines.push("BEGIN:VEVENT","UID:"+entry.id+"@agendacheia","DTSTAMP:"+stamp(new Date()),"DTSTART:"+stamp(start),
      "DTEND:"+stamp(new Date(start.valueOf()+entry.minutes*60000)),"SUMMARY:"+clean(entry.title),
      "BEGIN:VALARM","TRIGGER:-PT15M","ACTION:DISPLAY","DESCRIPTION:Lembrete","END:VALARM","END:VEVENT");
  }
  lines.push("END:VCALENDAR","");
  saveFile(new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}),"agenda-cheia.ics");
}
function makeEvent(date,time,title,minutes,task="",text="",inputs={}) {
  return {id:crypto.randomUUID(),date,time,title,minutes,task,text,inputs,finished:false};
}
function calendarBar(){
  const start=monday(selectedDay);
  return `<div class="calendar-bar">
    <button data-shift="-7" aria-label="Semana anterior">${icon("chevron-left")}</button>
    <button data-date="${todayKey()}" title="Ir para hoje">${dayLabel(start,{day:"numeric",month:"short"})} – ${dayLabel(plusDays(start,6),{day:"numeric",month:"short"})}</button>
    <button data-shift="7" aria-label="Próxima semana">${icon("chevron-right")}</button></div>`;
}
function schedule(full=false){
  const start=monday(selectedDay);
  const events=readWorkspace().events.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const days=Array.from({length:7},(_,i)=>plusDays(start,i));
  const items=events.filter(e=>e.date===selectedDay);
  const task=state.tasks.find(t=>t.id===state.today);
  const recommended=selectedDay===todayKey()&&task&&!items.some(e=>e.task===task.id);
  return `<section class="card schedule">
    <header><h2>${full?"Minha semana":"Agenda da semana"}</h2>${calendarBar()}</header>
    <div class="week">${days.map(date=>`<button data-date="${date}" aria-pressed="${selectedDay===date}" class="${events.some(e=>e.date===date&&!e.finished)?"has-event":""}"><span>${dayLabel(date,{weekday:"short"}).slice(0,3)}</span><b>${date.slice(-2)}</b></button>`).join("")}</div>
    ${recommended?`<button class="event-row" data-task="${task.id}"><i class="swatch peach">${icon("target")}</i><span><strong>${escape(task.title)}</strong><small>Sugestão para hoje · ${task.minutes} min</small></span></button>`:""}
    ${items.map(e=>`<div class="event-row"><button aria-label="${e.finished?"Reabrir":"Concluir"} compromisso" class="tick ${e.finished?"checked":""}" data-tick="${e.id}">${e.finished?icon("check"):""}</button><button class="event-title" data-entry="${e.id}"><strong>${escape(e.title)}</strong><small>${e.finished?"Concluído":e.time+" · "+e.minutes+" min"}</small></button>${e.text?`<button class="mini" data-review="${e.id}">Ver texto</button>`:""}</div>`).join("")}
    ${!items.length&&!recommended?'<p class="meta empty">Dia livre. Reserve um horário ou monte uma semana de conteúdo.</p>':""}
    <div class="foot-actions"><button class="mini" data-new>${icon("plus")} Adicionar</button>${full?'<button class="mini" data-export>Baixar semana (.ics)</button>':goButton("Ver agenda","agenda","quiet")}</div>
  </section>`;
}
function schedulePage(){
  return pageTitle("Minha agenda","Horários de Brasília · salva neste navegador",'<button class="button primary" data-new>Adicionar compromisso</button>')+
    schedule(true)+`<section class="card pad"><h2>Semana de conteúdo</h2><p class="muted">Reserve blocos de 20 minutos com o roteiro de cada publicação. Os horários ficam disponíveis para edição.</p>
    <div class="button-group"><button class="button" data-week="2">Planejar 2 posts</button><button class="button" data-week="5">Planejar 5 posts</button></div></section>`;
}
// 43 is coprime to 105. The same cadence visits every idea before wrapping.
function weeklyIdea(topic,next,amount,i){
  const week=Math.floor(localDay(next).valueOf()/604800000);
  return ((week*amount+i)*43)%briefs[topic].length;
}
function weekPlan(amount){
  const settings=readWorkspace().settings;
  const pattern=amount===2?[[1,0,0],[3,3,2]]:[[0,0,0],[1,1,1],[2,2,2],[3,0,3],[4,3,1]];
  const first=monday(selectedDay);
  const next=plusDays(first,pattern[0][0])<=todayKey()?plusDays(monday(todayKey()),7):first;
  const topic=settings.lastTopic||state.profile.topic;
  const sequence=pattern.map(([day,purpose,format],i)=>{
    const inputs={topic,format:formats[format],intent:purposes[purpose],idea:weeklyIdea(topic,next,pattern.length,i),hook:"",keyword:settings.keyword||"AGENDA",approach:"Pelo objetivo",place:settings.place||defaults("post").place};
    return makeEvent(plusDays(next,day), "10:00",inputs.format+" · "+inputs.intent,20,"post",material({...defaults("post"),...inputs}),inputs);
  });
  const existing=readWorkspace().events;
  const fresh=sequence.filter(item=>!existing.some(e=>e.date===item.date&&e.title===item.title&&e.task==="post"));
  modal("Planejar publicações",`<p>Semana de ${dayLabel(next,{day:"numeric",month:"long"})} · ${escape(audiences[topic][0])}</p>
    ${sequence.map(e=>`<details><summary>${dayLabel(e.date,{weekday:"short",day:"2-digit"})} · ${e.time} · ${e.title} · ${escape(briefs[topic][e.inputs.idea][0])}</summary><p class="pre">${escape(e.text)}</p></details>`).join("")}
    <button class="button primary" id="apply-week" ${fresh.length?"":"disabled"}>${fresh.length?"Adicionar à agenda ("+fresh.length+")":"Semana já planejada"}</button>`);
  taskContent.querySelector("#apply-week").onclick=()=>{
    changeWorkspace(data=>data.events.push(...fresh));
    selectedDay=fresh[0].date;
    dialog.close(); view="agenda"; render(true); say("Semana criada. Abra cada texto para editar.");
  };
}
function eventEditor(entry=makeEvent(selectedDay,"10:00","",30)){
  const existing=readWorkspace().events.some(e=>e.id===entry.id);
  modal(existing?"Editar compromisso":"Novo compromisso",`<form class="grid-fields" id="event-form">
    <label class="wide">Título<input name="title" required maxlength="90" value="${escape(entry.title)}" placeholder="Ex. Gravar Reel ou consulta 01"></label>
    <label>Data<input type="date" required name="date" value="${entry.date}"></label>
    <label>Horário de Brasília<input type="time" required name="time" value="${entry.time}"></label>
    <label>Duração em minutos<input type="number" name="minutes" required min="1" max="720" value="${entry.minutes}"></label>
    <p class="meta wide">Use códigos para consultas. Evite nomes e informações de saúde. Agenda salva neste navegador.</p>
    <div class="button-group wide"><button class="button primary">Salvar na agenda</button>
    ${existing?'<button type="button" class="button" id="remove-event">Excluir</button>':""}</div></form>`);
  const form=taskContent.querySelector("form");
  form.onsubmit=event=>{
    event.preventDefault();
    const values=Object.fromEntries(new FormData(form));
    if (!values.title.trim()) return form.elements.title.focus();
    const updated={...entry,...values,minutes:Number(values.minutes)};
    changeWorkspace(data=>{data.events=data.events.filter(e=>e.id!==entry.id);data.events.push(updated);});
    selectedDay=updated.date;
    dialog.close();view="agenda";render(true);say("Compromisso salvo.");
  };
  if (existing) form.querySelector("#remove-event").onclick=event=>{
    if (event.target.textContent==="Excluir") {event.target.textContent="Confirmar exclusão";return;}
    changeWorkspace(data=>{data.events=data.events.filter(e=>e.id!==entry.id);});
    dialog.close();render();
  };
}

const metrics={contacts:"Novas conversas",booked:"Primeiras marcações",present:"Comparecimentos",missed:"Faltas",cancelled:"Cancelamentos",received:"Entradas (R$)",spent:"Saídas (R$)"};
function results(){
  const key=monday(selectedDay);
  const values=readWorkspace().stats[key]||{};
  const ratio=(n,d)=>d?Math.round(n/d*100)+"%":"Sem base";
  const figures=[
    ["Conversão",ratio(values.booked,values.contacts)],
    ["Presença",ratio(values.present,values.present+values.missed)],
    ["Saldo",money((values.received||0)-(values.spent||0))]
  ];
  const insight=!values.contacts?["Crie uma publicação com um convite para conversar.","post"]:
    !values.booked?["Houve interesse. Ofereça dois horários reais para facilitar a escolha.","horarios"]:
    values.missed?["Revise a confirmação e as instruções de acesso antes de mudar a oferta.","confirmacao"]:
    ["Revise a saída da consulta e combine o próximo passo quando indicado.","retorno"];
  return pageTitle("Resultados","Use os totais da mesma semana. Os registros ficam neste navegador.",calendarBar())+
    `<div class="metrics">${figures.map(([label,value])=>`<section class="card"><p class="meta">${label}</p><h2>${value}</h2></section>`).join("")}</div>
    <form class="card grid-fields pad" id="results">
    <p class="wide">Conte as primeiras marcações que vieram das novas conversas. A presença considera só comparecimentos e faltas.</p>
    ${Object.entries(metrics).map(([key,label])=>`<label>${label}<input name="${key}" type="number" required min="0" max="99999999" step="${["received","spent"].includes(key)?".01":"1"}" value="${values[key]??0}"></label>`).join("")}
    <label>Principal origem<select name="source">${options(["Não informada","Instagram","WhatsApp","Indicação","Parceria","Outra"],values.source)}</select></label>
    <div class="wide"><button class="button primary">Calcular e salvar</button><p class="form-error" role="alert"></p></div></form>
    ${values.source?`<section class="card pad"><h2>Próximo ajuste</h2><p>${insight[0]}</p>${taskButton(toolNames[insight[1]],insight[1],"")}</section>`:""}`;
}
function handlePlanner(button){
  const d=button.dataset;
  if ("new" in d) return eventEditor();
  if (d.week) return weekPlan(+d.week);
  if (d.date||d.shift) { selectedDay=d.date||plusDays(selectedDay,+d.shift);render();return; }
  if (d.tick) {
    changeWorkspace(data=>{const item=data.events.find(e=>e.id===d.tick);if(item)item.finished=!item.finished;});
    render();return;
  }
  if (d.entry) return eventEditor(readWorkspace().events.find(e=>e.id===d.entry));
  if ("export" in d) {
    const start=monday(selectedDay);
    const week=readWorkspace().events.filter(e=>e.date>=start&&e.date<=plusDays(start,6)&&!e.finished);
    if (week.length) downloadCalendar(week); else say("Adicione um compromisso pendente nesta semana para exportar.");
  }
}
