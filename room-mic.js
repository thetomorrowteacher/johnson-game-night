/* The room's own microphone in the recording of the episode: any mic plugged into the computer that shows the game, such as an M-Audio one on the table.
   It is picked once, on the Story Mode screen, and remembered on that computer. saga-rec.js says when it is heard (live): only while the recording is running,
   and then the sign in the corner says so, with a button that turns the mic off on the spot. In between, and after the episode, it gives no sound.
   It goes into the one file on that computer. It isn't uploaded, and it isn't played in the room.
   If the picked mic isn't there, no other one takes its place: a laptop's own mic must never listen because somebody pulled a plug.
     GN_ROOM.into(ctx,node,game)  where the sound goes, null to close the mic. game: the game's own sound is recorded too. Gives back what went wrong, or ""
     GN_ROOM.live(on)   GN_ROOM.on() picked, open and not turned off   GN_ROOM.open()   GN_ROOM.flip()   GN_ROOM.button(show) for the Story Mode screen */
window.GN_ROOM=(function(){
"use strict";
let A=null,ctx=null,out=null,game=true,stream=null,src=null,gain=null,hear=false,muted=false,timer=0,turn=0,changed=()=>{},tell=()=>{};
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const MD=()=>navigator.mediaDevices,can=()=>!!(MD()&&MD().getUserMedia&&MD().enumerateDevices);
/* {id,name}, {id:""} for "no room mic", null when nobody has picked yet */
const picked=()=>A?A.store.get("room:mic",null):null;
/* "Default" and "Communications" are second names of a mic that is in the list already */
const list=async()=>(await MD().enumerateDevices()).filter(d=>d.kind==="audioinput"&&d.deviceId&&!["default","communications"].includes(d.deviceId));
/* The mic also hears the TV. The game's sound is already in the recording, so the browser takes it out of the mic, or everything would be there twice.
   Noise suppression stays off: it takes laughing and shouting for noise. The level is evened out, because people sit near and far. */
const how=(id,echo)=>({audio:Object.assign({echoCancellation:!!echo,noiseSuppression:false,autoGainControl:true},id?{deviceId:{exact:id}}:{})});
const why=e=>e&&e.name==="NotAllowedError"?"The browser isn't allowed to use the microphone. Allow it beside the web address. On a Mac, also check System Settings, Privacy & Security, Microphone.":e&&e.name==="NotReadableError"?"Another program is holding that mic. Close it and try again.":"That mic didn't answer. Check the cable.";

/* ---------- in the recording ---------- */
function close(){clearInterval(timer);if(src)try{src.disconnect();gain.disconnect()}catch(e){}src=gain=null;if(stream)stream.getTracks().forEach(t=>{t.onended=null;t.stop()});stream=null}
async function plug(){
  const p=picked(),c=ctx,me=++turn;close();if(!c||!p||!p.id||!can())return "";
  let s=null;try{
    /* a mic can get a new id, for example after the browser's data was cleared: then its name finds it */
    const l=await list(),d=l.find(x=>x.deviceId===p.id)||p.name&&l.find(x=>x.label===p.name);
    if(!d&&l.some(x=>x.label))return "“"+p.name+"” isn't plugged in, so the room isn't being recorded. Plug it in and it starts by itself.";
    s=await MD().getUserMedia(how(d?d.deviceId:p.id,game));
  }catch(e){return "The room mic is off. "+why(e)}
  if(ctx!==c||me!==turn){s.getTracks().forEach(t=>t.stop());return ""}
  stream=s;src=c.createMediaStreamSource(s);gain=c.createGain();gain.gain.value=0;src.connect(gain);gain.connect(out);
  s.getAudioTracks()[0].onended=()=>{if(stream!==s)return;close();changed();tell("The room mic was unplugged. Plug it back in and it goes on.")};
  timer=setInterval(level,80);level();changed();return "";
}
/* A phone close to somebody's mouth sounds better than the mic across the room, and both at once sound like a hallway: the room steps back while a phone is talking. */
function level(){
  if(!gain)return;const on=hear&&!muted;stream.getAudioTracks().forEach(t=>{if(t.enabled!==on)t.enabled=on});
  gain.gain.setTargetAtTime(!on?0:window.GN_MICS&&GN_MICS.loud&&GN_MICS.loud()?.3:1,ctx.currentTime,.08);
}
function into(c,node,g){ctx=c;out=node;if(!c){turn++;hear=muted=false;close();return Promise.resolve("")}game=g!==false;return plug()}
function flip(){if(!stream)return;muted=!muted;level();changed()}
if(can()&&MD().addEventListener)MD().addEventListener("devicechange",()=>{if(ctx&&!stream)plug()});

/* ---------- picking one ---------- */
let btn=null,box=null;
function paint(show){if(!btn)return;const p=picked();if(show!=null)btn.hidden=!show;btn.textContent="Room mic: "+(!p?"pick one":p.id?p.name||"on":"off")}
function button(show){if(!can())return null;btn=mk("button","saga-reset room-b");btn.type="button";btn.title="A microphone on this computer that records the family during the episode";btn.onclick=choose;paint(!!show);return btn}
async function choose(){
  if(box||!A)return;const back=btn;
  const d=box=mk("dialog","room-box");d.setAttribute("aria-labelledby","roomT");
  const h=mk("h2","","The room mic");h.id="roomT";
  const msg=mk("p","","Your browser may ask for the microphone. Press Allow."),lab=mk("label","","Microphone"),sel=mk("select"),bar=mk("div","room-bar"),fill=mk("i"),row=mk("div","room-row"),yes=mk("button","room-yes","Use this mic"),no=mk("button","saga-x","No room mic");
  msg.setAttribute("role","status");yes.type=no.type="button";yes.disabled=true;lab.hidden=bar.hidden=true;bar.setAttribute("aria-hidden","true");bar.append(fill);lab.append(sel);row.append(yes,no);
  d.append(h,mk("p","","It records everyone in the room during the episode, and the screen says so while it's on. The sound only goes into the file on this computer."),lab,bar,msg,row);document.body.append(d);
  let s=null,c=null,raf=0,go=0,gone=false;
  const hush=()=>{cancelAnimationFrame(raf);if(s)s.getTracks().forEach(t=>t.stop());s=null;if(c)c.close().catch(()=>{});c=null};
  /* the picker behind this box listens to 3, 5, 7, the arrows and Escape */
  const key=e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();end()}};
  const end=()=>{if(gone)return;gone=true;hush();window.removeEventListener("keydown",key,true);d.close();d.remove();box=null;if(back&&back.isConnected)back.focus()};
  const save=v=>{A.store.set("room:mic",v);paint();end();if(ctx)plug().then(t=>{if(t)tell(t);changed()})};
  async function listen(id){
    const me=++go;hush();yes.disabled=true;fill.style.transform="scaleX(0)";let q;
    try{q=await MD().getUserMedia(how(id,false))}catch(e){if(!gone&&me===go)msg.textContent=why(e);return false}
    if(gone||me!==go){q.getTracks().forEach(t=>t.stop());return false}
    s=q;yes.disabled=false;msg.textContent="Say something. The bar should move.";bar.hidden=false;
    const C=window.AudioContext||window.webkitAudioContext;c=new C();c.resume().catch(()=>{});const an=c.createAnalyser(),b=new Float32Array(1024);an.fftSize=1024;c.createMediaStreamSource(s).connect(an);let v=0;
    const draw=()=>{an.getFloatTimeDomainData(b);let x=0;for(let i=0;i<1024;i++)x+=b[i]*b[i];v=Math.max(Math.min(1,Math.sqrt(x/1024)*6),v*.9);fill.style.transform="scaleX("+v.toFixed(3)+")";raf=requestAnimationFrame(draw)};draw();return true;
  }
  sel.onchange=()=>listen(sel.value);no.onclick=()=>save({id:"",name:""});
  yes.onclick=()=>save({id:sel.value,name:sel.selectedOptions[0].textContent});
  d.addEventListener("cancel",e=>{e.preventDefault();end()});window.addEventListener("keydown",key,true);d.showModal();
  /* the names of the mics only show after the first yes */
  if(!await listen(""))return;const l=await list().catch(()=>[]);if(gone)return;
  if(!l.length){hush();yes.disabled=true;bar.hidden=true;msg.textContent="No microphone found. Plug one in and open this again.";return}
  l.forEach((x,i)=>{const o=mk("option","",x.label||"Microphone "+(i+1));o.value=x.deviceId;sel.append(o)});
  const p=picked()||{},live=s&&s.getAudioTracks()[0].getSettings().deviceId,best=l.find(x=>p.id&&(x.deviceId===p.id||x.label===p.name))||l.find(x=>/m-?audio|m-track|air 192/i.test(x.label))||l.find(x=>x.deviceId===live)||l[0];
  sel.value=best.deviceId;lab.hidden=false;if(best.deviceId!==live)await listen(best.deviceId);if(!gone)yes.focus();
}
return {init(a,f,t){A=a;changed=f;tell=t;paint()},into,live(v){hear=!!v;level()},on:()=>!!stream&&!muted,open:()=>!!stream,flip,button,paint};
})();
