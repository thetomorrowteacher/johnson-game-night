/* The media episode: the TV's screen and sound, recorded in this browser and cut while it happens, and the family's voices from their phones.
   Recording: Story Mode starts it. Picking how long the night is asks the browser to share this tab (a browser always asks, and only after a press),
   and the switch on the launch screen turns that off. One recorder runs all night and is paused between the good parts
   (keep(seconds) says "this is a good part"), so the file that comes out is already an episode. Pieces are put in this browser's own storage as they come,
   so a closed tab doesn't lose the night. After a refresh or "Stop sharing" the TV offers to go on in a second file. Nothing is uploaded.
   The room: room-mic.js brings in a microphone on this computer, heard whenever the recorder runs and never in between.
   Reactions: saga-mics.js brings in the sound of the phones that said yes, and this file says when they are heard (react).
   Voices: a phone asks for the microphone only when its owner taps. A clip is at most 6 seconds, goes to the TV over the room, and is only kept until the page closes. */
window.GN_SAGA_REC=(function(){
"use strict";
let A=null,stream=null,rec=null,until=0,react=0,tick=0,ep=null,mode="best",n=0,url=null,name="",ctx=null,out=null,left=false,hearing=false,trouble="";
const MICS=()=>window.GN_MICS||null,ROOM=()=>window.GN_ROOM||null,wanted=()=>!A||A.store.get("saga:recon",true)!==false;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const can=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&window.MediaRecorder);
const type=l=>l.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||"";
const VIDEO=["video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/mp4;codecs=avc1,opus","video/webm;codecs=vp9,opus","video/webm"];
const VOICE=["audio/mp4;codecs=mp4a.40.2","audio/mp4","audio/webm;codecs=opus","audio/webm"];

/* ---------- storage for the pieces ---------- */
let dbp=null;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open("gn-episode",1);r.onupgradeneeded=()=>r.result.createObjectStore("p",{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction("p",m),r=f(t.objectStore("p"));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})};
let chain=Promise.resolve();
const put=(b,meta)=>{chain=chain.then(()=>tx("readwrite",s=>s.add({b,meta}))).catch(()=>{warn("This computer is out of space, so the recording may be cut short.")})};
const all=()=>tx("readonly",s=>s.getAll());
const wipe=()=>tx("readwrite",s=>s.clear());
/* A night can be more than one file. Room is made by dropping what was saved already, and what nobody saved in three days. */
const saved=()=>A?A.store.get("saga:saved",[]):[];
const prune=()=>tx("readwrite",s=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return;const id=c.value.meta.id||0;if(saved().includes(id)||Date.now()-id>3*864e5)c.delete();c.continue()}});
let said=0;const warn=t=>{if(said)return;said=1;note(t)};
function note(t){const x=mk("div","saga-note",t);x.setAttribute("role","status");document.body.append(x);setTimeout(()=>x.remove(),7000)}

/* ---------- recording ---------- */
async function arm(){
  if(stream)return true;
  try{stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30,width:{ideal:1920},height:{ideal:1080}},audio:{suppressLocalAudioPlayback:false},preferCurrentTab:true,selfBrowserSurface:"include",surfaceSwitching:"exclude"})}catch(e){stream=null;return false}
  stream.getVideoTracks()[0].addEventListener("ended",()=>{const live=rec;stream=null;if(live)halt().then(()=>offer(false));quiet();paintBtn()});
  /* the TV's own sound and the phones' microphones, in one track */
  try{const C=window.AudioContext||window.webkitAudioContext;ctx=new C();out=ctx.createMediaStreamDestination();
    /* music and voices together can be louder than a file allows: this holds the peaks down */
    const lim=ctx.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;lim.connect(out);
    if(stream.getAudioTracks().length)ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(lim);if(ctx.state==="suspended")ctx.resume().catch(()=>{});if(MICS())MICS().into(ctx,lim);
    /* a question from the browser that nobody answers doesn't hold up the night */
    trouble="";if(ROOM())trouble=await Promise.race([ROOM().into(ctx,lim,!!stream.getAudioTracks().length),new Promise(ok=>setTimeout(ok,15000,""))])}catch(e){ctx=out=null}
  return !!stream;
}
function quiet(){hearing=false;if(MICS())MICS().into(null,null);if(ROOM())ROOM().into(null,null);if(ctx)ctx.close().catch(()=>{});ctx=out=null;if(A&&A.H&&A.broadcast)A.broadcast()}
/* Story Mode was just picked. Resolves when the browser has its answer; a no doesn't stop the night. */
async function ready(){
  if(!can()||!wanted()||stream)return;const full=document.fullscreenElement,ok=await arm();
  if(!ok)note("Playing without a recording. You can still start it from the button in the corner.");else{const t=[stream.getAudioTracks().length?"":"The picture is being recorded, but not the game's sound. Next time, turn on “Also share tab audio”.",trouble].filter(Boolean).join(" ");if(t)note(t)}
  if(full&&!document.fullscreenElement)document.documentElement.requestFullscreen({navigationUI:"hide"}).catch(()=>{});
}
function roll(){const e=window.GN_SAGA&&GN_SAGA.now&&GN_SAGA.now();if(e)start(e)}
function start(e){
  if(!stream||rec)return;ep=e;name=file(e);
  const t=type(VIDEO);try{rec=new MediaRecorder(out?new MediaStream([stream.getVideoTracks()[0],out.stream.getAudioTracks()[0]]):stream,Object.assign({videoBitsPerSecond:6e6,audioBitsPerSecond:160e3},t?{mimeType:t}:{}))}catch(x){rec=null;return note("This browser couldn't start the recording.")}
  chain=prune().catch(()=>{});n=0;left=true;const meta={type:rec.mimeType||t||"video/webm",name,id:Date.now()};{const s=document.getElementById("sagaSave");if(s)s.remove()}
  rec.ondataavailable=v=>{if(v.data&&v.data.size){n+=v.data.size;put(v.data,meta)}};
  rec.start(4000);if(ROOM())ROOM().live(true);until=react=Date.now()+20000;clearInterval(tick);tick=setInterval(gate,250);dot(true);
}
/* on while something worth keeping is happening, paused when it isn't */
function gate(){
  if(!rec)return;const busy=mode==="all"||Date.now()<until||A&&(A.CINE.playing()||window.GN_SAGA&&GN_SAGA._.busy());
  try{if(busy&&rec.state==="paused")rec.resume();else if(!busy&&rec.state==="recording"){rec.requestData();rec.pause()}}catch(e){}
  if(ROOM())ROOM().live(rec.state==="recording");
  /* the phones: only the story, the decisions and the results, also when the whole night is recorded */
  const hear=!!A&&(Date.now()<react||!!(window.GN_SAGA&&GN_SAGA._.busy()));if(hear!==hearing){hearing=hear;if(MICS())MICS().live(hear);if(A.broadcast)A.broadcast()}
  dot(busy);
}
/* game: something in a game, for the picture but not a moment to listen in on */
function keep(s,game){const t=Date.now()+(s||4)*1000;until=Math.max(until,t);if(!game)react=Math.max(react,t)}
/* for the phones: null while nothing is being recorded */
const micPub=rest=>rec&&ctx?{live:hearing?1:0,rest:rest?1:0,room:ROOM()&&ROOM().on()?1:0}:null;
const halt=()=>new Promise(ok=>{clearInterval(tick);const r=rec;rec=null;dot(null);if(ROOM())ROOM().live(false);if(!r||r.state==="inactive")return ok();r.onstop=()=>chain.then(ok);try{if(r.state==="paused")r.resume();r.stop()}catch(e){ok()}});
async function stop(){
  const had=!!rec;if(had)await halt();if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;paintBtn()}quiet();if(!had&&!left)return;
  offer(false);
}
const file=e=>("Game Night Episode "+e.n+" - "+e.t).replace(/[^\w .-]/g,"")+" "+new Date().toLocaleDateString("en-CA");
async function film(){const w=saved(),l0=(await all()||[]).filter(x=>!w.includes(x.meta.id||0));if(!l0.length)return null;const m=l0[l0.length-1].meta,l=l0.filter(x=>x.meta.id===m.id);return {id:m.id||0,more:l.length<l0.length,blob:new Blob(l.map(x=>x.b),{type:m.type}),name:m.name+(m.type.includes("mp4")?".mp4":".webm")}}
/* the button that saves the file, on the TV after the credits */
async function offer(old){
  const f=await film().catch(()=>null);if(!f||f.blob.size<20000){left=false;return}left=true;const was=document.getElementById("sagaSave");if(was)was.remove();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f.blob);
  const b=mk("div","saga-save");b.id="sagaSave";const a=mk("a","btn-big","Save the episode");a.href=url;a.download=f.name;
  const x=mk("button","saga-x","Not now");x.type="button";x.onclick=()=>b.remove();
  a.onclick=()=>{A.store.set("saga:saved",saved().filter(x=>x!==f.id).concat(f.id).slice(-20));left=f.more;if(f.more)x.textContent="Next part";x.onclick=()=>{b.remove();if(f.more)offer(false)};setTimeout(()=>{b.firstChild.textContent="Saved to this computer's Downloads. Press Save again if it didn't.";},400)};
  b.append(mk("p","",(old?"There's a recording you haven't saved. ":"Your episode is ready. ")+Math.max(1,Math.round(f.blob.size/1048576))+" MB, only on this computer."),a,x);document.body.append(b);
}
let light=null;
function dot(on){if(on==null){if(light)light.remove();light=null;return}if(!light){light=mk("div","saga-rec");light.append(mk("i"),mk("span"));document.body.append(light)}light.classList.toggle("on",!!on);const c=MICS()&&hearing?MICS().count():0,t="Recording"+(c?" with "+c+(c===1?" phone":" phones"):"");if(light.children[1].textContent!==t)light.children[1].textContent=t;
  /* the room mic says so whenever it is heard, and one press turns it off */
  let b=light.querySelector("button");if(!ROOM()||!ROOM().open()){if(b)b.remove();return}if(!b){b=mk("button");b.type="button";b.onclick=e=>{e.stopPropagation();ROOM().flip();b.blur()};light.append(b)}const o=ROOM().on(),x="Room mic is "+(o?"on":"off");if(b.textContent!==x){b.textContent=x;b.className=o?"on":"";b.setAttribute("aria-label",x+". Press to turn it "+(o?"off":"on"))}}
/* a season night without a recording: one press starts it, or goes on after a refresh */
let ask=null;
function nudge(){
  const t=A&&A.H&&A.H.tour,show=!!(t&&t.season&&!t.done&&A.mode==="host"&&!stream&&can()&&wanted()&&!document.getElementById("vHost").hidden&&!A.CINE.playing()&&!(window.GN_SAGA&&GN_SAGA._.busy())&&!document.querySelector(".tut,.mg,.go-vote,dialog[open]"));
  if(!show){if(ask)ask.remove();ask=null;return}
  if(ask)return;ask=mk("button","saga-ask-rec","Record this episode");ask.type="button";ask.onclick=async()=>{ask.disabled=true;if(await arm()){roll();if(trouble)note(trouble)}if(ask)ask.disabled=false};document.body.append(ask);
}

/* ---------- the switch on the launch screen ---------- */
let btn=null;
const roomButton=()=>can()&&ROOM()?ROOM().button(wanted()):null;
function paintBtn(){if(ROOM())ROOM().paint(can()&&wanted());if(!btn)return;const on=wanted();btn.setAttribute("aria-pressed",String(on));btn.textContent=on?"Recording: on":"Recording: off"}
function button(){
  if(!can())return mk("span","saga-cant","This browser can't record the screen. Chrome or Edge on a computer can.");const w=mk("div","saga-rb");btn=mk("button","saga-rec-b","");btn.type="button";
  const s=mk("button","saga-rec-m","");s.type="button";const pm=()=>{s.textContent=mode==="all"?"Whole night":"Best parts";s.setAttribute("aria-label","What to record: "+s.textContent+". Tap to change.")};mode=A?A.store.get("saga:rec","best"):"best";pm();
  s.onclick=()=>{mode=mode==="all"?"best":"all";A.store.set("saga:rec",mode);pm()};
  btn.title="Starts with the episode. The browser asks which tab to share: pick this one, with its sound";
  btn.onclick=()=>{A.store.set("saga:recon",!wanted());if(A.FX)A.FX.play("pop");paintBtn()};
  w.append(btn,s);paintBtn();return w;
}

/* ---------- voices ---------- */
let kept=[];
/* on the TV: a clip from a phone */
function take(p,who){
  if(typeof p.a!=="string"||p.a.length>170000||typeof p.m!=="string"||!/^audio\/(mp4|webm|ogg|aac)/.test(p.m)||kept.filter(c=>c.pid===p.pid).length>=12)return false;
  try{const s=atob(p.a),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    kept=kept.filter(c=>{if(c.pid===p.pid&&c.key===p.id){URL.revokeObjectURL(c.url);return false}return true});
    kept.push({pid:p.pid,name:who.name,av:who.av,key:String(p.id),url:URL.createObjectURL(new Blob([u],{type:p.m}))});return true}catch(e){return false}
}
/* key: one decision, or null for the whole night (one from everybody first) */
function clips(key){if(key)return kept.filter(c=>c.key===key);const first=[],rest=[],seen={};kept.slice().reverse().forEach(c=>{if(seen[c.pid])rest.push(c);else{seen[c.pid]=1;first.push(c)}});return first.concat(rest)}
/* on a phone: the button under the answers */
let mic0=null;
function mic(id,send){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)return null;
  const w=mk("div","saga-mic"),b=mk("button","","Say it out loud for the episode"),s=mk("small","","Up to 6 seconds. It plays on the TV and isn't kept online.");b.type="button";b.setAttribute("aria-live","polite");w.append(b,s);let r=null,t=0;
  const fail=x=>{b.disabled=true;b.textContent=x;s.textContent=""};
  b.onclick=async()=>{
    if(r){clearTimeout(t);try{r.stop()}catch(e){}return}b.disabled=true;
    try{const t=MICS()&&MICS().track();if(t){const c=t.clone();c.enabled=true;mic0=new MediaStream([c])}else mic0=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}})}catch(e){return fail("No microphone, no problem.")}
    const free=()=>{if(mic0)mic0.getTracks().forEach(q=>q.stop());mic0=null};
    if(!w.isConnected)return free();
    const m=type(VOICE),bits=[];try{r=new MediaRecorder(mic0,Object.assign({audioBitsPerSecond:24000},m?{mimeType:m}:{}))}catch(e){free();return fail("This phone can't record here.")}
    const beat=setInterval(()=>send({k:"talk",id}),2000);send({k:"talk",id});
    r.ondataavailable=e=>{if(e.data.size)bits.push(e.data)};
    r.onstop=()=>{clearInterval(beat);clearTimeout(t);free();const blob=new Blob(bits,{type:r.mimeType||m||"audio/webm"});
      if(blob.size<400||blob.size>125000)return fail(blob.size<400?"Didn't catch that.":"That one was too big to send.");
      const f=new FileReader();f.onload=()=>{send({k:"clip",id,m:blob.type,a:String(f.result).split(",")[1]});fail("Got it. Listen to the TV.")};f.readAsDataURL(blob)};
    r.start();b.disabled=false;w.classList.add("on");b.textContent="Listening. Tap when you're done";t=setTimeout(()=>{if(r.state!=="inactive")r.stop()},6000);
  };
  return w;
}
return {init(a){A=a;if(can()&&!matchMedia("(pointer:coarse)").matches)setTimeout(()=>{if(!rec)offer(true)},2500);if(MICS())MICS().init(a.tellMic||(()=>{}));if(ROOM())ROOM().init(a,()=>{if(!rec)return;dot(rec.state==="recording");if(A.H&&A.broadcast)A.broadcast()},note);setInterval(nudge,1000)},start,stop,ready,roll,live:()=>!!rec,waiting:()=>left,micPub,keep,button,roomButton,mic,take,clips,_:{film,wipe,state:()=>rec&&rec.state}};
})();
