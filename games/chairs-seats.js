/* Nine Chairs, the supper table: the nine who used to sit there, the ten suppers, and the clues that lead to exactly one way of sitting.
   GN_TABLE.make(seed, free, {fib, min})   free = how many guests still have to be seated (the rest are already in their chairs)
        gives {at, open, clues}: at[guest] = chair, open = the guests to seat, clues = [{s: text, lie}]
   Chairs: 0 is the head. 1 to 4 are the window side, 5 to 8 the kitchen side, 1 and 5 closest to the head. 1 sits across from 5, and so on.
   Every table is checked: with its clues there is one way to sit and no other. With fib, exactly one clue is a lie, and still only one way works. */
window.GN_TABLE=(function(){
"use strict";
/* `look` is how the clues name them at the supper without names */
const GUESTS=[
  {id:"roscoe",name:"Roscoe",look:"the one in the flat cap",line:"I'll sit where I always sat."},
  {id:"pearl",name:"Pearl",look:"the one with the pearls",line:"Somebody pass the hot sauce before I get up and get it."},
  {id:"vi",name:"Aunt Vi",look:"the one in the church hat",line:"This hat needs its own chair, but I'll share."},
  {id:"lonnie",name:"Lonnie",look:"the one in the dark glasses",line:"It's not too dark in here. It's just right."},
  {id:"hattie",name:"Hattie",look:"the one in the head wrap",line:"Sit up. You're at a table, not on a bus."},
  {id:"june",name:"June",look:"the one with the flower",line:"I saved the corner piece for whoever got here last."},
  {id:"ace",name:"Cousin Ace",look:"the one in the backwards cap",line:"I only came for the macaroni."},
  {id:"bit",name:"Little Bit",look:"the little one",line:"I can reach! I can reach. I can't reach."},
  {id:"coat",name:"The coat",look:"the coat with nobody in it",line:"Nobody sits there. We just leave the coat."}
];
const SUPPERS=[
  {id:"sunday",name:"Sunday Supper",say:"Nine chairs, and everybody has a usual one.",tip:"Everybody has a piece of it. Read yours out loud."},
  {id:"wedding",name:"The Wedding Table",say:"One of these stories is a lie.",tip:"One clue tonight is a lie. Find out whose.",mod:"fib"},
  {id:"birthday",name:"Little Bit's Birthday",say:"Somebody keeps getting up to dance.",tip:"Guests get up to dance. Sit them back down.",mod:"hop"},
  {id:"train",name:"The Dining Car",say:"The train rocks, and two people switch chairs.",tip:"The clues are from before the train rocked.",mod:"swap"},
  {id:"blackout",name:"Lights Out",say:"Hold a match to read your clue.",tip:"Your clue only shows while you hold the match.",mod:"hold"},
  {id:"picnic",name:"Picnic in the Wind",say:"Every wrong guess blows twice as much candle away.",tip:"A wrong check costs double out here.",mod:"wind"},
  {id:"faces",name:"No Names",say:"Nobody remembers what anybody was called.",tip:"Nobody has a name tonight. Look at what they wear.",mod:"faces"},
  {id:"act",name:"The Quiet Table",say:"No talking. Show it with your hands.",tip:"No talking at this table. Show your clue with your hands.",mod:"act"},
  {id:"masks",name:"The Masked Supper",say:"The clues fade while you look at them.",tip:"Clues fade. They come back after a check, or for 10 seconds of candle.",mod:"fade"},
  {id:"other",name:"The Other Knock",say:"One lie, no lights, and somebody at the door.",tip:"One clue is a lie, and it only shows while you hold the match.",mod:"fib hold"}
];
const SEATS=9,row=s=>s?(s-1)>>2:-1,col=s=>s?(s-1)%4:-1;
const next=(a,b)=>a===0?col(b)===0:b===0?col(a)===0:row(a)===row(b)&&Math.abs(col(a)-col(b))===1;
const across=(a,b)=>a&&b&&a!==b&&col(a)===col(b);
/* every kind of clue: is it true at this table, and how somebody would say it. Two ways to say each, so it doesn't read like a form. */
const KIND={
  next:{n:2,t:next,s:["{0} and {1} sat right next to each other.","{0} kept stealing off {1}'s plate, one chair over."]},
  across:{n:2,t:across,s:["{0} looked straight across the table at {1}.","{0} and {1} kicked each other under the table, straight across."]},
  same:{n:2,t:(a,b)=>row(a)===row(b)&&a>0&&b>0,s:["{0} and {1} were on the same side of the table."]},
  opp:{n:2,t:(a,b)=>a>0&&b>0&&row(a)!==row(b),s:["{0} and {1} sat on different sides, and neither one had the head."]},
  far:{n:2,t:(a,b)=>!next(a,b),s:["{0} was not next to {1}. Not after last time.","You couldn't put {0} next to {1}. Nobody would have."]},
  head:{n:1,t:a=>a===0,s:["{0} had the head of the table."]},
  end:{n:1,t:a=>a===4||a===8,s:["{0} was way down at the far end."]},
  near:{n:1,t:a=>a===1||a===5,s:["{0} was right beside the head of the table."]},
  win:{n:1,t:a=>a>=1&&a<=4,s:["{0} had a chair on the window side."]},
  kit:{n:1,t:a=>a>=5,s:["{0} had a chair on the kitchen side."]},
  mid:{n:3,t:(a,b,c)=>a!==b&&b!==c&&a!==c&&next(a,b)&&next(a,c),s:["{0} was stuck between {1} and {2}."]}
};
/* how much a clue gives away: the easy ones are saved for when nothing else will do */
const EASY={head:3,end:2,near:2,win:.8,kit:.8,same:.3,opp:.5,far:1.9,next:.4,across:.4,mid:.6};
const ok=(c,at)=>{const g=c.g;return KIND[c.k].t(at[g[0]],at[g[1]],at[g[2]])};

/* every way to sit that leaves exactly `lies` clues false; stops at `max` */
function solve(open,chairs,fixed,clues,lies,max){
  const at=fixed.slice(),used={},order=open.slice().sort((a,b)=>clues.filter(c=>c.g.includes(b)).length-clues.filter(c=>c.g.includes(a)).length),out=[],pos={};order.forEach((g,i)=>pos[g]=i);
  const due=order.map(()=>[]);let base=0;
  clues.forEach(c=>{const l=Math.max(...c.g.map(g=>g in pos?pos[g]:-1));if(l<0){if(!ok(c,at))base++}else due[l].push(c)});
  (function go(i,bad){
    if(out.length>=max||bad>lies)return;if(i===order.length){if(bad===lies)out.push(at.slice());return}
    const g=order[i];for(const s of chairs){if(used[s])continue;used[s]=1;at[g]=s;let b=bad;for(const c of due[i])if(!ok(c,at)&&++b>lies)break;if(b<=lies)go(i+1,b);used[s]=0;at[g]=-1;if(out.length>=max)return}
  })(0,base);
  return out;
}
function make(seed,free,o){
  o=o||{};const lies=o.fib?1:0;
  for(let turn=0;;turn++){
    const R=window.GN_KIT.rng(seed+turn*7919),n=m=>Math.floor(R()*m),mix=a=>{for(let i=a.length-1;i>0;i--){const j=n(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
    const at=mix([0,1,2,3,4,5,6,7,8]),open=mix([0,1,2,3,4,5,6,7,8]).slice(0,free),chairs=open.map(g=>at[g]).sort((a,b)=>a-b),fixed=at.map((s,g)=>open.includes(g)?-1:s);
    const all=[];Object.keys(KIND).forEach(k=>{const m=KIND[k].n;for(let a=0;a<9;a++)if(m===1)all.push({k,g:[a]});else for(let b=0;b<9;b++)if(a!==b){if(m===2){if(k==="next"||k==="across"||a<b)all.push({k,g:[a,b]})}else for(let c=b+1;c<9;c++)if(c!==a)all.push({k,g:[a,b,c]})}});
    const about=c=>c.g.some(g=>open.includes(g)),yes=mix(all.filter(c=>about(c)&&ok(c,at))).map(c=>({c,w:R()*2.2+EASY[c.k]})).sort((a,b)=>a.w-b.w).map(q=>q.c),no=mix(all.filter(c=>about(c)&&!ok(c,at)&&["next","across","same","mid","end"].includes(c.k)));
    const key=c=>c.k+[...c.g].sort().join(),clues=[],have=new Set(),used={};
    const add=c=>{if(have.has(key(c)))return false;have.add(key(c));clues.push(c);used[c.k]=(used[c.k]||0)+1;return true};
    if(lies)add(Object.assign({lie:1},no[0]));
    /* add the clue that rules out the most of what is still possible, out of a few picked by hand of luck */
    let left=solve(open,chairs,fixed,clues,lies,4000),guard=0;
    while(left.length>1&&guard++<16){
      const wrong=left.filter(l=>l.some((s,g)=>s!==at[g]));if(!wrong.length)break;
      let best=null,bw=-1;yes.filter(c=>!have.has(key(c))&&(used[c.k]||0)<(c.k==="far"?2:3)).slice(0,16).forEach(c=>{const w=wrong.reduce((t,l)=>t+(ok(c,l)?0:1),0)/wrong.length;const v=Math.min(w,.8)-EASY[c.k]*.05;if(w&&v>bw){bw=v;best=c}});
      if(!best){best=yes.find(c=>!have.has(key(c))&&wrong.some(l=>!ok(c,l)));if(!best)break}add(best);left=solve(open,chairs,fixed,clues,lies,4000);
    }
    const one=l=>{const q=solve(open,chairs,fixed,l,lies,2);return q.length===1&&q[0].every((s,g)=>s===at[g])};
    if(!one(clues))continue;
    /* take out what isn't needed, then add spare ones until everybody has something to read */
    let list=clues.slice();for(const c of mix(clues.slice()))if(!c.lie&&list.length>(o.min||3)){const l=list.filter(q=>q!==c);if(one(l))list=l}
    for(const c of yes){if(list.length>=(o.min||3))break;if(list.some(q=>key(q)===key(c)))continue;const l=list.concat([c]);if(one(l))list=l}
    if(list.length>(o.max||12)||list.length<(o.min||3))continue;
    /* with a lie about, everything else has to hold together without it: somebody can work it out, not only guess */
    return {at,open,clues:mix(list).map(c=>({k:c.k,g:c.g,v:c.g.includes(8)?0:n(KIND[c.k].s.length),lie:c.lie?1:0}))};
  }
}
/* a clue as somebody would say it. `faces` leaves the names out */
function text(c,faces){
  const nm=g=>faces?GUESTS[g].look:GUESTS[g].name==="The coat"?"the coat":GUESTS[g].name;
  const s=KIND[c.k].s[c.v].replace(/\{(\d)\}/g,(_,i)=>nm(c.g[i]));return s[0].toUpperCase()+s.slice(1);
}

/* ---------- the guests, drawn ---------- */
const INK='stroke="#1b0b14" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const body=(c,x)=>`<path d="M10 122Q12 88 42 84H78Q108 88 110 122Z" fill="${c}" ${INK}/>${x||""}`,neck=s=>`<path d="M48 70V90Q60 98 72 90V70Z" fill="${s}" ${INK}/>`,head=(s,y)=>`<ellipse cx="60" cy="${y||52}" rx="24" ry="28" fill="${s}" ${INK}/>`;
const eyes=(y,o)=>`<g fill="#1b0b14"><circle cx="51" cy="${y||52}" r="3.2"/><circle cx="69" cy="${y||52}" r="3.2"/></g><path d="M45 ${(y||52)-9}q6-4 11 0M64 ${(y||52)-9}q6-4 11 0" fill="none" ${INK} stroke-width="3"/><path d="${o||"M51 66q9 8 18 0"}" fill="none" ${INK} stroke-width="3.4"/>`;
const ART={
  roscoe:body("#3f5d3a",'<path d="M38 86L44 122M82 86L76 122" stroke="#d9a441" stroke-width="6"/>')+neck("#7a4a2b")+head("#8a5633")+eyes(54,"M50 70q10 5 20 0")+`<path d="M46 65q7-6 14-1q7-5 14 1q-7 5-14 1q-7 4-14-1Z" fill="#d8d4cf" ${INK} stroke-width="2.5"/><path d="M33 42Q34 18 62 18Q88 20 87 40Q98 41 98 47Q66 40 33 42Z" fill="#6b5b49" ${INK}/>`,
  pearl:body("#8c2f55")+neck("#5c3620")+`<path d="M32 52Q22 14 60 12Q98 14 88 52Q82 32 60 32Q38 32 32 52Z" fill="#e9e6e2" ${INK}/>`+head("#6b4127",54)+eyes(54)+`<path d="M37 40Q60 22 83 40Q78 16 60 16Q42 16 37 40Z" fill="#e9e6e2" ${INK}/><g fill="#fff" stroke="#1b0b14" stroke-width="2"><circle cx="42" cy="90" r="5"/><circle cx="51" cy="96" r="5"/><circle cx="61" cy="98" r="5"/><circle cx="71" cy="96" r="5"/><circle cx="79" cy="90" r="5"/></g>`,
  vi:body("#5a3a9a")+neck("#7a4a2b")+head("#96603a",58)+eyes(58,"M52 72q9 6 17 0")+`<path d="M38 50Q32 70 36 80M82 50Q88 70 84 80" stroke="#2a1512" stroke-width="9" fill="none"/><ellipse cx="60" cy="38" rx="50" ry="12" fill="#7a4fd0" ${INK}/><path d="M36 36Q36 10 60 10Q84 10 84 36Q60 44 36 36Z" fill="#7a4fd0" ${INK}/><path d="M36 30Q60 38 84 30" stroke="#ffd35a" stroke-width="6" fill="none"/><circle cx="82" cy="24" r="9" fill="#ff7aa8" ${INK} stroke-width="3"/>`,
  lonnie:body("#22242e",'<path d="M46 86L60 112L74 86" fill="#e8e0d0" stroke="#1b0b14" stroke-width="3"/>')+neck("#4b2b1a")+head("#5a3521")+`<path d="M37 42Q38 20 60 20Q82 20 83 42Q60 32 37 42Z" fill="#17100f" ${INK}/><path d="M38 48H82L79 60H64L60 52L56 60H41Z" fill="#0d0d14" ${INK}/><path d="M43 51l8 6M66 51l8 6" stroke="#7fd6ff" stroke-width="2.5"/><path d="M52 68q9 5 16 0" fill="none" ${INK} stroke-width="3.4"/><path d="M54 75h12l-6 9Z" fill="#17100f"/>`,
  hattie:body("#c4632a")+neck("#6b4127")+head("#7d4c2c",56)+eyes(56)+`<circle cx="51" cy="56" r="9" fill="none" stroke="#d9a441" stroke-width="3"/><circle cx="69" cy="56" r="9" fill="none" stroke="#d9a441" stroke-width="3"/><path d="M34 46Q30 16 60 14Q90 16 86 46Q60 30 34 46Z" fill="#1c8f86" ${INK}/><path d="M60 18Q44-4 40 12Q46 22 60 18Q78-4 82 12Q74 24 60 18Z" fill="#ffd35a" ${INK}/>`,
  june:body("#e0a92f")+`<circle cx="60" cy="42" r="37" fill="#2a1512" ${INK}/>`+neck("#8a5633")+head("#a86c42",56)+eyes(55)+`<g transform="translate(88 28)"><g fill="#ff5f8f" stroke="#1b0b14" stroke-width="2.5"><circle cy="-8" r="6"/><circle cx="8" r="6"/><circle cy="8" r="6"/><circle cx="-8" r="6"/></g><circle r="5" fill="#ffd35a"/></g>`,
  ace:body("#b8243f",'<path d="M44 86Q60 118 76 86" fill="none" stroke="#ffd35a" stroke-width="5"/><path d="M60 98l8 9l-8 9l-8-9Z" fill="#ffd35a" stroke="#1b0b14" stroke-width="2.5"/>')+neck("#5c3620")+head("#74462a")+eyes(55,"M50 67q12 7 20-3")+`<path d="M35 44Q34 18 60 18Q86 18 85 44Q60 36 35 44Z" fill="#1f5fae" ${INK}/><path d="M46 38Q60 28 74 38Z" fill="#74462a" ${INK} stroke-width="3"/><path d="M84 40q14 4 12 12q-8-2-13-4Z" fill="#1f5fae" ${INK}/>`,
  bit:`<g transform="translate(0 16)">`+body("#2fa8c4")+neck("#7a4a2b")+`<circle cx="32" cy="34" r="14" fill="#2a1512" ${INK}/><circle cx="88" cy="34" r="14" fill="#2a1512" ${INK}/>`+head("#96603a",54)+`<path d="M37 44Q40 24 60 25Q80 24 83 44Q60 32 37 44Z" fill="#2a1512" ${INK}/>`+eyes(56,"M48 67q12 13 24 0Z")+`<path d="M58 69h5v4h-5Z" fill="#fff"/><path d="M25 26l14 4M95 26l-14 4" stroke="#ffd35a" stroke-width="5"/></g>`,
  /* the coat hangs on the chair with its back to you. There is no face, on purpose */
  coat:`<path d="M26 118V30Q60 14 94 30V118" fill="#4a2a1c" ${INK}/><path d="M18 122Q14 70 30 48Q44 36 60 36Q76 36 90 48Q106 70 102 122Z" fill="#585c68" ${INK}/><path d="M44 38Q60 54 76 38L82 48Q60 66 38 48Z" fill="#6d7280" ${INK}/><path d="M60 58V122M34 66Q26 92 30 120M86 66Q94 92 90 120" fill="none" stroke="#33363f" stroke-width="4"/>`
};
const face=g=>{const s=document.createElement("span");s.className="nc-face";s.innerHTML='<svg viewBox="0 0 120 122" aria-hidden="true">'+ART[GUESTS[g].id]+"</svg>";return s};
return {GUESTS,SUPPERS,make,text,solve,ok,face,ART,next};
})();
