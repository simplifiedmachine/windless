global.window={};const A='/home/claude/stillwater-app/assets/';
['content.js','zen.js','stories.js','gita.js'].forEach(f=>require(A+f));
const WT=require('./w_tao.js'),WZ=require('./w_zen.js'),WG=require('./w_gita.js');
const SC={gita:["lotus","diya","sunrise","banyan"],tao:["mountain","stream","wave","moon","forest","hills","leaves"],zen:["enso","inkmtn","sand","moonink","bamboo","bowl"]};
const out={};
// ---------- GITA
{const G=window.GITA;let items=G.CH.map(c=>{const ov=WG.OVERRIDE[c[0]]||{};return{oid:c[0],id:"g"+c[0],t:ov.t||c[1],ref:ov.ref||c[4],sec:G.THEMES[c[5]][0],txt:ov.txt||c[2],q:ov.q||c[3],mean:window.GX[c[0]][1],act:WG.ACT[c[0]],story:WG.STORY[c[0]]||null}});
 for(const n of WG.NEW){const i=items.findIndex(x=>x.oid===n.after);const sec=items[i].sec;items.splice(i+1,0,{oid:n.id,id:"g"+n.id,t:n.t,ref:n.ref,sec,txt:n.txt,q:n.q,mean:n.mean,act:n.act,story:WG.STORY[n.id]||null})}
 items.forEach((x,i)=>{x.s=SC.gita[i%4];delete x.oid});
 const secs=G.THEMES.map(t=>({t:t[0],d:t[1],ch:t[4]}));
 out.gita={name:"Bhagavad Gita",secs,items}}
// ---------- TAO
{let items=window.CH.map(c=>({id:"t"+c[0],t:c[1],ref:"Chapter "+c[0],sec:"Tao Te Ching",txt:c[2],q:c[3],mean:window.TX[c[0]][1],act:WT.ACT[c[0]],story:null}));
 const tales=WT.TALES.slice().sort((a,b)=>b.after-a.after);
 for(const t of tales){const i=t.after===0?0:items.findIndex(x=>x.id==="t"+t.after)+1;items.splice(i,0,{id:"t_"+t.id,t:t.t,ref:t.src.replace("Retold from ",""),sec:"Stories of the Way",txt:t.txt,q:t.q,mean:t.mean,act:t.act,story:null,tale:1,s:t.s})}
 items.forEach((x,i)=>{if(!x.s)x.s=SC.tao[i%7]});
 out.tao={name:"Tao",secs:[{t:"Tao Te Ching",d:"Laozi's 81 short chapters on the Way and its power.",ch:"Laozi"},{t:"Stories of the Way",d:"Parables from Zhuangzi, Liezi and the Huainanzi, woven between the chapters.",ch:"Zhuangzi, Liezi, Huainanzi"}],items}}
// ---------- ZEN
{const Z=window.ZEN;const mk=(x,sec)=>({id:"z_"+x.id,t:x.t,ref:x.src.replace("Retold from ","").replace("Paraphrased from ",""),sec,txt:x.txt,q:x.q,mean:x.mean,act:x.act,story:null,s:x.s,tale:1});
 let items=[...WZ.FOUND.map(x=>mk(x,"Foundations")),...WZ.MASTERS.map(x=>mk(x,"Zen masters"))];
 Z.CH.forEach(c=>items.push({id:"z"+c[0],t:c[1],ref:c[4],sec:c[0]<=48?"The Gateless Gate":"Ten Ox-Herding Pictures",txt:c[2],q:c[3],mean:window.ZX[c[0]][0],act:WZ.ACT[c[0]],story:null}));
 items.forEach((x,i)=>{if(!x.s)x.s=SC.zen[i%6]});
 out.zen={name:"Zen",secs:[{t:"Foundations",d:"The Buddha's core teachings that Zen stands on.",ch:"Buddhist scriptures"},{t:"Zen masters",d:"Teaching stories from Bodhidharma to Ryokan.",ch:"China and Japan"},{t:"The Gateless Gate",d:"Forty-eight classic koans.",ch:"Mumonkan, 1228"},{t:"Ten Ox-Herding Pictures",d:"The stages of the path, in ten pictures.",ch:"12th-century China"}],items}}
// path refs t:N -> item id
const P={gita:window.GITA.PATHS,tao:window.PATHS,zen:window.ZEN.PATHS},pre={gita:"g",tao:"t",zen:"z"};
for(const m in P){out[m].paths=P[m].filter(p=>p.id!=="energy").map(p=>({...p,days:p.days.map(d=>{const [k,v]=d[2].split(":");return [d[0],d[1],k==="t"?"r:"+pre[m]+v:d[2],d[3]]})}))}
// checks
let bad=[];for(const m in out){const ids=new Set(out[m].items.map(x=>x.id));if(ids.size!==out[m].items.length)bad.push(m+" dup");out[m].items.forEach(x=>{['t','txt','q','mean','act','sec'].forEach(f=>{if(!x[f])bad.push(m+" "+x.id+" missing "+f)})});out[m].paths.forEach(p=>p.days.forEach(d=>{if(d[2].startsWith("r:")&&!ids.has(d[2].slice(2)))bad.push(m+" path "+d[2])}))}
console.log(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v.items.length+" readings, "+v.items.filter(x=>x.story||x.tale).length+" stories"])),bad);
for(const m in out)out[m].items.forEach(x=>{x.ref=x.ref.charAt(0).toUpperCase()+x.ref.slice(1);if(x.story)x.story.src=x.story.src.replace(/^Retold from |^From /,'').replace(/^./,c=>c.toUpperCase())});
require('fs').writeFileSync(A+'lib.js','window.LIB='+JSON.stringify(out)+';');
