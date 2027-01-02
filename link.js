/* A straight line between a phone and the TV (WebRTC data channel), for games where a late button press ruins it.
   The two find each other through the room's normal channel, then talk directly over the family's wifi, about 100 times quicker to feel than a round trip to a server.
   When a network won't allow it, `up` stays false and the game keeps using the room channel.
   Messages may arrive late, out of order or not at all, so every message must say the whole state, not a change.
   A line can die without saying so: after a wifi hiccup it still says "open" while nothing arrives. So the phone asks "?" a few times a second and the TV answers "!".
   Silence for SHAKY ms means `up` is false and the game goes back to the room channel; silence for DEAD ms means the phone calls again. It keeps trying for as long as the round lasts. */
window.GN_LINK=(function(){
"use strict";
const SHAKY=2500,DEAD=6000,now=()=>performance.now(),lines=new Set();
const RTC=window.RTCPeerConnection,ICE={iceServers:[{urls:"stun:stun.l.google.com:19302"}]};
/* wait for the addresses, but not for long: the ones on the same wifi come first */
const gathered=pc=>new Promise(ok=>{if(pc.iceGatheringState==="complete")return ok();const t=setTimeout(ok,1500);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);ok()}})});
/* The TV. send(pid, signal) goes out on the room channel; onMsg(pid, text) gets what phones say. */
function host(send,onMsg){
  const peers={};
  const drop=pid=>{const p=peers[pid];if(p){delete peers[pid];try{p.pc.close()}catch(e){}}};
  async function signal(pid,s){
    if(!RTC||!s||s.k!=="offer"||typeof s.sdp!=="string"||s.sdp.length>12000)return;
    drop(pid);const pc=new RTC(ICE),p=peers[pid]={pc,dc:null};
    pc.ondatachannel=e=>{p.dc=e.channel;p.dc.onmessage=m=>{p.at=now();if(m.data==="?"){p.asks=true;try{p.dc.send("!")}catch(x){}return}if(typeof m.data==="string"&&m.data.length<400)onMsg(pid,m.data)}};
    pc.onconnectionstatechange=()=>{if(["failed","closed"].includes(pc.connectionState)&&peers[pid]===p)drop(pid)};
    try{await pc.setRemoteDescription({type:"offer",sdp:s.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(peers[pid]===p)send(pid,{k:"answer",id:s.id,ask:1,sdp:pc.localDescription.sdp})}catch(e){if(peers[pid]===p)drop(pid)}
  }
  /* a phone that asks and then goes quiet is gone, whatever the line says */
  const up=pid=>{const p=peers[pid];return !!(p&&p.dc&&p.dc.readyState==="open"&&!(p.asks&&now()-p.at>SHAKY))};
  return {signal,drop,up,
    post(pid,text){const p=peers[pid];if(!up(pid))return false;try{if(p.dc.bufferedAmount<4000)p.dc.send(text);return true}catch(e){return false}},
    stop(){Object.keys(peers).forEach(drop)}};
}
/* The phone. It makes the call, and tries again when the line doesn't open or goes quiet: quickly at first, then every half minute. */
function phone(send,onMsg,onChange){
  let pc=null,dc=null,id=0,tries=0,timer=0,beat=0,dead=!RTC,asks=false,at=0,was=false;
  const open=()=>!!dc&&dc.readyState==="open",up=()=>open()&&!(asks&&now()-at>SHAKY);
  const tell=()=>{const u=up();if(u!==was){was=u;if(onChange)onChange(u)}};
  function check(){if(!open())return;if(asks){if(now()-at>DEAD){tries=0;return again()}try{dc.send("?")}catch(e){}}tell()}
  function close(){clearTimeout(timer);const p=pc;pc=dc=null;if(p)try{p.close()}catch(e){}}
  function again(){if(dead)return;close();was=false;if(onChange)onChange(false);timer=setTimeout(call,tries<4?tries*3000:30000)}
  async function call(){
    if(dead)return;close();tries++;const me=++id,p=pc=new RTC(ICE);dc=p.createDataChannel("pad",{ordered:false,maxRetransmits:0});
    const d=dc;
    d.onopen=()=>{if(dc!==d)return;tries=0;at=now();clearTimeout(timer);tell()};d.onmessage=m=>{if(dc!==d)return;at=now();if(m.data==="!")return tell();onMsg(m.data)};d.onclose=()=>{if(pc===p)again()};
    p.onconnectionstatechange=()=>{if(pc===p&&p.connectionState==="failed")again()};
    try{await p.setLocalDescription(await p.createOffer());await gathered(p);if(pc!==p)return;send({k:"offer",id:me,sdp:p.localDescription.sdp});timer=setTimeout(()=>{if(pc===p&&!open())again()},8000)}catch(e){if(pc===p)again()}
  }
  /* lay it again now, when it isn't clearly fine (or in any case) */
  function renew(all){if(dead||!all&&up())return;tries=0;close();was=false;call()}
  const me={renew};
  return {start(){if(!pc&&!dead){tries=0;call();lines.add(me);clearInterval(beat);beat=setInterval(check,700)}},get up(){return up()},renew,
    signal(s){if(pc&&s&&s.k==="answer"&&s.id===id&&pc.signalingState==="have-local-offer"){asks=!!s.ask;pc.setRemoteDescription({type:"answer",sdp:s.sdp}).catch(()=>{})}},
    post(text){if(!up())return false;try{if(dc.bufferedAmount<4000)dc.send(text);return true}catch(e){return false}},
    stop(){dead=true;clearInterval(beat);lines.delete(me);close()}};
}
const renew=all=>lines.forEach(l=>l.renew(all));
addEventListener("online",()=>renew());document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(renew,900)});
return {host,phone,renew,can:!!RTC};
})();
