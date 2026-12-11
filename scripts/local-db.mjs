import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function localDatabase(path=":memory:") {
  const db=new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys=ON");
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='profiles'").get()){
    db.exec(readFileSync(new URL("../drizzle/0000_acelerador.sql",import.meta.url),"utf8"));
  }
  function statement(sql,values=[]) {
    return {
      bind(...params){return statement(sql,params);},
      first(){return db.prepare(sql).get(...values)??null;},
      run(){return db.prepare(sql).run(...values);},
      all(){return {results:db.prepare(sql).all(...values)};}
    };
  }
  return {
    prepare:statement,
    batch(statements){
      db.exec("BEGIN");
      try {const result=statements.map(item=>item.all());db.exec("COMMIT");return result;}
      catch(err) {db.exec("ROLLBACK");throw err;}
    },
    close(){db.close();}
  };
}
