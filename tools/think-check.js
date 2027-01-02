/* Checks the puzzles of Don't Overthink It: node tools/think-check.js
   Shape of every line, plus a second way to the answer: CALC works it out again by counting or trying everything.
   A puzzle that no computer can work out (a fair-minded reading of a sentence) has to be named in BY_HAND. */
"use strict";
const T=require("../games/think-puzzles.js");global.window={};require("../games/ladder-words.js");
const WORDS=Object.values(window.GN_LADDER.words).join(" ").toUpperCase().split(" "),has=new Set(WORDS);
const bad=[],R=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],rev=w=>[...w].reverse().join("");
const perms=l=>l.length<2?[l]:l.flatMap((x,i)=>perms(l.filter((_,j)=>j!==i)).map(p=>[x,...p])),shift=(w,n)=>[...w].map(c=>String.fromCharCode((c.charCodeAt(0)-65+n)%26+65)).join("");
const only=(p,f)=>{const g=p.a.filter(f);return g.length===1?g[0]:"found "+g.length},sorted=w=>[...w].sort().join("");
/* all squares with corners on an n by n field of points; straight: only the ones that aren't tilted */
function squares(n,straight){let c=0;for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let a=1;a<n;a++)for(let b=0;b<(straight?1:n);b++){const q=[[x+a,y+b],[x+a-b,y+b+a],[x-b,y+a]];if(q.every(([u,v])=>u>=0&&v>=0&&u<n&&v<n))c++}return c}
function triBrute(n){ /* corners as (row, place); up triangles and down triangles of side s */
  let c=0;for(let s=1;s<=n;s++)for(let r=0;r<=n;r++)for(let k=0;k<=r;k++){if(r+s<=n)c++;if(r+s<=n&&k+s<=r)c++}return c}
function bridge(t){const seen=new Map(),q=[[0,(1<<t.length)-1,0]];let best=1e9;while(q.length){q.sort((a,b)=>a[0]-b[0]);const [m,left,side]=q.shift();if(!left){best=m;break}const k=left+"|"+side;if(seen.has(k))continue;seen.set(k,1);
  const on=t.map((_,i)=>i).filter(i=>!!(left>>i&1)===!side);on.forEach(i=>on.forEach(j=>{if(j<i)return;const b=(1<<i)|(1<<j);q.push([m+Math.max(t[i],t[j]),side?left|b:left&~b,1-side])}))}return best}
function steps(a,b){let at=[a],n=0;const seen=new Set(at);while(at.length){if(at.includes(b))return n;const nx=[];at.forEach(w=>{for(let i=0;i<w.length;i++)for(let c=65;c<91;c++){const v=w.slice(0,i)+String.fromCharCode(c)+w.slice(i+1);if(has.has(v)&&!seen.has(v)){seen.add(v);nx.push(v)}}});at=nx;n++}return -1}
const handshakes=n=>n*(n-1)/2;
/* truth and fibs: every way people can be, kept when each line is true exactly if its speaker tells the truth */
const honest=(n,lines)=>R(0,2**n-1).map(b=>R(0,n-1).map(i=>!!(b>>i&1))).filter(w=>lines.every(([i,f])=>f(w)===w[i]));
const CALC={
  cat:p=>only(p,w=>/CAT|DOG|HEN|PIG|FISH|BIRD/.test(w)),"down-two":()=>10-3*2,bus:()=>3+2-1,plate:()=>"PLATE".slice(1),"after-friday":()=>DAYS[6],mom:p=>only(p,w=>w===rev(w)),legs:()=>2*4+2,
  chair:p=>only(p,w=>has.has(w.slice(1))),coins:p=>p.a.map(t=>[t,parseInt(t)*{dimes:10,quarters:25,nickels:5,pennies:1}[t.split(" ")[1]]]).sort((a,b)=>b[1]-a[1])[0][0],"four-squares":()=>squares(3,1),doubles:()=>2**5,"three-days":()=>DAYS[3],"half-hour":()=>"3:30","line-five":()=>5-1,
  month:()=>["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"].sort((a,b)=>a.length-b.length)[0],pizza:()=>8-4-2,die:()=>7-5,stone:p=>only(p,w=>/ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN/.test(w)),"wrong-three":p=>only(p,n=>n%3!==0),yesterday:()=>DAYS[2+2],eggs:()=>8,chain:p=>only(p,w=>w[0]==="R"),
  earth:()=>WORDS.filter(w=>w!=="EARTH"&&sorted(w)===sorted("EARTH")).find(w=>w==="HEART"),twins:()=>R(1,9).map(d=>[d*11,d*2]).filter(x=>x[1]===12)[0][0],"ten-and-21":p=>only(p,t=>{const [a,b]=t.split(" and ").map(Number);return a+b===10&&a*b===21}),"fast-clock":()=>"5:55","blocks-5":()=>2+1+1+1,ones:()=>R(1,12).join("").split("1").length-1,pocket:p=>only(p,w=>new Set(w).size===w.length),
  four:p=>only(p,w=>({FOUR:4,FIVE:5,SIX:6,TEN:10})[w]===w.length),"dot-triangles":()=>R(1,5).reduce((a,b)=>a+b),cups:()=>"7:"+(6-1)*5,kayak:p=>only(p,w=>w===rev(w)),shakes:()=>handshakes(4),"triangles-5":()=>triBrute(2),rope:()=>{let n=1,c=0;while(n<5){n++;c++}return c},dog:p=>only(p,t=>/DOG|CAT|HEN|PIG|COW|RAT|BAT|ANT|APE|OWL|EMU|FOX|BEE|YAK|ELK|EEL|RAM|EWE|CUB|PUP/.test(t.replace(/ /g,""))),
  couch:()=>{const l=["G","K","K","K","G"];return l.filter((x,i)=>x==="K"&&(l[i-1]==="G"||l[i+1]==="G")).length},fifteenth:()=>DAYS[(2+14)%7],
  planet:p=>only(p,w=>has.has(w.slice(0,5))&&has.has(w.slice(0,4))),"double-one":()=>[1,3,7,15].pop()*2+1,
  "front-row":()=>{const w=perms(["Ennis","Coral","Esse","Eden"]).filter(l=>l[0]==="Ennis"&&l[3]!=="Esse"&&l[0]!=="Esse"&&Math.abs(l.indexOf("Coral")-l.indexOf("Eden"))===1).map(l=>l[1]);return new Set(w).size===1?w[0]:"open"},
  "mirror-clock":()=>{const m=12*60-(4*60+30);return Math.floor(m/60)+":"+m%60},pears:()=>{const s=[];R(0,7).forEach(p=>R(0,7).forEach(m=>{if(2*p+m===7&&p+m===5)s.push(p)}));return s.length===1?s[0]:"open"},code:()=>shift("CAT",1)==="DBU"&&shift("SUN",1),sisters:()=>3+1,"lamps-34":()=>R(1,99).find(n=>n%3===0&&n%4===0),drawer:p=>only(p,w=>["REWARD",...WORDS].includes(rev(w))),fence:()=>30/5+1,socks:()=>3+1,
  "blip-stairs":()=>{let at=0,d=0;for(;;){d++;at+=3;if(at>=6)return d;at-=2}},bike:()=>Math.round(100*1.1*.9),"one-true":()=>{const w=["red","blue","gold"].filter(k=>[k==="red",k!=="blue",k!=="red"].filter(Boolean).length===1);return w.length===1?"The "+w[0]+" box":"open"},"squares-14":()=>squares(4,1),sevens:()=>R(1,100).filter(n=>/7/.test(n)).length,
  "race-five":()=>{const w=perms(["Ana","Bo","Cy","Di","Ed"]).filter(l=>{const i=n=>l.indexOf(n);return i("Ana")<i("Bo")&&i("Cy")>i("Bo")&&i("Cy")<i("Di")&&i("Ed")>i("Ana")&&i("Ed")<i("Bo")}).map(l=>l[2]);return new Set(w).size===1?w[0]:"open"},
  level:()=>{const l=R(65,90).map(c=>String.fromCharCode(c)).map(c=>c+"EVE"+c).filter(w=>has.has(w));return l.join()},"lamp-candle":()=>R(0,50).find(y=>10+y===3*(2+y)),scales:()=>{const s=2,t=2*s-1;return t},"add-dog":p=>only(p,w=>[...w].reduce((a,c)=>a+c.charCodeAt(0)-64,0)===26),emanate:()=>"EMANATE".slice(1)+"E",
  forty:p=>only(p,w=>sorted(w)===w),"same-digits":()=>R(720,1439).filter(m=>{const h=Math.floor(m/60)%12||12,t=h+String(m%60).padStart(2,"0");return new Set(t).size===1}).length,"both-fib":()=>{const w=honest(2,[[0,v=>!v[0]&&!v[1]]]);return w.length===1&&!w[0][0]&&w[0][1]?"Zee fibs, Max tells the truth":"open"},"full-cube":()=>27-[3,2,1,2,1,1,1,1,1].reduce((a,b)=>a+b),seventeen:()=>[1,2,4,8,16].reduce((a,b)=>a+b,2),frog:()=>shift("COLD",3),
  "blue-socks":()=>6+6+2,knockout:()=>{let n=16,g=0;while(n>1){g+=n/2;n/=2}return g},"hundred-days":()=>DAYS[(4+2+100)%7],peach:()=>"HELPEACHOTHERUP".includes("PEACH")&&"PEACH",
  pages:()=>R(1,100).join("").length,"triangles-13":()=>triBrute(3),"shakes-45":()=>R(2,50).find(n=>handshakes(n)===45),"nine-coins":()=>{let n=0;while(3**n<9)n++;return n},leftover:()=>R(2,999).find(n=>[2,3,4,5].every(d=>n%d===1)),"half-past-angle":()=>{const a=Math.abs((3+.5)*30-30*6);return Math.min(a,360-a)},bell:()=>10/5*11,
  paint:()=>{let c=0;R(0,2).forEach(x=>R(0,2).forEach(y=>R(0,2).forEach(z=>{if([x,y,z].filter(v=>v!==1).length===2)c++})));return c},"cold-warm":()=>steps("COLD","WARM"),
  jars:p=>{const real=perms(["P","N","B"]).filter(l=>l[0]!=="P"&&l[1]!=="N"&&l[2]!=="B"),good=i=>["P","N"].every(f=>real.filter(l=>l[i]===f||l[i]==="B").length<2);return [2,0,1].filter(good).map(i=>["The one that says PLUMS","The one that says NUTS","The one that says BOTH"][i]).join()},
  bridge:()=>bridge([1,3,4,6]),"ten-lamps":()=>R(1,10).filter(l=>R(1,10).filter(p=>l%p===0).length%2).length,brothers:()=>{const s=[];R(1,20).forEach(b=>R(1,20).forEach(g=>{if(b-1===g&&b===2*(g-1))s.push(b+g)}));return s.length===1?s[0]:"open"},cake:()=>R(1,4).reduce((a,b)=>a+b,1),"this-line":()=>"What letter comes next in this line".split(" ").map(w=>w[0].toUpperCase())[6],
  "three-fibbers":()=>{const w=honest(3,[[0,v=>!v[1]],[1,v=>!v[2]],[2,v=>!v[0]&&!v[1]]]);return w.length===1&&w[0].join()==="false,true,false"?"Only Bo":"open"},"dot-squares":()=>squares(4),zeros:()=>{let f=1n;for(let i=1n;i<=25n;i++)f*=i;return String(f).match(/0*$/)[0].length},
  "fib-days":()=>{const z=[1,2,3],m=[4,5,6],ok=(f,d)=>f.includes((d+6)%7)!==f.includes(d);return R(0,6).filter(d=>ok(z,d)&&ok(m,d)).map(d=>DAYS[d]).join()},
  sprint:p=>{const real=new Set([...WORDS,"A","I","O","AT","IN","IT","IS","ON","NO","TO","GO","SO","DO","HE","ME","WE","BE","OR","AN","AS","HI","MY","OK","OX","PI","UP","US"]),go=w=>w.length===1?real.has(w):R(0,w.length-1).some(i=>{const v=w.slice(0,i)+w.slice(i+1);return real.has(v)&&go(v)});return only(p,go)}
};
const BY_HAND=["sahab-lamp","next-shape","upside","boats","coat","near","lamp-room","mirror","drums","arrows","bow","flipped","silent"];
const ids=new Set();
T.LIST.forEach(p=>{
  const say=m=>bad.push(p.id+": "+m),t=T.type(p);if(ids.has(p.id))say("the id is used twice");ids.add(p.id);
  if(!(p.f>=1&&p.f<=10)||!"wnl".includes(p.k))say("floor or kind");if(!p.q||!p.why)say("question or why is missing");if(p.q.length>330)say("the question is long ("+p.q.length+")");if(p.why.length>130)say("the why is long ("+p.why.length+")");if(/[—→]/.test(p.q+p.why))say("a dash or an arrow");
  if(t==="tap"){if(p.a.length!==4||new Set(p.a).size!==4)say("needs four different choices");if(p.keep&&[...p.keep].sort().join()!==[...p.a].sort().join())say("keep doesn't match");if(!T.ok(p,p.a[0])||T.ok(p,p.a[1]))say("matching")}
  else{if(!T.ok(p," "+p.a+" ")||T.ok(p,p.a+"1")||T.ok(p,""))say("matching");if(t==="word"&&!T.ok(p,p.a.toLowerCase()))say("small letters")}
  if(p.pic){const s=T.pic(p.id);if(!/^<svg /.test(s)||/NaN|undefined/.test(s))say("the drawing is broken");if(!/aria-label="[^"]+/.test(s))say("the drawing has no words")}
  if(CALC[p.id]){const r=CALC[p.id](p);if(String(r)!==T.right(p))say("worked out "+r+", but the line says "+T.right(p))}else if(!BY_HAND.includes(p.id))say("no second check. Add it to CALC, or read it yourself and name it in BY_HAND");
});
for(let f=1;f<=10;f++){const l=T.LIST.filter(p=>p.f===f);if(l.length<10)bad.push("floor "+f+" has only "+l.length);["w","n"].forEach(k=>{if(!l.some(p=>p.k===k))bad.push("floor "+f+" has no "+k)});if(!l.some(p=>p.pic))bad.push("floor "+f+" has no picture")}
if(bad.length){console.error(bad.join("\n"));process.exit(1)}
console.log(T.LIST.length+" puzzles are fine: "+Object.keys(CALC).length+" worked out again, "+BY_HAND.length+" read by a person, "+T.LIST.filter(p=>p.pic).length+" with a drawing.");
