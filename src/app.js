const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const mod=(a,n)=>((a%n)+n)%n;
const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const A=window.Android||null;
let S={log:{},journal:[],paths:{},read:{},v:2};
try{const raw=localStorage.getItem("stillwater");if(raw)S=Object.assign(S,JSON.parse(raw))}catch(e){}
S.read=S.read||{};
if(!S.gitaDefault||!["gita","tao","zen"].includes(S.mode)){S.mode="gita";S.gitaDefault=1}
S.starts=S.starts||{};if(!S.starts.tao)S.starts.tao=S.start||key(new Date());if(!S.starts[S.mode])S.starts[S.mode]=key(new Date());
try{localStorage.setItem("stillwater",JSON.stringify(S))}catch(e){}
const LIB=window.LIB,PAT=window.PAT,PK=Object.keys(PAT);
const DATA={gita:window.GITA,tao:{MED:window.MED,MV:window.MV,GES:window.GES},zen:window.ZEN};
let MED,MV,GES,R,PATHS;
function useMode(m){const D=DATA[m];MED=D.MED;MV=D.MV;GES=D.GES;R=LIB[m].items;PATHS=LIB[m].paths;document.documentElement.dataset.mode=m}
useMode(S.mode);
const st0=()=>new Date(S.starts[S.mode]+"T12:00");
const dIdx=d=>{const s=st0();return Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(s.getFullYear(),s.getMonth(),s.getDate()))/864e5)};
const wIdx=d=>Math.floor((dIdx(d)+mod(st0().getDay()-1,7))/7);
const readI=d=>mod(dIdx(d),R.length);
/*@@VOICE@@*/
const VM=window.VMAN||{},clipOf=t=>VM[t]?"voice/"+VM[t]+".mp3":null;
const VA=new Audio();VA.preload="auto";window.SWVA=VA;
function playClip(src){try{VA.pause();VA.src=src;const p=VA.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function say(t){const vm=S.vmode||"rec";if(vm==="off")return;const c=vm==="rec"?clipOf(t):null;if(c){playClip(c);return}sayPhone(t)}
function hush(){try{VA.pause()}catch(e){}hushPhone()}
let selDay=key(new Date()),libTab="r",jf="all",seg="b",voice=S.voiceOn!==false,libQ="";
let dbRef=null,saveT=0;
function save(){try{localStorage.setItem("stillwater",JSON.stringify(S))}catch(e){}}
function setSync(t){const e=$("#sync");if(e)e.textContent=t}
function logP(ref,min){const k=key(new Date()),mk=S.mode+":"+ref;const e=S.log[k]||(S.log[k]={min:0,items:[]});e.min+=Math.max(0,Math.round(min));if(!e.items.includes(mk))e.items.push(mk);save();render()}
function addNote(prompt,text){text=(text||"").trim();if(!text)return false;S.journal.unshift({id:Date.now().toString(36),ts:Date.now(),date:key(new Date()),p:prompt,x:text,md:S.mode});S.journal=S.journal.slice(0,500);save();render();return true}
function streak(){const d=new Date();if(!S.log[key(d)])d.setDate(d.getDate()-1);let n=0;while(S.log[key(d)]){n++;d.setDate(d.getDate()-1)}return n}
function monday(d){const m=new Date(d.getFullYear(),d.getMonth(),d.getDate());m.setDate(m.getDate()-mod(m.getDay()-1,7));return m}
const MVL={gita:"Yoga & breath",tao:"Mindful movement",zen:"Moving practice"};
const MODEN={gita:"Bhagavad Gita",tao:"Tao",zen:"Zen"};

/* ---------- practices ---------- */
function res(ref){const [k,v]=ref.split(":");
 if(k==="m"){const x=MED[+v];return{ref,kind:"med",lab:"Guided meditation",t:x.t,m:x.m,s:x.s,l:x.l,v:x.v,rem:1}}
 if(k==="mv"){const x=MV[+v];return{ref,kind:"med",lab:MVL[S.mode],t:x.t,m:x.m,s:x.s,l:x.l,v:x.v}}
 if(k==="g"){const x=GES[+v];return{ref,kind:"ges",lab:"Small practice",t:x.t,m:0,s:x.s,d:x.d}}
 if(k==="b"){const x=PAT[v];return{ref,kind:"breath",lab:"Breathing",t:x.n+" breathing",m:3,s:({gita:"lotus",tao:"wave",zen:"sand"})[S.mode],d:x.d,p:v}}
 if(k==="r"){const x=R.find(y=>y.id===v)||R[0];return{ref:"r:"+x.id,kind:"read",lab:"Reading",t:x.t,m:3,s:x.s,d:x.mean,id:x.id}}
 return{ref:"rw",kind:"rw",lab:"Weekly Rewind",t:"Look back on your week",m:5,s:({gita:"sunrise",tao:"moon",zen:"moonink"})[S.mode],d:"Sunday is for reflecting: see your week and write a few lines."}}
function plan(d){const w=wIdx(d);return ["rw","m:"+mod(w*2,MED.length),"b:"+PK[mod(w,PK.length)],"r:"+R[readI(d)].id,"mv:"+mod(w,MV.length),"m:"+mod(w*2+1,MED.length),"g:"+mod(w,GES.length)][d.getDay()]}
function doneRef(ref){return (S.log[key(new Date())]?.items||[]).includes(S.mode+":"+ref)}
function begin(ref){const it=res(ref);
 if(it.kind==="med")openPlayer(it);
 else if(it.kind==="ges"){if(!doneRef(ref))logP(ref,0)}
 else if(it.kind==="breath"){B.p=it.p;go("breathe");setSeg("b");renderBreathe()}
 else if(it.kind==="read")openRead(it.id);
 else{go("you");setTimeout(()=>$("#rw").scrollIntoView({behavior:"smooth"}),80)}}

/* ---------- scenes ---------- */
/*@@SCENE@@*/

/* ---------- today ---------- */
function renderToday(){const now=new Date(),tk=key(now),h=now.getHours(),M=S.mode;
 $("#date").textContent=now.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
 $("#greet").textContent=(h<5?"Good night":h<12?"Good morning":h<17?"Good afternoon":"Good evening")+(S.name?", "+S.name:"");
 const mon=monday(now);let wk="";
 for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const k=key(d);wk+=`<button class="wd${S.log[k]?" done":""}${k===tk?" today":""}${k===selDay?" sel":""}" data-act="day" data-k="${k}" aria-label="${DN[d.getDay()]} ${d.getDate()}"><b>${DN[d.getDay()].slice(0,1)}</b><i>${d.getDate()}</i></button>`}
 $("#week").innerHTML=wk;
 const sd=new Date(selDay+"T12:00"),it=res(plan(sd)),isT=selDay===tk,fut=selDay>tk,dn=isT&&doneRef(it.ref);
 const btn=it.kind==="ges"?(dn?"Done":"Mark done"):it.kind==="read"?"Read":it.kind==="rw"?"Open":it.kind==="breath"?"Breathe":"Begin";
 const when=isT?"Today":fut?"Coming up on "+DN[sd.getDay()]:DN[sd.getDay()];
 $("#hero").innerHTML=`<div class="art">${scene(it.s)}</div><div class="pad"><div class="lab">${when} · ${esc(it.lab)}${it.m?" · "+it.m+" min":""}${dn?" · done":""}</div><h2>${esc(it.t)}</h2>${it.d?`<p class="mute">${esc(it.d)}</p>`:it.l?`<p class="mute">${esc(it.l[0])}</p>`:""}<div class="go"><span></span><button class="btn${dn?" ghost":""}" data-act="begin" data-ref="${it.ref}">${btn}</button></div></div>`;
 const ri=readI(now),rd=R[ri];
 $("#todayRead").innerHTML=`<div class="lab">Today's reading · ${esc(rd.ref)} · ${ri+1} of ${R.length}${S.read[rd.id]?" · read":""}</div><h3>${esc(rd.t)}</h3><p>${esc(rd.mean)}</p>`;
 let more="";
 if(now.getDay()===0)more+=`<button class="card line" data-act="go" data-h="you" data-rw="1"><span><span class="lab">Sunday</span><br><b>Weekly Rewind</b></span><span class="arrow">›</span></button>`;
 const ap=PATHS.find(p=>{const n=S.paths[p.id]||0;return n>0&&n<p.days.length});
 if(ap)more+=`<button class="card line" data-act="path" data-p="${ap.id}"><span><span class="lab">Continue your path · day ${(S.paths[ap.id]||0)+1} of ${ap.days.length}</span><br><b>${esc(ap.t)}</b></span><span class="arrow">›</span></button>`;
 if(M==="gita")more+=`<button class="card line" data-act="go" data-h="guide"><span><span class="lab">New to the Gita?</span><br><b>A five-minute guide</b></span><span class="arrow">›</span></button>`;
 $("#todayMore").innerHTML=more;
}

/* ---------- library ---------- */
function renderLib(){["r","s","p"].forEach(t=>{$("#lt-"+t).classList.toggle("on",libTab===t);$("#lib"+t.toUpperCase()).style.display=libTab===t?"":"none"});
 const ti=readI(new Date()),q=libQ.trim().toLowerCase(),secs=LIB[S.mode].secs;
 let h=S.mode==="gita"?`<button class="card gbtn" data-act="go" data-h="guide"><span style="flex:1"><span class="lab">Start here</span><br><b class="serif" style="font-size:19px;font-weight:500">A guide to the Bhagavad Gita</b></span><span class="arrow">›</span></button>`:"";
 h+=`<input class="search" id="libQ" type="search" placeholder="Search ${esc(MODEN[S.mode])} readings" value="${esc(libQ)}" style="width:100%;font:16px Inter,sans-serif;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px">`;
 const order=[...new Set(R.map(x=>x.sec))];
 for(const sname of order){const meta=secs.find(s=>s.t===sname)||{};const rows=R.map((x,i)=>[x,i]).filter(([x])=>x.sec===sname&&(!q||(x.t+" "+x.ref+" "+x.txt).toLowerCase().includes(q)));if(!rows.length)continue;
  h+=`<div class="shead"><h3>${esc(sname)}</h3>${meta.d?`<p>${esc(meta.d)}${meta.ch?" · "+esc(meta.ch):""}</p>`:""}</div><div class="rows">`+rows.map(([x,i])=>`<button class="row${i===ti?" cur":""}" data-act="read" data-id="${x.id}"><span class="n">${i+1}</span><span><b>${esc(x.t)}</b><small>${esc(x.ref)}${i===ti?" · today":""}</small></span><span class="dot${S.read[x.id]?" r":""}"></span></button>`).join("")+`</div>`}
 $("#libR").innerHTML=h;
 const srow=(arr,p)=>arr.map((x,i)=>`<button class="srow" data-act="begin" data-ref="${p}:${i}"><div class="art">${scene(x.s)}</div><span><b>${esc(x.t)}</b><small>${x.m?x.m+" min":esc(x.d)}${x.v?" · video guide":""}</small></span><span class="mute small nw">${doneRef(p+":"+i)?"Done":""}</span></button>`).join("");
 $("#libS").innerHTML=`<div class="shead"><h3>Guided meditations</h3><p>Recorded in a natural voice, with long pauses.</p></div>${srow(MED,"m")}<div class="shead"><h3>${MVL[S.mode]}</h3></div>${srow(MV,"mv")}<div class="shead"><h3>Small practices</h3><p>No timer. Carry one through your day.</p></div>${srow(GES,"g")}`;
 $("#libP").innerHTML=`<div class="shead"><h3>Paths</h3><p>Five-day journeys that combine readings and sessions.</p></div>`+PATHS.map(p=>{const n=S.paths[p.id]||0;return`<button class="card pcard" data-act="path" data-p="${p.id}"><div class="art">${scene(p.s)}</div><div class="pad"><h3>${esc(p.t)}</h3><div class="mute small">${n>=p.days.length?"Completed":n?"Day "+(n+1)+" of "+p.days.length:esc(p.d)}</div><div class="bar"><i style="width:${n/p.days.length*100}%"></i></div></div></button>`}).join("");
}

/* ---------- reader ---------- */
const CREDIT={gita:"Plain-language renderings of the Bhagavad Gita with verse references, and retellings of traditional stories, written for this app. Not a formal translation.",tao:"Plain-language renderings of the Tao Te Ching and retellings of Zhuangzi, Liezi and the Huainanzi, written for this app. Not formal translations.",zen:"Plain-language retellings of Buddhist teachings, Zen stories, the Gateless Gate (1228) and the Ten Ox-Herding Pictures, written for this app. Not formal translations."};
function openRead(id){location.hash="read-"+id}
function renderRead(id){const i=R.findIndex(x=>x.id===id);if(i<0){go("library");return}const x=R[i],pv=R[i-1],nx=R[i+1];
 const paras=t=>t.split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join("");
 $("#v-read").innerHTML=`<div class="rd-top"><button class="back" data-act="back">‹ Library</button><span class="mute small">${i+1} of ${R.length}</span></div>
 <div class="art">${scene(x.s)}</div>
 <div class="lab sl">${esc(x.sec)}</div><h1>${esc(x.t)}</h1><p class="ref">${esc(x.ref)}</p>
 <div class="txt">${paras(x.txt)}</div>
 ${x.story?`<div class="story"><div class="lab">A story · ${esc(x.story.src)}</div><h3>${esc(x.story.t)}</h3><p>${esc(x.story.x)}</p></div>`:""}
 <h4>What it means</h4><p class="mean">${esc(x.mean)}</p>
 <h4>Practice</h4><div class="prac"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.4 2.4 4.6-5"/></svg><p>${esc(x.act)}</p></div>
 <h4>Reflect</h4><p class="q">${esc(x.q)}</p><textarea id="refl" placeholder="Write a line or two."></textarea>
 <div class="rd-foot"><button class="chip${S.read[x.id]?" on":""}" data-act="markread" data-id="${x.id}">${S.read[x.id]?"Read ✓":"Mark as read"}</button><button class="btn" data-act="saverefl" data-id="${x.id}">Save reflection</button></div>
 <div class="navp">${pv?`<button data-act="read" data-id="${pv.id}"><small>‹ Previous</small><b>${esc(pv.t)}</b></button>`:"<span></span>"}${nx?`<button class="nx" data-act="read" data-id="${nx.id}"><small>Next ›</small><b>${esc(nx.t)}</b></button>`:"<span></span>"}</div>
 <p class="credit">${CREDIT[S.mode]}</p>`;
}
function markRead(id,on){if(on===undefined)on=!S.read[id];if(on){S.read[id]=1;if(!doneRef("r:"+id))logP("r:"+id,3)}else delete S.read[id];save()}

/* ---------- guide & paths ---------- */
function renderGuide(){const G=window.GITA.GUIDE,secs=LIB.gita.secs;
 $("#v-guide").innerHTML=`<div class="rd-top"><button class="back" data-act="back">‹ Back</button><span></span></div>
 <article class="card ghero" style="margin-top:10px"><div class="art">${scene("sunrise")}</div><div class="pad"><div class="lab">Guide</div><h1 style="font-size:32px;margin:6px 0 10px">The Bhagavad Gita, for everyday life</h1><p style="margin:0">${G.intro}</p></div></article>
 <div class="sec"><h2>The story in one minute</h2><p class="serif" style="font-size:19px;line-height:1.55;margin:0">${G.story}</p></div>
 <div class="sec"><h2>Four paths</h2><p class="mute small" style="margin:-6px 0 12px">Different temperaments, one peace. Start with the path that fits you.</p><div class="g4">${G.yogas.map(y=>{const si=parseInt(y[3].replace(/\D/g,""))-1;return`<div class="card"><div class="lab">${y[1]}</div><h3>${y[0]}</h3><p class="small" style="margin:6px 0 10px">${y[2]}</p><button class="chip" data-act="gsec" data-s="${si}">Read this theme</button></div>`}).join("")}</div></div>
 <div class="sec"><h2>How the readings are organized</h2><p class="mute small" style="margin:-6px 0 12px">The Gita's ideas recur across its 18 chapters. Here its key verses are grouped into nine themes, in the order most people need them.</p>${secs.map((s,i)=>{const n=R.filter(x=>x.sec===s.t).length;return`<button class="card line" data-act="gsec" data-s="${i}"><span><span class="lab">Theme ${i+1} · ${n} readings · ${esc(s.ch)}</span><br><b>${esc(s.t)}</b><br><span class="mute small">${esc(s.d)}</span></span><span class="arrow">›</span></button>`}).join("")}</div>
 <div class="sec"><h2>Key words</h2><dl class="kw">${G.words.map(w=>`<dt>${w[0]}</dt><dd>${w[1]}</dd>`).join("")}</dl></div>
 <div class="sec"><h2>The 18 chapters</h2><div class="chl">${G.chapters.map(c=>`<div><span class="mute">${c[0]}</span><span><b>${c[1]}</b><small>${c[2]}</small></span></div>`).join("")}</div></div>
 <div class="sec"><h2>How to practice with this app</h2><ol class="how">${G.how.map(h=>`<li>${h}</li>`).join("")}</ol></div>`}
function renderPath(id){const p=PATHS.find(x=>x.id===id);if(!p){go("library");return}const n=S.paths[p.id]||0;
 $("#v-path").innerHTML=`<div class="rd-top"><button class="back" data-act="back">‹ Back</button><span class="mute small">${Math.min(n,p.days.length)} of ${p.days.length} days</span></div>
 <article class="card" style="margin-top:10px"><div class="art" style="height:160px">${scene(p.s)}</div><div class="pad"><div class="lab">Path · ${p.days.length} days</div><h1 style="font-size:32px;margin:6px 0 6px">${esc(p.t)}</h1><p class="mute" style="margin:0">${esc(p.d)}</p><div class="bar"><i style="width:${n/p.days.length*100}%"></i></div></div></article>`+
 p.days.map((d,i)=>{const it=res(d[2]);if(i!==n)return`<div class="card pad" style="margin-top:10px;${i<n?"opacity:.6":""}"><div class="lab">Day ${i+1}${i<n?" · done":""}</div><h3 style="font-size:20px;margin-top:4px">${esc(d[0])}</h3></div>`;
  return`<div class="card pad" style="margin-top:10px"><div class="lab">Day ${i+1} · today</div><h3 style="font-size:22px;margin:4px 0 8px">${esc(d[0])}</h3><p style="margin:0 0 12px">${esc(d[1])}</p><button class="chip" data-act="begin" data-ref="${d[2]}">${esc(it.lab)}: ${esc(it.t)}${it.m?" · "+it.m+" min":""}</button><p class="serif" style="font-style:italic;font-size:19px;margin:16px 0 10px">${esc(d[3])}</p><textarea id="pathNote" placeholder="A few words."></textarea><div class="row2" style="margin-top:10px"><span></span><button class="btn" data-act="pdone" data-p="${p.id}">Complete day ${i+1}</button></div></div>`}).join("")+
 (n>=p.days.length?`<div class="card pad" style="margin-top:10px"><h3>Path complete.</h3><p class="mute">Walk it again any time.</p><button class="btn ghost" data-act="preset" data-p="${p.id}">Start over</button></div>`:"");}

/* ---------- you ---------- */
function renderYou(){const now=new Date(),mon=monday(now);let mins=0,bars=[];
 for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const e=S.log[key(d)];const m=e?e.min:0;mins+=m;bars.push([DN[d.getDay()].slice(0,1),m,key(d)===key(now),!!e])}
 const mx=Math.max(10,...bars.map(b=>b[1]));
 $("#wbars").innerHTML=bars.map(b=>`<div class="wb${b[2]?" today":""}"><div><i style="height:${b[3]?Math.max(4,b[1]/mx*100):0}%"></i></div><span class="nw">${b[1]||(b[3]?"✓":"")}</span><span class="mute">${b[0]}</span></div>`).join("");
 $("#stStreak").textContent=streak();$("#stWeek").textContent=mins;$("#stDays").textContent=Object.keys(S.log).length;
 const dd=bars.filter(b=>b[3]).length;$("#rwSum").textContent=dd?`You practiced on ${dd} day${dd>1?"s":""} this week, ${mins} minute${mins===1?"":"s"} in all.`:"No practice logged this week yet. The rewind still helps.";
 $("#jFilter").innerHTML=[["all","All"],["gita","Gita"],["tao","Tao"],["zen","Zen"]].map(([k,n])=>`<button class="chip${jf===k?" on":""}" data-act="jf" data-f="${k}">${n}</button>`).join("");
 const JL=S.journal.filter(j=>jf==="all"||(j.md||"tao")===jf);
 $("#entries").innerHTML=JL.length?JL.slice(0,80).map(j=>`<div class="entry"><div class="h"><span>${({gita:"Gita",zen:"Zen",tao:"Tao"})[j.md||"tao"]} · ${esc(new Date(j.ts).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}))}${j.p?" · "+esc(j.p):""}</span><button class="del" data-act="jdel" data-id="${esc(j.id)}">Delete</button></div><p>${esc(j.x)}</p></div>`).join(""):`<p class="mute small">Your notes and reflections will gather here.</p>`;
 $("#vMode").innerHTML=[["rec","Recorded voice"],["phone","Phone voice"],["off","No voice"]].map(([k,n])=>`<button class="chip${(S.vmode||"rec")===k?" on":""}" data-act="vmode" data-v="${k}">${n}</button>`).join("");
}

function render(){const M=S.mode;$("#mGita").classList.toggle("on",M==="gita");$("#mTao").classList.toggle("on",M==="tao");$("#mZen").classList.toggle("on",M==="zen");
 renderToday();renderLib();renderYou();renderBreathe();
 const h=location.hash.slice(1);if(h.startsWith("read-"))renderRead(h.slice(5));else if(h==="guide"&&M==="gita")renderGuide();else if(h.startsWith("path-"))renderPath(h.slice(5));}

/* ---------- audio ---------- */
/*@@AUDIO@@*/
function duck(l){try{if(cur&&AC)cur.out.gain.setTargetAtTime(l,AC.currentTime,.35)}catch(e){}}
VA.addEventListener("play",()=>duck(.4));VA.addEventListener("ended",()=>duck(1));VA.addEventListener("pause",()=>duck(1));

/* ---------- player ---------- */
const REM=["If your mind has wandered, gently come back.","Let the breath be easy and natural.","Nothing to fix. Just be here.","Soften the shoulders, the jaw, the belly.","Notice this moment, just as it is.","Rest here, a little longer.","When a thought arrives, let it pass like a cloud.","Feel the body breathing on its own."];
const END="Slowly open your eyes. Thank you for practicing.";
const ICON={play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'};
const P={it:null,t:0,run:false,ev:[],ei:0,done:false,line:-1};
function openPlayer(it){const T=it.m*60,L=it.l,per=T/L.length,ev=[];let k=Math.floor(Math.random()*REM.length);
 L.forEach((x,i)=>{ev.push({t:i*per,x,i});if(it.rem&&per>70)ev.push({t:i*per+per*.55,x:REM[k++%REM.length],r:1})});
 if(T>90)ev.push({t:T-14,x:END,r:1});ev.sort((a,b)=>a.t-b.t);
 Object.assign(P,{it,t:-3,run:false,ev,ei:0,done:false,line:-1});
 $("#pLab").textContent=it.lab+" · "+it.m+" min";$("#pTitle").textContent=it.t;$("#pLine").textContent="Find a comfortable position. Press play when you're ready.";$("#pSub").textContent="";
 $("#pVid").innerHTML=it.v&&it.v.length?it.v.map(([l,id])=>`<a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener" data-act="vid" data-id="${esc(id)}">▷ ${esc(l)}</a>`).join("")+`<span class="small" style="opacity:.6;width:100%">Video guides need internet</span>`:"";
 $("#pRun").style.display="";$("#pCtl").style.display="";$("#pDone").classList.remove("on");$("#pNote").value="";
 $("#voiceBtn").textContent="Voice: "+(voice?"on":"off");$("#voiceBtn").classList.toggle("on",voice);
 $("#player").classList.add("on","paused");$("#pPlay").innerHTML=ICON.play;document.body.style.overflow="hidden";paintP();paintSnd()}
function closePlayer(){if(P.run&&P.t>60&&!P.done)logP(P.it.ref,P.t/60);P.run=false;hush();$("#player").classList.remove("on");document.body.style.overflow=""}
function fire(e){if(e.r){$("#pSub").textContent=e.x;if(voice)say(e.x);return}
 P.line=e.i;const el=$("#pLine");el.classList.add("fade");setTimeout(()=>{el.textContent=e.x;el.classList.remove("fade")},300);$("#pSub").textContent="";if(voice)say(e.x)}
function paintP(){if(!P.it)return;const T=P.it.m*60,t=Math.max(0,P.t),left=Math.max(0,T-t);$("#pBar").style.width=Math.min(100,t/T*100)+"%";$("#pLeft").textContent=Math.floor(left/60)+":"+String(Math.floor(left%60)).padStart(2,"0")+" left";$("#pStep").textContent=P.line<0?"":(P.line+1)+" / "+P.it.l.length}
function finishP(){P.run=false;P.done=true;hush();bowl();logP(P.it.ref,P.it.m);$("#pRun").style.display="none";$("#pCtl").style.display="none";$("#pDone").classList.add("on");$("#pSaved").textContent=P.it.m+" minutes added to today."}
function tickP(dt){if(!P.run)return;P.t+=dt;while(P.ei<P.ev.length&&P.ev[P.ei].t<=P.t){fire(P.ev[P.ei]);P.ei++}if(P.t>=P.it.m*60)finishP();paintP()}
function setPlay(on){P.run=on;$("#player").classList.toggle("paused",!on);$("#pPlay").innerHTML=on?ICON.pause:ICON.play}

/* ---------- breathe & sit ---------- */
/*@@BREATHE@@*/

let last=performance.now(),awakeOn=false;
setInterval(()=>{const n=performance.now(),dt=Math.min(7200,Math.max(0,(n-last)/1000));last=n;tickP(dt);tickB(dt);tickT(dt);
 const want=!!(B.run||T.run||P.run);if(want!==awakeOn){awakeOn=want;try{A&&typeof A.keepAwake==="function"&&A.keepAwake(want?1:0)}catch(e){}}},100);

/* ---------- routing ---------- */
function go(h){if(location.hash!=="#"+h)location.hash=h;else route()}
function route(){if($("#player").classList.contains("on"))closePlayer();let h=location.hash.slice(1)||"today";let v=h;
 if(h.startsWith("read-"))v="read";else if(h.startsWith("path-"))v="path";
 if(v==="guide"&&S.mode!=="gita")v=h="library";
 if(!$("#v-"+v)){v=h="today"}
 if(v==="read")renderRead(h.slice(5));if(v==="guide")renderGuide();if(v==="path")renderPath(h.slice(5));
 $$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));
 const tab={read:"library",guide:"library",path:"library"}[v]||v;$$("nav.tabs a").forEach(a=>a.classList.toggle("on",a.dataset.v===tab));
 window.scrollTo(0,0)}
addEventListener("hashchange",route);

/* ---------- onboarding ---------- */
let ob=0;
function renderOnb(){const el=$("#onbIn"),dots=`<div class="odots">${[0,1,2].map(i=>`<i class="${i===ob?"on":""}"></i>`).join("")}</div>`;
 if(ob===0)el.innerHTML=`<div class="art" style="height:220px;border-radius:26px">${scene("lotus")}</div><h1>Welcome to Windless</h1><p class="mute" style="margin:-6px 0 0;font-style:italic">"Like a lamp in a windless place, the steady mind does not flicker." (Bhagavad Gita 6.19)</p><p>A few quiet minutes a day with three great traditions: the Bhagavad Gita, the Tao and Zen. Readings with stories, guided meditations in a calm voice, breathing and gentle movement. Everything works offline.</p><label class="mute small" for="onbName">What should we call you? (optional)</label><input id="onbName" type="text" value="${esc(S.name||"")}" style="width:100%;font:16px Inter,sans-serif;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px"><button class="btn" data-act="onbnext" style="width:100%">Begin</button>${dots}`;
 else if(ob===1)el.innerHTML=`<h1>Where would you like to start?</h1><p>You can switch any time from the top of the screen.</p>${[["gita","Bhagavad Gita","Steady mind, wise action, devotion.","lotus"],["tao","Tao","Softness, simplicity, flowing with life.","mountain"],["zen","Zen","Direct experience, just this moment.","enso"]].map(([k,n,d,s])=>`<button class="opt${S.mode===k?" on":""}" data-act="onbmode" data-m="${k}"><div class="art">${scene(s)}</div><span><b>${n}</b><small>${d}</small></span></button>`).join("")}<button class="btn" data-act="onbnext" style="width:100%">Continue</button>${dots}`;
 else el.innerHTML=`<h1>A gentle daily reminder?</h1><p>One notification a day with that day's practice. You can change it later in You.</p><input type="time" id="onbTime" value="07:30"><button class="btn" data-act="onbrem" style="width:100%">Remind me</button><button class="btn ghost" data-act="onbdone" style="width:100%">Not now</button>${dots}`}
function closeOnb(){S.onb=1;save();$("#onb").classList.remove("on");render()}

/* ---------- events ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
 if(a==="go"){go(b.dataset.h);if(b.dataset.rw)setTimeout(()=>$("#rw").scrollIntoView({behavior:"smooth"}),80)}
 else if(a==="begin")begin(b.dataset.ref);
 else if(a==="day"){selDay=b.dataset.k;renderToday()}
 else if(a==="tread")openRead(R[readI(new Date())].id);
 else if(a==="read")openRead(b.dataset.id);
 else if(a==="back"){if(history.length>1)history.back();else go("library")}
 else if(a==="lt"){libTab=b.dataset.t;renderLib()}
 else if(a==="markread"){markRead(b.dataset.id);renderRead(b.dataset.id)}
 else if(a==="saverefl"){const x=R.find(y=>y.id===b.dataset.id);if(addNote(x.t+": "+x.q,$("#refl").value)){$("#refl").value="";markRead(x.id,true);renderRead(x.id);b.textContent="Saved"}}
 else if(a==="gsec"){const s=LIB.gita.secs[+b.dataset.s];const x=R.find(y=>y.sec===s.t);if(x)openRead(x.id)}
 else if(a==="path")location.hash="path-"+b.dataset.p;
 else if(a==="pdone"){const p=PATHS.find(x=>x.id===b.dataset.p),n=S.paths[p.id]||0;addNote(p.t+" · Day "+(n+1),($("#pathNote")||{}).value);S.paths[p.id]=n+1;if(!S.log[key(new Date())])logP("path:"+p.id,0);save();renderPath(p.id);render()}
 else if(a==="preset"){S.paths[b.dataset.p]=0;save();renderPath(b.dataset.p);render()}
 else if(a==="mode"){const m=b.dataset.m;if(m!==S.mode){S.mode=m;if(!S.starts[m])S.starts[m]=key(new Date());useMode(m);selDay=key(new Date());libQ="";save();const h=location.hash.slice(1);if(h.startsWith("read-")||h.startsWith("path-")||h==="guide")go("library");render();syncBar();const r=remState();if(r&&r.on)pushDays()}}
 else if(a==="theme"){const t=document.documentElement.dataset.theme==="dark"?"light":"dark";try{sessionStorage.setItem("sw-theme",t)}catch(err){}applyTheme(t)}
 else if(a==="jsave"){if(addNote("",$("#jText").value))$("#jText").value=""}
 else if(a==="rwsave"){if(addNote("Weekly Rewind",$("#rwText").value)){$("#rwText").value="";if(!doneRef("rw"))logP("rw",5)}}
 else if(a==="jdel"){S.journal=S.journal.filter(j=>j.id!==b.dataset.id);save();renderYou()}
 else if(a==="jf"){jf=b.dataset.f;renderYou()}
 else if(a==="vmode"){S.vmode=b.dataset.v;save();renderYou()}
 else if(a==="vprev"){ac();say("Settle into a comfortable position. Let your breath arrive on its own, and let your shoulders soften.")}
 else if(a==="rtoggle"){const r=remState();if(!r)return;if(r.on)A.cancelReminder();else{const [h,m]=($("#rTime").value||"07:30").split(":").map(Number);A.setReminder(h,m);pushDays()}paintRem()}
 else if(a==="rtest"){try{A&&A.test()}catch(err){}}
 else if(a==="seg")setSeg(b.dataset.m);
 else if(a==="pat"){if(B.run)bEnd(false);B.p=b.dataset.p;renderBreathe()}
 else if(a==="bmin"){if(!B.run){B.mins=+b.dataset.m;renderBreathe()}}
 else if(a==="bcue"){S.bcue=b.dataset.c;save();if(B.run){if(S.bcue==="swell"&&!SW){swellStart();swellTo(PAT[B.p].s[B.si][0],1)}else if(S.bcue!=="swell")swellStop()}renderBreathe();if(!B.run)cue("in",3)}
 else if(a==="bstart"){ac();if(B.run)bEnd(false);else{Object.assign(B,{run:true,si:0,st:0,el:0,pre:2});b.textContent="Stop";bowl();if((S.bcue||"chime")==="swell")swellStart();$("#bLab").textContent="Get ready";$("#bCnt").textContent=""}}
 else if(a==="dim"){$("#dim").style.display="grid";$("#dimLab").textContent=B.run?SL[PAT[B.p].s[B.si][0]]:""}
 else if(a==="undim")$("#dim").style.display="none";
 else if(a==="smin"){if(!T.run){T.mins=+b.dataset.m;T.el=0;renderBreathe()}}
 else if(a==="sbell"){T.bell=+b.dataset.m;renderBreathe()}
 else if(a==="sstart"){ac();if(T.run){T.run=false;b.textContent="Resume"}else{if(T.el>=T.mins*60)T.el=0;if(T.el===0){bowl();T.nb=T.bell*60}T.run=true;b.textContent="Pause";$("#sNote").textContent="Sitting"}}
 else if(a==="sreset"){if(T.run&&T.el>=60)logP("sit",T.el/60);T.run=false;T.el=0;$("#sBtn").textContent="Start";$("#sNote").textContent="Bell at start and end";paintT()}
 else if(a==="snd"){ac();playSound(b.dataset.s)}
 else if(a==="play"){ac();if(P.run){setPlay(false);try{VA.pause()}catch(err){}hushPhone()}else{if(P.t<=-3)bowl();setPlay(true);try{if(VA.src&&!VA.ended&&VA.currentTime>0)VA.play().catch(()=>{})}catch(err){}}}
 else if(a==="restart"){hush();P.t=-1;P.ei=0;P.line=-1;$("#pLine").textContent="Beginning again…";paintP()}
 else if(a==="next"){if(!P.it)return;const nx=P.ev.slice(P.ei).find(x=>!x.r);if(nx){P.t=nx.t;if(!P.run)setPlay(true)}}
 else if(a==="voice"){voice=!voice;S.voiceOn=voice;save();b.textContent="Voice: "+(voice?"on":"off");b.classList.toggle("on",voice);if(!voice)hush()}
 else if(a==="vid"){if(A&&typeof A.openUrl==="function"){e.preventDefault();try{A.openUrl("https://www.youtube.com/watch?v="+b.dataset.id)}catch(err){}}}
 else if(a==="pnote"){addNote(P.it.t,$("#pNote").value);closePlayer()}
 else if(a==="close")closePlayer();
 else if(a==="onbnext"){if(ob===0){const n=($("#onbName")||{}).value;S.name=(n||"").trim().slice(0,30);save()}ob++;renderOnb()}
 else if(a==="onbmode"){const m=b.dataset.m;S.mode=m;if(!S.starts[m])S.starts[m]=key(new Date());useMode(m);save();renderOnb();syncBar()}
 else if(a==="onbrem"){try{if(A&&typeof A.setReminder==="function"){const [h,m]=($("#onbTime").value||"07:30").split(":").map(Number);A.setReminder(h,m);pushDays()}}catch(err){}closeOnb();paintRem()}
 else if(a==="onbdone")closeOnb();
});
document.addEventListener("input",e=>{if(e.target.id==="libQ"){libQ=e.target.value;const pos=e.target.selectionStart;renderLib();const q=$("#libQ");q.focus();try{q.setSelectionRange(pos,pos)}catch(err){}}});
$("#vol").addEventListener("input",e=>{if(master)master.gain.value=+e.target.value});
addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#player").classList.contains("on"))closePlayer()});

/* ---------- native bridge ---------- */
/*@@BRIDGE@@*/
function pushDays(){if(!A)return;const d=new Date();for(let i=0;i<60;i++){const it=res(plan(d)),rd=R[readI(d)];try{A.setDay(key(d),(it.kind==="read"?"Today's reading: ":it.lab+": "+it.t+". Reading: ")+rd.t+".")}catch(e){}d.setDate(d.getDate()+1)}}
{const r=remState();if(r&&r.on)pushDays()}
render();route();
if(!S.onb){$("#onb").classList.add("on");renderOnb()}
setSync(A?"Saved on this phone":"Saved in this browser");
