import { assets } from "./assets.js";
import { activeTasks, chooseTask, publicTask, stages, tasks, topics } from "./method.js";

const common = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'",
};
const json = (data, status=200) => new Response(JSON.stringify(data),{
  status, headers:{...common,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}
});
const error = (message,status) => json({error:message},status);
const saoPauloDate = new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"});
const contains = (items,value) => items.includes(value);
const publicStages = stages.map(i=>({...i}));
const contentTypes = {"/":"text/html","/app.js":"text/javascript","/style.css":"text/css","/marca.svg":"image/svg+xml"};

function sendAsset(path) {
  const item = assets[path];
  if (!item) return new Response("Página não encontrada.",{status:404,headers:common});
  const type = contentTypes[path] || "image/jpeg";
  const body = contentTypes[path] ? item : Uint8Array.from(atob(item),c=>c.charCodeAt(0));
  return new Response(body,{headers:{...common,"Content-Type":type+(type.startsWith("text/")?"; charset=utf-8":""),"Cache-Control":path==="/"?"no-cache":"public, max-age=900"}});
}

function identity(request) {
  const id = request.headers.get("oai-authenticated-user-id");
  const email = request.headers.get("oai-authenticated-user-email");
  if (!id || !email) return null;
  let name = request.headers.get("oai-authenticated-user-full-name") || "";
  if (request.headers.get("oai-authenticated-user-full-name-encoding")==="percent-encoded-utf-8"){
    try { name=decodeURIComponent(name); } catch { name=""; }
  }
  return {id, name:name.trim().split(/\s+/)[0].slice(0,40)};
}

class InputError extends Error {}

async function input(request) {
  if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") throw new InputError("Envie os campos no formato do app.");
  if (Number(request.headers.get("Content-Length")) > 20000) throw new InputError("O texto ficou grande demais.");
  if (!request.body) throw new InputError("Envie os campos do formulário.");
  const reader=request.body.getReader();
  const decoder=new TextDecoder();
  let text="",size=0;
  while (true) {
    const {value,done}=await reader.read();
    if (done) break;
    size+=value.byteLength;
    if (size>20000) {
      await reader.cancel();
      throw new InputError("O texto ficou grande demais.");
    }
    text+=decoder.decode(value,{stream:true});
  }
  text+=decoder.decode();
  let value;
  try { value=JSON.parse(text); } catch { throw new InputError("Os campos enviados estão incompletos."); }
  if (!value || typeof value!=="object" || Array.isArray(value)) throw new InputError("Confira os campos enviados.");
  return value;
}

async function profileOf(db,id) {
  return db.prepare("SELECT stage, topic, mode, minutes, goal FROM profiles WHERE user_id = ?").bind(id).first();
}

async function dashboard(db,user,env) {
  const profile=await profileOf(db,user.id);
  if (!profile) return {name:user.name,profile:null,aiConfigured:!!env.OPENAI_API_KEY};
  const [done,saved] = await db.batch([
    db.prepare("SELECT task_id, completed_at FROM completions WHERE user_id = ? ORDER BY completed_at").bind(user.id),
    db.prepare("SELECT task_id, source FROM drafts WHERE user_id = ?").bind(user.id),
  ]);
  const completed=done.results.map(row=>row.task_id);
  const next=chooseTask(profile,completed);
  return {name:user.name,profile,stages:publicStages,tasks:activeTasks(profile).map(publicTask),
    completed, history:done.results,drafts:saved.results,today:next?.id??null,aiConfigured:!!env.OPENAI_API_KEY};
}

export async function generateDraft(task, profile, env, provider=fetch) {
  const response=await provider("https://api.openai.com/v1/responses",{
    method:"POST",
    headers:{"Content-Type":"application/json",Authorization:`Bearer ${env.OPENAI_API_KEY}`},
    signal:AbortSignal.timeout(22000),
    body:JSON.stringify({
      model:env.OPENAI_MODEL || "gpt-5.4-mini",
      store:false,
      max_output_tokens:650,
      instructions:"Escreva rascunhos comerciais e operacionais em português do Brasil para nutricionistas. Siga apenas a tarefa, o guia e o modelo aprovados. Gere um texto editável de até 1100 caracteres. Mantenha campos desconhecidos entre colchetes. Nunca invente preço, horários, título profissional, CRN ou resultados. Não dê aconselhamento clínico, dietas, diagnóstico, prescrições, promessa de resultado ou captação abusiva. Não cite pacientes ou dados de saúde. Se o texto for de preço, preserve a natureza privada da conversa. Se for para público, não inclua honorários. Use linguagem direta, humana e profissional.",
      input:JSON.stringify({
        tarefa:task.title, finalidade:task.desc, passos:task.steps, guia:task.source,
        modelo:task.template(profile), publico:topics[profile.topic], modalidade:profile.mode,
      }),
      text:{format:{type:"json_schema",name:"rascunho",strict:true,
        schema:{type:"object",properties:{text:{type:"string"}},required:["text"],additionalProperties:false}}},
    })
  });
  if (!response.ok) throw new Error(`AI response ${response.status}`);
  const payload=await response.json();
  if (payload.status!=="completed") throw new Error("AI response incomplete");
  const serialized=payload.output?.flatMap(item=>item.content || []).find(item=>item.type==="output_text")?.text;
  const text=serialized && JSON.parse(serialized).text?.trim();
  if (typeof text!=="string" || text.length<12 || text.length>2500) throw new Error("Invalid draft");
  return text;
}

async function draftRoute(request,url,env,user,profile) {
  const db=env.DB;
  const body=request.method==="GET"?null:await input(request);
  const taskId=body?.id || url.searchParams.get("id");
  const task=activeTasks(profile).find(item=>item.id===taskId);
  if (!task) return error("Escolha uma tarefa disponível no seu plano.",404);
  const approved=task.template(profile);
  if (request.method==="GET") {
    const draft=await db.prepare("SELECT text, source FROM drafts WHERE user_id = ? AND task_id = ?").bind(user.id,task.id).first();
    return json({template:approved, draft});
  }
  if (request.method==="PUT") {
    const draft=typeof body.text==="string"?body.text.trim():"";
    if (!draft || draft.length>5000) throw new InputError("Escreva um rascunho de até 5.000 caracteres.");
    await db.prepare(`INSERT INTO drafts(user_id,task_id,text,source) VALUES (?,?,?,'edited')
      ON CONFLICT(user_id,task_id) DO UPDATE SET text=excluded.text, source='edited'`).bind(user.id,task.id,draft).run();
    return json({text:draft,source:"edited"});
  }
  if (!env.OPENAI_API_KEY) return error("A IA ainda não está configurada. Você pode usar o modelo do guia.",503);
  const quota=await db.prepare(`INSERT INTO ai_usage(user_id,day,calls) VALUES (?,?,1)
    ON CONFLICT(user_id,day) DO UPDATE SET calls=calls+1 WHERE calls<8 RETURNING calls`).bind(user.id,saoPauloDate.format(new Date())).first();
  if (!quota) return error("Você chegou ao limite de 8 gerações de hoje. Os modelos continuam disponíveis.",429);
  try {
    return json({text:await generateDraft(task,profile,env),source:"ai"});
  } catch {
    return error("A IA não conseguiu gerar agora. Tente novamente ou use o modelo do guia.",502);
  }
}

export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    const path=url.pathname;
    if (!path.startsWith("/api/")) {
      return request.method==="GET" ? sendAsset(path) : error("Método indisponível.",405);
    }
    const user=identity(request);
    if (!user) return error("Entre para acessar seu plano.",401);
    if (!env.DB) return error("O armazenamento do app ainda está indisponível.",503);
    const origin=request.headers.get("Origin");
    if (request.method!=="GET" && origin && origin!==url.origin) return error("Abra o app para continuar.",403);
    try {
      const db=env.DB;
      if (path==="/api/state" && request.method==="GET") return json(await dashboard(db,user,env));
      if (path==="/api/profile" && request.method==="PUT") {
        const {stage,topic,mode,minutes,goal}=await input(request);
        if (!contains(["planeja","iniciando","atende"],stage)||typeof topic!=="string"||!Object.hasOwn(topics,topic)||
            !contains(["presencial","online","ambos"],mode)||!contains([10,15,25],minutes)||
            !contains(["perfil","conteudo","conversao","faltas"],goal)) throw new InputError("Escolha uma opção em cada pergunta.");
        await db.prepare(`INSERT INTO profiles(user_id,stage,topic,mode,minutes,goal) VALUES (?,?,?,?,?,?)
          ON CONFLICT(user_id) DO UPDATE SET stage=excluded.stage,topic=excluded.topic,mode=excluded.mode,
            minutes=excluded.minutes,goal=excluded.goal`).bind(user.id,stage,topic,mode,minutes,goal).run();
        return json(await dashboard(db,user,env));
      }
      if (path==="/api/complete" || path==="/api/draft") {
        const profile=await profileOf(db,user.id);
        if (!profile) return error("Responda o diagnóstico para abrir seu plano.",409);
        if (path==="/api/draft" && contains(["GET","PUT","POST"],request.method)) return await draftRoute(request,url,env,user,profile);
        if (path==="/api/complete" && request.method==="POST") {
          const {id}=await input(request);
          if (!activeTasks(profile).some(task=>task.id===id)) return error("Escolha uma tarefa disponível no seu plano.",404);
          await db.prepare("INSERT INTO completions(user_id,task_id) VALUES (?,?) ON CONFLICT(user_id,task_id) DO NOTHING").bind(user.id,id).run();
          return json(await dashboard(db,user,env));
        }
        return error("Método indisponível.",405);
      }
      return error("Ação não encontrada.",404);
    } catch (err) {
      if (err instanceof InputError) return error(err.message,400);
      console.error("Falha interna no Acelerador",path,err?.name);
      return error("Não foi possível salvar agora. Tente de novo.",500);
    }
  }
};
