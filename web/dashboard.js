const menu=[
  ["today","layout-dashboard","Início"],["agenda","calendar-days","Minha agenda"],["plan","square-check-big","Plano de ação"],
  ["results","chart-no-axes-combined","Resultados"],["content","panels-top-left","Conteúdos"],["messages","messages-square","Mensagens"],
  ["links","link-2","Links e perfil"],["price","calculator","Oferta e preço"],["library","bookmark","Meus textos"],
  ["diagnosis","settings-2","Diagnóstico"]
];
function icon(name){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
function pageTitle(title,desc,action=""){
  return `<div class="page-head"><div><h1>${escape(title)}</h1><p class="muted">${escape(desc)}</p></div>${action}</div>`;
}
function setupNavigation(){
  nav.innerHTML=menu.map(([id,glyph,label],i)=>`${i===4?'<p class="nav-group">Ferramentas</p>':i===9?'<div class="nav-rule"></div>':""}<button data-view="${id}">${icon(glyph)}${label}</button>`).join("");
  signout.innerHTML=icon("log-out")+"Sair";
  document.querySelector("#menu").innerHTML=icon("menu");
}
function summary(){
  const total=core().length;
  const count=core().filter(task=>done(task.id)).length;
  const value=Math.round(count*100/total);
  return `<section class="card overview">
    <header><h2>Seu progresso</h2><button class="mini" data-view="progress">Ver detalhes</button></header>
    <div class="ring-group"><div class="ring"><svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="38"/><circle cx="45" cy="45" r="38" pathLength="100" stroke-dasharray="${value} 100"/></svg><b>${value}%</b></div>
    <div><strong>${count} de ${total} tarefas</strong><small>Plano de ação</small></div></div>
    ${state.stages.map(stage=>{
      const group=core().filter(task=>task.phase===stage.id);
      const n=group.filter(task=>done(task.id)).length;
      return `<div class="stage"><span>${stage.label}</span>${progressBar(n,group.length,stage.label)}<b>${n}/${group.length}</b></div>`;
    }).join("")}
  </section>`;
}
const shortcuts=[
  ["post","sparkles","peach","Criar conteúdo","Posts, Reels e Stories"],
  ["link","link-2","mint","Gerar link","WhatsApp com mensagem"],
  ["messages","messages-square","lilac","Montar resposta","Da dúvida ao retorno"],
  ["consulta","calculator","sky","Calcular preço","Custos e ocupação"]
];
function today(){
  const task=state.tasks.find(t=>t.id===(state.today||"post"));
  const content=contentIds.includes(task.id);
  const name=state.name||"Nutri";
  const title=task.id==="post"?"Crie seu próximo post":task.title;
  const description=content?"Escolha um tema e receba o texto, a chamada e a arte para publicar.":task.desc;
  const date=dateFormat.format(new Date());
  return pageTitle("Olá, "+name+"!",date[0].toUpperCase()+date.slice(1),`<button class="button dark" data-new>${icon("plus")} Novo compromisso</button>`)+
  `<section class="feature">
    <img src="${illustrations[task.phase]}" alt="">
    <div class="feature-copy">
      <div class="feature-top">${icon("target")} ${state.today?"Tarefa de hoje":"Sugestão de hoje"}<span>${icon("clock-3")}${taskMinutes(task)}</span></div>
      <h2>${escape(title)}</h2><p>${escape(description)}</p>
      ${taskButton(content?"Criar conteúdo":"Abrir tarefa",task.id)}
    </div>
  </section>
  <h2 class="section-name">Acesso rápido</h2>
  <div class="shortcuts">${shortcuts.map(([id,glyph,tone,label,desc])=>`<button ${id==="messages"?'data-view="messages"':'data-task="'+id+'"'}><i class="swatch ${tone}">${icon(glyph)}</i><strong>${label}</strong><small>${desc}</small></button>`).join("")}</div>
  ${offerStrip()}
  <div class="workspace">${schedule()}${summary()}</div>`;
}
function collection(){
  const groups={
    links:["Links e perfil","Prepare a bio, o caminho para agendar e o cartão de contato.",["bio","link","fixados","indicacao"]],
    messages:["Mensagens","Escolha a situação, revise o texto e abra a conversa no WhatsApp.",messageIds],
    content:["Conteúdos","Transforme uma ideia em carrossel, Reel, Stories ou legenda.",["post","stories","convite","fixados"]],
    price:["Oferta e preço","Simule sua meta, defina a entrega e prepare as mensagens de consulta.",["consulta","preco","complemento"]],
    library:["Meus textos","Última versão salva de cada ferramenta.",state.drafts.map(item=>item.task_id)]
  };
  const [title,desc,ids]=groups[view];
  const cards=ids.map(id=>state.tasks.find(t=>t.id===id)).filter(Boolean);
  return pageTitle(title,desc,view==="content"?'<button class="button primary" data-week="5">Planejar 5 posts</button>':"")+
    (["price","library","messages"].includes(view)?offerStrip():"")+
    (cards.length?`<div class="tools-grid">${cards.map(t=>`<button class="card tool" data-task="${t.id}"><span class="tool-photo"><img src="${illustrations[t.phase]}" alt=""></span><span><b>${toolNames[t.id]}</b><small>${escape(t.desc)}</small></span></button>`).join("")}</div>`:
    `<div class="card pad"><p>Seu primeiro texto aparece aqui quando você clicar em Salvar.</p>${taskButton("Criar conteúdo","post")}</div>`);
}
function render(focus=false) {
  const ready=!!state?.profile;
  document.body.classList.toggle("signed",ready);
  document.body.classList.remove("menu-open");
  document.querySelector("#menu").setAttribute("aria-expanded","false");
  signout.hidden=!state;
  nav.hidden=!ready;
  nav.querySelectorAll("[data-view]").forEach(btn=>{
    if (btn.dataset.view===view)btn.setAttribute("aria-current","page");
    else btn.removeAttribute("aria-current");
  });
  app.removeAttribute("aria-busy");
  const views={today,plan,progress,agenda:schedulePage,results};
  app.innerHTML=!state?login():!ready||view==="diagnosis"?diagnosis():(views[view]||collection)();
  if(focus){app.focus();window.scrollTo(0,0);}
}
document.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if(!button)return;
  if(button.id==="menu"||button.id==="veil"){
    const open=document.body.classList.toggle("menu-open");
    document.querySelector("#menu").setAttribute("aria-expanded",String(open));
    return;
  }
  if ("startDemo" in button.dataset) return startDemo(button);
  if ("close" in button.dataset) return dialog.close();
  if (!state?.profile)return;
  if(button.dataset.view){
    view=button.dataset.view;
    if(view==="today")selectedDay=todayKey();
    render(true);return;
  }
  if("offer" in button.dataset)return openOffer();
  if(button.dataset.task)return openTask(button.dataset.task);
  if(button.dataset.complete)return completeTask(button);
  if(button.dataset.review){
    const item=readWorkspace().events.find(e=>e.id===button.dataset.review);
    if(item)return openTask(item.task,item);
  }
  handlePlanner(button);
});
app.addEventListener("submit",async event=>{
  if(event.target.id!=="results")return;
  event.preventDefault();
  const form=event.target;
  const entry=Object.fromEntries(new FormData(form));
  for(const key of Object.keys(metrics))entry[key]=Number(entry[key]);
  const alert=form.querySelector("[role=alert]");
  if(entry.booked>entry.contacts){alert.textContent="As marcações desses contatos precisam caber no total de conversas.";return;}
  try{
    changeWorkspace(data=>{data.stats[monday(selectedDay)]=entry;});
    if(!done("origem"))state=await api("/api/complete","POST",{id:"origem"});
    render(true);say("Resultados da semana salvos.");
  }catch(err){alert.textContent=err.message;}
});
