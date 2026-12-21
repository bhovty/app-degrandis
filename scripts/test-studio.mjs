import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const src=["briefs","offers","studio","planner","editor"].map(name=>readFileSync("web/"+name+".js","utf8")).join("\n");
const {audiences,defaults,material,formats,purposes,compose,toolNames,contactLink,artPages,calculate,economics,salesKit,introTools,packageNote}=Function('const state={profile:{mode:"online",topic:"corrida"}};'+src+';return {audiences,defaults,material,formats,purposes,compose,toolNames,contactLink,artPages,calculate,economics,salesKit,introTools,packageNote}')();
let count=0;
for(const approach of ["Ainda não identificou o problema","Já procura soluções","Quer marcar a consulta","Pelo objetivo"])
for(const topic of Object.keys(audiences))for(const format of formats)for(const intent of purposes)for(let idea=0;idea<5;idea++){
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
for(const topic of Object.keys(audiences))for(let idea=0;idea<5;idea++){
 for(const approach of ["Ainda não identificou o problema","Já procura soluções","Quer marcar a consulta"]){
  const input={...defaults("post"),topic,idea:String(idea),approach};
  const headline=artPages(material(input))[0];
  assert.ok(headline.length>12);
  hooks.add(headline);
  assert.equal(artPages(material({...input,hook:"Minha abertura"}))[0],"Minha abertura");
 }
}
assert.equal(hooks.size,75);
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
 assert.ok(texts.every(t=>t.includes(data.includes)&&!t.includes("undefined")));
 for(const tone of ["Direta","Curta","Como funciona"])assert.match(compose("preco",{...data,tone}),/190,00/);
}
console.log("Cenários de ocupação, pacotes e ofertas verificados");
