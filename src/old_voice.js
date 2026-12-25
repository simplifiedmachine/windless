let VLIST=[],curVoice="";
function voices(){if(!A||typeof A.getVoices!=="function")return [];try{return (A.getVoices()||"").split("\n").filter(Boolean).map(l=>{const p=l.split("|");return{name:p[0],lang:p[1]||"",q:+p[2]||0,net:p[3]==="true",ok:!(p[4]||"").includes("notInstalled")}}).filter(v=>v.ok&&/^en/i.test(v.lang))}catch(e){return []}}
function vScore(v){const pref=(navigator.language||"en-US").toLowerCase(),on=navigator.onLine!==false,l=v.lang.toLowerCase();let sc=v.q;if(v.net)sc+=on?250:-2000;if(l===pref)sc+=100;else if(l==="en-us"||l==="en-gb")sc+=40;return sc}
function bestVoice(){VLIST=voices();if(!VLIST.length)return "";if(S.vsel&&S.vsel!=="auto"&&VLIST.some(v=>v.name===S.vsel))return S.vsel;let b=null;for(const v of VLIST)if(!b||vScore(v)>vScore(b))b=v;return b?b.name:""}
function readyVoice(){const n=bestVoice();if(n&&n!==curVoice){try{if(A.setVoice(n))curVoice=n}catch(e){}}}
const say=t=>{if(!A)return;try{readyVoice();const rate=S.vrate||.82;if(typeof A.speakWith!=="function"){A.speak(t);return}String(t).split(/(?<=[.!?:])\s+/).forEach((p,i)=>{if(i)A.pause(650);A.speakWith(p,rate,.96,i?1:0)})}catch(e){}},hush=()=>{try{A&&A.stopSpeak()}catch(e){}};
