/* The band of Rush! (games/rush.js): what everybody plays, and how it sounds.
     GN_BAND.routes                   the ten routes: tempo, and the trick
     GN_BAND.notes(route, sec, part)  the notes of one part in one stretch of road: [{b, lane, hold}], b in beats. The same on every phone and on the TV
     GN_BAND.hit(bus, part, lane, when, vol)   one sound, made on the spot, so there is nothing to download
     GN_BAND.bed(bus, beat, when, vol)         what plays under the band on every half beat
   Goatskin drum, cowbell, horn and whistle are what a Junkanoo group really rushes with. */
window.GN_BAND=(function(){
"use strict";
const PARTS=["drum","bell","horn","dance"],SECS=4;
const INFO={drum:{name:"Goatskin drum",icon:"🥁",lanes:["Low","High"],say:"You're the heartbeat"},bell:{name:"Cowbell",icon:"🔔",lanes:["Shake left","Shake right"],say:"You're the shine"},horn:{name:"Horn",icon:"🎺",lanes:["Blow"],say:"Hold the long ones"},dance:{name:"Dancer",icon:"💃",lanes:["Left foot","Right foot"],say:"Out front, with the whistle"}};
const routes=[
  {id:"shack",name:"The Shack",say:"Where the costumes get made, all year, in secret.",bpm:92,d:-1,tip:"An easy pace. Learn your part."},
  {id:"bay",name:"Down Bay Street",say:"The real road, before sunrise, with the crowd on both sides.",bpm:104,d:0,tip:"Straight ahead. Hold it together."},
  {id:"hill",name:"Up the Hill",say:"The road goes up, and so does the drum.",bpm:96,d:0,mod:"climb",tip:"Every stretch is faster than the last."},
  {id:"market",name:"Straw Market Switch",say:"Somebody hands you their drum and keeps walking.",bpm:102,d:0,mod:"switch",tip:"Everybody gets a new part on every stretch."},
  {id:"alley",name:"Echo Alley",say:"The walls throw every note back.",bpm:100,d:0,mod:"echo",tip:"All call and answer. Listen first."},
  {id:"rain",name:"Rain on the Goatskin",say:"Crepe paper and rain don't mix. Hurry.",bpm:106,d:0,mod:"hide",tip:"The rain washes the notes away before they land."},
  {id:"bridge",name:"The Bridge",say:"One part at a time gets the whole bridge to itself.",bpm:104,d:0,mod:"solo",tip:"The part in the light counts double."},
  {id:"moon",name:"Midnight, No Moon",say:"The street lights are out. Go by ear.",bpm:98,d:0,mod:"dark",tip:"Only the last beat before a note is lit."},
  {id:"scrap",name:"The Scrap Rush",say:"No theme, no plan, just whoever came to play.",bpm:118,d:0,tip:"Fast. Breathe with your elbows."},
  {id:"sunrise",name:"Wake Up the Sun",say:"It didn't come up this morning. So we're going to get it.",bpm:104,d:0,mod:"climb solo",tip:"Faster every stretch, and one part in the light."}
];
/* eight half beats a bar. 1 and 2 are the lanes, = holds the note before it */
const P={
  drum:[["1...2...","1...2..."],["1..12...","1...2.2."],["1..12.1.","1.1.2.2."],["1.112.1.","1..12.12"]],
  bell:[["1...1...","1...2..."],["1.2.1.2.","1.2.1..."],["1.2.1212","1.2.1.2."],["12.12.12","1212.12."]],
  horn:[["1===....","1===...."],["1==.1...","1=1=...."],["1==.1.1.","..1=1==."],["1.1.1==.","1=1.1.1."]],
  dance:[["1...2...","1...2..."],["1.2...1.","2.1...2."],["1.2.1.2.","1.12..2."],["1.2.12.1","12..1.2."]]
};
const BARS=[6,8,8,8];
const has=(r,m)=>(r.mod||"").split(" ").includes(m);
const bpm=(r,s)=>r.bpm+(has(r,"climb")?s*6:0);
const call=(r,s)=>has(r,"echo")||s===2;
function notes(r,s,part){
  const lv=Math.max(0,Math.min(3,(s===2?1:s===3?2:s)+r.d+(r.bpm>=115?0:s===3?1:0))),out=[],A=P[part][lv],B=P[part][Math.max(0,lv-1)];
  for(let bar=0;bar<BARS[s];bar++){
    if(call(r,s)&&bar%2===0)continue;
    const q=bar%4===3?B[0]:A[bar%2],o=[...q];
    o.forEach((c,i)=>{if(c==="1"||c==="2"){let h=0;while(o[i+h+1]==="=")h++;out.push({b:bar*4+i/2,lane:part==="horn"?0:+c-1,hold:h?(h+1)/2:0})}});
  }
  return out;
}
/* the call: what the leader plays in the bar before */
const calls=(r,s)=>call(r,s)?PARTS.flatMap(p=>notes(r,s,p).map(n=>Object.assign({part:p},n,{b:n.b-4}))):[];

/* ---------- sound ---------- */
let noise=null;
function nz(c){if(noise&&noise.sampleRate===c.sampleRate)return noise;noise=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noise}
function env(c,out,t,v,a,len){const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(out);return g}
function tone(c,to,type,f,t,len,f2){const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len*.6);o.connect(to);o.start(t);o.stop(t+len+.05)}
function hiss(c,to,t,len,f,q){const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=nz(c);b.type="bandpass";b.frequency.value=f;b.Q.value=q||1;s.connect(b);b.connect(to);s.start(t,Math.random()*.2,len)}
const RIFF=[392,440,523.25,587.33,523.25,440,392,329.63];
function hit(bus,part,lane,when,vol,hold,k){
  if(!bus||vol<=.01)return;const c=bus.ctx,o=bus.out,t=Math.max(c.currentTime+.002,when||0);
  if(part==="drum"){const f=lane?205:98;tone(c,env(c,o,t,.55*vol,.003,lane?.2:.34),"sine",f*1.7,t,.3,f);hiss(c,env(c,o,t,.18*vol,.001,.05),t,.06,lane?1900:900,.8)}
  else if(part==="bell"){const g=env(c,o,t,.13*vol,.001,.2),b=c.createBiquadFilter();b.type="bandpass";b.frequency.value=lane?1050:860;b.Q.value=2.4;b.connect(g);tone(c,b,"square",lane?700:587,t,.2);tone(c,b,"square",lane?1040:845,t,.2)}
  else if(part==="horn"){const len=Math.max(.2,(hold||.4)*.55),f=RIFF[(k||0)%8],b=c.createBiquadFilter(),g=env(c,o,t,.15*vol,.03,len+.12);b.type="lowpass";b.frequency.setValueAtTime(700,t);b.frequency.linearRampToValueAtTime(2400,t+.08);b.connect(g);tone(c,b,"sawtooth",f,t,len+.1);tone(c,b,"sawtooth",f*1.004,t,len+.1);tone(c,b,"square",f/2,t,len+.1)}
  else{const g=env(c,o,t,.07*vol,.008,.13);tone(c,g,"sine",lane?2350:2100,t,.13);tone(c,g,"sine",lane?2410:2160,t,.13);hiss(c,env(c,o,t,.09*vol,.001,.06),t,.07,5200,.7)}
}
/* tuba, shaker and a heartbeat: the road itself, so there is always something to follow */
const ROOT=[98,98,130.81,146.83];
function bed(bus,h,when,vol){
  if(!bus)return;const c=bus.ctx,o=bus.out,t=Math.max(c.currentTime+.002,when),bar=Math.floor(h/8),i=h%8,r=ROOT[Math.floor(bar/2)%4];
  if([0,3,4,6].includes(i)){const b=c.createBiquadFilter();b.type="lowpass";b.frequency.value=420;b.connect(env(c,o,t,.26*vol,.012,.26));tone(c,b,"sawtooth",(i===6?r*1.5:r)/2,t,.26)}
  hiss(c,env(c,o,t,(i%2?.045:.075)*vol,.001,.05),t,.06,7200,.9);
  if(i%4===0)tone(c,env(c,o,t,.3*vol,.002,.16),"sine",120,t,.16,52);
}
const click=(bus,when,hi)=>{if(bus)tone(bus.ctx,env(bus.ctx,bus.out,when,.2,.001,.09),"square",hi?1560:1040,when,.09)};
return {PARTS,INFO,SECS,BARS,routes,notes,calls,call,bpm,has,hit,bed,click};
})();
