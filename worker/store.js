export function d1Store(db,userId) {
  return {
    profile() {
      return db.prepare("SELECT stage, topic, mode, minutes, goal FROM profiles WHERE user_id = ?").bind(userId).first();
    },
    async progress() {
      const rows=await db.batch([
        db.prepare("SELECT task_id, completed_at FROM completions WHERE user_id = ? ORDER BY completed_at").bind(userId),
        db.prepare("SELECT task_id, source FROM drafts WHERE user_id = ?").bind(userId),
      ]);
      return rows.map(row=>row.results);
    },
    draft(id) {
      return db.prepare("SELECT text, source FROM drafts WHERE user_id = ? AND task_id = ?").bind(userId,id).first();
    },
    saveDraft(id,text) {
      return db.prepare(`INSERT INTO drafts(user_id,task_id,text,source) VALUES (?,?,?,'edited')
        ON CONFLICT(user_id,task_id) DO UPDATE SET text=excluded.text, source='edited'`).bind(userId,id,text).run();
    },
    saveProfile({stage,topic,mode,minutes,goal}) {
      return db.prepare(`INSERT INTO profiles(user_id,stage,topic,mode,minutes,goal) VALUES (?,?,?,?,?,?)
        ON CONFLICT(user_id) DO UPDATE SET stage=excluded.stage,topic=excluded.topic,mode=excluded.mode,
          minutes=excluded.minutes,goal=excluded.goal`).bind(userId,stage,topic,mode,minutes,goal).run();
    },
    complete(id) {
      return db.prepare("INSERT INTO completions(user_id,task_id) VALUES (?,?) ON CONFLICT(user_id,task_id) DO NOTHING").bind(userId,id).run();
    },
  };
}
