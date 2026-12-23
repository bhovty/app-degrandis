const demoSession="agenda.access.v1";
const demoKey=()=>"acelerador.demo.data.v2."+sessionStorage.getItem(demoSession);

function demoData() {
  return JSON.parse(localStorage.getItem(demoKey())??"null")??{profile:null,completions:[],drafts:{}};
}

function saveDemo(change) {
  const data=demoData();
  change(data);
  localStorage.setItem(demoKey(),JSON.stringify(data));
}

const demoStore={
  profile:()=>demoData().profile,
  progress() {
    const {completions,drafts}=demoData();
    return [completions,Object.keys(drafts).map(task_id=>({task_id,source:"edited"}))];
  },
  draft:id=>demoData().drafts[id]??null,
  saveProfile:profile=>saveDemo(data=>{ data.profile=profile; }),
  saveDraft:(id,text)=>saveDemo(data=>{ data.drafts[id]={text,source:"edited"}; }),
  complete:id=>saveDemo(data=>{
    if (!data.completions.some(task=>task.task_id===id)) {
      data.completions.push({task_id:id,completed_at:new Date().toISOString()});
    }
  }),
};

export async function demoFetch(path,options) {
  try {
    if (options.method==="POST" && path==="/api/auth-login") {
      const email=String(JSON.parse(options.body||"{}").email||"").trim().toLowerCase();
      if(email.length>254||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return error("Confira o e-mail informado.",400);
      // Local test only. This scopes drafts, it does not authenticate a purchase.
      const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email));
      const key=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
      sessionStorage.setItem(demoSession,"demo-"+key);
      return new Response(null,{status:204});
    }
    if (options.method==="POST" && path==="/api/auth-logout") {
      sessionStorage.removeItem(demoSession);
      return new Response(null,{status:204});
    }
    const id=sessionStorage.getItem(demoSession);
    const user=id?{id,name:""}:null;
    return app.fetch(new Request(new URL(path,location.origin),options),{user,store:demoStore});
  } catch {
    return error("Libere o armazenamento do navegador para usar a demonstração.",503);
  }
}
