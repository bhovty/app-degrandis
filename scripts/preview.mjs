import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { localDatabase } from "./local-db.mjs";
import worker from "../dist/server/index.js";

const port=Number(process.env.ACELERADOR_PORT || 4173);
const origin=`http://127.0.0.1:${port}`;
await mkdir(".local",{recursive:true});
const db=localDatabase(".local/agenda.sqlite");
const server=createServer(async (incoming,outgoing)=>{
  try {
    const url=new URL(incoming.url,origin);
    const headers=new Headers(incoming.headers);
    if (url.pathname==="/signin-with-chatgpt" || url.pathname==="/signout-with-chatgpt") {
      const signingIn=url.pathname==="/signin-with-chatgpt";
      outgoing.writeHead(303,{Location:"/","Set-Cookie":`ac_local=${signingIn?"1":""}; Path=/; HttpOnly; SameSite=Lax${signingIn?"":"; Max-Age=0"}`});
      return outgoing.end();
    }
    headers.delete("oai-authenticated-user-id");
    headers.delete("oai-authenticated-user-email");
    headers.delete("oai-authenticated-user-full-name");
    if (/(?:^|;\s*)ac_local=1(?:;|$)/.test(headers.get("cookie")||"")) {
      headers.set("oai-authenticated-user-id","local-preview");
      headers.set("oai-authenticated-user-email","preview@example.test");
      headers.set("oai-authenticated-user-full-name","Prévia");
    }
    const method=incoming.method;
    const request=new Request(url,{method,headers,...(["GET","HEAD"].includes(method)?{}:{body:incoming,duplex:"half"})});
    const result=await worker.fetch(request,{
      DB:db,OPENAI_API_KEY:process.env.OPENAI_API_KEY,OPENAI_MODEL:process.env.OPENAI_MODEL
    });
    outgoing.writeHead(result.status,Object.fromEntries(result.headers));
    outgoing.end(Buffer.from(await result.arrayBuffer()));
  } catch { outgoing.writeHead(500); outgoing.end("Falha ao abrir a prévia local."); }
});
server.listen(port,"127.0.0.1",()=>console.log("Local "+origin));
