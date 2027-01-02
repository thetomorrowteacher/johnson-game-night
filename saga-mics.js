/* The family's reactions, from their own phones, in the recording of the episode.
   Each person turns it on for their own phone, once a night, and can turn it off with one tap. The phone then sends sound only while the story is on
   the screen, a decision is being made or a round has just ended: saga-rec.js says when (live). In between the microphone sends nothing.
   The sound goes straight from the phone to the TV over the family's wifi (WebRTC) and into the recording. It isn't played in the room, it doesn't pass
   through a server, and it is kept only in the file on the TV's computer. When a network won't allow it, "Say it out loud" still works (saga-rec.js).
     TV:    GN_MICS.signal(pid,s)   a phone calls          GN_MICS.into(ctx,node)  where the voices go        GN_MICS.live(on)
     phone: GN_MICS.phone(m,send)   what the TV says       GN_MICS.answer(s)       GN_MICS.track()  the open microphone, or null
   m: {live:1 while it should be heard, rest:1 when it's a good moment to ask, room:1 when the room's own mic is in the recording (room-mic.js)} or null when nothing is being recorded */
window.GN_MICS=(function(){
"use strict";
const RTC=window.RTCPeerConnection,ICE={iceServers:[{urls:"stun:stun.l.google.com:19302"}]};
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const gathered=pc=>new Promise(ok=>{if(pc.iceGatheringState==="complete")return ok();const t=setTimeout(ok,1500);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);ok()}})});

/* ---------- on the TV ---------- */
const peers={};let tell=null,ctx=null,out=null,on=false,timer=0,front=null,frontAt=0;
function drop(pid){const p=peers[pid];if(!p)return;delete peers[pid];try{if(p.src)p.src.disconnect();if(p.gain)p.gain.disconnect()}catch(e){}if(p.el)p.el.srcObject=null;try{p.pc.close()}catch(e){}}
function plug(p){
  if(!ctx||!out||!p.stream||p.src)return;
  /* Chrome only lets a call's sound into the mixer while an element holds it too. That one is muted: nobody hears it in the room. */
  p.el=new Audio();p.el.muted=true;p.el.srcObject=p.stream;p.el.play().catch(()=>{});
  p.src=ctx.createMediaStreamSource(p.stream);p.ear=ctx.createAnalyser();p.ear.fftSize=512;p.gain=ctx.createGain();p.gain.gain.value=0;p.src.connect(p.ear);p.src.connect(p.gain);p.gain.connect(out);
}
async function signal(pid,s){
  if(!RTC||!s||!tell)return;if(s.k==="bye")return drop(pid);
  if(s.k!=="offer"||typeof s.sdp!=="string"||s.sdp.length>12000||!peers[pid]&&Object.keys(peers).length>=12)return;
  drop(pid);const pc=new RTC(ICE),p=peers[pid]={pc};
  pc.ontrack=e=>{if(e.track.kind!=="audio")return;p.stream=e.streams[0]||new MediaStream([e.track]);plug(p)};
  pc.onconnectionstatechange=()=>{if(["failed","closed"].includes(pc.connectionState)&&peers[pid]===p)drop(pid)};
  try{await pc.setRemoteDescription({type:"offer",sdp:s.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(peers[pid]===p)tell(pid,{k:"answer",id:s.id,sdp:pc.localDescription.sdp})}catch(e){if(peers[pid]===p)drop(pid)}
}
/* All the phones are in the same room, so they hear the same laugh. The one closest to it is turned up and the rest stay low, or it would sound like a hallway. */
const buf=new Float32Array(512);
function mix(){
  const l=Object.entries(peers).filter(([,p])=>p.gain);let best=null,top=.006;
  l.forEach(([pid,p])=>{p.ear.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<512;i++)s+=buf[i]*buf[i];p.lvl=Math.max(Math.sqrt(s/512),(p.lvl||0)*.8);const v=p.lvl*(pid===front?1.4:1);if(v>top){top=v;best=pid}});
  if(best&&best!==front&&Date.now()-frontAt>350){front=best;frontAt=Date.now()}
  l.forEach(([pid,p])=>p.gain.gain.setTargetAtTime(on?(pid===front?1.1:.12):0,ctx.currentTime,.06));
}
function into(c,node){ctx=c;out=node;Object.values(peers).forEach(p=>{p.src=null;plug(p)});clearInterval(timer);if(c)timer=setInterval(mix,80);else{on=false;Object.keys(peers).forEach(drop)}}

/* ---------- on a phone ---------- */
let send=null,m=null,mic=null,pc=null,call=0,tries=0,wait=0,said="",card=null,pill=null,heard=0,state="";
const key="gn:mic",mine=()=>{try{return sessionStorage.getItem(key)||said}catch(e){return said}},say=x=>{said=x;try{sessionStorage.setItem(key,x)}catch(e){}};
const can=()=>!!(RTC&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const up=()=>!!pc&&["connected","completed"].includes(pc.iceConnectionState);
function hang(bye){clearTimeout(wait);if(pc){if(bye&&send)send({k:"rtc",s:{k:"bye"}});const p=pc;pc=null;try{p.close()}catch(e){}}}
function off(){hang(true);if(mic)mic.getTracks().forEach(t=>t.stop());mic=null;m=null;state="";if(card)card.remove();card=null;if(pill)pill.remove();pill=null}
async function dial(){
  if(!mic||!send)return;hang();if(++tries>3){state="far";return paint()}const p=pc=new RTC(ICE),id=++call;mic.getTracks().forEach(t=>p.addTrack(t,mic));
  const again=()=>{if(pc===p){hang();wait=setTimeout(dial,tries*2500)}};
  p.oniceconnectionstatechange=()=>{if(pc!==p)return;if(up()){tries=0;clearTimeout(wait);state=""}else if(p.iceConnectionState==="failed")again();paint()};
  try{await p.setLocalDescription(await p.createOffer());await gathered(p);if(pc!==p)return;p.gnId=id;send({k:"rtc",s:{k:"offer",id,sdp:p.localDescription.sdp}});wait=setTimeout(()=>{if(pc===p&&!up())again()},9000)}catch(e){again()}
}
function answer(s){if(pc&&s&&s.k==="answer"&&s.id===pc.gnId&&pc.signalingState==="have-local-offer")pc.setRemoteDescription({type:"answer",sdp:s.sdp}).catch(()=>{})}
async function turnOn(){
  state="asking";paint();
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true,channelCount:1}});if(!m){s.getTracks().forEach(t=>t.stop());state="";return paint()}
    mic=s;mic.getAudioTracks()[0].onended=()=>{if(mic===s){hang(true);mic=null;state="";paint()}};say("yes");gate();tries=0;state="";dial()}catch(e){state="no";say("no")}
  paint();
}
function turnOff(){say("no");const keep=m;off();m=keep;state="";paint()}
/* the microphone is only open while the TV says so, and closes by itself when the TV goes quiet */
const gate=()=>{const live=!!(m&&m.live&&up()&&Date.now()-heard<11000);if(mic)mic.getAudioTracks().forEach(t=>{if(t.enabled!==live)t.enabled=live});return live};
function paint(){
  /* the question: once a night, at a quiet moment */
  const ask=!!m&&can()&&(!mine()&&m.rest||state==="asking"&&!!card);
  if(!ask){if(card)card.remove();card=null}
  else if(!card){card=mk("div","mic-card");card.setAttribute("role","dialog");card.setAttribute("aria-label","Your voice in the episode");
    const y=mk("button","btn-big","Turn on my microphone"),n=mk("button","btn-chalk btn-small","Not me tonight");y.type=n.type="button";y.onclick=()=>{y.disabled=true;y.textContent="Tap Allow if your phone asks";turnOn()};n.onclick=()=>{say("no");paint()};
    card.append(mk("b","","Want your voice in the episode?"),mk("p","","The TV is recording tonight. Your phone adds what you say during the story, the votes and the results, and nothing in between. It only goes into the file on the TV's computer."+(m.room?" There is also a mic in the room tonight, and the TV says when it's on.":"")),y,n);document.body.append(card)}
  const show=!!m&&can()&&!!mine()&&!card;
  if(!show){if(pill)pill.remove();pill=null;return}
  if(!pill){pill=mk("button","mic-pill");pill.type="button";pill.append(mk("i"),mk("span"));pill.onclick=()=>mic?turnOff():turnOn();document.body.append(pill)}
  const live=gate(),t=!mic?state==="no"?"Mic is off. Tap to try again":m.room?"Phone mic off, room mic in use":"Mic is off":state==="far"?"Can't reach the TV. Tap to turn off":live?"Recording your voice":up()?"Mic is waiting":"Connecting your mic";
  pill.classList.toggle("on",live);pill.lastChild.textContent=t;pill.setAttribute("aria-label",t+(mic?". Tap to turn your microphone off":". Tap to turn your microphone on"));
}
function phone(x,f){
  send=f;heard=Date.now();if(!x){if(m||mic)off();return}
  const first=!m;m=x;
  /* after a refresh: a phone that already said yes doesn't ask twice, if it remembers */
  if(first&&mine()==="yes"&&!mic&&navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:"microphone"}).then(p=>{if(p.state==="granted"&&m&&!mic)turnOn()}).catch(()=>{});
  gate();paint();
}
setInterval(()=>{if(mic)paint()},1000);
return {init(f){tell=f},signal,into,live:v=>{on=!!v},loud:()=>!!(on&&front&&peers[front]&&peers[front].lvl>.012),count:()=>Object.values(peers).filter(p=>p.src).length,phone,answer,off,track:()=>mic&&mic.getAudioTracks()[0]||null,_:{peers,front:()=>front}};
})();
