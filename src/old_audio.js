let AC=null,master=null,cur=null,curSnd="off";
function ac(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=+$("#vol").value;master.connect(AC.destination)}if(AC.state==="suspended")AC.resume();return AC}
const SND=[["off","Silence"],["stream","River"],["rain","Rain"],["ocean","Ocean"],["wind","Wind"],["fire","Fire"],["night","Night"],["bowls","Bowls"]],SB={};
const rnd=Math.random,TAU=Math.PI*2,lpK=(f,sr)=>1-Math.exp(-TAU*f/sr);
function pinkGen(){let b0=0,b1=0,b2=0;return()=>{const w=rnd()*2-1;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;return(b0+b1+b2+w*.1848)*.11}}
function brownGen(){let l=0;return()=>{l=(l+.02*(rnd()*2-1))/1.02;return l*3.5}}
function gen(kind){const a=ac(),sr=a.sampleRate,len={stream:16,rain:16,ocean:27,wind:30,fire:16,night:12,bowls:30}[kind],n=Math.floor(sr*len);
 const b=a.createBuffer(2,n,sr),C=[b.getChannelData(0),b.getChannelData(1)];
 const add=(i,v,p)=>{i=((i%n)+n)%n;C[0][i]+=v*(1-p*.7);C[1][i]+=v*(.3+p*.7)};
 const bed=(gain,lo,hi,src)=>{for(let c=0;c<2;c++){const g=src==="brown"?brownGen():src==="white"?(()=>rnd()*2-1):pinkGen(),D=C[c],kl=lpK(hi,sr),kh=lpK(lo,sr);let l=0,h=0;for(let i=0;i<n;i++){l+=kl*(g()-l);h+=kh*(l-h);D[i]+=(l-h)*gain}}};
 if(kind==="stream"){
  for(let c=0;c<2;c++){const g=pinkGen(),br=brownGen(),D=C[c],kh=lpK(160,sr);let l=0,d=0,pw=0,hp=0;
   const R=[[.4,1.2,0,0,0],[.08,.25,0,0,0],[.02,.06,0,0,0]],ks=[lpK(1.5,sr),lpK(6,sr),lpK(30,sr)];
   for(let i=0;i<n;i++){
    for(let r=0;r<3;r++){const q=R[r];if(--q[4]<=0){q[2]=rnd();q[4]=Math.floor(sr*(q[0]+rnd()*(q[1]-q[0])))}q[3]+=ks[r]*(q[2]-q[3])}
    const eS=R[0][3],eM=R[1][3],eF=R[2][3],fc=900+2200*eM+900*eF;
    l+=lpK(fc,sr)*(g()-l);hp+=kh*(l-hp);d+=lpK(260,sr)*(br()-d);const w=rnd()*2-1,h=w-pw;pw=w;
    D[i]+=(l-hp)*(.6+.35*eS+.3*eF)+d*.1+h*(.008+eF*eF*.07)}}}
 else if(kind==="rain"){bed(.22,600,6000,"white");bed(.25,20,400);
  for(let j=0,nd=len*110;j<nd;j++){const t0=Math.floor(rnd()*n),L=Math.max(8,Math.floor((.002+rnd()*.006)*sr)),amp=Math.pow(rnd(),3)*.9+.05,p=rnd();let pw=0;
   for(let k=0;k<L*3;k++){const w=rnd()*2-1;add(t0+k,amp*(w-pw)*.5*Math.exp(-k/(L/3)),p);pw=w}}}
 else if(kind==="ocean"){for(let c=0;c<2;c++){const g=pinkGen(),D=C[c];let l=0,h=0,pw=0;const off=c*.35;
  for(let i=0;i<n;i++){const t=i/sr+off,ph=(t%9)/9,e=ph<.35?Math.pow(ph/.35,2):Math.exp(-(ph-.35)*5);l+=lpK(250+2200*e,sr)*(g()-l);const w=rnd()*2-1;h=w-pw;pw=w;D[i]+=l*(.25+.9*e)+h*e*e*.12}}}
 else if(kind==="wind"){for(let c=0;c<2;c++){const g=brownGen(),D=C[c];let lo=0,bd=0;
  for(let i=0;i<n;i++){const t=i/sr,f=420+180*Math.sin(TAU*t/15+c)+110*Math.sin(TAU*t/10+1.7*c),gu=.4+.35*(Math.sin(TAU*t/15+1.3*c)*.6+Math.sin(TAU*t/6)*.4+.5),f1=2*Math.sin(Math.PI*f/sr),x=g();lo+=f1*bd;const hi=x-lo-.22*bd;bd+=f1*hi;D[i]+=bd*gu*.9+x*.12}}}
 else if(kind==="fire"){bed(.6,20,500,"brown");bed(.04,2000,9000,"white");
  for(let j=0,nc=len*25;j<nc;j++){const t0=Math.floor(rnd()*n),L=Math.max(4,Math.floor((.0005+rnd()*.002)*sr)),amp=.2+rnd()*rnd()*.8,p=rnd();let pw=0;for(let k=0;k<L*3;k++){const w=rnd()*2-1;add(t0+k,amp*(w-pw)*Math.exp(-k/(L/3)),p);pw=w}}
  for(let j=0,np=Math.round(len*1.5);j<np;j++){const t0=Math.floor(rnd()*n),f=800+rnd()*1200,p=rnd(),K=Math.floor(.02*sr);for(let k=0;k<K;k++)add(t0+k,.9*Math.sin(TAU*f*k/sr)*Math.exp(-k/(.004*sr))*(rnd()*.5+.5),p)}}
 else if(kind==="night"){bed(.06,40,800);
  [[4300,.2,.75,.3],[4550,.8,.88,.14],[4800,.5,1.01,.09]].forEach(([f,p,T0,amp])=>{const cnt=Math.round(len/T0),T=len/cnt,st=rnd()*T,L=Math.floor(.018*sr);
   for(let q=0;q<cnt;q++)for(let u=0;u<3;u++){const t0=Math.floor((st+q*T+u*.034)*sr);for(let k=0;k<L;k++){const env=Math.pow(Math.sin(Math.PI*k/L),2);add(t0+k,amp*Math.sin(TAU*f*(t0+k)/sr)*env,p)}}})}
 else if(kind==="bowls"){bed(.02,20,300);
  [[0,196,.35],[15,262,.65]].forEach(([ts,f0,p])=>{[[1,1,14],[2.76,.45,8],[5.4,.2,4],[8.9,.08,2]].forEach(([m,am,dc])=>{const t0=Math.floor(ts*sr),K=Math.floor(Math.min(len,dc*4)*sr),f=f0*m;
   for(let k=0;k<K;k++){const t=k/sr,env=Math.min(1,t*200)*Math.exp(-t/dc);add(t0+k,am*env*(Math.sin(TAU*f*t)+Math.sin(TAU*(f+1.3)*t))*.5,p)}})})}
 let ss=0;for(let c=0;c<2;c++)for(let i=0;i<n;i++)ss+=C[c][i]*C[c][i];const g=.16/(Math.sqrt(ss/(2*n))||1);for(let c=0;c<2;c++)for(let i=0;i<n;i++)C[c][i]=Math.tanh(C[c][i]*g);
 return b}
function playSound(k){stopSound();curSnd=k;paintSnd();if(k==="off")return;$("#np").textContent="Preparing sound…";
 setTimeout(()=>{if(curSnd!==k)return;const a=ac();try{if(!SB[k])SB[k]=gen(k)}catch(e){$("#np").textContent="Couldn't make that sound on this device.";return}
  const s=a.createBufferSource();s.buffer=SB[k];s.loop=true;const g=a.createGain();g.gain.value=0;s.connect(g).connect(master);s.start();g.gain.linearRampToValueAtTime(1,a.currentTime+2);cur={out:g,nodes:[s]};paintSnd()},40)}
function stopSound(){if(!cur)return;const c=cur,a=ac();cur=null;c.out.gain.cancelScheduledValues(a.currentTime);c.out.gain.setValueAtTime(c.out.gain.value,a.currentTime);c.out.gain.linearRampToValueAtTime(0,a.currentTime+1);setTimeout(()=>c.nodes.forEach(n=>{try{n.stop()}catch(e){}}),1200)}
function bowl(){try{const a=ac(),t=a.currentTime;[[1,.22],[2.76,.1],[5.4,.05],[8.9,.025]].forEach(([m,v],i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=196*m;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+7/(1+i*.6));o.connect(g).connect(master);o.start(t);o.stop(t+8)})}catch(e){}}
function paintSnd(){$$(".sndChips").forEach(el=>el.innerHTML=SND.map(([k,n])=>`<button class="chip${curSnd===k?" on":""}" data-act="snd" data-s="${k}">${n}</button>`).join(""));$("#np").textContent=curSnd==="off"?"":"Playing: "+(SND.find(x=>x[0]===curSnd)||["",""])[1]}

