/* Raising Sahab: the rules, with nothing drawn. sahab.js is the room, tools/sahab-check.js plays months of it in a second.
   She fell asleep on the time engine and woke up small, so the family raises her again. Nothing here can go wrong for good: a hungry
   cat gets sassy, never sick, nothing is ever lost, nothing is sold, and none of it makes anybody stronger in another game.
   A cat: {xp, lv, tr: treats, en: energy, need:{food,fun,coat}, sk:{paws,poise,wits}, pw:{power: level}, nap, by:{name: times}, at, last, enAt,
          gifts: daily gifts opened, day: the day of the last one, box:{k, at: when it opens}|null, toys:{id: how many}, out: the toy on her floor, met:[visits]} */
(function(G){
"use strict";
const MAX=20,ENERGY=5,H=3600e3,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
/* how big she is, from the level where it starts */
const STAGES=[{lv:1,name:"Pocket Sahab",size:.56},{lv:4,name:"Little Sahab",size:.68},{lv:8,name:"Deck Cat",size:.8},{lv:12,name:"Ship's Cat",size:.9},{lv:16,name:"Captain Sahab",size:1},{lv:20,name:"Queen of the Banneker",size:1.1}];
/* hours until a full one is empty */
const NEEDS={food:{name:"Belly",hours:24},fun:{name:"Fun",hours:16},coat:{name:"Coat",hours:36}};
const DRILLS={paws:{name:"Catch the Dot",skill:"Paws"},poise:{name:"Don't Knock It Over",skill:"Poise"},wits:{name:"Copy the Cat",skill:"Wits"}};
const POWERS={
  zoom:{name:"Cyber Zoom",lv:2,say:"The red dot waits a little longer for her."},
  lives:{name:"Nine Lives",lv:3,say:"One miss in every training doesn't count."},
  nose:{name:"Treasure Nose",lv:5,say:"She finds one more treat every time the family plays a game."},
  dream:{name:"Dream Machine",lv:7,say:"She gets more out of every nap."},
  time:{name:"Time Paws",lv:9,say:"The vase and the lights go a little slower for her."},
  star:{name:"Star Power",lv:12,say:"She learns more from everything she does."}
};
const COST=[8,24,48];
/* timed rewards. Nothing here runs out: a gift that wasn't opened today is just the next one tomorrow, and a box that's ready waits */
const BOXES={hour:{name:"Snack box",hours:1,tr:2,xp:0},four:{name:"Lunch box",hours:4,tr:5,xp:8},half:{name:"Treasure chest",hours:12,tr:9,xp:20,toy:1/3}};
const TOYS={mouse:["Moon Mouse","🐭"],comet:["Pet Comet","☄️"],rocket:["Pocket Rocket","🚀"],fish:["Space Fish","🐟"],drum:["Tiny Drum","🥁"],duck:["Captain Duck","🦆"],ball:["Cat Basketball","🏀"],saucer:["Lost Saucer","🛸"]};
/* what a holiday or a birthday leaves behind; those can't come out of a box. A new edition works without a line here */
const KEEPSAKES={christmas:["Silver Bell","🔔"],newyear:["Midnight Popper","🎉"],kwanzaa:["Kinara Candle","🕯️"],mlk:["Promise Letter","✉️"],valentine:["Paper Heart","💌"],bhm:["Library Book","📖"],birthday:["Birthday Ribbon","🎀"],junkanoo:["Little Cowbell","🔔"],anniversary:["Pressed Rose","🌹"]};
const thing=id=>{id=String(id);const t=TOYS[id]||KEEPSAKES[id.split("-")[0]]||["Souvenir","🌠"],w=id.split("-")[1];return {id,icon:t[1],name:(w?(w==="essence"?"Esse":w[0].toUpperCase()+w.slice(1))+"'s ":"")+t[0]}};
const need=l=>16+20*l,skillNeed=l=>4+2*l;
const born=now=>({xp:0,lv:1,tr:4,en:ENERGY,need:{food:45,fun:45,coat:45},sk:{paws:[0,0],poise:[0,0],wits:[0,0]},pw:{},nap:"dream",by:{},at:now,last:now,enAt:now,gifts:0,day:0,box:null,toys:{},out:"",met:[]});
/* fills in whatever an older or broken save doesn't have */
function whole(x,now){const b=born(now);if(!x||typeof x!=="object")return b;const s=Object.assign(b,x);["need","sk"].forEach(k=>{s[k]=Object.assign(born(now)[k],x[k])});s.pw=Object.assign({},x.pw);s.by=Object.assign({},x.by);s.toys=Object.assign({},x.toys);s.met=Array.isArray(x.met)?x.met.slice():[];if(!s.box||!BOXES[s.box.k]||!(s.box.at>0))s.box=null;return s}
const stage=l=>STAGES.filter(s=>l>=s.lv).pop();
const mood=s=>(s.need.food+s.need.fun+s.need.coat)/3,happy=s=>mood(s)>=60;
const low=s=>Object.keys(NEEDS).filter(k=>s.need[k]<40).sort((a,b)=>s.need[a]-s.need[b])[0]||"";
/* time goes by. A clock that was set back counts as no time at all */
function tick(s,now){
  const h=Math.max(0,now-s.at)/H;Object.keys(NEEDS).forEach(k=>{s.need[k]=cl(s.need[k]-100*h/NEEDS[k].hours,0,100)});s.at=now;
  if(s.box)s.box.at=Math.min(s.box.at,now+BOXES[s.box.k].hours*H);
  if(s.en>=ENERGY||now<s.enAt)s.enAt=now;else{const n=Math.floor((now-s.enAt)/(H/3));if(n>0){s.en=Math.min(ENERGY,s.en+n);s.enAt+=n*H/3}}
  return s;
}
function learn(s,n){n=Math.round(n*(1+.1*(s.pw.star||0)));if(s.lv>=MAX)return {xp:0,up:0};const a=s.lv;s.xp+=n;while(s.lv<MAX&&s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;s.tr+=3}if(s.lv>=MAX)s.xp=0;return {xp:n,up:s.lv>a?s.lv:0,grew:stage(s.lv)!==stage(a)?stage(s.lv).name:""}}
/* somebody is back after half an hour or more: what she got out of her nap, or null */
function wake(s,now){
  tick(s,now);const h=Math.min(8,Math.max(0,now-s.last)/H);s.last=now;if(h<.5)return null;const k=h*(1+.4*(s.pw.dream||0));
  if(s.nap==="hunt"){const n=Math.max(1,Math.round(k*.8));s.tr+=n;return {k:"nap",tr:n}}
  return Object.assign({k:"nap"},learn(s,Math.max(1,k*3)));
}
/* food costs a treat, the rest is free. She learns from it only when she needed it */
function care(s,k){
  if(!NEEDS[k])return null;if(s.need[k]>85)return {k:"full",id:k};if(k==="food"){if(s.tr<1)return {k:"poor"};s.tr--}
  const was=s.need[k];s.need[k]=Math.min(100,was+50);return Object.assign({k:"care",id:k},was<60?learn(s,3):{xp:0,up:0});
}
/* score is 0 to 1 */
function train(s,d,score){
  if(!DRILLS[d])return null;score=cl(+score||0,0,1);const sk=s.sk[d],good=score>=.8;let better=0;
  sk[1]+=Math.round(score*4);while(sk[0]<10&&sk[1]>=skillNeed(sk[0])){sk[1]-=skillNeed(sk[0]);sk[0]++;better=sk[0]}if(sk[0]>=10)sk[1]=0;
  const tr=1+(good?1:0)+Math.floor(sk[0]/4);s.tr+=tr;s.need.fun=Math.min(100,s.need.fun+8);
  return Object.assign({k:"train",id:d,tr,better,good},learn(s,(5+score*9)*(happy(s)?1.25:1)));
}
/* the family finished a game together */
function round(s,won){const tr=2+(won?1:0)+(s.pw.nose||0);s.tr+=tr;s.en=Math.min(ENERGY,s.en+1);return Object.assign({k:"round",tr},learn(s,8))}
function power(s,id){const p=POWERS[id],l=s.pw[id]||0;if(!p||s.lv<p.lv||l>=COST.length||s.tr<COST[l])return null;s.tr-=COST[l];s.pw[id]=l+1;return {k:"power",id,n:l+1}}
const own=(s,id)=>{s.toys[id]=(s.toys[id]||0)+1;s.out=id;return id};
/* a toy she doesn't have yet, or "" once she has them all. r is 0 to 1, by chance */
const newToy=(s,r)=>{const l=Object.keys(TOYS).filter(t=>!s.toys[t]);return l.length?own(s,l[Math.min(l.length-1,Math.floor(r*l.length))]):""};
/* one gift a day for the whole family, and every seventh is a big one. day is a number like 20270131. Skipped days don't start the count again */
const giftNo=s=>s.gifts%7+1,giftReady=(s,day)=>s.day!==day;
function gift(s,day,r){
  if(!giftReady(s,day))return null;const n=giftNo(s),e={k:"gift",n,tr:3,en:0};s.gifts++;s.day=day;let xp=0;
  if(n===7){e.tr=12;e.toy=newToy(s,r);if(!e.toy)e.tr=20;xp=25;e.en=ENERGY-s.en;s.en=ENERGY}
  else if(r<.35)e.tr=6;else if(r<.6)xp=12;else if(r<.8){e.en=Math.min(3,ENERGY-s.en);s.en+=e.en;if(!e.en)e.tr=5}else{Object.keys(s.need).forEach(k=>{s.need[k]=100});e.spa=true}
  s.tr+=e.tr;return Object.assign(e,xp?learn(s,xp):{});
}
/* one box at a time */
function start(s,k,now){if(!BOXES[k]||s.box)return null;s.box={k,at:now+BOXES[k].hours*H};return {k:"box",id:k}}
function unbox(s,now,r){
  const b=s.box&&BOXES[s.box.k];if(!b||now<s.box.at)return null;const e={k:"open",id:s.box.k,tr:b.tr};s.box=null;
  if(b.toy&&r<b.toy){e.toy=newToy(s,r/b.toy);if(!e.toy)e.tr+=6}s.tr+=e.tr;return Object.assign(e,b.xp?learn(s,b.xp):{});
}
/* somebody docked: once per holiday or birthday, and once more next year. v is {id, key} */
function visit(s,v){if(!v||s.met.includes(v.key))return null;s.met.push(v.key);s.tr+=10;const en=ENERGY-s.en;s.en=ENERGY;return {k:"visit",id:v.id,tr:10,en,toy:own(s,v.id)}}
/* how hard each training is right now */
const hard=(s,d)=>{const l=s.sk[d][0],z=s.pw.zoom||0,t=s.pw.time||0,lives=s.pw.lives||0;return d==="paws"?{n:12,ms:Math.max(520,1150-55*l+110*z),lives}:d==="poise"?{n:6,ms:1500-60*l+130*t,zone:Math.max(.14,.3-.015*l),lives}:{n:4,len:3+Math.floor(l/3),ms:Math.max(300,560-22*l+60*t),lives}};
const API={MAX,ENERGY,STAGES,NEEDS,DRILLS,POWERS,COST,need,skillNeed,born,whole,stage,mood,happy,low,tick,wake,care,train,round,power,hard,BOXES,TOYS,thing,giftNo,giftReady,gift,start,unbox,visit};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else G.GN_SAHAB_SIM=API;
})(typeof window!=="undefined"?window:globalThis);
