const demoKey="acelerador.demo.data.v1";
const demoSession="acelerador.demo.session";

function demoData() {
  return JSON.parse(localStorage.getItem(demoKey)??"null")??{profile:null,completions:[],drafts:{}};
}

function saveDemo(change) {
  const data=demoData();
  change(data);
  localStorage.setItem(demoKey,JSON.stringify(data));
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
      sessionStorage.setItem(demoSession,"1");
      return new Response(null,{status:204});
    }
    if (options.method==="POST" && path==="/api/auth-logout") {
      sessionStorage.setItem(demoSession,"0");
      return new Response(null,{status:204});
    }
    const user=sessionStorage.getItem(demoSession)==="1"?{id:"demo",name:""}:null;
    return app.fetch(new Request(new URL(path,location.origin),options),{user,store:demoStore});
  } catch {
    return error("Libere o armazenamento do navegador para usar a demonstração.",503);
  }
}
