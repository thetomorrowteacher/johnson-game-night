/* The voice booth: pick who you are, say yes, read five parts, done.
   Each part is trimmed, evened out and turned into an MP3 on the phone, then saved as soon as the person keeps it. */
(function(){
"use strict";
const {key,call,el}=window.VB,PEOPLE=window.BOOTH.PEOPLE,app=document.getElementById("app");
const MAX=60,RATE=44100;
let me=null,ctx=null,stream=null;   // me: {id,name,session,done:{passage:true}}
const store={
  get(id){try{return JSON.parse(localStorage.getItem("vb-"+id))}catch(e){return null}},
  put(){try{localStorage.setItem("vb-"+me.id,JSON.stringify(me))}catch(e){}},
  drop(id){try{localStorage.removeItem("vb-"+id)}catch(e){}}
};
const hex=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("");
const person=()=>PEOPLE.find(p=>p.id===me.id);
const parts=()=>{const r=person().read;return typeof r==="function"?r(me.name):r};
const art=(id,alt)=>id==="guest"?null:el("img",{src:`../avatars/${id}/face-idle.webp`,alt:alt||"",width:112,height:112});

function show(...kids){
  app.replaceChildren(...kids.filter(Boolean));
  scrollTo(0,0);
  const h=app.querySelector("h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
}
const problem=()=>el("p",{class:"note bad",role:"alert",hidden:true});
function say(n,msg){n.hidden=!msg;n.textContent=msg||""}
async function busy(btn,label,fn){
  const was=btn.textContent;btn.disabled=true;btn.textContent=label;
  try{return await fn()}finally{btn.disabled=false;btn.textContent=was}
}

function pick(){
  closeMic();
  show(
    el("p",{class:"eyebrow"},"Johnson Family Game Night"),
    el("h1",{},"Give your character your voice"),
    el("p",{},"You'll read five short parts out loud. It takes about five minutes. First, who are you?"),
    el("div",{class:"crew"},PEOPLE.map(p=>el("button",{type:"button",class:p.id==="guest"?"wide":null,style:`--c:${p.c}`,onclick:()=>{
      me=store.get(p.id)||{id:p.id,name:p.id==="guest"?"":p.name,session:hex(),done:{}};
      Object.keys(me.done).length?finish():agree();
    }},art(p.id),p.name)))
  );
}

const ABOUT=[
  "Ennis will use your recordings to make an AI copy of your voice. The copy says your character's lines in our family game.",
  "To make it, Ennis uploads your recordings to ElevenLabs, a company that makes computer voices.",
  "Your recordings are private. Only Ennis has the link to hear them.",
  "The game is on a public web page. Anyone who finds the page could hear your character talk.",
  "You can change your mind. Delete your recordings here on this phone, and ask Ennis to delete the voice copy."
];
const YES="Yes, Ennis can make an AI copy of my voice for our family game.";
const ADULT="I'm 18 or older, or my parent said yes to this.";
function agree(){
  const a=el("input",{type:"checkbox"}),b=el("input",{type:"checkbox"}),bad=problem();
  const name=me.id==="guest"?el("input",{type:"text",maxlength:40,autocomplete:"given-name"}):null;
  if(name)name.value=me.name;
  a.onchange=b.onchange=()=>{if(a.checked&&b.checked)say(bad)};
  const go=el("button",{class:"btn",type:"button",onclick:async()=>{
    if(name&&!name.value.trim()){say(bad,"Type your name first.");name.focus();return}
    if(!a.checked||!b.checked){say(bad,"Tick both boxes if you agree. If you don't, just close this page.");(a.checked?b:a).focus();return}
    say(bad);
    if(name)me.name=name.value.trim();
    try{
      await busy(go,"One moment…",()=>call("POST",{do:"agree",who:me.id,session:me.session},
        JSON.stringify({name:me.name,agreed:true,adultOrParent:true,wording:[...ABOUT,YES,ADULT].join("\n")}),"application/json"));
      store.put();ready();
    }catch(e){say(bad,e.message)}
  }},"I agree, let's record");
  show(
    el("div",{class:"who"},art(me.id),el("h1",{},me.id==="guest"?"Before you start":`Hi, ${me.name}`)),
    el("section",{class:"panel"},
      el("h2",{},"What happens to your voice"),
      el("ul",{},ABOUT.map(t=>el("li",{},t))),
      name&&el("label",{class:"field"},"Your name",name),
      el("label",{class:"check"},a,el("span",{},YES)),
      el("label",{class:"check"},b,el("span",{},ADULT)),
      bad,go),
    el("button",{class:"btn quiet",type:"button",onclick:pick},"That's not me")
  );
}

function ready(){
  const bad=problem();
  const go=el("button",{class:"btn",type:"button",onclick:async()=>{
    say(bad);
    try{await busy(go,"Waiting for your OK…",openMic);part(0)}catch(e){say(bad,micTrouble(e))}
  }},"Turn on my microphone");
  show(
    el("h1",{},"Get a good sound"),
    el("section",{class:"panel"},
      el("ul",{},
        el("li",{},"Go to a quiet room. Turn off the TV, the fan and the music."),
        el("li",{},"Hold the phone about a hand away from your mouth."),
        el("li",{},"Use your own voice. Don't put on a character."),
        el("li",{},"If you mess up, just do that part again.")),
      el("p",{class:"sub"},"Your phone will ask to use the microphone. Choose Allow."),
      bad,go)
  );
}
function micTrouble(e){
  if(!navigator.mediaDevices||!window.MediaRecorder)return "This app can't record. Open the link in Safari or Chrome instead.";
  if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))return "The microphone is blocked. Allow it for this page in your browser settings and try again. If you opened this inside another app, open the link in Safari or Chrome.";
  if(e&&e.name==="NotFoundError")return "No microphone was found. Try this on your phone.";
  return "The microphone didn't start. Close other apps that use it and try again.";
}
async function openMic(){
  if(stream&&stream.getAudioTracks().some(t=>t.readyState==="live"))return;
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
  ctx.resume();
  // Phone call clean-up makes a voice sound thin, so it's off. We even out the volume ourselves.
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});
}
function closeMic(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}

let lame=null;
function loadLame(){
  return lame||(lame=new Promise((ok,no)=>{
    const s=el("script",{src:"../vendor/lamejs.min.js"});
    s.onload=ok;s.onerror=()=>{lame=null;s.remove();no(new Error("No connection. Check your internet and try again."))};
    document.head.append(s);
  }));
}
/* Cut the silence off both ends, bring the voice to a steady level, and check it is usable. */
async function clean(blob){
  const raw=await ctx.decodeAudioData(await blob.arrayBuffer());
  const off=new OfflineAudioContext(1,Math.ceil(raw.duration*RATE),RATE),src=off.createBufferSource(),low=off.createBiquadFilter();
  low.type="highpass";low.frequency.value=70;
  src.buffer=raw;src.connect(low).connect(off.destination);src.start();
  const d=(await off.startRendering()).getChannelData(0),w=Math.round(RATE*.02),lev=[];
  for(let i=0;i+w<=d.length;i+=w){let s=0;for(let j=i;j<i+w;j++)s+=d[j]*d[j];lev.push(Math.sqrt(s/w))}
  const sorted=[...lev].sort((x,y)=>x-y),loud=sorted[Math.floor(sorted.length*.95)]||0,floor=sorted[Math.floor(sorted.length*.05)]||0;
  if(loud<.002)throw new Error("I couldn't hear you. Check the microphone and try again.");
  const gate=Math.max(loud*.08,.0008),a=lev.findIndex(x=>x>gate),b=lev.length-1-[...lev].reverse().findIndex(x=>x>gate);
  const pad=Math.round(RATE*.25),out=d.slice(Math.max(0,a*w-pad),Math.min(d.length,(b+1)*w+pad));
  const talk=lev.filter(x=>x>gate),rms=Math.sqrt(talk.reduce((s,x)=>s+x*x,0)/talk.length);
  let peak=0,clipped=0;
  for(const x of out){const v=Math.abs(x);if(v>peak)peak=v;if(v>.985)clipped++}
  const gain=Math.min(.1/rms,.7/peak);          // about -20 dB, with peaks under -3 dB
  for(let i=0;i<out.length;i++)out[i]*=gain;
  const secs=out.length/RATE;
  let tip="";
  if(clipped>200)tip="That was a little too loud. Move the phone back and do it again if it sounds crackly.";
  else if(floor>loud*.12)tip="I hear some noise behind you. If you can, find a quieter spot and do it again.";
  else if(secs<8)tip="That was very short. Make sure you read the whole part.";
  return {pcm:out,secs,tip};
}
async function mp3(pcm){
  await loadLame();
  const enc=new window.lamejs.Mp3Encoder(1,RATE,192),out=[],n=1152;
  const s=new Int16Array(pcm.length);
  for(let i=0;i<pcm.length;i++)s[i]=Math.max(-1,Math.min(1,pcm[i]))*32767;
  for(let i=0;i<s.length;i+=n){
    const f=enc.encodeBuffer(s.subarray(i,i+n));if(f.length)out.push(new Uint8Array(f));
    if(i%(n*200)===0)await new Promise(r=>setTimeout(r));   // let the page breathe on slow phones
  }
  const f=enc.flush();if(f.length)out.push(new Uint8Array(f));
  return new Blob(out,{type:"audio/mpeg"});
}

function part(i){
  const list=parts(),p=list[i],bad=problem(),tip=el("p",{class:"note",role:"status",hidden:true});
  let rec=null,chunks=[],timer=0,raf=0,t0=0,take=null,url="",node=null;
  const bar=el("i"),clock=el("span",{},"0:00");
  const live=el("div",{hidden:true},el("div",{class:"live"},el("b",{},"Recording"),clock),el("div",{class:"meter"},bar));
  const player=el("audio",{controls:true,hidden:true,"aria-label":"Your recording"});
  const main=el("button",{class:"btn rec",type:"button",onclick:()=>rec?stop():start()},"Start recording");
  const keep=el("button",{class:"btn",type:"button",onclick:save},"Keep it");
  const again=el("button",{class:"btn quiet",type:"button",onclick:start},"Do it again");
  const after=el("div",{class:"two",hidden:true},again,keep);
  const back=el("button",{class:"btn quiet",type:"button",onclick:()=>{leave();i?part(i-1):ready()}},"Back");
  const skip=me.done[i+1]?el("button",{class:"btn quiet",type:"button",onclick:()=>{leave();next()}},"Keep the one I saved"):null;

  function leave(){
    if(rec){rec.onstop=null;rec.stop();rec=null}
    clearInterval(timer);cancelAnimationFrame(raf);if(node)node.disconnect();if(url)URL.revokeObjectURL(url);
    document.removeEventListener("visibilitychange",away);
  }
  function next(){i+1<list.length?part(i+1):finish()}
  function away(){if(document.hidden&&rec)stop()}
  async function start(){
    say(bad);say(tip);
    try{await openMic();await ctx.resume()}catch(e){say(bad,micTrouble(e));return}
    player.pause();player.hidden=true;after.hidden=true;take=null;
    const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus"].find(t=>MediaRecorder.isTypeSupported(t));
    chunks=[];
    try{rec=new MediaRecorder(stream,Object.assign({audioBitsPerSecond:192000},type?{mimeType:type}:{}));rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=ended;rec.start(1000)}
    catch(e){rec=null;say(bad,micTrouble(e));main.hidden=false;return}
    main.hidden=false;main.textContent="Stop";back.disabled=true;if(skip)skip.hidden=true;live.hidden=false;t0=Date.now();clock.textContent="0:00";
    timer=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);clock.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;if(s>=MAX)stop()},250);
    if(node)node.disconnect();
    node=ctx.createMediaStreamSource(stream);const an=ctx.createAnalyser();an.fftSize=1024;node.connect(an);const buf=new Float32Array(1024);
    (function draw(){an.getFloatTimeDomainData(buf);let s=0;for(const x of buf)s+=x*x;const db=10*Math.log10(s/1024+1e-9);bar.style.transform=`scaleX(${Math.max(0,Math.min(1,(db+60)/50))})`;raf=requestAnimationFrame(draw)})();
  }
  function stop(){
    if(!rec)return;
    clearInterval(timer);cancelAnimationFrame(raf);live.hidden=true;main.disabled=true;main.textContent="One moment…";
    rec.stop();
  }
  async function ended(){
    const blob=new Blob(chunks,{type:rec.mimeType});rec=null;back.disabled=false;
    try{
      const c=await clean(blob);
      take=await mp3(c.pcm);
      if(url)URL.revokeObjectURL(url);
      url=URL.createObjectURL(take);player.src=url;player.hidden=false;after.hidden=false;main.hidden=true;
      say(tip,c.tip||"Listen to it. If it sounds like you, keep it.");
    }catch(e){say(bad,/^(I couldn't|No conn)/.test(e.message)?e.message:"That recording didn't come through. Try again.");main.hidden=false}
    main.disabled=false;main.textContent="Start recording";
  }
  async function save(){
    if(!take)return;
    say(bad);again.disabled=true;back.disabled=true;
    try{
      await busy(keep,"Saving…",()=>call("POST",{who:me.id,session:me.session,passage:i+1},take,"audio/mpeg"));
      me.done[i+1]=true;store.put();leave();next();
    }catch(e){say(bad,e.message+" Your recording is still here.");again.disabled=false;back.disabled=false}
  }
  document.addEventListener("visibilitychange",away);
  loadLame().catch(()=>{});
  show(
    el("p",{class:"eyebrow"},`Part ${i+1} of ${list.length}`),
    el("ol",{class:"steps","aria-hidden":"true"},list.map((_,n)=>el("li",{class:n===i?"now":me.done[n+1]?"done":null}))),
    el("h1",{},p.title),
    el("section",{class:"panel"},
      el("p",{class:"sub"},p.how),
      el("p",{class:"read"},p.text),
      live,bad,tip,player,main,after),
    skip,back
  );
}

function finish(){
  closeMic();
  const list=parts(),left=list.findIndex((_,n)=>!me.done[n+1]),bad=problem();
  const redo=async n=>{try{await openMic();part(n)}catch(e){say(bad,micTrouble(e))}};
  const del=el("button",{class:"btn quiet",type:"button",onclick:()=>{del.hidden=true;sure.hidden=false}},"Delete my recordings");
  const really=el("button",{class:"btn rec",type:"button",onclick:async()=>{
    say(bad);
    try{await busy(really,"Deleting…",()=>call("DELETE",{who:me.id,session:me.session}));store.drop(me.id);gone()}catch(e){say(bad,e.message)}
  }},"Delete them");
  const sure=el("div",{class:"two",hidden:true},el("button",{class:"btn quiet",type:"button",onclick:()=>{sure.hidden=true;del.hidden=false}},"Keep them"),really);
  show(
    el("div",{class:"who"},art(me.id),el("h1",{},left<0?"That's a wrap!":"Welcome back")),
    el("section",{class:"panel"},
      el("p",{},left<0?`Thank you, ${me.name}. All five parts are saved for Ennis. You can close this page.`:`${list.length-Object.keys(me.done).length} of ${list.length} parts left to read.`),
      left>=0&&el("button",{class:"btn",type:"button",onclick:()=>redo(left)},"Keep going"),
      el("h2",{},"Do a part again"),
      list.map((p,n)=>me.done[n+1]&&el("button",{class:"btn quiet",type:"button",onclick:()=>redo(n)},p.title)),
      bad),
    del,sure,
    el("button",{class:"btn quiet",type:"button",onclick:pick},"Someone else's turn")
  );
}
function gone(){
  show(el("h1",{},"Your recordings are deleted"),
    el("p",{},"If Ennis already made a voice copy, ask Ennis to delete that too."),
    el("button",{class:"btn quiet",type:"button",onclick:pick},"Back to the start"));
}

(async function(){
  if(!key){show(el("h1",{},"This link is missing a piece"),el("p",{},"Ask Ennis to send the whole link again."));return}
  try{await call("GET");pick()}
  catch(e){show(el("h1",{},"The booth didn't open"),el("p",{class:"note bad"},e.message),el("button",{class:"btn",type:"button",onclick:()=>location.reload()},"Try again"))}
})();
})();
