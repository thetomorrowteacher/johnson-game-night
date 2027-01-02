/* The rules of Says Who?, without a screen, so tools/says-check.js can play them.
     GN_SAYSIM.board(id)          {id, q, a:[{t, p, w:[ways to say it]}]}   GN_SAYSIM.QUICK, BOARDS: every question
     GN_SAYSIM.match(b, text)     the number of the answer that the text means, or -1
     GN_SAYSIM.guess(b, up, k)    what a computer player says: k is how good it is (0 to 1), up lists the answers already on the board */
window.GN_SAYSIM=(function(){
"use strict";
const S=window.GN_SAYS;
const DROP=new Set("a an the my your his her their our some of to in on at it its is are was i im you were be for with that this and up get getting go going have having do doing really very just like maybe um uh somebody someone somebodys".split(" "));
const NUMS={one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9",ten:"10"};
/* the same word inside another thing: "hot dog" isn't a dog */
const PAIRS=["hot dog","ice cream","peanut butter","hot sauce","cat fish","corn dog","sea horse","fire truck","ice cream truck","gold fish","jelly fish","apple sauce","ice cube"];
const stem=w=>NUMS[w]||(w.length>5&&/ing$/.test(w)?w.slice(0,-3).replace(/([^aeiouls])\1$/,"$1").replace(/e$/,""):w.length>4&&/ies$/.test(w)?w.slice(0,-3)+"y":w.length>4&&/(ch|sh|ss|x)es$/.test(w)?w.slice(0,-2):w.length>3&&/[^su]s$/.test(w)?w.slice(0,-1):w).replace(/(..[^e])e$/,"$1");
const raw=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g," and ").replace(/['’`]/g,"").replace(/[^a-z0-9]+/g," ").trim();
function words(t){const all=raw(t).split(" ").filter(Boolean),k=all.filter(w=>!DROP.has(w));return (k.length?k:all).map(stem)}
const join=t=>words(t).join("");
function parse(line,id){
  const [q,rest]=line.split(" = "),a=rest.split(";").map(s=>{const m=s.trim().match(/^(.+?) (\d+)(?: \((.+)\))?$/);if(!m)throw new Error("Can't read: "+s);return {t:m[1],p:+m[2],w:[m[1]].concat(m[3]?m[3].split(",").map(x=>x.trim()):[])}});
  return {id,q,a};
}
const lines=t=>t.trim().split("\n");
const BOARDS=[],QUICK=lines(S.quick).map((l,i)=>parse(l,"quick"+i)),BY={};
S.packs.forEach(p=>lines(p.q).forEach((l,i)=>BOARDS.push(Object.assign(parse(l,p.id+i),{pack:p.id}))));
const KNOWN=new Set();
BOARDS.concat(QUICK).forEach(b=>{BY[b.id]=b;b.a.forEach(a=>{a.k=a.w.map(w=>({w:words(w),j:join(w),r:raw(w).replace(/ /g,"")}));a.k.forEach(k=>{KNOWN.add(k.j);k.w.forEach(w=>KNOWN.add(w))})})});
/* how many letters are off, up to a limit (two swapped letters count as one) */
function off(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let pp=[],p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}pp=p;p=c}
  return p[b.length];
}
const near=(a,b)=>{const n=Math.min(a.length,b.length);return n>=4&&a[0]===b[0]&&off(a,b,n>=8?2:1)<=(n>=8?2:1)};
function match(b,text){
  const g=words(text),j=g.join("");if(!j)return -1;
  for(let i=0;i<b.a.length;i++)if(b.a[i].k.some(k=>k.j===j))return i;
  /* more words than needed: "the tv remote control", "leftover pizza". The longest fit wins */
  let best=-1,len=0;
  if(g.length<=6&&!PAIRS.some(p=>join(p)===j)){
    const gs=PAIRS.reduce((l,p)=>{const w=words(p),at=l.findIndex((_,i)=>w.every((x,q)=>l[i+q]===x));return at<0?l:l.slice(0,at).concat(w.join("")).concat(l.slice(at+w.length))},g);
    b.a.forEach((a,i)=>a.k.forEach(k=>{const has=k.w.length>1&&k.w.every(w=>g.includes(w))||gs.includes(k.j);if(has&&k.j.length>len){best=i;len=k.j.length}}));
    if(best>=0)return best;
  }
  /* a typo, unless it is a real word that means something else */
  const r=raw(text).replace(/ /g,"");
  if(!KNOWN.has(j))for(let i=0;i<b.a.length;i++)if(b.a[i].k.some(k=>near(k.j,j)||near(k.r,r)))return i;
  if(g.length>1&&g.length<=4)for(const w of g)if(!KNOWN.has(w))for(let i=0;i<b.a.length;i++)if(b.a[i].k.some(k=>k.w.length===1&&k.j.length>4&&near(k.j,w)))return i;
  return -1;
}
/* what computer players say when they have no idea */
const MISS=["Uncle Ray's toupee","A trombone","Seventeen ducks","My other wig","The moon, probably","A canoe full of soup","Elevator buttons","Jazz","A very small hat","Tax forms","Somebody named Gerald","Invisible paint"];
function guess(b,up,k,R){
  R=R||Math.random;const open=b.a.map((a,i)=>i).filter(i=>!up.includes(i));
  if(!open.length||R()>k){const m=MISS.filter(t=>match(b,t)<0);return m[Math.floor(R()*m.length)]}
  let t=open.reduce((s,i)=>s+b.a[i].p,0)*R();for(const i of open){t-=b.a[i].p;if(t<=0)return b.a[i].t}return b.a[open[0]].t;
}
const total=(b,up)=>up.reduce((s,i)=>s+b.a[i].p,0);
const GOAL=n=>n>1?150:80;
return {BOARDS,QUICK,MISS,GOAL,board:id=>BY[id],match,guess,total,words};
})();
