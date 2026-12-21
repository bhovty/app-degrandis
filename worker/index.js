import { activeTasks, chooseTask, publicTask, stages, topics } from "./method.js";
import { d1Store } from "./store.js";

const common = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'",
};
const json = (data, status=200) => new Response(JSON.stringify(data),{
  status, headers:{...common,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}
});
export const error = (message,status) => json({error:message},status);
const contains = (items,value) => items.includes(value);
const publicStages = stages.map(i=>({...i}));
const contentTypes = {"/":"text/html","/app.js":"text/javascript","/demo.js":"text/javascript","/style.css":"text/css","/marca.svg":"image/svg+xml","/manrope.woff2":"font/woff2","/licenses.txt":"text/plain"};

function sendAsset(path, assets) {
  const item = assets?.[path];
  if (!item) return new Response("Página não encontrada.",{status:404,headers:common});
  const type = contentTypes[path] || "image/jpeg";
  const body = contentTypes[path] && !path.endsWith(".woff2") ? item : Uint8Array.from(atob(item),c=>c.charCodeAt(0));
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

export class InputError extends Error {}

export async function input(request) {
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

async function dashboard(store,user) {
  const profile=await store.profile();
  if (!profile) return {name:user.name,profile:null};
  const [history,drafts] = await store.progress();
  const completed=history.map(row=>row.task_id);
  const next=chooseTask(profile,completed);
  return {name:user.name,account:user.id,profile,stages:publicStages,tasks:activeTasks(profile).map(publicTask),
    completed,history,drafts,today:next?.id??null};
}

async function draftRoute(request,url,store,profile) {
  const body=request.method==="GET"?null:await input(request);
  const taskId=body?.id || url.searchParams.get("id");
  const task=activeTasks(profile).find(item=>item.id===taskId);
  if (!task) return error("Escolha uma tarefa disponível no seu plano.",404);
  if (request.method==="GET") {
    const template=task.template(profile);
    const draft=await store.draft(task.id);
    return json({template,draft});
  }
  const draft=typeof body.text==="string"?body.text.trim():"";
  if (!draft || draft.length>5000) throw new InputError("Escreva um rascunho de até 5.000 caracteres.");
  await store.saveDraft(task.id,draft);
  return json({text:draft,source:"edited"});
}

export const app = {
  async fetch(request, env) {
    const url=new URL(request.url);
    const path=url.pathname;
    if (!path.startsWith("/api/")) {
      return request.method==="GET" ? sendAsset(path,env.ASSETS) : error("Método indisponível.",405);
    }
    const user=env.store?env.user:identity(request);
    if (!user) return error("Entre para acessar seu plano.",401);
    if (!env.store && !env.DB) return error("O armazenamento do app ainda está indisponível.",503);
    const origin=request.headers.get("Origin");
    if (request.method!=="GET" && origin && origin!==url.origin) return error("Abra o app para continuar.",403);
    try {
      const store=env.store ?? d1Store(env.DB,user.id);
      if (path==="/api/state" && request.method==="GET") return json(await dashboard(store,user));
      if (path==="/api/profile" && request.method==="PUT") {
        const {stage,topic,mode,minutes,goal}=await input(request);
        if (!contains(["planeja","iniciando","atende"],stage)||typeof topic!=="string"||!Object.hasOwn(topics,topic)||
            !contains(["presencial","online","ambos"],mode)||!contains([10,15,25],minutes)||
            !contains(["perfil","conteudo","conversao","faltas"],goal)) throw new InputError("Escolha uma opção em cada pergunta.");
        await store.saveProfile({stage,topic,mode,minutes,goal});
        return json(await dashboard(store,user));
      }
      if (path==="/api/complete" || path==="/api/draft") {
        const profile=await store.profile();
        if (!profile) return error("Responda o diagnóstico para abrir seu plano.",409);
        if (path==="/api/draft" && contains(["GET","PUT"],request.method)) return await draftRoute(request,url,store,profile);
        if (path==="/api/complete" && request.method==="POST") {
          const {id}=await input(request);
          if (!activeTasks(profile).some(task=>task.id===id)) return error("Escolha uma tarefa disponível no seu plano.",404);
          await store.complete(id);
          return json(await dashboard(store,user));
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
