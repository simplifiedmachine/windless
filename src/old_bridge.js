function remState(){if(!A)return null;try{const v=A.getReminder();return{on:v>=10000,h:Math.floor(v%10000/100),m:v%100}}catch(e){return null}}
const p2=n=>String(n).padStart(2,"0");
function paintRem(){const r=remState();
 if(!r){$("#rBtn").disabled=true;$("#rTest").disabled=true;$("#rNote").textContent="Reminders work in the Android app.";return}
 $("#rTime").value=p2(r.h)+":"+p2(r.m);
 $("#rState").textContent=r.on?"On, every day at "+new Date(2000,0,1,r.h,r.m).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}):"Off";
 $("#rBtn").textContent=r.on?"Turn off":"Turn on";$("#rBtn").classList.toggle("ghost",r.on);
 $("#rNote").textContent=r.on?"If nothing arrives, allow notifications for Still Water in your phone's settings.":"";}
function pushDays(){if(!A)return;const d=new Date();for(let i=0;i<60;i++){const it=res(plan(d)),c=CH[taoI(d)];try{A.setDay(key(d),it.kind==="tao"?it.lab+". "+it.t+".":it.lab+": "+it.t+". "+(c[4]||"Tao chapter "+c[0])+".")}catch(e){}d.setDate(d.getDate()+1)}}
$("#rTime").addEventListener("change",()=>{const r=remState();if(r&&r.on){const [h,m]=$("#rTime").value.split(":").map(Number);A.setReminder(h,m);paintRem()}});
function syncBar(){try{if(!A||typeof A.setBar!=="function")return;const m=getComputedStyle($(".top")).backgroundColor.match(/\d+/g);if(m)A.setBar((255<<24)|(m[0]<<16)|(m[1]<<8)|(+m[2]))}catch(e){}}
const SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',MOON='<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
function applyTheme(t){document.documentElement.dataset.theme=t;const b=$("#tBtn");b.innerHTML=t==="dark"?SUN:MOON;b.setAttribute("aria-label",t==="dark"?"Switch to light mode":"Switch to dark mode");syncBar()}
applyTheme(document.documentElement.dataset.theme==="dark"?"dark":"light");
if(A)$("#voiceBtn").style.display="";
paintRem();{const r=remState();if(r&&r.on)pushDays()}
const vLabel=v=>{let ln=v.lang;try{ln=new Intl.DisplayNames(["en"],{type:"language"}).of(v.lang)}catch(e){}const m=v.name.match(/-x-([a-z0-9]+)-/i);return ln+" · "+(m?"voice "+m[1].toUpperCase():v.name)+" · "+(v.net?"online, most natural":"offline")+(v.q>=400?"":" · basic")};
let vTries=0;
function renderVoice(){const sel=$("#vSel");$("#vRate").value=S.vrate||.82;
 if(!A||typeof A.getVoices!=="function"){sel.innerHTML="<option>Available in the Android app</option>";sel.disabled=true;$("#vNow").textContent="";return}
 const best=bestVoice(),L=VLIST.slice().sort((a,b)=>vScore(b)-vScore(a));
 if(!L.length){sel.innerHTML="<option>Loading voices…</option>";if(vTries++<8)setTimeout(renderVoice,1200);return}
 sel.disabled=false;sel.innerHTML=`<option value="auto">Auto (recommended)</option>`+L.map(v=>`<option value="${esc(v.name)}">${esc(vLabel(v))}</option>`).join("");
 sel.value=S.vsel&&L.some(v=>v.name===S.vsel)?S.vsel:"auto";const cv=L.find(v=>v.name===best);$("#vNow").textContent=cv?"Using: "+vLabel(cv):""}
$("#vSel").addEventListener("change",e=>{S.vsel=e.target.value;curVoice="";save();renderVoice()});
$("#vRate").addEventListener("change",e=>{S.vrate=+e.target.value;save()});
setTimeout(renderVoice,800);
