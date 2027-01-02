/* The rules of Don't Touch the Pot (games/pot.js), without any screens, so tools/pot-check.js can play thousands of games.
   One money rule: whatever you take, the pot loses double. Money that comes back goes back once.
   g = {ids, hearts:{pid:n}, max, pot, ever:{pid: times in the pot all game}, cash:{pid: taken since the last time they were cut}, gift:{pid: money that is theirs to keep}, hands:{pid: times in the pot since then}, log:[], i, rounds}
   log[i] = {offer, in:[pids], won:pid|null, from, to, votes, cut, back, sorry, safe, tie} */
(function(){
"use strict";
const START=500,CLEAN=300;
const LEVELS=[
  {id:"sunday",name:"Sunday Dinner",where:["Titan, moon of Saturn","Big Mama's kitchen, a storm outside"],say:"One pot, four Sundays, and one last plate.",tip:"Nobody's watching. Or so you think."},
  {id:"payday",name:"Payday",where:["Titan, moon of Saturn","The day the asue pays out"],say:"The pot is twice as fat tonight. So is the temptation.",tip:"Everything is double tonight.",x:2},
  {id:"dark",name:"Light Bill",where:["Titan, moon of Saturn","Somebody didn't pay it"],say:"The lights are off. The TV won't count the hands or the money until y'all vote.",tip:"Lights out. Nobody counts the hands.",mod:"dark"},
  {id:"face",name:"Say It To My Face",where:["Titan, moon of Saturn","Everybody at the table"],say:"Every vote goes up on the wall with your name on it.",tip:"No secret votes tonight.",mod:"face"},
  {id:"mail",name:"Mystery Mail",where:["Titan, moon of Saturn","The mail came early"],say:"Every offer comes in a sealed envelope. Some of it is bills.",tip:"You don't know what's in it until it's yours.",mod:"mail"},
  {id:"nosy",name:"Nosy Neighbor",where:["Titan, moon of Saturn","Somebody's at the window"],say:"The neighbor saw something. Two names, and one of them did it.",tip:"The neighbor is never all the way sure.",mod:"nosy"},
  {id:"hungry",name:"Big Appetite",where:["Titan, moon of Saturn","Nobody ate lunch"],say:"The offers are double. The pot is not.",tip:"Two greedy Sundays and it's gone.",big:2},
  {id:"static",name:"The Static's Hand",where:["Titan, moon of Saturn","The TV is acting up"],say:"Some Sundays the count is one hand too many.",tip:"One of those hands might not be anybody's.",mod:"static"},
  {id:"ties",name:"Both Of Y'all",where:["Titan, moon of Saturn","Big Mama is out of patience"],say:"If the vote is a tie, everybody in the tie gets cut.",tip:"A tie is not safe tonight.",mod:"ties"},
  {id:"quick",name:"Hurry Up, It's Getting Cold",where:["Titan, moon of Saturn","Food's on the table"],say:"Half the time to talk.",tip:"Talk fast.",quick:.5}
];
const LV={};LEVELS.forEach(l=>{LV[l.id]=l});
/* What can be on the counter. take and leave are the two buttons; say is what the TV reads out. */
const KIND={
  cash:{name:"Loose Change",base:100,say:a=>"There's $"+a+" in an open jar, and nobody's in the kitchen.",take:a=>"Take $"+a},
  auntie:{name:"Auntie's Purse",base:200,say:a=>"Auntie left her purse wide open. There's $"+a+" right on top.",take:a=>"Take $"+a},
  feed:{name:"Pass the Plate",base:100,say:a=>"Keep your $"+a+", or put it in. Put it in, and the pot gets $"+a*2+".",take:a=>"Keep $"+a,leave:()=>"Put it in"},
  mail:{name:"Sealed Envelope",base:100,say:()=>"It could be money. It could be a bill.",take:()=>"Open it"},
  apron:{name:"Big Mama's Apron",base:100,say:()=>"Wear it, and nobody can cut you this Sunday. It costs the pot.",take:()=>"Put it on"},
  peek:{name:"The Peephole",base:100,say:()=>"Find out if one person had a hand in the pot last Sunday. It costs the pot.",take:()=>"Look"},
  one:{name:"The Last Wing",base:300,say:a=>"If one hand goes in, that person gets $"+a+". If two go in, nobody gets it, and the pot loses $"+a+".",take:()=>"Grab it"},
  final:{name:"The Last Plate",base:0,say:a=>"If one hand goes in, that person gets $"+a+", half the pot. If two go in, nobody gets it, and half the pot is gone.",take:()=>"Grab it"}
};
const LEAVE="Leave it alone",pickOf=(a,R)=>a[Math.floor(R()*a.length)];
const r50=n=>Math.max(0,Math.round(n/50)*50);
function start(ids,o){
  const l=LV[o.level]||LEVELS[0],g={ids:ids.slice(),level:l.id,hearts:{},max:o.max,gone:!!o.gone,pot:START*ids.length*(l.x||1),cash:{},gift:{},hands:{},ever:{},log:[],i:-1,rounds:o.rounds||5,used:[]};
  ids.forEach(p=>{g.hearts[p]=o.max;g.cash[p]=g.gift[p]=g.hands[p]=g.ever[p]=0});g.first=g.pot;return g;
}
const live=g=>g.gone?g.ids.filter(p=>g.hearts[p]>0):g.ids;
const last=g=>g.i>=g.rounds-1;
const scale=g=>(LV[g.level].x||1)*(LV[g.level].big||1);
/* The next Sunday: a new offer. The first one is always plain cash, because that is how you learn the game. */
function next(g,R){
  g.i++;const l=LV[g.level];let k;
  if(last(g))k="final";else if(l.mod==="mail")k="mail";else if(!g.i)k="cash";
  else{const c=["auntie","feed","mail","apron","one"].concat(g.i>1||g.log[0]&&g.log[0].in.length?["peek"]:[]).filter(x=>!g.used.includes(x));k=pickOf(c.length?c:["cash"],R)}
  g.used.push(k);const a=k==="final"?r50(g.pot/2):KIND[k].base*scale(g),o={k,a,name:KIND[k].name,say:KIND[k].say(a),take:KIND[k].take(a),leave:KIND[k].leave?KIND[k].leave():LEAVE,final:k==="final"};
  g.log.push({offer:o,in:[],won:null,from:g.pot,to:g.pot,votes:{},cut:[],back:0,sorry:0,safe:null,grew:0,note:{}});return o;
}
const now=g=>g.log[g.log.length-1];
/* Everybody has chosen. hands = the people who took it. note[pid] is for that person's phone only. */
function settle(g,hands,R){
  const d=now(g),o=d.offer,a=o.a,n=live(g).length,h=d.in=hands.filter(p=>live(g).includes(p));let lose=0,add=0;
  h.forEach(p=>{g.hands[p]++;g.ever[p]++});const get=(p,m,t)=>{g.cash[p]+=m;d.note[p]={m,t}};
  if(o.k==="cash"||o.k==="auntie")h.forEach(p=>{get(p,a,"You took $"+a+".");lose+=a*2});
  else if(o.k==="feed"){h.forEach(p=>get(p,a,"You kept $"+a+"."));add=(n-h.length)*a*2}
  else if(o.k==="mail")h.forEach(p=>{const q=R(),m=q<.25?0:q<.6?a:q<.88?a*2:a*4;get(p,m,m?"There was $"+m+" in it.":"It was the light bill. You got nothing.");lose+=Math.max(a,m*2)});
  else if(o.k==="apron")h.forEach(p=>{d.note[p]={m:0,t:"You have the apron on. Nobody can cut you this Sunday."};lose+=a*2});
  else if(o.k==="peek"){const was=g.log[g.log.length-2];h.forEach(p=>{const c=live(g).filter(q=>q!==p),did=was?c.filter(q=>was.in.includes(q)):[],q=did.length&&R()<.6?pickOf(did,R):pickOf(c,R);d.note[p]={m:0,who:q,did:did.includes(q)};lose+=a*2})}
  else if(h.length===1){const m=Math.min(a,g.pot);get(h[0],m,"Yours was the only hand. You got $"+m+"!");d.won=h[0];lose=m}
  else if(h.length)h.forEach(p=>{d.note[p]={m:0,t:"You weren't the only one. Nobody got it."};lose=a});
  if(!h.length&&o.k!=="feed")add=100*n*(LV[g.level].x||1);
  if(o.k==="final"&&!h.length)add=o.a;
  d.grew=add;g.pot=Math.max(0,g.pot-lose+add);d.to=g.pot;
  /* what the TV may say about it */
  const l=LV[g.level];d.count=h.length+(l.mod==="static"&&R()<.5?1:0);d.show=l.mod!=="dark";
  if(l.mod==="nosy"&&h.length){const w=pickOf(h,R),c=live(g).filter(p=>!h.includes(p));if(c.length){const q=pickOf(c,R);d.hint=R()<.5?[w,q]:[q,w]}}
  return d;
}
const broke=g=>g.pot<=0;
/* votes: {pid: pid or "trust"}. The most votes wins. It takes two people to cut somebody, a tie cuts nobody, and "trust" counts like a name. */
function judge(g,votes){
  const d=now(g),c={};Object.values(votes).forEach(t=>{c[t]=(c[t]||0)+1});d.votes=Object.assign({},votes);d.tally=c;
  const max=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(k=>c[k]===max),names=top.filter(t=>t!=="trust");let cut=[];
  if(max>1){if(top.length===1)cut=names;else if(LV[g.level].mod==="ties"&&names.length)cut=names;else d.tie=names.length>1||names.length&&top.includes("trust")}
  if(d.offer.k==="apron"){const s=cut.filter(p=>d.in.includes(p));if(s.length){d.safe=s[0];cut=cut.filter(p=>!s.includes(p))}}
  cut.forEach(p=>{
    g.hearts[p]--;d.cut.push(p);
    if(g.hands[p]){d.back+=g.cash[p];g.pot+=g.cash[p]}
    else{const m=Math.min(200*(LV[g.level].x||1),g.pot);g.pot-=m;g.gift[p]+=m;d.sorry+=m;(d.clean=d.clean||[]).push(p)}
    g.cash[p]=0;g.hands[p]=0;
  });
  d.end=g.pot;return d;
}
const over=g=>broke(g)||last(g)||(g.gone?live(g).length<3:g.ids.some(p=>g.hearts[p]<1));
/* A chance is a slice: the more you have left, the more of the pot is yours. Anybody who never had a hand in it gets Big Mama's bonus.
   If the pot ran dry, she empties every pocket, and the cleanest hands split what was in them. */
function split(g){
  const out={},dry=broke(g),inn=g.ids.filter(p=>!g.gone||g.hearts[p]>0),h=p=>Math.max(0,g.hearts[p]),bonus=p=>g.ever[p]||!inn.includes(p)?0:CLEAN*(LV[g.level].x||1);
  const least=Math.min(...inn.map(p=>g.ever[p])),who=dry?inn.filter(p=>g.ever[p]===least):inn,money=dry?inn.reduce((s,p)=>s+g.cash[p],0):g.pot,all=who.reduce((s,p)=>s+(dry?1:h(p)),0)||1,slice=Math.floor(money/all);
  g.ids.forEach(p=>{const i=inn.includes(p),share=who.includes(p)?slice*(dry?1:h(p)):0,kept=i&&!dry?g.cash[p]:0,gift=i?g.gift[p]:0,b=bonus(p);out[p]={share,kept,gift,bonus:b,total:share+kept+gift+b}});
  return {slice,out,dry,money,who};
}
/* How tempted a computer player is, 0 to 1: more when it is behind, less when it has one chance left. */
const greed={cash:.38,auntie:.45,feed:.3,mail:.4,apron:.3,peek:.35,one:.3,final:.34};
const tempt=(g,p,k)=>Math.max(.08,greed[k]+(g.cash[p]?-.1:.04)-(g.hearts[p]<2&&!g.gone?.12:0));
const API={START,CLEAN,LEVELS,LV,KIND,start,live,last,next,now,settle,broke,judge,over,split,tempt};
if(typeof window!=="undefined")window.GN_POTSIM=API;if(typeof module!=="undefined")module.exports=API;
})();
