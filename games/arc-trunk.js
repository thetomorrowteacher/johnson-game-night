/* Pack the Trunk: a puzzle race. Everybody gets the same trunk and the same bags at the same moment. Slide the bags in until nothing is left on the driveway, then the next trunk opens.
   Bags never turn, so all you have to work out is where each one goes. Five trunks, at most two and a half minutes. */
(function(){
"use strict";
const A=window.GN_ARC,TRUNKS=5,TIME=150,LAST=30;
const BOARDS=[
  {id:"beach",name:"Beach Day",say:"Everything has to fit, or somebody's riding with a cooler on their lap.",plate:"p-harbor",sizes:[[4,3,0],[4,4,1],[5,4,1],[5,4,0],[5,5,1]]},
  {id:"cookout",name:"Cookout Run",say:"The grill goes in first. Or does it?",plate:"p-bluff",sizes:[[4,4,1],[5,4,1],[5,4,0],[5,5,1],[6,5,2]]},
  {id:"reunion",name:"Family Reunion",say:"Four days of clothes for a two day trip.",plate:"p-yard",sizes:[[5,4,1],[5,4,0],[5,5,1],[6,5,2],[6,5,0]]}];
const COLORS=["#e8553d","#f4b52e","#35a7a0","#5b7fe0","#c46bd0","#7bb74a","#f08a4b","#4d5d7a","#e27ba0"],
  THINGS=["cooler","grill","duffel","speaker","beach chairs","tent","groceries","suitcase","drum"];
/* Fill the trunk with bags and hand them out in a mixed order, so every trunk can be packed: we just packed it.
   cells: [x,y] from the bag's own top left. sol: where it went when we packed it */
function trunk(seed,board,k){
  const B=BOARDS[board%BOARDS.length],[w,h,no]=B.sizes[k%B.sizes.length],r=A.rng(seed*31+k*977+board*7717+5);
  for(let tries=0;tries<400;tries++){
    const g=Array(w*h).fill(-1),wall=[];while(wall.length<no){const c=Math.floor(r()*w*h);if(g[c]===-1){g[c]=-2;wall.push(c)}}
    const near=c=>{const x=c%w,y=(c-x)/w,l=[];if(x)l.push(c-1);if(x<w-1)l.push(c+1);if(y)l.push(c-w);if(y<h-1)l.push(c+w);return l},open=c=>near(c).filter(n=>g[n]===-1),bags=[];
    for(;;){
      const free=g.map((v,c)=>v===-1?c:-1).filter(c=>c>=0);if(!free.length)break;
      const low=Math.min(...free.map(c=>open(c).length)),l=free.filter(c=>open(c).length===low),b=[l[Math.floor(r()*l.length)]],id=bags.length,want=3+Math.floor(r()*3);g[b[0]]=id;
      while(b.length<want){const e=[...new Set(b.flatMap(open))].sort((p,q)=>open(p).length-open(q).length||p-q);if(!e.length)break;const c=r()<.6?e[0]:e[Math.floor(r()*e.length)];g[c]=id;b.push(c)}
      bags.push(b);
    }
    if(bags.some(b=>b.length<2)||bags.length<3||bags.length>9)continue;
    for(let i=bags.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[bags[i],bags[j]]=[bags[j],bags[i]]}
    const c0=Math.floor(r()*COLORS.length);
    return {w,h,wall,bags:bags.map((b,i)=>{const xs=b.map(c=>c%w),ys=b.map(c=>Math.floor(c/w)),x=Math.min(...xs),y=Math.min(...ys);
      return {id:i,cells:xs.map((v,j)=>[v-x,ys[j]-y]),w:Math.max(...xs)-x+1,h:Math.max(...ys)-y+1,sol:[x,y],color:COLORS[(c0+i)%COLORS.length],name:THINGS[(c0+i)%THINGS.length]}})};
  }
  return null;
}
/* Can these bags lie like this? put {bag number:[x,y]}. "ok", "full" when everything is in, or null */
function fits(T,put){
  const g={};T.wall.forEach(c=>{g[c]=1});let n=0;
  for(const i in put){const b=T.bags[i],p=put[i];if(!b||!Array.isArray(p))return null;for(const c of b.cells){const x=p[0]+c[0],y=p[1]+c[1];if(!(Number.isInteger(x)&&Number.isInteger(y))||x<0||y<0||x>=T.w||y>=T.h||g[y*T.w+x])return null;g[y*T.w+x]=1}n++}
  return n===T.bags.length?"full":"ok";
}
const pack=put=>Object.keys(put).map(i=>i+"."+put[i][0]+"."+put[i][1]).join("-");
const unpack=s=>{const o={};String(s||"").split("-").forEach(t=>{const v=t.split(".").map(Number);if(v.length===3&&v.every(Number.isInteger))o[v[0]]=[v[1],v[2]]});return o};
function make(o){
  const board=(o.board||0)%BOARDS.length,S={cab:"trunk",B:BOARDS[board],board,seed:o.seed,t:0,left:TIME,order:o.order.slice(),players:{},ev:[],over:false,won:false,shake:0,trunks:TRUNKS,quarters:0,line:[],
    set:Array.from({length:TRUNKS},(_,k)=>trunk(o.seed,board,k)),first:null};
  S.order.forEach((pid,i)=>{S.players[pid]={pid,av:o.av[pid]||"ennis",i,st:"on",k:0,put:{},score:0,beat:0,since:0,at:0,x:0,y:0}});
  S.on=()=>S.order.map(p=>S.players[p]);
  /* a phone sends its whole trunk each time, so a lost message fixes itself with the next one */
  S.place=(pid,k,put)=>{const p=S.players[pid];if(!p||S.over||p.st!=="on"||k!==p.k)return false;const T=S.set[k],f=fits(T,put);if(!f)return false;
    const was=Object.keys(p.put).length,now=Object.keys(put).length;p.put=put;if(now>was)S.ev.push(["put",0,0,pid]);
    if(f==="full"){const sec=S.t-p.since;p.beat++;p.score+=300+Math.max(0,Math.round((45-sec)*6));S.ev.push(["packed",0,0,pid,p.k+1]);p.k++;p.put={};p.since=S.t;p.at=S.t;
      if(p.k>=TRUNKS){p.st="done";p.score+=Math.max(100,500-150*S.order.filter(q=>S.players[q].st==="done").length);if(!S.first){S.first=pid;if(S.order.length>1)S.left=Math.min(S.left,LAST);S.ev.push(["first",0,0,pid])}}}
    return true};
  S.end=()=>{if(S.over)return;S.over=true;S.won=S.order.some(p=>S.players[p].beat>0);S.endT=S.t;S.ev.push([S.won?"won":"lost",800,450])};
  S.ranks=()=>S.order.slice().sort((a,b)=>S.players[b].score-S.players[a].score);
  S.input=()=>{};
  S.step=dt=>{S.t+=dt;if(S.over)return;S.left-=dt;if(S.left<=0||S.order.every(p=>S.players[p].st!=="on"))S.end()};
  return S;
}
/* a computer player knows where the bags go, but it thinks about each one, and now and then puts one back */
function cpu(S,pid){
  const p=S.players[pid];if(S.over||p.st!=="on")return null;if(!p.next)p.next=S.t+2.5+p.i*.3;if(S.t<p.next)return null;const T=S.set[p.k];if(!T)return null;
  const put=Object.assign({},p.put),l=T.bags.filter(b=>!put[b.id]);if(Object.keys(put).length>1&&Math.random()<.16)delete put[Object.keys(put)[0]];else if(l.length)put[l[0].id]=l[0].sol;
  p.next=S.t+2.2+Math.random()*2.6+(p.i%3)*.4+(l.length===1?2:0);S.place(pid,p.k,put);return null;
}
/* tools/arcade-check.js: make a lot of trunks and pack each one */
function check(n){let made=0,bad=0;for(let b=0;b<BOARDS.length;b++)for(let s=1;s<=n;s++)for(let k=0;k<TRUNKS;k++){const T=trunk(s*13,b,k);made++;if(!T||fits(T,Object.fromEntries(T.bags.map(g=>[g.id,g.sol])))!=="full")bad++}return {made,bad}}
A.CABS.trunk={id:"trunk",name:"Pack the Trunk",kind:"Puzzle race",say:"Same trunk, same bags, everybody at once.",how:["Slide the bags into the trunk. They don't turn.","Pack five trunks before anybody else does."],pad:{},boards:BOARDS,make,cpu,trunk,fits,pack,unpack,check,TRUNKS,COLORS};
})();
