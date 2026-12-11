const app=document.querySelector("#app");
const nav=document.querySelector("#nav");
const signout=document.querySelector("#signout");
const dialog=document.querySelector("#task");
const taskContent=document.querySelector("#task-content");
const notices=document.querySelector("#notice");
const authMode=document.documentElement.dataset.auth;
const demoMode=authMode==="demo" || (!authMode && new URLSearchParams(location.search).get("demo")==="1");
const emailAuth=authMode==="email";
if (demoMode) document.querySelector(".brand").href=location.pathname+location.search;
const dateFormat=new Intl.DateTimeFormat("pt-BR",{dateStyle:"full",timeZone:"America/Sao_Paulo"});
const shortDate=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",timeZone:"America/Sao_Paulo"});
const illustrations={organizar:"/perfil.jpg",atrair:"/conteudo.jpg",agendar:"/agenda.jpg",acompanhar:"/retorno.jpg"};
let state=null, view="today", draftRequest=0, toastTimer=0;

function escape(value) {
  return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
}

async function api(path,method="GET",data) {
  const options={
    method, cache:"no-store",
    ...(data?{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{})
  };
  const response=demoMode?await (await import("./demo.js")).demoFetch(path,options):await fetch(path,options);
  const payload=await response.json().catch(()=>({}));
  if (!response.ok) throw Object.assign(new Error(payload.error||"Não foi possível carregar agora."),{status:response.status});
  return payload;
}

function say(message) {
  clearTimeout(toastTimer);
  notices.textContent=message; notices.hidden=false;
  toastTimer=setTimeout(()=>{notices.hidden=true;},4300);
}

function taskMinutes(task) {
  const time=state.profile.minutes;
  return task.minutes>time ? `${Math.ceil(task.minutes/time)} blocos de até ${time} min` : `${task.minutes} min`;
}

const done = id=>state.completed.includes(id);
const core = ()=>state.tasks.filter(task=>!task.bonus);
const phase = id=>state.stages.find(stage=>stage.id===id);
const taskButton=(label,id,kind="primary")=>`<button class="button ${kind}" type="button" data-task="${escape(id)}">${escape(label)}</button>`;
const goButton=(label,screen,kind="")=>`<button class="button ${kind}" type="button" data-view="${screen}">${escape(label)}</button>`;
const progressBar=(count,total,label)=>`<progress value="${count}" max="${total}" aria-label="${escape(label)}"></progress>`;

function row(task) {
  const completed=done(task.id);
  return `<li><span class="marker ${completed?"done":""}" aria-hidden="true">${completed?"✓":"·"}</span>
    <button class="row-btn row-name" data-task="${task.id}" type="button">${escape(task.title)}</button>
    <span class="meta row-time">${completed?"Concluída":task.id===state.today?"Hoje":escape(taskMinutes(task))}</span></li>`;
}

function hero(content) {
  return `<section class="hero">
    <div class="hero-text">
      <p class="eyebrow">${escape(content.kicker)}</p><h1>${escape(content.title)}</h1>
      <p>${escape(content.desc)}</p>${content.action}
    </div>
    <div class="hero-media"><img src="${content.photo}" alt="" fetchpriority="high"></div>
  </section>`;
}

function login() {
  if (demoMode) return hero({kicker:"Demonstração",title:"Abra seu plano de ação",
    desc:"Teste as tarefas e os rascunhos. Seus dados ficam neste navegador.",
    action:'<button class="button primary" type="button" data-start-demo>Abrir demonstração</button>',photo:illustrations.organizar});
  if (emailAuth) return `<section class="diagnosis">
    <div class="diagnosis-intro">
      <img src="/perfil.jpg" alt=""><p class="eyebrow">Acelerador Agenda Cheia</p>
      <h1>Entre para abrir seu plano</h1>
      <p>Veja sua tarefa de hoje e continue de onde parou.</p>
    </div>
    <form class="card" id="login-form" method="post" action="/api/auth-login">
      <div class="field"><label for="email">E-mail</label><input id="email" type="email" name="email" autocomplete="username" maxlength="254" required></div>
      <div class="field"><label for="password">Senha</label><input id="password" type="password" name="password" autocomplete="current-password" maxlength="1024" required></div>
      <p class="form-error" role="alert" hidden></p>
      <div><button class="button primary" type="submit">Entrar</button></div>
    </form>
  </section>`;
  return hero({kicker:"Seu plano de execução",title:"A primeira tarefa começa aqui",
    desc:"Entre para abrir seu diagnóstico, concluir tarefas e salvar os rascunhos da sua semana.",
    action:'<a class="button primary" href="/signin-with-chatgpt?return_to=%2F" target="_top">Entrar com ChatGPT</a>',photo:illustrations.organizar});
}

const fields=[
  ["stage","Em que momento você está?",[["planeja","Estou preparando meu consultório"],["iniciando","Estou recebendo meus primeiros contatos"],["atende","Já atendo e quero organizar minha rotina"]]],
  ["topic","Qual público mais se aproxima do seu?",[["corrida","Quem está começando a correr"],["rotina","Adultos com rotina de trabalho corrida"],["hipertrofia","Pessoas que treinam força"],["geral","Outro público"]]],
  ["mode","Qual modalidade você oferece?",[["presencial","Presencial"],["online","On-line"],["ambos","Presencial e on-line"]]],
  ["minutes","Quanto tempo você consegue reservar por dia?",[["10","10 minutos"],["15","15 minutos"],["25","25 minutos"]]],
  ["goal","Onde você mais precisa de ajuda agora?",[["perfil","Deixar o perfil pronto para agendar"],["conteudo","Criar conteúdo e trazer conversas"],["conversao","Transformar conversas em consultas"],["faltas","Organizar confirmações e reduzir faltas"]]],
];

function diagnosis() {
  const profile=state.profile;
  return `<section class="diagnosis">
    <div class="diagnosis-intro">
      <img src="/perfil.jpg" alt=""><p class="eyebrow">Diagnóstico</p>
      <h1>Por onde vale começar?</h1><p>Cinco respostas para escolher sua primeira tarefa e encaixar o plano na sua rotina.</p>
    </div>
    <form class="card" id="diagnosis-form">
      ${fields.map(([id,label,options])=>`<div class="field"><label for="field-${id}">${label}</label>
        <select id="field-${id}" name="${id}" required><option value="" disabled ${profile?"":"selected"}>Selecione uma opção</option>
        ${options.map(([value,text])=>`<option value="${value}" ${String(profile?.[id])===value?"selected":""}>${text}</option>`).join("")}</select></div>`).join("")}
      <p class="form-error" role="alert" hidden></p>
      <div class="button-group"><button class="button primary" type="submit">${profile?"Atualizar meu plano":"Ver minha primeira tarefa"}</button>
        ${profile?goButton("Cancelar","today","quiet"):""}</div>
    </form>
  </section>`;
}

function today() {
  const task=state.tasks.find(item=>item.id===state.today);
  const count=core().filter(item=>done(item.id)).length;
  const current=task?phase(task.phase):state.stages.at(-1);
  const group=core().filter(item=>item.phase===current.id);
  const finished=group.filter(item=>done(item.id)).length;
  const displayName=state.name?`Olá, ${escape(state.name)}`:"Sua rotina";
  const card=task?hero({kicker:`Tarefa de hoje · ${taskMinutes(task)}`,title:task.title,
    desc:task.desc,action:taskButton("Abrir tarefa",task.id),photo:illustrations[task.phase]}):
    hero({kicker:"Trilha principal concluída",title:"Seu plano está em prática",desc:"Revise o que ficou pronto e escolha um bônus que faça sentido para sua agenda.",
      action:goButton("Ver meu plano","plan","primary"),photo:illustrations.acompanhar});
  return `<div class="above"><p class="eyebrow">${displayName}</p><p class="meta">${dateFormat.format(new Date())}</p></div>
    ${card}
    <div class="workspace">
      <section class="card"><header><h2>${current.label}</h2><span class="meta">${finished} de ${group.length} concluídas</span></header>
        ${progressBar(finished,group.length,"Progresso desta etapa")}
        <ul class="list">${group.map(row).join("")}</ul>
      </section>
      <section class="card progress-summary"><header><h2>Seu progresso</h2><span class="meta">${count} de ${core().length} concluídas</span></header>
        ${progressBar(count,core().length,"Progresso da trilha principal")}
        ${goButton("Ver progresso","progress","quiet")}
        <div class="coach"><img src="/fabricio.jpg" alt=""><div><strong>Fabrício Degrandis</strong><div class="meta">Método Agenda Cheia para Nutris</div></div></div>
      </section>
    </div>`;
}

function plan() {
  const byPhase=state.stages.map((stage,index)=>{
    const group=core().filter(task=>task.phase===stage.id);
    const count=group.filter(task=>done(task.id)).length;
    return `<section class="card plan-card">
      <div class="plan-cover"><img src="${illustrations[stage.id]}" loading="lazy" alt=""><div>
      <p class="eyebrow">Semana ${index+1} · ${count}/${group.length} tarefas</p><h2>${stage.label}</h2></div></div>
      <div class="plan-list"><p class="meta">${stage.subtitle}</p><ul class="list">${group.map(row).join("")}</ul></div></section>`;
  });
  const bonus=state.tasks.filter(task=>task.bonus);
  return `<div class="page-head"><div><p class="eyebrow">Agenda Cheia</p><h1>Meu plano</h1>
      <p class="muted">Quatro etapas para organizar o caminho da primeira conversa ao acompanhamento.</p></div>
      ${goButton("Editar diagnóstico","diagnosis")}</div>
    <div class="plan-grid">${byPhase.join("")}</div>
    <section class="card bonus"><h2>Bônus para aplicar quando fizer sentido</h2><ul class="list">${bonus.map(row).join("")}</ul></section>`;
}

function progress() {
  const count=core().filter(task=>done(task.id)).length;
  const recent=state.history.slice().reverse().filter(item=>state.tasks.some(task=>task.id===item.task_id)).slice(0,10);
  return `<div class="page-head"><div><p class="eyebrow">Execução</p><h1>Progresso</h1>
    <p class="muted">${count} de ${core().length} tarefas da trilha principal concluídas.</p></div>
    ${goButton("Voltar para Hoje","today","primary")}</div>
    ${state.stages.map(stage=>{
      const group=core().filter(task=>task.phase===stage.id);
      const finished=group.filter(task=>done(task.id)).length;
      return `<section class="card bar-card"><header><h2>${stage.label}</h2><span class="meta">${finished} de ${group.length}</span></header>
        ${progressBar(finished,group.length,"Progresso em "+stage.label)}<p class="meta">${stage.subtitle}</p></section>`;
    }).join("")}
    <section class="card history-card"><h2>Concluídas recentemente</h2>
      ${recent.length?`<ul class="history">${recent.map(item=>{
        const stamp=item.completed_at;
        const time=new Date(stamp.includes("T")?stamp:stamp.replace(" ","T")+"Z");
        return `<li><strong>${escape(state.tasks.find(task=>task.id===item.task_id).title)}</strong>
          <time class="meta" datetime="${time.toISOString()}">${shortDate.format(time)}</time></li>`;
      }).join("")}</ul>`:"<p class='muted'>O histórico aparece depois que você concluir a primeira tarefa.</p>"}
    </section>`;
}

function render(focus=false) {
  signout.hidden=!state;
  nav.hidden=!state?.profile;
  nav.querySelectorAll("[data-view]").forEach(btn=>{
    if (btn.dataset.view===view) btn.setAttribute("aria-current","page");
    else btn.removeAttribute("aria-current");
  });
  app.removeAttribute("aria-busy");
  app.innerHTML=!state?login():!state.profile||view==="diagnosis"?diagnosis():view==="plan"?plan():view==="progress"?progress():today();
  if (focus) app.focus();
}

function draftLabel(source) {
  return source?"Seu rascunho salvo.":"Modelo do guia pronto para editar.";
}

async function openTask(id) {
  const task=state.tasks.find(item=>item.id===id);
  if (!task) return;
  const loadingId=++draftRequest;
  const wasDone=done(id);
  taskContent.innerHTML=`<article class="dialog-inner">
    <div class="dialog-head"><div><p class="eyebrow">${escape(taskMinutes(task))}</p><h2 id="task-title">${escape(task.title)}</h2></div>
      <button type="button" class="button quiet" data-close autofocus>Fechar</button></div>
    <ol class="checklist">${task.steps.map(step=>`<li>${escape(step)}</li>`).join("")}</ol>
    <section class="draft-block">
      <h3><label for="draft">Seu rascunho</label></h3>
      <textarea id="draft" rows="6" maxlength="5000" placeholder="Carregando o modelo…" disabled></textarea>
      <div class="button-group draft-actions">
        <button class="button" data-template type="button" disabled>Restaurar modelo</button>
        <button class="button" data-copy type="button" disabled>Copiar rascunho</button>
        <button class="button" data-save type="button" disabled>Salvar rascunho</button>
      </div>
      <p class="meta inline-status" role="status">Carregando…</p>
    </section>
    <div class="dialog-end">${wasDone?'<span class="meta">Tarefa concluída</span>':`<button class="button primary" type="button" data-complete="${task.id}">Marcar como concluída</button>`}</div>
  </article>`;
  if (!dialog.open) dialog.showModal();
  const area=taskContent.querySelector("#draft");
  const status=taskContent.querySelector("[role=status]");
  try {
    const data=await api("/api/draft?id="+encodeURIComponent(id));
    if (loadingId!==draftRequest || !dialog.open) return;
    area.value=data.draft?.text||data.template;
    area.disabled=false;
    status.textContent=draftLabel(data.draft?.source);
    const activate=(selector,fn)=>{
      const button=taskContent.querySelector(selector);
      if (!button) return;
      button.disabled=false;
      button.addEventListener("click",fn);
    };
    activate("[data-template]",()=>{area.value=data.template;status.textContent=draftLabel();area.focus();});
    activate("[data-copy]",async()=>{
      try { await navigator.clipboard.writeText(area.value); status.textContent="Rascunho copiado."; }
      catch { area.focus(); area.select(); status.textContent="Texto selecionado para copiar."; }
    });
    activate("[data-save]",async event=>{
      const button=event.currentTarget;
      button.disabled=true;
      try { await api("/api/draft","PUT",{id,text:area.value}); status.textContent="Rascunho salvo."; }
      catch (err) { status.textContent=err.message; }
      finally { button.disabled=false; }
    });
  } catch(err) { status.textContent=err.message; }
}

document.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if (!button) return;
  if (Object.hasOwn(button.dataset,"startDemo")) startDemo(button);
  if (button.dataset.view && state?.profile) {
    view=button.dataset.view; render(true);
  }
  if (button.dataset.task && state?.profile) openTask(button.dataset.task);
  if (Object.hasOwn(button.dataset,"close")) dialog.close();
  if (button.dataset.complete) completeTask(button);
});

async function startDemo(button) {
  button.disabled=true;
  try { await api("/api/auth-login","POST"); await start(); }
  catch(err) { button.disabled=false; say(err.message); }
}

async function completeTask(button) {
  button.disabled=true;
  try {
    state=await api("/api/complete","POST",{id:button.dataset.complete});
    dialog.close(); view="today"; render(true); say("Tarefa concluída. Seu progresso foi atualizado.");
  } catch(err) { button.disabled=false; say(err.message); }
}

app.addEventListener("submit",async event=>{
  const form=event.target;
  if (!["login-form","diagnosis-form"].includes(form.id)) return;
  event.preventDefault();
  const button=form.querySelector("[type=submit]");
  const status=form.querySelector("[role=alert]");
  const entry=Object.fromEntries(new FormData(form));
  button.disabled=true; status.hidden=true;
  try {
    if (form.id==="login-form") {
      await api("/api/auth-login","POST",entry);
      await start();
    } else {
      entry.minutes=Number(entry.minutes);
      state=await api("/api/profile","PUT",entry); view="today"; render(true); say("Seu plano foi atualizado.");
    }
  } catch(err) { status.textContent=err.message; status.hidden=false; button.disabled=false; }
});

if (emailAuth || demoMode) {
  signout.href="/api/auth-logout";
  signout.removeAttribute("target");
  signout.addEventListener("click",async event=>{
    event.preventDefault();
    try {
      await api("/api/auth-logout","POST");
      location.replace(demoMode?location.pathname+location.search:"/");
    }
    catch(err) { say(err.message); }
  });
}

async function start() {
  try { state=await api("/api/state"); render(); }
  catch(err) {
    if (err.status===401) { render(); return; }
    app.removeAttribute("aria-busy");
    app.innerHTML=`<section class="card"><h1>Não foi possível abrir seu plano</h1><p class="muted">${escape(err.message)}</p><a class="button" href="/">Tentar novamente</a></section>`;
  }
}
start();
