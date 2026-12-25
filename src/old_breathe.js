const B={p:"calm",mins:3,run:false,si:0,st:0,el:0};
const T={mins:10,bell:0,run:false,el:0,nb:0};
const SC={in:1,hold:1,out:.55,rest:.55},SL={in:"Breathe in",hold:"Hold",out:"Breathe out",rest:"Hold"};
const CUES=[["chime","Chime","A soft bowl tone: higher to breathe in, lower to breathe out, a tiny tick to hold."],["swell","Swell","A soft tone that rises as you breathe in and fades as you breathe out. Follow it like a wave."],["voice","Voice","The guide voice says breathe in, hold, breathe out."],["vibrate","Vibrate","Gentle buzzes: one to breathe in, two to breathe out."],["none","None","No cues. Watch the circle."]];
function ding(f,dur,vol){try{const a=ac(),t=a.currentTime;[[1,1],[2.76,.22],[5.4,.06]].forEach(([m,v])=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur/(1+(m-1)*.4));o.connect(g).connect(master);o.start(t);o.stop(t+dur+.2)})}catch(e){}}
let SW=null;
function swellStart(){try{const a=ac(),g=a.createGain();g.gain.value=.02;g.connect(master);const o1=a.createOscillator(),o2=a.createOscillator(),og=a.createGain();o1.frequency.value=174;o2.frequency.value=261;og.gain.value=.5;o1.connect(og);o2.connect(og);og.connect(g);
 const nz=a.createBufferSource(),nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),nd=nb.getChannelData(0),pk=pinkGen();for(let i=0;i<nd.length;i++)nd[i]=pk()*3;nz.buffer=nb;nz.loop=true;const bp=a.createBiquadFilter();bp.type="bandpass";bp.frequency.value=600;bp.Q.value=.7;nz.connect(bp).connect(g);
 o1.start();o2.start();nz.start();SW={g,o1,o2,bp,nodes:[o1,o2,nz]}}catch(e){SW=null}}
function swellTo(ph,secs){if(!SW)return;const a=ac(),t=a.currentTime,up=ph==="in",dn=ph==="out";const P=[[SW.g.gain,up?.3:dn?.025:null],[SW.o1.frequency,up?196:dn?174:null],[SW.o2.frequency,up?294:dn?261:null],[SW.bp.frequency,up?1500:dn?500:null]];
 P.forEach(([p,v])=>{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);if(v!==null)p.linearRampToValueAtTime(v,t+secs)})}
function swellStop(){if(!SW)return;const s=SW,a=ac(),t=a.currentTime;SW=null;s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(s.g.gain.value,t);s.g.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>s.nodes.forEach(n=>{try{n.stop()}catch(e){}}),1500)}
function cue(ph,secs){const c=S.bcue||"chime";
 if(c==="chime"){if(ph==="in")ding(528,1.6,.22);else if(ph==="out")ding(352,1.9,.22);else ding(880,.4,.07)}
 else if(c==="swell")swellTo(ph,secs);
 else if(c==="voice")say(SL[ph]);
 else if(c==="vibrate"){try{navigator.vibrate&&navigator.vibrate(ph==="in"?[70]:ph==="out"?[60,90,60]:[25])}catch(e){}}}
function bStep(){const s=PAT[B.p].s[B.si],o=$("#orb");o.style.transitionDuration=s[1]+"s";o.style.transform="scale("+SC[s[0]]+")";$("#bLab").textContent=SL[s[0]];$("#dimLab").textContent=SL[s[0]];cue(s[0],s[1])}
function bEnd(full){B.run=false;swellStop();$("#dimLab").textContent=full?"Well done":"";const o=$("#orb");o.style.transitionDuration="1.5s";o.style.transform="scale(.55)";$("#bLab").textContent=full?"Well done":"Ready";$("#bCnt").textContent="";$("#bBtn").textContent="Start";if(full){bowl();logP("b:"+B.p,B.mins)}else if(B.el>=60)logP("b:"+B.p,B.el/60);renderBreathe()}
function tickB(dt){if(!B.run)return;if(B.pre>0){B.pre-=dt;if(B.pre<=0){B.pre=0;bStep()}return}const ss=PAT[B.p].s;B.st+=dt;B.el+=dt;let st=0;while(B.st>=ss[B.si][1]&&st++<999){B.st-=ss[B.si][1];B.si=(B.si+1)%ss.length}if(st)bStep();$("#bCnt").textContent=Math.ceil(ss[B.si][1]-B.st);const l=B.mins*60-B.el;$("#bLeft").textContent=Math.floor(l/60)+":"+String(Math.floor(l%60)).padStart(2,"0")+" left";if(l<=0)bEnd(true)}
function tickT(dt){if(!T.run)return;T.el+=dt;const tot=T.mins*60;if(T.bell&&T.el>=T.nb&&T.el<tot-2){bowl();T.nb+=T.bell*60}if(T.el>=tot){T.run=false;T.el=tot;bowl();logP("sit",T.mins);$("#sBtn").textContent="Start";$("#sNote").textContent="Session complete"}paintT()}
function paintT(){const tot=T.mins*60,l=Math.max(0,tot-T.el);$("#sTime").textContent=Math.floor(l/60)+":"+String(Math.floor(l%60)).padStart(2,"0");$("#sArc").setAttribute("stroke-dashoffset",(565.5*(T.el/tot)).toFixed(1))}
function renderBreathe(){
 $("#patChips").innerHTML=PK.map(k=>`<button class="chip${B.p===k?" on":""}" data-act="pat" data-p="${k}">${PAT[k].n}</button>`).join("");$("#patDesc").textContent=PAT[B.p].d;
 $("#bCue").innerHTML=CUES.map(([k,n])=>`<button class="chip${(S.bcue||"chime")===k?" on":""}" data-act="bcue" data-c="${k}">${n}</button>`).join("");$("#cueDesc").textContent=(CUES.find(c=>c[0]===(S.bcue||"chime"))||CUES[0])[2];
 $("#bMin").innerHTML=[1,3,5,10].map(m=>`<button class="chip${B.mins===m?" on":""}" data-act="bmin" data-m="${m}">${m} min</button>`).join("");
 if(!B.run)$("#bLeft").textContent=B.mins+" min";
 $("#sMin").innerHTML=[5,10,15,20,30].map(m=>`<button class="chip${T.mins===m?" on":""}" data-act="smin" data-m="${m}">${m}</button>`).join("");
 $("#sBell").innerHTML=[[0,"None"],[5,"Every 5 min"],[10,"Every 10 min"]].map(([m,n])=>`<button class="chip${T.bell===m?" on":""}" data-act="sbell" data-m="${m}">${n}</button>`).join("");
 if(!T.run)paintT();paintSnd();
}
function setSeg(m){seg=m;$("#segB").classList.toggle("on",m==="b");$("#segS").classList.toggle("on",m==="s");$("#modeB").style.display=m==="b"?"":"none";$("#modeS").style.display=m==="s"?"":"none"}

