import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { app, error, InputError, input } from "../worker/index.js";
import { supabaseStore } from "./supabase-store.mjs";

function responseWithCookies(response,cookies) {
  const headers=new Headers(response.headers);
  headers.set("Cache-Control","private, no-store");
  for (const cookie of cookies) headers.append("Set-Cookie",cookie);
  return new Response(response.body,{status:response.status,headers});
}

export default {
  async fetch(request) {
    const url=new URL(request.url);
    const mutation=!["GET","HEAD"].includes(request.method);
    if (mutation && request.headers.get("origin")!==url.origin) return error("Abra o app para continuar.",403);
    const {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY}=process.env;
    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return error("O app ainda está sendo configurado.",503);

    const cookies=[];
    try {
      const currentCookies=new Map(parseCookieHeader(request.headers.get("cookie")??"").map(cookie=>[cookie.name,cookie.value]));
      const client=createServerClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{
        cookieOptions:{path:"/",httpOnly:true,secure:true,sameSite:"lax"},
        cookies:{
          getAll:()=>Array.from(currentCookies,([name,value])=>({name,value})),
          setAll(changes) {
            for (const {name,value,options} of changes) {
              currentCookies.set(name,value);
              cookies.push(serializeCookieHeader(name,value,options));
            }
          },
        },
      });

      let response;
      if (url.pathname==="/api/auth-login") {
        response=request.method==="POST"?await login(request,client):error("Método indisponível.",405);
      } else if (url.pathname==="/api/auth-logout") {
        if (request.method!=="POST") return error("Método indisponível.",405);
        const result=await client.auth.signOut({scope:"local"});
        response=result.error && result.error.name!=="AuthSessionMissingError"
          ?error("Não foi possível encerrar a sessão agora.",503):new Response(null,{status:204});
      } else {
        const result=await client.auth.getUser();
        const account=result.data.user;
        if (result.error && (result.error.status>=500 || result.error.name==="AuthRetryableFetchError")) {
          response=error("O login está temporariamente indisponível.",503);
        } else if (!account) {
          response=error("Entre para acessar seu plano.",401);
        } else {
          const fullName=account.user_metadata?.full_name;
          const name=typeof fullName==="string"?fullName.trim().split(/\s+/)[0].slice(0,40):"";
          response=await app.fetch(request,{user:{id:account.id,name},store:supabaseStore(client,account.id)});
        }
      }
      return responseWithCookies(response,cookies);
    } catch (err) {
      if (err instanceof InputError) return error(err.message,400);
      console.error("Falha na integração do Acelerador",err?.name);
      return error("Não foi possível acessar o app agora. Tente de novo.",503);
    }
  },
};

async function login(request,client) {
  const {email,password}=await input(request);
  if (typeof email!=="string" || !email.trim() || email.length>254 ||
      typeof password!=="string" || !password || password.length>1024) {
    throw new InputError("Preencha e-mail e senha.");
  }
  const result=await client.auth.signInWithPassword({email:email.trim(),password});
  if (!result.error) return new Response(null,{status:204});
  if (result.error.status===429) return error("Muitas tentativas. Aguarde um pouco e tente de novo.",429);
  if (result.error.status>=500 || result.error.name==="AuthRetryableFetchError") return error("O login está temporariamente indisponível.",503);
  return error("Confira seu e-mail e sua senha.",401);
}
