async function data(query) {
  const result=await query;
  if (result.error) throw new Error("Supabase data operation failed");
  return result.data;
}

export function supabaseStore(client,userId) {
  const profiles=()=>client.from("acelerador_profiles");
  const completions=()=>client.from("acelerador_completions");
  const drafts=()=>client.from("acelerador_drafts");
  return {
    profile() {
      return data(profiles().select("stage,topic,mode,minutes,goal").eq("user_id",userId).maybeSingle());
    },
    progress() {
      return Promise.all([
        data(completions().select("task_id,completed_at").eq("user_id",userId).order("completed_at")),
        data(drafts().select("task_id,source").eq("user_id",userId)),
      ]);
    },
    draft(id) {
      return data(drafts().select("text,source").eq("user_id",userId).eq("task_id",id).maybeSingle());
    },
    saveDraft(id,text) {
      return data(drafts().upsert({user_id:userId,task_id:id,text,source:"edited"},{onConflict:"user_id,task_id"}));
    },
    saveProfile(profile) {
      return data(profiles().upsert({...profile,user_id:userId},{onConflict:"user_id"}));
    },
    complete(id) {
      return data(completions().upsert({user_id:userId,task_id:id},{onConflict:"user_id,task_id",ignoreDuplicates:true}));
    },
  };
}
