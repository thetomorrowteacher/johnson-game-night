/* Raising Sahab: the rules, with nothing drawn. sahab.js is the room, tools/sahab-check.js plays months of it in a second.
   She fell asleep on the time engine and woke up small, so the family raises her again. Nothing here can go wrong for good: a hungry
   cat gets sassy, never sick, nothing is ever lost, nothing is sold, and none of it makes anybody stronger in another game.
   A cat: {xp, lv, tr: treats, en: energy, need:{food,fun,coat}, sk:{paws,poise,wits}, pw:{power: level}, nap, by:{name: times}, at, last, enAt} */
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
const need=l=>16+20*l,skillNeed=l=>4+2*l;
const born=now=>({xp:0,lv:1,tr:4,en:ENERGY,need:{food:45,fun:45,coat:45},sk:{paws:[0,0],poise:[0,0],wits:[0,0]},pw:{},nap:"dream",by:{},at:now,last:now,enAt:now});
/* fills in whatever an older or broken save doesn't have */
function whole(x,now){const b=born(now);if(!x||typeof x!=="object")return b;const s=Object.assign(b,x);["need","sk"].forEach(k=>{s[k]=Object.assign(born(now)[k],x[k])});s.pw=Object.assign({},x.pw);s.by=Object.assign({},x.by);return s}
const stage=l=>STAGES.filter(s=>l>=s.lv).pop();
const mood=s=>(s.need.food+s.need.fun+s.need.coat)/3,happy=s=>mood(s)>=60;
const low=s=>Object.keys(NEEDS).filter(k=>s.need[k]<40).sort((a,b)=>s.need[a]-s.need[b])[0]||"";
/* time goes by. A clock that was set back counts as no time at all */
function tick(s,now){
  const h=Math.max(0,now-s.at)/H;Object.keys(NEEDS).forEach(k=>{s.need[k]=cl(s.need[k]-100*h/NEEDS[k].hours,0,100)});s.at=now;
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
/* how hard each training is right now */
const hard=(s,d)=>{const l=s.sk[d][0],z=s.pw.zoom||0,t=s.pw.time||0,lives=s.pw.lives||0;return d==="paws"?{n:12,ms:Math.max(520,1150-55*l+110*z),lives}:d==="poise"?{n:6,ms:1500-60*l+130*t,zone:Math.max(.14,.3-.015*l),lives}:{n:4,len:3+Math.floor(l/3),ms:Math.max(300,560-22*l+60*t),lives}};
const API={MAX,ENERGY,STAGES,NEEDS,DRILLS,POWERS,COST,need,skillNeed,born,whole,stage,mood,happy,low,tick,wake,care,train,round,power,hard};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else G.GN_SAHAB_SIM=API;
})(typeof window!=="undefined"?window:globalThis);
