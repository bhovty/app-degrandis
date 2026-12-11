import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const files = {
  "/":"index.html", "/app.js":"app.js", "/style.css":"style.css", "/marca.svg":"marca.svg",
  "/perfil.jpg":"perfil.jpg", "/conteudo.jpg":"conteudo.jpg", "/agenda.jpg":"agenda.jpg",
  "/retorno.jpg":"retorno.jpg", "/fabricio.jpg":"fabricio.jpg",
};
const assets = Object.fromEntries(await Promise.all(Object.entries(files).map(async ([path,file])=>
  [path,await readFile("web/"+file,file.endsWith(".jpg")?"base64":"utf8")]
)));
for (const path of ["/app.js","/style.css"]) {
  const revision=createHash("sha256").update(assets[path]).digest("hex").slice(0,12);
  assets["/"]=assets["/"].replace(`"${path}"`,`"${path}?v=${revision}"`);
}
const method=(await readFile("worker/method.js","utf8")).replace(/^export (?=const |function )/gm,"");
const worker=(await readFile("worker/index.js","utf8")).replace(/^import [^\n]+;\r?\n/gm,"");
await mkdir("dist/server",{recursive:true});
await mkdir("dist/.openai",{recursive:true});
await cp(".openai/hosting.json","dist/.openai/hosting.json");
await cp("drizzle","dist/drizzle",{recursive:true});
await writeFile("dist/server/index.js","const assets = "+JSON.stringify(assets)+";\n"+method+"\n"+worker,"utf8");
