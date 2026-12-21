import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const binary=file=>/\.(jpg|woff2)$/.test(file);
const files = {
  "/manrope.woff2":"manrope.woff2", "/licenses.txt":"licenses.txt",
  "/":"index.html", "/app.js":"app.js", "/style.css":"style.css", "/marca.svg":"marca.svg",
  "/perfil.jpg":"perfil.jpg", "/conteudo.jpg":"conteudo.jpg", "/agenda.jpg":"agenda.jpg",
  "/retorno.jpg":"retorno.jpg", "/fabricio.jpg":"fabricio.jpg",
};
const assets = Object.fromEntries(await Promise.all(Object.entries(files).map(async ([path,file])=>
  [path,await readFile("web/"+file,binary(file)?"base64":"utf8")]
)));
const modules=["icons","briefs","catalog","studio","offers","planner","editor","dashboard"];
const scripts=await Promise.all(modules.map(name=>readFile("web/"+name+".js","utf8")));
assets["/app.js"]=[assets["/app.js"],...scripts,"setupNavigation();\nstart();"].join("\n");
const source=await Promise.all(["method.js","store.js","index.js"].map(file=>readFile("worker/"+file,"utf8")));
const worker=source.join("\n").replace(/^import [^\n]+;\r?\n/gm,"").replace(/^export /gm,"");
assets["/demo.js"]=worker+"\n"+await readFile("web/demo.js","utf8");
const demoRevision=createHash("sha256").update(assets["/demo.js"]).digest("hex").slice(0,12);
assets["/app.js"]=assets["/app.js"].replace('"./demo.js"',`"./demo.js?v=${demoRevision}"`);
for (const path of ["/app.js","/style.css"]) {
  const revision=createHash("sha256").update(assets[path]).digest("hex").slice(0,12);
  assets["/"]=assets["/"].replace(`"${path}"`,`"${path}?v=${revision}"`);
}
if (process.argv.includes("--vercel")) {
  const authMode=process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY?"email":"demo";
  await mkdir("dist-vercel",{recursive:true});
  for (const [path,file] of Object.entries(files)) {
    const body=path==="/"?assets[path].replace("<html ", `<html data-auth="${authMode}" `) : assets[path];
    await writeFile("dist-vercel/"+file,body,binary(file)?"base64":"utf8");
  }
  await writeFile("dist-vercel/demo.js",assets["/demo.js"],"utf8");
} else {
  await buildSites();
}

async function buildSites() {
  const entry="export default {fetch(request,env){return app.fetch(request,{DB:env.DB,ASSETS:assets});}};";
  await mkdir("dist/server",{recursive:true});
  await mkdir("dist/.openai",{recursive:true});
  await cp(".openai/hosting.json","dist/.openai/hosting.json");
  await cp("drizzle","dist/drizzle",{recursive:true});
  await writeFile("dist/server/index.js","const assets = "+JSON.stringify(assets)+";\n"+worker+"\n"+entry,"utf8");
}
