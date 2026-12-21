function defaults(id) {
  const profile=state.profile;
  return {tone:"Direta",method:"",approach:"Pelo objetivo",name:"",crn:"",area:audiences[profile.topic][0],place:{online:"on-line",presencial:"presencial",ambos:"presencial e on-line"}[profile.mode],
    topic:profile.topic,format:id==="stories"?"Stories":id==="convite"?"Legenda":"Carrossel",
    intent:id==="convite"?"Convidar":"Educar",idea:contentIds.includes(id)?5:0,hook:"",keyword:"AGENDA",availability:"",
    phone:"",greeting:"Olá! Quero saber como funciona a primeira consulta e quais horários estão disponíveis.",
    price:"",monthly:"",hours:"",duration:60,extra:30,occupancy:60,variable:0,tax:0,includes:proposals[profile.topic][2],
    payment:"",slot:"",other:"",cancel:"me avise por aqui para combinarmos outra data",channel:profile.mode==="online"?"on-line":"",term:"",
    reason:cases[id]?.[0],service:"Acompanhamento",count:3,support:20,partner:"",theme:"como organizar a alimentação em uma semana corrida"};
}
const options=(items,value)=>items.map(item=>`<option ${value===item?"selected":""}>${escape(item)}</option>`).join("");
function findIdeas(topic,query){
  const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const words=normalize(query).trim().split(/\s+/);
  return briefs[topic].flatMap((row,i)=>{
    const category=row[13]||"Seleção inicial";
    const text=normalize([category,row[0],row[1],row[5]].join(" "));
    return words.every(w=>text.includes(w))?[{i,category,title:row[0]}]:[];
  });
}
function toolInput(key,value,id,topic) {
  if(key==="idea"){
    return `<label class="wide">Buscar pauta<input type="search" id="topic-search" placeholder="Digite um assunto ou ingrediente" autocomplete="off"></label>
      <label class="wide"><span id="topic-count" aria-live="polite"></span><select name="idea" required></select></label>`;
  }
  const choices={tone:["Direta","Curta","Como funciona"],approach:readerStages,intent:purposes,format:formats,reason:cases[id]};
  const optional=["availability","hook","keyword",...(id==="preco"?["method"]:[])].includes(key)||(id==="consulta"&&key==="price");
  const common=`name="${key}" ${optional?"":"required"}`;
  let control;
  if (key==="topic") {
    control=`<select ${common}>${Object.entries(audiences).map(([k,[label]])=>`<option value="${k}" ${k===value?"selected":""}>${label}</option>`).join("")}</select>`;
  } else if (["situation","method"].includes(key)||(id==="offer"&&key==="includes")) {
    control=`<textarea ${common} maxlength="180" rows="${key==="method"?3:2}">${escape(value)}</textarea>`;
  } else if (choices[key]) {
    control=`<select ${common}>${options(choices[key],value)}</select>`;
  } else {
    const type=ranges[key]?`type="number" min="${ranges[key][0]}" max="${ranges[key][1]}" step="${["monthly","price","tax","variable","hours"].includes(key)?"0.01":1}"`:key==="phone"?'type="tel"':'type="text"';
    const hint={phone:"(11) 99999-9999",crn:"CRN-0 00000",slot:"Quarta, 15/04 às 9h",other:"Sexta, 17/04 às 14h",monthly:"3600",hours:"60",term:"4 semanas",payment:"Pix ou cartão",availability:"terças à tarde",hook:"Use uma pergunta do seu público"};
    control=`<input ${common} ${type} maxlength="180" value="${escape(value)}" placeholder="${hint[key]||""}">`;
  }
  return `<label class="${["hook","greeting","includes","cancel","theme","situation","method"].includes(key)?"wide":""}">${inputLabels[key]}${control}</label>`;
}
function modal(title,body,kicker="") {
  draftRequest++;
  taskContent.innerHTML=`<article class="dialog-inner"><div class="dialog-head"><div>${kicker?`<p class="eyebrow">${escape(kicker)}</p>`:""}<h2 id="task-title">${escape(title)}</h2></div><button type="button" aria-label="Fechar" class="close" data-close autofocus>${icon("x")}</button></div>${body}</article>`;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function fieldsFor(id,v) {
  if(contentIds.includes(id)) return ["topic","format","idea","intent","approach","hook",...(v.intent==="Convidar"?["place","keyword","availability"]:[])];
  if(id==="faltas"&&![1,2].includes(cases[id].indexOf(v.reason)))return ["reason","slot"];
  if(id==="confirmacao"&&v.reason==="Na véspera") return ["reason","slot"];
  if(id==="confirmacao"&&v.reason==="No dia")return ["reason","slot","channel"];
  if(id==="retomada"&&v.reason==="Estou comparando")return ["reason","includes"];
  if(id==="retomada"&&v.reason==="Tem desconto?")return ["reason","price","includes","payment"];
  if(id==="retomada"&&v.reason!=="Ficou caro")return ["reason"];
  if(id==="reativar"&&v.reason!=="Aviso solicitado")return ["reason","name"];
  return toolFields[id];
}
function remember(id,v) {
  const shared=["name","crn","phone","greeting","place","area","price","payment","includes","duration","extra","cancel","monthly","variable","tax","hours","occupancy"];
  changeWorkspace(data=>{
    for(const key of shared){
      if(fieldsFor(id,v).includes(key)&&id!=="complemento"&&v[key]!=="")data.settings[key]=v[key];
    }
    if (id==="consulta")data.settings.simulation=Object.fromEntries(toolFields.consulta.map(k=>[k,v[k]]));
    if (contentIds.includes(id)) data.settings.lastTopic=v.topic;
  });
}
async function openTask(id,snapshot=null) {
  const task=state.tasks.find(item=>item.id===id);
  if (!task) return;
  if (id==="origem") {dialog.close(); view="results";render(true);return;}
  const content=contentIds.includes(id);
  const {settings,savedInputs}=readWorkspace();
  const {simulation,...stored}=settings;
  const values={...defaults(id),...stored};
  if (content&&settings.lastTopic) values.topic=settings.lastTopic;
  if(id==="preco"&&!values.method)values.method=proposals[settings.lastTopic||values.topic][1];
  if (id==="complemento") {values.price="";values.includes="consultas e acompanhamento pelo canal combinado";}
  Object.assign(values,snapshot?.inputs||savedInputs[id]||{});
  function currentInputs() {
    return Object.fromEntries([...fieldsFor(id,values),"idea"].map(key=>[key,values[key]]));
  }
  const linkTool=id==="link";
  const action=content?"Gerar conteúdo":linkTool?"Gerar link":id==="consulta"?"Calcular preço":messageIds.includes(id)?"Gerar mensagem":"Gerar texto";
  modal(toolNames[id],`<div class="editor">
    <div>
      <form id="builder">
        <div class="grid-fields" id="parameters"></div>
        <div class="button-group"><button class="button primary" type="submit">${icon(content?"sparkles":linkTool?"link-2":"pen-line")}${action}</button>
        ${content?'<button class="button" type="button" id="another">Outra ideia</button><button type="button" class="mini" id="alternate-hook">Trocar abertura</button>':""}</div>
        <p class="form-error" role="alert"></p>
      </form>
      <details><summary>Passo a passo</summary><ol class="checklist">${task.steps.map(s=>"<li>"+escape(s)+"</li>").join("")}</ol></details>
    </div>
    <section class="output">
      ${id==="consulta"?'<div id="price-summary" hidden></div>':""}
      <h3><label for="draft">${linkTool?"Seu link":id==="consulta"?"Sua simulação":"Texto editável"}</label></h3>
      <textarea id="draft" rows="${linkTool?4:11}" maxlength="5000" ${linkTool?"readonly":""} placeholder="Preencha os campos para gerar." disabled></textarea>
      <p class="meta" id="info"></p>
      <div class="button-group">
        <button class="button" data-copy>${icon("clipboard-copy")}Copiar</button>
        <button class="button" data-save>${icon("bookmark")}Salvar</button>
        ${linkTool?'<a class="button" target="_blank" rel="noopener noreferrer" id="test-link" hidden>Testar link</a>':'<button class="button" data-schedule>Na agenda</button>'}
        ${messageIds.includes(id)?'<a class="button" target="_blank" rel="noopener noreferrer" id="share">WhatsApp</a>':""}
      </div>
      ${id==="consulta"?'<button class="button primary" id="use-price" hidden>Montar oferta com este preço</button>':""}
      ${content?`<div class="art"><select aria-label="Arte para baixar" id="art-index"></select><button class="button" id="art-open">Ver arte</button><button class="button" id="art-download">${icon("download")}Baixar</button></div>
        <details class="customize"><summary>Personalizar capa</summary>
        <label>Assinatura<input maxlength="65" id="signature" value="${escape(settings.name||"")}" placeholder="Seu nome e CRN"></label>
        <label>Fundo<select id="cover"><option value="atrair">Estúdio</option><option value="agendar">Agenda</option><option value="acompanhar">Consultório</option><option value="plain">Azul-marinho</option></select></label></details>
        <div id="art-preview" hidden></div>`:""}
      <p class="meta inline-status" role="status"></p>
    </section>
    </div>
    <div class="dialog-end">${done(id)?'<span class="meta">Tarefa concluída</span>':`<button class="button dark" data-complete="${id}">Concluir tarefa</button>`}</div>`,taskMinutes(task));
  const version=draftRequest;
  const find=selector=>taskContent.querySelector(selector);
  const form=find("#builder");
  const area=find("#draft");
  const info=find("#info");
  const status=find("[role=status]");
  const warning=find("[role=alert]");
  let lastInputs=currentInputs();
  let lastText=snapshot?.text||"";
  const complete=find("[data-complete]");
  if(complete)complete.disabled=true;
  let query="",matches=[];
  function filterIdeas(){
    const select=form.elements.idea;
    matches=findIdeas(values.topic,query);
    const groups=new Map();
    for(const {i,title,category} of matches){
      if(!groups.has(category))groups.set(category,[]);
      groups.get(category).push(`<option value="${i}">${escape(title)}</option>`);
    }
    const empty=!matches.length;
    find("#topic-count").textContent=empty?"Nenhuma pauta encontrada. Tente outra palavra.":matches.length===1?"1 pauta encontrada":matches.length+" pautas";
    select.innerHTML=empty?'<option value="">Sem resultados</option>':[...groups].map(([name,items])=>`<optgroup label="${escape(name)}">${items.join("")}</optgroup>`).join("");
    find("#another").disabled=matches.length<2;
    find("#alternate-hook").disabled=form.querySelector("[type=submit]").disabled=empty;
    if(empty)return;
    if(!matches.some(m=>m.i===Number(values.idea))){
      values.idea=matches[0].i;
      values.hook=form.elements.hook.value="";
      status.textContent="Clique em Gerar conteúdo para atualizar.";
    }
    select.value=String(values.idea);
  }
  function showInputs(){
    find("#parameters").innerHTML=fieldsFor(id,values).map(key=>toolInput(key,values[key],id,values.topic)).join("");
    if(content){find("#topic-search").value=query;filterIdeas();}
  }
  showInputs();
  function sync(){
    const empty=!area.value.trim();
    const safeLink=/^https:\/\/wa\.me\/55\d{10,11}\?text=/.test(area.value);
    for (const button of taskContent.querySelectorAll(".output button")) button.disabled=empty;
    if(linkTool){
      find("#test-link").hidden=!safeLink;
      if(safeLink) find("#test-link").href=area.value;
    }
    if (find("#share")) {
      find("#share").hidden=empty;
      find("#share").href="https://wa.me/?text="+encodeURIComponent(area.value);
    }
    if (content) {
      const cards=artPages(area.value);
      find("#art-preview").hidden=true;
      find("#art-open").textContent="Ver arte";
      find("#art-index").innerHTML=cards.map((_,i)=>`<option value="${i}">Arte ${i+1} de ${cards.length}</option>`).join("");
    }
    if(id==="bio") info.textContent=area.value.length+" / 150 caracteres"+(area.value.length>150?" · Encurte a bio antes de publicar.":"");
  }
  function showPrice(v){
    const {paid,floor,balance}=economics(v);
    const summary=find("#price-summary");
    const price=v.price||Math.ceil(floor*100-1e-8)/100;
    summary.hidden=false;
    summary.innerHTML=`<small>Referência por consulta</small><strong>${money(floor)}</strong><span>${paid} consultas pagas${v.price?" · "+(balance<-.005?"Faltam ":"Saldo ")+money(Math.abs(balance)):""}</span>`;
    const next=find("#use-price");
    next.hidden=!(price>0);
    next.textContent="Montar oferta por "+money(+price);
    next.onclick=()=>openOffer({price,duration:v.duration,includes:v.includes});
  }
  function generate(persist){
    warning.textContent="";
    try {
      area.value=compose(id,values);
      lastInputs=currentInputs();
      status.textContent="";
      if (id==="complemento") {
        info.textContent="Uso interno · "+packageNote(values,settings);
      }
      if (id==="consulta")showPrice(lastInputs);
      if (persist) remember(id,values);
    } catch (err) {
      if (persist) warning.textContent=err.message;
      if (id==="reativar"||linkTool) area.value="";
    }
    sync();
  }
  area.oninput=()=>{sync();status.textContent="Alterações ainda não salvas.";};
  const controls=form.querySelectorAll("button,input,select,textarea");
  controls.forEach(control=>control.disabled=true);
  sync();
  try {
    const data=await api("/api/draft?id="+encodeURIComponent(id));
    if (version!==draftRequest||!dialog.open) return;
    area.disabled=false;
    controls.forEach(control=>control.disabled=false);
    if (snapshot||data.draft) {
      area.value=snapshot?.text??data.draft.text;
      lastText=area.value;
      if(id==="consulta"&&form.matches(":valid"))showPrice(lastInputs);
      if(id==="complemento"&&form.matches(":valid"))info.textContent="Uso interno · "+packageNote(values,settings);
      status.textContent=snapshot?"Texto da agenda.":"Última versão salva.";
    } else if (form.matches(":valid")) generate(false);
    sync();
  } catch(err) {
    if (version!==draftRequest||!dialog.open)return;
    status.textContent=err.message;area.disabled=false;
    controls.forEach(control=>control.disabled=false);
  }
  if(complete)complete.disabled=false;
  form.oninput=event=>{
    if(event.target.id==="topic-search"){
      query=event.target.value;
      filterIdeas();
      return;
    }
    Object.assign(values,Object.fromEntries(new FormData(form)));
    if(content&&["intent","approach"].includes(event.target.name)&&briefs[values.topic][Number(values.idea)].slice(1,4).includes(values.hook)){
      values.hook=""; form.elements.hook.value="";
    }
    if (["intent","reason"].includes(event.target.name)) showInputs();
    if (id==="consulta"){find("#price-summary").hidden=true;find("#use-price").hidden=true;}
    if (["consulta","complemento","preco","retomada","reativar"].includes(id)||linkTool) {area.value="";info.textContent="";sync();}
    if(content&&["topic","idea"].includes(event.target.name)){
      if(event.target.name==="topic"){query="";values.idea=5;}
      values.hook="";
      showInputs();
    }
    status.textContent="Clique em “"+action+"” para atualizar.";
  };
  form.onsubmit=event=>{
    event.preventDefault();
    Object.assign(values,Object.fromEntries(new FormData(form)));
    if(fieldsFor(id,values).some(k=>form.elements[k].required&&!String(values[k]).trim())){warning.textContent="Preencha os campos obrigatórios.";return;}
    generate(true);
  };
  if(content) {
    find("#alternate-hook").onclick=()=>{
      const openings=briefs[values.topic][Number(values.idea)].slice(1,4);
      const active=values.hook.trim()||openings[openingLevel(values)-1];
      values.hook=openings[(openings.indexOf(active)+1)%openings.length];
      showInputs();form.requestSubmit();
    };
    find("#another").onclick=()=>{
      const index=matches.findIndex(m=>m.i===Number(values.idea));
      values.idea=matches[(index+1)%matches.length].i;
      values.hook=""; showInputs();form.requestSubmit();
    };
    const preview=find("#art-preview");
    const artOpen=find("#art-open");
    const artIndex=find("#art-index");
    async function draw(save){
      try {
        const index=+artIndex.value;
        const canvas=await renderArt(artPages(area.value),index,find("#signature").value,find("#cover").value);
        if(save){
          const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
          saveFile(blob,"publicacao-"+(index+1)+".png");
        } else {
          preview.replaceChildren(canvas);
          preview.hidden=false;
          artOpen.textContent="Ocultar";
          preview.scrollIntoView({block:"nearest"});
        }
        status.textContent="";
      } catch(err){status.textContent=err.message;}
    }
    artOpen.onclick=()=>{
      if(preview.hidden)return draw(false);
      preview.hidden=true;
      artOpen.textContent="Ver arte";
    };
    artIndex.onchange=()=>{if(!preview.hidden)draw(false);};
    find("#cover").onchange=artIndex.onchange;
    find("#signature").onchange=artIndex.onchange;
    find("#art-download").onclick=()=>draw(true);
  }
  find("[data-copy]").onclick=async()=>{
    try {await navigator.clipboard.writeText(area.value);status.textContent="Copiado.";}
    catch {area.focus();area.select();status.textContent="Texto selecionado. Copie para usar.";}
  };
  const saveButton=find("[data-save]");
  async function saveDraft(){
    const button=saveButton;
    button.disabled=true;
    if(complete)complete.disabled=true;
    const text=area.value.trim();
    const inputs=lastInputs;
    try {
      await api("/api/draft","PUT",{id,text});
      lastText=text;
      changeWorkspace(data=>{
        data.savedInputs[id]=inputs;
        if(snapshot){
          const item=data.events.find(e=>e.id===snapshot.id);
          if(item){item.text=text;item.inputs=inputs;}
        }
      });
      if(!state.drafts.some(d=>d.task_id===id))state.drafts.push({task_id:id,source:"edited"});
      status.textContent="Salvo em Meus textos.";
      if(view==="library")render();
    } catch(err){status.textContent=err.message;}
    finally {button.disabled=false;if(complete)complete.disabled=false;}
  };
  saveButton.onclick=saveDraft;
  if(!linkTool)find("[data-schedule]").onclick=()=>eventEditor(makeEvent(selectedDay,"10:00",content?lastInputs.format+" · "+lastInputs.intent:toolNames[id],task.minutes,id,area.value,lastInputs));
  if(complete)complete.onclick=async event=>{
    event.stopPropagation();
    complete.disabled=true;
    if(area.value.trim() && area.value!==lastText){
      await saveDraft();
      if(area.value.trim()!==lastText||version!==draftRequest||!dialog.open){complete.disabled=false;return;}
    }
    await completeTask(complete);
  };
}
function artPages(text){
  if(/^0–\d+ s ·/.test(text))return [text.split("\n")[1]||text];
  const parts=text.split(/\n\nLegenda\n/)[0].split(/\n\n(?=Slide \d+\n|\d+ · )/);
  return parts.map(part=>part.replace(/^Slide \d+\n/,"").replace(/^\d+ · [^\n]+\n/,"").trim()).filter(Boolean);
}
async function renderArt(cards,index,author,cover){
  const canvas=document.createElement("canvas");
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext("2d");
  await document.fonts.ready;
  const dark=index%2===0;
  ctx.fillStyle=dark?"#101c35":"#fff2e9";ctx.fillRect(0,0,1080,1350);
  if(index===0&&cover!=="plain"){
    const photo=new Image();
    photo.src=illustrations[cover];
    await photo.decode();
    ctx.drawImage(photo,-650,0,2025,1350);
    const shade=ctx.createLinearGradient(0,0,0,1350);
    shade.addColorStop(0,"#07132688");
    shade.addColorStop(.48,"#071326db");
    shade.addColorStop(1,"#071326fa");
    ctx.fillStyle=shade;ctx.fillRect(0,0,1080,1350);
  }
  ctx.fillStyle="#ff885e";ctx.beginPath();ctx.arc(960,0,260,0,2*Math.PI);ctx.fill();
  ctx.fillRect(80,180,148,14);
  ctx.fillStyle=dark?"white":"#101c35";
  const wrap=size=>{
    ctx.font="800 "+size+"px Manrope, sans-serif";
    const lines=[];
    for(const block of cards[index].split("\n")){
      let line="";
      for(const word of block.split(/\s+/)){
        if (ctx.measureText((line+" "+word).trim()).width>920){lines.push(line);line=word;}
        else line=(line+" "+word).trim();
      }
      lines.push(line);
    }
    return lines;
  };
  let size=86,lines=wrap(size);
  while (size>32&&(lines.length*size*1.24>840||lines.some(line=>ctx.measureText(line).width>920)))lines=wrap(size-=2);
  if(lines.length*size*1.24>840||lines.some(line=>ctx.measureText(line).width>920))throw Error("Encurte o texto para caber na arte.");
  lines.forEach((line,i)=>ctx.fillText(line,80,700+(i-(lines.length-1)/2)*size*1.24));
  ctx.font="700 34px Manrope, sans-serif";
  ctx.fillText(author,80,1240,760);
  if(cards.length>1)ctx.fillText((index+1)+" / "+cards.length,880,1240);
  return canvas;
}
