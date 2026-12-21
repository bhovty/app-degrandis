import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const src=["briefs","catalog","offers","studio","planner","editor"].map(name=>readFileSync("web/"+name+".js","utf8")).join("\n");
const {audiences,defaults,material,formats,purposes,compose,toolNames,contactLink,artPages,calculate,economics,salesKit,introTools,packageNote,offerTexts,priceComparison,findIdeas,weeklyIdea,plusDays}=Function('const state={profile:{mode:"online",topic:"corrida"}};'+src+';return {audiences,defaults,material,formats,purposes,compose,toolNames,contactLink,artPages,calculate,economics,salesKit,introTools,packageNote,offerTexts,priceComparison,findIdeas,weeklyIdea,plusDays}')();
let count=0;
for(const approach of ["Ainda não identificou o problema","Já procura soluções","Quer marcar a consulta","Pelo objetivo"])
for(const topic of Object.keys(audiences))for(const format of formats)for(const intent of purposes)for(let idea=0;idea<audiences[topic][2].length;idea++){
 const text=material({...defaults("post"),approach,topic,format,intent,idea});
 assert.ok(!text.includes("undefined")&&text.length>75);
 if(format==="Carrossel")assert.equal(artPages(text).length,5);
 if(format==="Stories")assert.equal(artPages(text).length,4);
 if(format==="Reel")assert.equal(artPages(text).length,1);
 if(intent==="Convidar")assert.match(text,/AGENDA/);
 assert.ok(text.length<=5000 && !text.includes("Na consulta, vamos avaliar o que é viável"));
 count++;
}
const hooks=new Set();
for(const topic of Object.keys(audiences))for(let idea=0;idea<audiences[topic][2].length;idea++){
 for(const approach of ["Ainda não identificou o problema","Já procura soluções","Quer marcar a consulta"]){
  const input={...defaults("post"),topic,idea:String(idea),approach};
  const headline=artPages(material(input))[0];
  assert.ok(headline.length>12);
  hooks.add(headline);
  assert.equal(artPages(material({...input,hook:"Minha abertura"}))[0],"Minha abertura");
 }
}
assert.equal(hooks.size,1575);
for(const [topic,[,,rows]] of Object.entries(audiences)){
 assert.equal(rows.length,105);
 for(const index of [0,5])assert.equal(new Set(rows.map(row=>row[index])).size,105);
 assert.equal(findIdeas(topic,"").length,105);
 for(const n of [2,5]){
  const ids=Array.from({length:105},(_,i)=>weeklyIdea(topic,plusDays("2026-01-05",7*Math.floor(i/n)),n,i%n));
  assert.equal(new Set(ids).size,105);
 }
}
assert.ok(findIdeas("geral","CONGELADOR").length>=10);
assert.equal(findIdeas("geral","feijao").length,findIdeas("geral","feijão").length);
assert.equal(findIdeas("corrida","zzzxxyy").length,0);
for(const id of Object.keys(toolNames).filter(id=>id!=="origem")){
 const v={...defaults(id),monthly:3600,hours:60,variable:15,tax:10,price:190,slot:"terça",other:"sexta",phone:"(11) 99999-9999",name:"Teste",crn:"CRN 1234",payment:"Pix",channel:"online",term:"3 semanas",partner:"Teste",service:"Retorno"};
 const text=compose(id,v);
 assert.ok(!text.includes("undefined")&&text.length>15,id);
 if(id==="consulta")assert.match(text,/183,33/);
}
assert.equal(contactLink("123","oi"),"");
assert.equal(contactLink("+55 11 99999 9999","Oi!"),"https://wa.me/5511999999999?text=Oi!");
assert.throws(()=>compose("reativar",{reason:"Pausa ou recusa"}));
console.log(count+" combinações e 17 ferramentas verificadas");
const example={...defaults("consulta"),monthly:3600,hours:60,variable:15,tax:10,price:190};
const calc=economics(example);
assert.deepEqual([calc.paid,calc.capacity,calc.target,calc.balance],[24,40,24,144]);
assert.match(calculate({...example,price:25}),/Só cabem 40/);
assert.equal(economics({...example,price:10}).target,null);
assert.throws(()=>economics({...example,hours:1}));
assert.equal(economics(example,100).paid,40);
assert.match(packageNote({...example,count:3,support:30},{simulation:example}),/300 min/);
for(const topic of Object.keys(audiences)){
 const data={...example,...introTools(topic),payment:"Pix"};
 const texts=salesKit(data).map(pair=>pair[1]);
 assert.ok(!texts[0].includes("190") && texts[0].includes(data.keyword));
 assert.ok(texts[1].includes("190,00"));
 assert.equal(texts.length,6);
 assert.equal(new Set(texts).size,6);
 assert.ok(texts.every(t=>!t.includes("undefined")));
 for(const i of [0,1,4,5])assert.ok(texts[i].includes(data.includes));
 assert.deepEqual(offerTexts({inputs:data,texts:["a","b","c"]}),["a","b","c",...texts.slice(3)]);
 for(const reason of ["Tem desconto?","Estou comparando"])assert.ok(compose("retomada",{...data,reason}).includes(data.includes));
 for(const tone of ["Direta","Curta","Como funciona"])assert.match(compose("preco",{...data,tone}),/190,00/);
}
console.log("Cenários de ocupação, pacotes e ofertas verificados");
assert.match(priceComparison(example),/410,40/);
assert.match(priceComparison(example),/26 consultas/);
assert.equal(priceComparison({...example,price:""}),"");
assert.match(priceComparison({...example,price:10}),/não cobre/);
