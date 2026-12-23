/* A straight line between a phone and the TV (WebRTC data channel), for games where a late button press ruins it.
   The two find each other through the room's normal channel, then talk directly over the family's wifi, about 100 times quicker to feel than a round trip to a server.
   When a network won't allow it, `up` stays false and the game keeps using the room channel.
   Messages may arrive late, out of order or not at all, so every message must say the whole state, not a change. */
window.GN_LINK=(function(){
"use strict";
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
    pc.ondatachannel=e=>{p.dc=e.channel;p.dc.onmessage=m=>{if(typeof m.data==="string"&&m.data.length<400)onMsg(pid,m.data)}};
    pc.onconnectionstatechange=()=>{if(["failed","closed"].includes(pc.connectionState)&&peers[pid]===p)drop(pid)};
    try{await pc.setRemoteDescription({type:"offer",sdp:s.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(peers[pid]===p)send(pid,{k:"answer",id:s.id,sdp:pc.localDescription.sdp})}catch(e){if(peers[pid]===p)drop(pid)}
  }
  return {signal,drop,up:pid=>!!(peers[pid]&&peers[pid].dc&&peers[pid].dc.readyState==="open"),
    post(pid,text){const p=peers[pid];if(!p||!p.dc||p.dc.readyState!=="open")return false;try{if(p.dc.bufferedAmount<4000)p.dc.send(text);return true}catch(e){return false}},
    stop(){Object.keys(peers).forEach(drop)}};
}
/* The phone. It makes the call, and tries again a few times if the line doesn't open. */
function phone(send,onMsg,onChange){
  let pc=null,dc=null,id=0,tries=0,timer=0,dead=!RTC;
  const up=()=>!!dc&&dc.readyState==="open";
  function close(){clearTimeout(timer);const p=pc;pc=dc=null;if(p)try{p.close()}catch(e){}}
  function again(){if(dead)return;close();if(onChange)onChange(false);if(tries<4)timer=setTimeout(call,tries*3000)}
  async function call(){
    if(dead)return;close();tries++;const me=++id,p=pc=new RTC(ICE);dc=p.createDataChannel("pad",{ordered:false,maxRetransmits:0});
    dc.onopen=()=>{tries=0;clearTimeout(timer);if(onChange)onChange(true)};dc.onmessage=m=>onMsg(m.data);dc.onclose=()=>{if(pc===p)again()};
    p.onconnectionstatechange=()=>{if(pc===p&&p.connectionState==="failed")again()};
    try{await p.setLocalDescription(await p.createOffer());await gathered(p);if(pc!==p)return;send({k:"offer",id:me,sdp:p.localDescription.sdp});timer=setTimeout(()=>{if(pc===p&&!up())again()},8000)}catch(e){if(pc===p)again()}
  }
  return {start(){if(!pc&&!dead){tries=0;call()}},get up(){return up()},
    signal(s){if(pc&&s&&s.k==="answer"&&s.id===id&&pc.signalingState==="have-local-offer")pc.setRemoteDescription({type:"answer",sdp:s.sdp}).catch(()=>{})},
    post(text){if(!up())return false;try{if(dc.bufferedAmount<4000)dc.send(text);return true}catch(e){return false}},
    stop(){dead=true;close()}};
}
return {host,phone,can:!!RTC};
})();
