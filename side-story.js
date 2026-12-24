/* The mini games the season finds along the way. They work like the ones in side-games.js (see the top of side.js), with story:true:
   nobody sees one before the episode it belongs to, and after that night it joins the rest, in free play too.
     orders 5 · level 10 · float 17 · tags 20 · decimal 29 · socks 30 · egg 34 · traffic 46 · purse 47 · coat 53 */
(function(){
"use strict";
const K=window.GN_MINI_KIT;if(!K||!window.GN_MINI_GAMES)return;
const {half,rnd,between,plus,quiz,Q,rightIs,smart}=K;
const svg=(S,c,box,inner)=>{const d=S.mk("div",c);d.innerHTML=`<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;return d};
/* A canvas that draws on every frame until the game closes: f(ctx, seconds since the last frame) */
function screen(S,w,h,c,f){const e=S.mk("canvas",c);e.width=w;e.height=h;S.box.append(e);const g=e.getContext("2d");let id=0,was=0;const go=n=>{id=requestAnimationFrame(go);const dt=Math.min(.05,was?(n-was)/1000:0);was=n;f(g,dt)};id=requestAnimationFrame(go);S.x.stop=()=>cancelAnimationFrame(id);return e}
const INK=["#ffc62e","#43e0ff","#ff7ac0","#54e0a0","#ff9a4d","#b79bff","#f4f1e6","#ff8b98"];

/* ---------- words ---------- */
const ORDERS=[["🫡","Salute"],["🦆","Duck"],["💃","Dance"],["🧹","Swab the deck"],["🍤","Serve the shrimp"],["⚓","Drop the anchor"],["🔔","Ring the bell"],["🥁","Drum roll"],["🙌","Hands up"],["🎩","Hats off"]];
/* What Blip did to the jump, one for each level: h how high (in blocks), d how long it lasts, late, big: how often it's a huge one, spin, dark, flip, gust: the speed comes and goes */
const JUMPS=[
  {say:"“The jump's a little floaty. Sorry.”",h:2.8,d:.98},
  {say:"“The jump's short now. I was tired.”",h:1.9,d:.64},
  {say:"“Sometimes it's a really big one.”",h:2.3,d:.78,big:.3},
  {say:"“It spins. I don't know why it spins.”",h:2.3,d:.82,spin:1},
  {say:"“It has to think before it jumps.”",h:2.4,d:.8,late:.13},
  {say:"“The lights keep going out. It's a mood.”",h:2.4,d:.8,dark:1},
  {say:"“The wind's new. I made wind.”",h:2.4,d:.8,gust:1},
  {say:"“It's upside down for some of it. On purpose.”",h:2.4,d:.8,flip:1},
  {say:"“It spins, and it's late, and it's proud of itself.”",h:2.5,d:.8,late:.1,spin:1,big:.2},
  {say:"“I fixed the jump. I broke everything else.”",h:2.3,d:.74,dark:1,flip:1,gust:1}
];
/* Where the hoop goes, one for each level: path, moons in the way, hoops, how fast */
const COURTS=[{p:"sway",s:.5},{p:"sway",s:.8},{p:"round",s:.7},{p:"sway",s:.7,two:1},{p:"sway",s:.8,m:1},{p:"eight",s:.7},{p:"round",s:.9,m:1},{p:"eight",s:.8,m:2},{p:"round",s:1.2,two:1},{p:"eight",s:1.1,m:2,two:1}];
const HUES=[["Red","#e5484d"],["Blue","#3f8cff"],["Green","#2fb36d"],["Gold","#f2b01e"],["Purple","#9566e8"],["Gray","#a3a9b5"]];
const TRAITS=[["ring","wears a ring"],["moon","has a little friend"],["band","striped like a good shirt"],["pits","could use some lotion"],["ice","wears a white hat"],["fire","hot tempered"]];
const LOST=["Kevin","Little Mercury","Big Pat","Planet Deborah","Old Dusty","Jupiter Junior","Planet Six and a Half","The Other Earth","Tuesday","Marlon","Sister Moon","Planet Leftover"];
/* [what's in the purse, its name, how she asks for it once she stops using names] */
const PURSE=[["🍬","peppermint","something for my breath"],["🔑","keys","the thing for the door"],["👓","good glasses","the things I see with"],["🪙","quarter","something for the meter"],["✂️","little scissors","something to cut this thread"],["🧴","lotion","something for these elbows"],["💄","lipstick","my Sunday color"],["🖊️","pen","something to write with"],["🧾","receipt","proof I paid for this"],["🔦","flashlight","something to see in here with"],["🥄","good spoon","what I stir with"],["🥜","peanuts","something salty"],["🍪","cookie","something to keep a child quiet"],["📷","camera","the thing that takes pictures"],["🔋","battery","what the remote needs"],["☂️","umbrella","something for the rain"],["🧵","thread","something for that button"],["🎟️","raffle ticket","my lucky number"],["💌","letter","what your cousin mailed me"],["⌚","watch","the thing that tells me he's preaching long"],["🩹","bandage","something for that knee"],["🧦","spare sock","something for one cold foot"],["🕯️","candle","something for when the lights go out"],["🍫","chocolate","my secret"],["🧢","cap","what he left in my car"],["🧻","tissue","something for these tears"],["📎","paper clip","something to hold these papers"],["🪞","mirror","something to check my hair in"]];
const GUESTS=["Miss Odessa","Uncle Booker","Tamika","Mr. Rolle","Cousin Dre","Nurse Pat","Coach Lou","DJ Marlon","Deacon Ray","Miss Inez"];
const SIDES=[["Sweet potato pie or pecan pie?","sweet potato","pecan"],["The beach or the mountains?","the beach","the mountains"],["Spades or dominoes?","spades","dominoes"],["The window or the aisle?","the window","the aisle"],["Cats or dogs?","cats","dogs"],["Hot sauce or barbecue sauce?","hot sauce","barbecue sauce"],["Sugar or salt in your grits?","sugar","salt"],["Summer or winter?","summer","winter"],["Front row or back row?","the front row","the back row"],["Crunchy or smooth peanut butter?","crunchy","smooth"],["A letter or a phone call?","a letter","a phone call"],["Breakfast or dinner?","breakfast","dinner"],["Gospel or soul?","gospel","soul"],["Early or on time?","early","on time"],["Flats or drums?","flats","drums"],["Lemonade or sweet tea?","lemonade","sweet tea"]];
const FIRST=["{S}. Easy.","{S}, and I'm not discussing it.","I was raised on {s}.","{S}, every single time.","Me? {S}.","It's always been {s}.","{S}. Next question."],AGAIN=["Like I said, {s}.","Still {s}.","{S}. Final answer.","I'd pick {s} in my sleep.","You heard me. {S}.","Nothing's changed. {S}.","{S}, till they carry me out."],AGREE=["Oh, I agree. {S}.","That's just what I was going to say. {S}.","Couldn't have said it better. {S}.","You're so right. {S}.","Same as you. {S}."];
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1),fill=(t,s)=>t.replace("{S}",cap(s)).replace("{s}",s);

/* ---------- drawings ---------- */
function planet(p){
  const c=p.c[1],t=p.t,id="pl"+rnd(1e6);
  return `<defs><clipPath id="${id}"><circle cx="100" cy="100" r="58"/></clipPath></defs>`+(t.includes("ring")?`<path d="M18 122a86 22-14 0 1 164-42" fill="none" stroke="#ffe9b0" stroke-width="11"/>`:"")+`<circle cx="100" cy="100" r="58" fill="${c}"/><g clip-path="url(#${id})">`+
    (t.includes("band")?`<path d="M30 78q70 18 140-4v14q-70 22-140 4zM30 110q70 18 140-4v16q-70 22-140 4z" fill="#fff8e6" opacity=".75"/>`:"")+(t.includes("pits")?[[76,84,13],[120,76,8],[112,122,16],[74,126,8],[136,104,7]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#05030f" opacity=".42"/>`).join(""):"")+
    (t.includes("ice")?`<path d="M36 72q14 16 28 4t30 6 30-6 40 0V30H36z" fill="#fff"/>`:"")+(t.includes("fire")?`<path d="M100 160l-34-34 14-4-6-22 26 14 6-26 14 26 24-10-8 24 16 4z" fill="#ffb02e" stroke="#e0263c" stroke-width="6"/>`:"")+`<circle cx="124" cy="124" r="66" fill="none" stroke="#05030f" stroke-width="26" opacity=".2"/></g><circle cx="100" cy="100" r="58" fill="none" stroke="#05030f" stroke-width="5"/>`+
    (t.includes("ring")?`<path d="M18 122a86 22-14 0 0 164-42" fill="none" stroke="#05030f" stroke-width="17"/><path d="M18 122a86 22-14 0 0 164-42" fill="none" stroke="#ffe9b0" stroke-width="11"/>`:"")+(t.includes("moon")?`<circle cx="168" cy="38" r="17" fill="#e9e4f5" stroke="#05030f" stroke-width="5"/><circle cx="163" cy="34" r="4" fill="#a59fb8"/>`:"");
}
/* a sock: [colour name, colour], pattern */
const KNIT=["plain","stripes","dots","zigzag","hearts"];
function sock(k){const id="so"+rnd(1e6),m={plain:"",stripes:`<path d="M0 26h100M0 46h100M0 66h100M0 86h100" stroke="#fff8e6" stroke-width="9"/>`,dots:[[38,24],[56,38],[38,54],[56,70],[34,86],[60,96],[18,96]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#fff8e6"/>`).join(""),zigzag:`<path d="M20 34l12-10 12 10 12-10 14 10M20 58l12-10 12 10 12-10 14 10M0 90l14-10 14 10 14-10 14 10 14-10" fill="none" stroke="#fff8e6" stroke-width="7"/>`,hearts:[[46,34],[46,64],[26,92]].map(p=>`<path transform="translate(${p[0]} ${p[1]})" d="M0 9l-10-10a6 6 0 0 1 10-6 6 6 0 0 1 10 6z" fill="#fff8e6"/>`).join("")}[k.k];
  const d="M28 8h38v58q0 10 6 18l4 8q6 18-14 22-34 6-50-2-10-8-2-20 14-6 18-18z";return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${k.c[1]}"/><g clip-path="url(#${id})">${m}<path d="M0 4h100v12H0z" fill="#05030f" opacity=".3"/></g><path d="${d}" fill="none" stroke="#05030f" stroke-width="5" stroke-linejoin="round"/>`}
const sockName=k=>k.c[0]+(k.k==="plain"?"":", "+k.k);
const dragon=c=>`<path d="M20 62q-16 4-16-10 8 4 16-2 4-14 24-18 24-4 34 8l12-14q14-6 22 4 8 2 6 10-10 6-20 4-4 20-24 26-30 8-54-8z" fill="${c}" stroke="#05030f" stroke-width="4" stroke-linejoin="round"/><path d="M46 78l-3 10M66 78l3 10" stroke="#05030f" stroke-width="5" stroke-linecap="round"/><path class="wing" d="M44 42q-10-34 14-40 2 10 12 10-2 10 8 14-4 14-18 18z" fill="${c}" stroke="#05030f" stroke-width="4" stroke-linejoin="round"/><path d="M34 66q18 8 38-2" fill="none" stroke="#fff8e6" stroke-width="5" opacity=".7" stroke-linecap="round"/><circle cx="101" cy="28" r="3.6" fill="#05030f"/>`;
/* a guest at the party, and the coat that was under it all along */
const guest=(c,skin,h)=>`<path d="M14 150q0-52 46-52t46 52z" fill="${c}" stroke="#05030f" stroke-width="4"/><path class="coat" d="M14 150q0-52 46-52t46 52zM60 98l-14 14 14 38 14-38z" fill="#8d9099" stroke="#05030f" stroke-width="4"/><path d="M50 84h20v18q-10 8-20 0z" fill="${skin}"/>${h===0?`<circle cx="60" cy="48" r="38" fill="#1d1420"/>`:h===1?`<path d="M26 92q-6-70 34-70t34 70z" fill="#1d1420"/>`:h===2?`<circle cx="60" cy="18" r="14" fill="#1d1420"/><path d="M34 58q0-34 26-34t26 34z" fill="#1d1420"/>`:""}<ellipse cx="60" cy="60" rx="25" ry="29" fill="${skin}" stroke="#05030f" stroke-width="4"/>${h===3?`<path d="M30 46h60M38 44q0-22 22-22t22 22z" fill="${c}" stroke="#05030f" stroke-width="5" stroke-linecap="round"/>`:h===4?`<path d="M36 50q2-22 24-22t24 22q-24-10-48 0z" fill="#1d1420"/>`:h<3?`<path d="M37 48q8-20 23-20t23 20q-22-12-46 0z" fill="#1d1420"/>`:""}<circle cx="50" cy="60" r="3.4" fill="#05030f"/><circle cx="70" cy="60" r="3.4" fill="#05030f"/><path class="smile" d="M50 73q10 8 20 0" fill="none" stroke="#05030f" stroke-width="3.6" stroke-linecap="round"/>`;

const list=[
/* ---------- episode 5 ---------- */
{id:"orders",name:"Captain's Orders",story:true,tag:"nerve",kinds:["quick","aim"],secs:0,bed:["mafia","main"],bg:"deck",say:"Do what the captain says, but only when the tail is up.",
 frames:[["All hands on deck","The captain is a cat. The captain has notes."],["Captain on the bridge","Look sharp. Somebody hide the tuna."],["The captain is speaking","Well, the captain is staring. Same thing."]],
 start(S){const X=S.x;X.i=0;X.won=0;X.need=Math.round(S.lv(6,10));X.rows={};X.set=S.shuffle(ORDERS).slice(0,4);X.last=-1;
  X.f=S.mk("div","mx-bridge");X.cap=S.mk("div","mx-captain");for(const c of ["body","tail"]){const i=S.mk("img",c);i.src="avatars/sahab/point.webp";i.alt="";X.cap.append(i)}X.cap.append(svg(S,"hat","0 0 100 60",`<path d="M8 40q-4-26 42-34 46 8 42 34-42-14-84 0z" fill="#fff8e6" stroke="#05030f" stroke-width="5"/><path d="M10 40q40-14 80 0v10q-40-14-80 0z" fill="#1d2b5c" stroke="#05030f" stroke-width="4"/><circle cx="50" cy="25" r="8" fill="#ffc62e" stroke="#05030f" stroke-width="4"/>`));
  X.say=S.mk("div","mx-order");X.tl=S.mk("p","mx-tl","Tail down");X.f.append(X.cap,X.say);X.cap.append(X.tl);S.box.append(X.f);
  X.tail=u=>{X.up=u;X.cap.classList.toggle("up",u);X.tl.textContent=u?"Tail up!":"Tail down"};X.tail(false);
  /* from level 4 the buttons sit in a different place on every phone */
  const m={};X.map={};S.pl.forEach(p=>{const o=S.L>3&&!p.cpu?S.shuffle([0,1,2,3]):[0,1,2,3];X.map[p.pid]=o;m[p.pid]={t:"btns",q:"Tail up? Do it. Tail down? Don't move.",b:o.map(i=>({l:X.set[i][1],i:X.set[i][0],v:i})),cols:2}});S.pad({t:"word",big:"Watch the captain"},m);
  X.go=()=>{if(X.won>=X.need||X.gone)return S.finish({won:X.won>=X.need,line:"The captain is pleased with "+X.won+" out of "+X.i+". "+(X.won>=X.need?"You may keep your jobs.":"There will be a meeting."),rows:X.rows});
   S.clear();X.did={};let c;do c=rnd(4);while(c===X.last);X.last=c;X.c=c;X.not=S.L>4&&Math.random()<.28;X.imp=S.L>6&&Math.random()<.25?S.pick(["ennis","coral","essence","eden"]):null;
   const up=X.imp?Math.random()<.7:Math.random()<.62,late=up&&!X.imp&&S.L>2&&Math.random()<S.lv(.3,.55);X.obey=up&&!X.imp;X.win=S.lv(3.1,1.75);X.t=S.t;X.live=true;X.from=X.t+(late?S.lv(1.1,.8):0);
   X.say.textContent="";if(X.imp){const a=S.mk("div","mx-imp");a.append(S.AV.el(X.imp,"talk","xl full"),S.mk("small","",cap(X.imp==="essence"?"esse":X.imp)+" says"));X.say.append(a)}
   X.say.append(S.mk("i","",X.not?"🚫":X.set[c][0]),S.mk("b","",X.not?"Anything but “"+X.set[c][1]+"”":X.set[c][1]+"!"));X.say.classList.remove("hit");void X.say.offsetWidth;X.say.classList.add("hit");X.tail(up&&!late);if(late)S.after((X.from-X.t)*1000,()=>{if(X.live){X.tail(true);S.tone(440,.12,{to:880,vol:.2})}});
   S.meter(X.won/X.need,"Order "+(X.i+1)+" · "+X.won+" of "+X.need);S.snd("chess-bell",{vol:.28,len:1.4},"accept")};X.go()},
 tap(S,p,m){const X=S.x;if(!X.live||X.did[p.pid]||!(m.v>=0&&m.v<4))return;const ok=X.obey&&X.up&&(X.not?m.v!==X.c:m.v===X.c);X.did[p.pid]=ok?"ok":"bad";S.mark(p.pid,ok?"in":"bad",ok?"aye aye":X.up?X.imp?"that's not the captain":"wrong order":"the tail!");S.snd(ok?"ui-blip":"hud-reject",{vol:.3},ok?"vote":"reject")},
 cpu(S,p){const X=S.x;if(!X.live||X.did[p.pid])return null;const k=p.pid+X.i;X.cw=X.cw||{};if(X.cw[k]==null)X.cw[k]=Math.random();if(X.obey&&X.up&&S.t>X.from)return S.soon(p,"o"+X.i,.3,Math.max(.5,X.win-1))?{v:X.not?(X.c+1+rnd(3))%4:X.cw[k]<.9?X.c:rnd(4)}:null;return X.cw[k]>.93&&S.soon(p,"x"+X.i,.4,1.2)?{v:X.c}:null},
 tick(S){const X=S.x;if(!X.live)return;const hands=S.pl.every(p=>X.did[p.pid]);if(S.t-X.from<X.win&&!(hands&&S.t-X.from>.4))return;X.live=false;
  const good=S.pl.filter(p=>X.obey?X.did[p.pid]==="ok":!X.did[p.pid]);good.forEach(p=>{plus(X.rows,p.pid);S.mark(p.pid,"ok",X.obey?"aye aye":"steady")});S.pl.forEach(p=>{if(!good.includes(p)&&!X.did[p.pid])S.mark(p.pid,"bad","asleep?")});
  const ok=good.length>=half(S);if(ok)X.won++;else X.gone=S.miss();X.say.textContent="";X.say.append(S.mk("b","",ok?S.pick(["Good crew.","The captain nods.","Acceptable.","Purrfect."]):S.pick(["The captain saw that.","Walk the plank.","The captain is writing this down.","Unbelievable."])));S.snd(ok?"ding":"buzzer-wrong",{vol:.32},ok?"accept":"reject");X.i++;S.after(S.L>6?1300:1600,X.go)}},

/* ---------- episode 10 ---------- */
{id:"level",name:"Blip's Level",story:true,tag:"move",kinds:["aim","quick"],secs:34,fixed:1,late:"end",bed:["runback","main"],bg:"arcade",say:"One button. Jump over everything. At least half of us have to make it to the flag.",
 frames:[["Blip made this one","It's very proud. Say something nice."],["Player one, all of you","Watch the first step. And the others."],["A level nobody ordered","There are two chairs in every room. One of them's yours."]],
 start(S){const X=S.x,J=X.J=JUMPS[S.L-1],T=16,W=480,H=212,G=172,v=X.v=S.lv(5.2,8);X.pl=S.pl.slice(0,12);X.us=X.pl.filter(p=>!p.cpu);X.r={};X.rows={};X.allow=2;const n=X.pl.length,step=Math.min(22,150/n);
  X.pl.forEach((p,i)=>X.r[p.pid]={p,i,x:(26+i*step)/T,y:0,at:-9,hits:0,safe:0,c:INK[i%INK.length],h:J.h,d:J.d,q:-1});
  X.len=30;X.o=[];for(let t=3;t<X.len-4;t+=between(S.lv(2,1.25),S.lv(2.7,1.75))){const k=rnd(3),w=k===1?S.lv(1.3,2):k===2?(v>6.5?1.7:1.1):1;X.o.push({x:t*v+(26+n*step)/T,w,k,h:k===2?.75:1})}
  X.flag=(X.len-2.6)*v+(26+n*step)/T;S.meter(0,"To the flag!");
  X.note=S.mk("p","mx-note","Blip says: "+J.say);
  const cat=["#...#..","#####..","#o#o#.#","#####.#","######.","#.#.#.."];
  const px=(g,m,x,y,c,s)=>m.forEach((l,j)=>[...l].forEach((q,i)=>{if(q!=="."){g.fillStyle=q==="o"?"#05030f":c;g.fillRect(x+i*s,y+j*s,s,s)}}));
  const man=[[".###.",".#o#o",".####","..#..",".###.","#.#.#","..#..",".#.#.","#...#"],[".###.",".#o#o",".####","..#..",".####",".##..","..#..","..##.",".#..."]];
  screen(S,W,H,"mx-pixels",(g,dt)=>{
   const gust=J.gust?Math.sin(S.t*.9)*.22:0;if(S.box.isConnected&&S.left>-1)X.s=(X.s||0)+dt*v*(1+gust);const s=X.s||0,t=S.t;X.now=s;
   const flip=J.flip&&t%9>6;g.setTransform(1,0,0,1,0,0);g.fillStyle="#1b1145";g.fillRect(0,0,W,H);if(flip){g.translate(0,H);g.scale(1,-1)}
   /* the ship, the way Blip remembers it: a window, a table, and two chairs in every room */
   for(let r=Math.floor(s*T*.5/200);r<s*T*.5/200+3;r++){const x=Math.round(r*200-s*T*.5);g.fillStyle=r%2?"#2a1c66":"#241758";g.fillRect(x,0,198,G);g.fillStyle="#0a0626";g.fillRect(x+30,30,54,40);g.fillStyle="#fff8e6";for(let k=0;k<5;k++)g.fillRect(x+34+(k*17+r*7)%46,34+(k*23+r*5)%32,2,2);g.fillStyle="#4a37a0";g.fillRect(x+116,G-34,46,5);g.fillRect(x+136,G-30,6,30);for(const c of [96,170]){g.fillRect(x+c,G-22,16,4);g.fillRect(x+c+(c<120?0:12),G-42,4,42);g.fillRect(x+c+(c<120?12:0),G-20,4,20)}if(r%3===1)px(g,cat,x+122,G-46,"#f4f1e6",2)}
   g.fillStyle="#54e0a0";g.fillRect(0,G,W,4);g.fillStyle="#1f6b52";g.fillRect(0,G+4,W,H-G);
   X.o.forEach(o=>{const x=Math.round((o.x-s)*T),w=Math.round(o.w*T);if(x<-60||x>W)return;if(o.k===1){g.fillStyle="#05030f";g.fillRect(x,G,w,H-G)}else if(o.k===0){g.fillStyle="#ff9a4d";g.fillRect(x,G-16,w,16);g.fillStyle="#a8501a";g.fillRect(x+3,G-13,w-6,3);g.fillRect(x+3,G-7,w-6,3)}else{g.fillStyle="#ff6f7d";for(let k=0;k<w-2;k+=9)for(let q=0;q<4;q++)g.fillRect(x+k+q,G-3-q*3,9-q*2,3)}});
   const fx=Math.round((X.flag-s)*T);if(fx<W+20){g.fillStyle="#fff8e6";g.fillRect(fx,G-70,4,70);g.fillStyle="#ffc62e";g.fillRect(fx+4,G-70,34,22);px(g,cat,fx+13,G-66,"#15130e",2)}
   X.pl.forEach(p=>{const r=X.r[p.pid],w=s+r.x;
    if(p.cpu&&r.y===0){const o=X.o.find(o=>o.x>w-.2);if(o&&r.q!==o&&o.x-w<v*(r.d*.2+(J.late||0))+.3){r.q=o;if(Math.random()<S.lv(.93,.84))this.jump(S,r)}}
    const a=t-r.at;r.y=a>=0&&a<r.d?4*r.h*(a/r.d)*(1-a/r.d):0;
    X.o.forEach(o=>{if(!o.by)o.by={};if(o.by[p.pid]||w+.24<o.x)return;if(w-.24>o.x+o.w){o.by[p.pid]=1;plus(X.rows,p.pid);return}const hit=o.k===1?r.y<.06&&w>o.x+.1&&w<o.x+o.w-.1:r.y<o.h;if(hit&&t>r.safe){o.by[p.pid]=2;r.hits++;r.safe=t+1;S.mark(p.pid,r.hits>X.allow?"bad":"in",r.hits>X.allow?"out!":r.hits===1?"oops":"oops again");S.snd("bounce",{vol:.25},"lose")}});
    const x=Math.round(r.x*T)-6,y=Math.round(G-18-r.y*T);if(t<r.safe&&Math.floor(t*12)%2)return;g.save();if(J.spin&&r.y>0){g.translate(x+6,y+9);g.rotate(a/r.d*Math.PI*2);g.translate(-x-6,-y-9)}g.globalAlpha=r.hits>X.allow?.45:1;px(g,man[r.y>0?0:Math.floor(t*9+r.i)%2],x,y,r.c,2);g.restore();
    g.save();if(flip){g.translate(0,2*(y-6-(r.i%3)*8));g.scale(1,-1)}g.fillStyle=r.c;g.font="bold 9px Outfit,system-ui,sans-serif";g.textAlign="center";g.fillText(p.name.slice(0,8),x+6,y-4-(r.i%3)*9);g.restore()});
   g.setTransform(1,0,0,1,0,0);if(J.dark){const k=Math.max(0,Math.sin(t*1.1))*.9;const q=g.createLinearGradient(150,0,330,0);q.addColorStop(0,"rgba(5,3,15,0)");q.addColorStop(1,"rgba(5,3,15,"+k+")");g.fillStyle=q;g.fillRect(150,0,W,H)}
  });
  S.box.append(X.note);S.pad({t:"btns",q:"Eyes up here on the TV",b:[{l:"Jump",v:0}],cols:1,tall:1})},
 jump(S,r){const J=S.x.J,t=S.t;if(t<r.at+r.d&&t>=r.at||t<r.at)return;const big=J.big&&Math.random()<J.big;r.h=big?4.6:J.h;r.d=big?J.d*1.5:J.d;r.at=t+(J.late||0);S.tone(big?240:330,.16,{to:big?980:660,type:"square",vol:.06})},
 tap(S,p){const r=S.x.r[p.pid];if(r)this.jump(S,r)},
 tick(S){const X=S.x;S.meter((X.now||0)/X.flag,"To the flag!");
  /* too many of us out: that's a chance, and everybody is back in from here */
  if(X.us.filter(p=>X.r[p.pid].hits<=X.allow).length<Math.ceil(X.us.length/2)){if(S.miss("Too many of us fell!"))return S.finish({won:false,line:"“It's the jump,” Blip says. “I'll fix the jump.”",rows:X.rows});X.pl.forEach(p=>{const r=X.r[p.pid];r.hits=0;r.safe=S.t+2.5;S.mark(p.pid,"","back in")});S.snd("transition-magic",{vol:.3},"accept")}
  if((X.now||0)+X.r[X.pl[0].pid].x>=X.flag)this.end(S)},
 end(S){const X=S.x,made=X.pl.filter(p=>X.r[p.pid].hits<=X.allow);X.pl.forEach(p=>S.mark(p.pid,made.includes(p)?"ok":"bad"));const won=X.us.filter(p=>made.includes(p)).length>=Math.ceil(X.us.length/2);S.finish({won,line:made.length+" of "+X.pl.length+" made it to the flag. "+(won?"Blip is so happy.":"“It's the jump,” Blip says. “I'll fix the jump.”"),rows:X.rows})}},

/* ---------- episode 17 ---------- */
{id:"float",name:"Float Shot",story:true,tag:"move",kinds:["aim"],secs:40,fixed:1,bed:["buckets","peak"],bg:"space",say:"No gravity. Aim where the hoop is going to be, let go, and wait.",
 frames:[["Gravity called in sick","The game's still on. The ball just doesn't come down."],["Zero G, one hoop","Nobody can dunk. Everybody can float."],["The hoop won't sit still","Neither will the ball. It's fine."]],
 start(S){const X=S.x,C=COURTS[S.L-1],W=1280,H=600;X.pl=S.pl.slice(0,12);X.n=0;X.rows={};X.b={};X.wait={};const h=S.hum.length;X.goal=Math.round(h*S.lv(3,3.8)+(S.pl.length-h)*S.lv(2,2.6));X.R=S.lv(74,50);
  const at={};X.pl.forEach((p,i)=>at[p.pid]=W*(i+.5)/X.pl.length);X.at=at;
  /* where a hoop is at a given moment; the second one mirrors the first */
  X.hoop=(k,t)=>{const a=t*C.s,x=C.p==="sway"?Math.sin(a)*430:C.p==="round"?Math.cos(a)*380:Math.sin(a)*440,y=C.p==="sway"?0:C.p==="round"?Math.sin(a)*96:Math.sin(a*2)*92;return k?{x:640-x*.8,y:C.two?320-y*.5:180}:{x:640+x,y:C.two?120+y*.4:185+y}};
  X.hoops=C.two?[0,1]:[0];X.moons=(C.m?[[430,360,46]]:[]).concat(C.m>1?[[880,330,58]]:[]);X.fx=[];
  X.path=(p,a)=>({x:at[p.pid],y:560,vx:Math.sin(a*Math.PI/180)*470,vy:-Math.cos(a*Math.PI/180)*470,t:0,p,tr:[]});
  const ring=(g,h,front)=>{g.lineWidth=11;g.strokeStyle=front?"#ff7a2e":"#a8430f";g.beginPath();g.ellipse(h.x,h.y,X.R,X.R*.36,0,front?0:Math.PI,front?Math.PI:Math.PI*2);g.stroke()};
  screen(S,W,H,"mx-space",(g,dt)=>{const t=S.t;g.clearRect(0,0,W,H);
   X.moons.forEach(m=>{g.fillStyle="#b9b3cc";g.beginPath();g.arc(m[0],m[1],m[2],0,7);g.fill();g.fillStyle="#8d86a6";for(const q of [[-.3,-.2,.2],[.3,.25,.26],[.1,-.5,.13]]){g.beginPath();g.arc(m[0]+q[0]*m[2],m[1]+q[1]*m[2],q[2]*m[2],0,7);g.fill()}});
   const hs=X.hoops.map(k=>X.hoop(k,t));hs.forEach(h=>{ring(g,h,false);g.strokeStyle="rgba(255,248,230,.7)";g.lineWidth=3;for(let k=0;k<7;k++){const a=Math.PI*k/6;g.beginPath();g.moveTo(h.x+Math.cos(a)*X.R,h.y+Math.sin(a)*X.R*.36);g.lineTo(h.x+Math.cos(a)*X.R*.55,h.y+66);g.stroke()}});
   Object.values(X.b).forEach(b=>{b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<22&&b.vx<0||b.x>W-22&&b.vx>0){b.vx*=-1;b.wall=1;S.snd("bounce",{vol:.12},"tick")}
    X.moons.forEach(m=>{const dx=b.x-m[0],dy=b.y-m[1],d=Math.hypot(dx,dy),k=(b.vx*dx+b.vy*dy)/d;if(d<m[2]+20&&k<0){b.vx-=2*k*dx/d;b.vy-=2*k*dy/d;b.wall=1;S.snd("bounce",{vol:.2},"tick")}});
    b.tr.push([b.x,b.y]);if(b.tr.length>16)b.tr.shift();const c=INK[X.pl.indexOf(b.p)%INK.length];b.tr.forEach((q,i)=>{g.globalAlpha=i/40;g.fillStyle=c;g.beginPath();g.arc(q[0],q[1],8+i*.6,0,7);g.fill()});g.globalAlpha=1;
    g.fillStyle="#ef7d27";g.beginPath();g.arc(b.x,b.y,20,0,7);g.fill();g.strokeStyle="#5a2407";g.lineWidth=3;g.beginPath();g.arc(b.x,b.y,20,0,7);g.moveTo(b.x-20,b.y);g.lineTo(b.x+20,b.y);g.moveTo(b.x,b.y-20);g.lineTo(b.x,b.y+20);g.stroke();
    const h=hs.find(h=>Math.abs(b.x-h.x)<X.R*.86&&Math.abs(b.y-h.y)<20);
    if(h&&S.left>0){delete X.b[b.p.pid];const n=b.wall?2:1;X.n+=n;plus(X.rows,b.p.pid,n);X.fx.push({x:h.x,y:h.y,t,s:n>1?"Off the glass! +2":"+1"});S.mark(b.p.pid,"ok","+"+X.rows[b.p.pid]);S.snd(n>1?"crowd-ohhh":"ding",{vol:.3},"accept")}
    else if(b.y<-30||b.y>H+30||b.t>5.5){delete X.b[b.p.pid];S.mark(b.p.pid,"",X.rows[b.p.pid]?"+"+X.rows[b.p.pid]:"")}});
   hs.forEach(h=>ring(g,h,true));X.fx=X.fx.filter(f=>t-f.t<1.1);g.textAlign="center";g.font="800 46px Outfit,system-ui,sans-serif";X.fx.forEach(f=>{g.fillStyle="#fff";g.strokeStyle="#05030f";g.lineWidth=8;g.strokeText(f.s,f.x,f.y-40-(t-f.t)*40);g.fillText(f.s,f.x,f.y-40-(t-f.t)*40)})});
  const r=S.mk("div","mx-shooters");X.pl.forEach(p=>r.append(S.AV.el(p.av,"idle","",p.name)));S.box.append(r);S.meter(0,"0 of "+X.goal);S.pad({t:"aim"})},
 tap(S,p,m){const X=S.x,a=Number(m.a);if(X.b[p.pid]||X.at[p.pid]==null||!isFinite(a))return;X.b[p.pid]=X.path(p,Math.max(-80,Math.min(80,a)));S.mark(p.pid,"in",X.rows[p.pid]?"+"+X.rows[p.pid]:"");S.snd("transition-air",{vol:.16},"swoosh")},
 cpu(S,p){const X=S.x;if(X.b[p.pid]){X.wait[p.pid]=S.t+between(.8,2.6);return null}if(S.t<(X.wait[p.pid]||1.2))return null;const h0=X.at[p.pid],k=X.hoops.length>1?rnd(2):0;let T=.8,q;for(let i=0;i<5;i++){q=X.hoop(k,S.t+T);T=Math.hypot(q.x-h0,560-q.y)/470}return {a:Math.atan2(q.x-h0,560-q.y)*180/Math.PI+between(-1,1)*S.lv(14,12)}},
 tick(S){const X=S.x;S.meter(X.n/X.goal,X.n+" of "+X.goal);if(X.n>=X.goal)S.finish({won:true,line:X.n+" points, and nobody came down.",rows:X.rows})},
 end(S){S.finish({won:false,line:S.x.n+" of "+S.x.goal+" points. Some of those are still floating.",rows:S.x.rows})}},

/* ---------- episode 20 ---------- */
{id:"tags",name:"Lost and Found",story:true,tag:"team",kinds:["word","quick"],secs:0,max:150,bed:["sort","main"],bg:"market",say:"Everybody's holding tags. When your planet comes up, tap its tag. If it isn't yours, hands off.",
 frames:[["Somebody lost a planet","Forty somebodies. Check your tags."],["Aisle nine","It's just moons. And a line."],["Claim check, please","One of us has it. Look again."]],
 start(S){const X=S.x,one=S.hum.length<3,h=X.h=S.hum.slice(0,12).concat(one?S.pl.filter(p=>p.cpu).slice(0,2):[]),per=h.length>7?3:4,N=h.length*per;X.rows={};X.i=0;X.won=0;X.bad=0;X.need=Math.round(S.lv(5,9));X.n=X.need+3;
  /* from level 4 on, tags come in pairs that differ in one thing */
  const all=[],seen={},add=p=>{const k=p.c[0]+p.t.slice().sort();if(seen[k])return false;seen[k]=1;all.push(p);return true},some=n=>S.shuffle(TRAITS.map(t=>t[0])).slice(0,n);
  for(let g=0;all.length<N&&g<900;g++){const a={c:S.pick(HUES),t:some(S.L>6?3:2)};if(!add(a))continue;if(S.L>3&&all.length<N){const o=TRAITS.map(t=>t[0]).filter(t=>!a.t.includes(t));add(Math.random()<.5?{c:S.pick(HUES.filter(c=>c!==a.c)),t:a.t.slice()}:{c:a.c,t:[S.pick(o)].concat(a.t.slice(1))})}}
  const deal=S.shuffle(all.slice(0,N));X.k={};h.forEach((p,i)=>X.k[p.pid]=deal.slice(i*per,i*per+per).map(q=>Object.assign(q,{who:p})));const say=q=>q.t.map(t=>TRAITS.find(x=>x[0]===t)[1]).join(", ");
  const m={};h.forEach(p=>{if(!p.cpu)m[p.pid]={t:"btns",q:"Your tags",b:X.k[p.pid].map(q=>({l:q.c[0],s:say(q)})),cols:1}});S.pad({t:"word",big:"Watch the belt"},m);
  X.q=[];for(const p of S.shuffle(h))X.q.push(X.k[p.pid][0]);X.q=X.q.concat(S.shuffle(deal.filter(q=>!X.q.includes(q)))).slice(0,X.n);X.q=S.shuffle(X.q);X.need=Math.min(X.need,X.q.length);while(X.q.length<X.need+3)X.q.push(X.q[X.q.length-X.need]);X.names=S.shuffle(LOST);
  X.belt=S.mk("div","mx-belt");S.box.append(X.belt);
  X.go=()=>{if(X.won>=X.need||X.gone)return S.finish({won:X.won>=X.need,line:X.won+(X.won===1?" planet":" planets")+" went home."+(X.won>=X.need?"":" The rest are marbles now."),rows:X.rows});const q=X.p=X.q[X.i];S.clear();X.belt.textContent="";X.no={};X.e=svg(S,"mx-planet","0 0 200 200",planet(q));X.e.append(S.mk("span","",q.c[0]));X.belt.append(X.e,S.mk("b","","“Whose is this? It answers to "+X.names[X.i%X.names.length]+".”"));X.t=S.t;X.life=S.lv(10,5.5);X.live=true;S.meter(X.won/X.need,X.won+" of "+X.need+" sent home");S.snd("transition-air",{vol:.25},"whoosh")};X.go();
  X.done=(ok,a,b)=>{X.live=false;X.i++;if(ok)X.won++;else X.gone=S.miss();X.belt.lastChild.textContent=a;X.e.classList.add(ok?"home":"lost");S.clock.textContent="";S.snd(ok?"ding":"buzzer-wrong",{vol:.33},ok?"accept":"reject");if(b)S.mark(b,ok?"ok":"bad",ok?"got it":"that was yours");S.after(ok?1100:2000,X.go)}},
 tap(S,p,m){const X=S.x,q=(X.k[p.pid]||[])[m.v];if(!X.live||!q||X.no[p.pid]>S.t)return;if(q===X.p){plus(X.rows,p.pid,2);return X.done(true,p.name+" had the tag.",p.pid)}X.no[p.pid]=S.t+1.5;X.t-=1;S.mark(p.pid,"bad","not that one");S.snd("hud-reject",{vol:.3},"reject")},
 cpu(S,p){const X=S.x;if(!X.live||X.p.who!==p)return null;return S.soon(p,"t"+X.i,1.6,Math.max(2.4,X.life*.8))?{v:X.k[p.pid].indexOf(X.p)}:null},
 tick(S){const X=S.x;if(!X.live)return;const l=X.life-(S.t-X.t),s=String(Math.max(0,Math.ceil(l)));if(S.clock.textContent!==s){S.clock.textContent=s;S.clock.classList.toggle("low",l<=3);if(l<=3&&l>0)S.snd("tick-hi",{vol:.25},"tick")}X.e.style.setProperty("--go",Math.min(1,(S.t-X.t)/X.life).toFixed(3));if(l<=0)X.done(false,X.p.who.name+" had that one the whole time.",X.p.who.pid)}},

/* ---------- episode 29 ---------- */
{id:"decimal",name:"Check the Numbers",story:true,tag:"brain",kinds:["guess","quick"],secs:0,bed:["ladder","tension"],bg:"academy",say:"One line is wrong. Find it before the countdown ends.",...Q,
 frames:[["Somebody has to check it","The machine says it's fine. The machine has said that before."],["T minus not long","One of these numbers is going to be a problem."],["Show your work","And then check somebody else's."]],
 start(S){const X=S.x,L=S.L,f=n=>String(Math.round(n*100)/100),
  line=()=>{const k=L<3?rnd(2):L<5?rnd(3):L<7?1+rnd(3):L<9?2+rnd(3):3+rnd(3);
   if(k===0){const a=2+rnd(9),b=2+rnd(9);return [a+" + "+b,a+b,1]}
   if(k===1){const a=11+rnd(L<3?9:40),b=2+rnd(9);return [a+" − "+b,a-b,1]}
   if(k===2){const a=12+rnd(60),b=11+rnd(28);return [a+" + "+b,a+b,10]}
   if(k===3){const a=3+rnd(7),b=3+rnd(L>6?10:7);return [a+" × "+b,a*b,a]}
   if(k===4){const a=(11+rnd(80))/10,b=(11+rnd(80))/10;return [f(a)+" + "+f(b),a+b,L>8?.1:1]}
   const a=(20+rnd(70))/10,b=2+rnd(4);return [f(a)+" × "+b,a*b,L>8?.2:1]};
  quiz(S,{need:3,line:(w,n)=>w+" of "+n+" sheets checked right."+(w>=3?" We have liftoff.":" We're holding the countdown."),make:(S,i)=>{const n=L<4?4:L<8?5:6,r=rnd(n),l=[];while(l.length<n){const q=line();if(!l.some(o=>o[0]===q[0]))l.push(q)}const bad=l[r],off=(Math.random()<.5&&bad[1]>bad[2]?-1:1)*bad[2],secs=Math.round(S.lv(17,13));
   return {plain:1,q:"Which line is wrong?",secs,cols:2,rest:3600,opts:l.map((_,k)=>({l:"ABCDEF"[k]})),judge:rightIs(S,r,"Line "+"ABCDEF"[r]+": "+bad[0]+" = "+f(bad[1])+"."),cpu:smart(S,r,n,.58),
    ask(b){const g=S.mk("div","mx-sheet n"+n);l.forEach((q,k)=>{const d=S.mk("div",k===r?"wrong":"");d.append(S.mk("i","","ABCDEF"[k]),S.mk("span","",q[0]+" ="),S.mk("b","",f(k===r?q[1]+off:q[1])));g.append(d)});b.append(g)},done(b){const w=b.querySelector(".wrong");if(w)w.classList.add("found")}}}})}},

/* ---------- episode 30 ---------- */
{id:"socks",name:"Sock Match",story:true,tag:"brain",kinds:["memory"],secs:0,bed:["wave","quiet"],bg:"beale",say:"Watch what goes by in the dryer. Then we ask you about it.",...Q,
 frames:[["Every sock you ever lost","They've been in here the whole time, going around."],["The dryer's still running","Nobody put money in it."],["Two went in","One came out. You know how it is."]],
 start(S){quiz(S,{need:3,line:(w,n)=>w+" of "+n+" loads folded.",make:(S,i)=>{const all=S.shuffle(HUES.flatMap(c=>KNIT.map(k=>({c,k})))),n=Math.min(9,Math.round(S.lv(3,6))+(i>1?1:0)),near=S.L>4,
   went=all.slice(0,n),rest=all.slice(n),like=k=>rest.filter(q=>q.c===k.c||q.k===k.k),kind=S.L<3?0:S.L<6?rnd(2):rnd(3);let opts,right,q,show=went.slice();
   if(kind===0){right=S.pick(went);const l=near?like(right):rest;opts=[right].concat(S.shuffle(l.length>2?l:rest).slice(0,3));q="Which one went by?"}
   else if(kind===1){right=S.pick(near?like(went[0]):rest);opts=[right].concat(S.shuffle(went).slice(0,3));q="Which one did not go by?"}
   else{right=S.pick(went);show=S.shuffle(went.concat(right));for(let k=1;k<show.length;k++)if(show[k]===show[k-1]){const t=show[(k+1)%show.length];show[(k+1)%show.length]=show[k];show[k]=t}opts=[right].concat(S.shuffle(went.filter(x=>x!==right)).slice(0,3));q="Which one went by twice?"}
   opts=S.shuffle(opts);const r=opts.indexOf(right),gap=Math.round(S.lv(1250,760)),pre=1000+show.length*gap+500;
   return {plain:1,q,pre,wait:"Watch the dryer",waitSub:"Eyes on the TV",secs:11,cols:2,opts:opts.map((o,k)=>({l:"ABCD"[k],s:sockName(o)})),judge:rightIs(S,r,sockName(right)+"."),cpu:smart(S,r,opts.length,.6),
    draw(b){const d=S.mk("div","mx-dryer"),w=S.mk("div","mx-drum");d.append(w);b.append(d);show.forEach((k,j)=>S.after(700+j*gap,()=>{const e=svg(S,"mx-sock","0 0 100 118",sock(k));e.style.setProperty("--ms",Math.round(gap*1.5)+"ms");w.append(e);S.snd("thud",{vol:.14},"tick");S.after(gap*1.5,()=>e.remove())}))},
    ask(b){b.textContent="";b.append(S.big(q));const g=S.mk("div","mx-line");opts.forEach((o,k)=>{const d=svg(S,k===r?"yes":"","0 0 100 118",sock(o));d.append(S.mk("b","","ABCD"[k]));g.append(d)});b.append(g)},done(b){const y=b.querySelector(".yes");if(y)y.classList.add("found")}}}})}},

/* ---------- episode 34 ---------- */
{id:"egg",name:"Keep the Egg Warm",story:true,tag:"team",kinds:["aim"],secs:46,fixed:1,bed:["dnd","quiet"],bg:"volcano",say:"Every phone is a heater. Hold to warm the egg, let go to cool it. Keep the needle in the green.",
 frames:[["It needs to stay warm","Not hot. Warm. There's a difference, and it's breakfast."],["Something's tapping in there","Keep it cozy."],["Whose egg is this?","Ours, until spring."]],
 start(S){const X=S.x;X.h={};X.T=30;X.in=0;X.rows={};X.goal=S.lv(15,23);X.w=S.lv(30,17);X.mid=50;X.to=50;X.next=S.lv(12,6);
  X.f=S.mk("div","mx-nest");X.egg=svg(S,"mx-egg","0 0 200 250",`<path d="M100 12c50 0 84 78 84 136a84 88 0 0 1-168 0C16 90 50 12 100 12z" fill="var(--egg)" stroke="#05030f" stroke-width="7"/><path d="M62 74q-22 40-20 80" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/><g fill="#05030f" opacity=".2"><circle cx="128" cy="92" r="13"/><circle cx="92" cy="176" r="17"/><circle cx="142" cy="164" r="10"/><circle cx="82" cy="118" r="8"/></g><g class="cr" fill="none" stroke="#05030f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M22 128l24 14 14-20 22 24"/><path d="M82 146l18-22 20 22 14-18"/><path d="M134 128l18 22 26-18"/></g><g class="peek"><path d="M44 136l20-24 18 20 18-26 20 26 18-20 18 24-20 32H64z" fill="#05030f"/><circle cx="84" cy="146" r="12" fill="#ffc62e"/><circle cx="118" cy="146" r="12" fill="#ffc62e"/><circle cx="86" cy="147" r="5" fill="#05030f"/><circle cx="116" cy="147" r="5" fill="#05030f"/></g>`);
  X.g=S.mk("div","mx-heat");X.z=S.mk("i","zone");X.nd=S.mk("b","needle");X.g.append(S.mk("span","hot","Too hot"),X.z,X.nd,S.mk("span","cold","Too cold"));X.msg=S.mk("p","mx-draft","");X.f.append(X.egg,X.g);S.box.append(X.f,X.msg);S.meter(0,"Tap, tap");S.pad({t:"hold",l:"Hold to warm",q:"Watch the needle on the TV"})},
 tap(S,p,m){S.x.h[p.pid]=!!m.h},
 cpu(S,p){const X=S.x;X.c=X.c||{};if(X.c[p.pid]==null)X.c[p.pid]=between(-.32,.32);const want=X.T<X.mid+X.c[p.pid]*X.w;return want!==!!X.h[p.pid]&&Math.random()<.6?{h:want?1:0}:null},
 tick(S){const X=S.x;if(X.open)return;const on=S.pl.filter(p=>X.h[p.pid]),n=on.length/S.pl.length,t=S.t;
  if(t>X.next&&S.left>7){X.next=t+S.lv(12,6);const up=X.to<50||X.to<62&&Math.random()<.5;X.to=Math.max(26,Math.min(76,X.to+(up?1:-1)*S.lv(13,24)));X.msg.textContent=up?S.pick(["Something cold is on the stairs. It needs more.","Somebody left a hatch open. Warmer!"]):S.pick(["The engine's running hot. Ease up.","Sahab is sitting on it now. Less!"]);S.snd(up?"wind-loop":"steam",{vol:.25,len:1.6},"whoosh");S.after(3600,()=>X.msg.textContent="")}
  X.mid+=Math.max(-1.1,Math.min(1.1,X.to-X.mid));X.T+=(4+n*92-X.T)*.062;const ok=Math.abs(X.T-X.mid)<=X.w/2;if(ok)X.in+=.1;S.pl.forEach(p=>{const h=!!X.h[p.pid],good=ok||h===(X.T<X.mid);if(good)plus(X.rows,p.pid);S.mark(p.pid,h?"in":"",h?"warming":"")});
  X.nd.style.bottom=X.T+"%";X.z.style.bottom=X.mid-X.w/2+"%";X.z.style.height=X.w+"%";X.g.classList.toggle("ok",ok);X.egg.style.setProperty("--egg",X.T<X.mid-X.w/2?"#a9cdf5":ok?"#ffd98a":"#ff8d5c");const q=X.in/X.goal,k=Math.min(3,Math.floor(q*4));X.egg.dataset.k=k;if(k>(X.k||0)){X.k=k;S.snd("crumble",{vol:.4},"pop");X.egg.classList.remove("hit");void X.egg.offsetWidth;X.egg.classList.add("hit")}
  S.meter(q,ok?"Just right":X.T<X.mid?"Warmer!":"Cooler!");if(q>=1){X.open=1;X.egg.classList.add("open");S.snd("crowd-gasp",{vol:.3},"pop");S.pad({t:"word",big:"Look up!"});S.secs+=4;Object.keys(X.rows).forEach(i=>X.rows[i]=Math.round(X.rows[i]/10));S.after(1700,()=>S.finish({won:true,line:"Something in there blinked.",rows:X.rows}))}},
 end(S){const X=S.x;Object.keys(X.rows).forEach(i=>X.rows[i]=Math.round(X.rows[i]/10));S.finish({won:false,line:"Warm for "+Math.floor(X.in)+" of "+Math.round(X.goal)+" seconds. It's wearing Ennis' coat now.",rows:X.rows})}},

/* ---------- episode 46 ---------- */
{id:"traffic",name:"Dragon Traffic",story:true,tag:"nerve",kinds:["quick","aim"],secs:46,fixed:1,bed:["dnd","peak"],bg:"dunes",say:"Everybody has a landing strip. Wave in the right dragons, and send the others around.",
 frames:[["The sky's full","Four hundred dragons, one field, and no training."],["Two flashlights and a dream","You're air traffic control now."],["They smelled the ribs","All of them. At once."]],
 start(S){const X=S.x;X.pl=S.hum.concat(S.pl.filter(p=>p.cpu)).slice(0,10);X.n=0;X.miss=0;X.rows={};X.goal=Math.round(X.pl.length*S.lv(5,8.5));X.life=S.lv(4.4,2.5);X.l={};
  X.sign=S.mk("p","mx-rule","");const f=S.mk("div","mx-strips");X.pl.forEach(p=>{const d=S.mk("div","mx-strip"),s=S.mk("div","sky"),r=S.mk("div","run");r.append(S.AV.el(p.av,"idle","",p.name));d.append(s,r);f.append(d);X.l[p.pid]={p,s,r,at:0,d:null}});S.box.append(X.sign,f);
  X.load=[["🥧","a pie"],["🥁","a drum"],["🎈","a balloon"],["🧳","a suitcase"]];X.rule=null;
  X.next=()=>{Object.values(X.l).forEach(q=>{if(q.d)q.d.e.remove();q.d=null;q.at=S.t+2+Math.random()*1.2});const c=S.shuffle(HUES).slice(0,3),b=S.shuffle(X.load).slice(0,2);X.c=c;X.b=b;const k=S.L<3?rnd(2):S.L<6?rnd(4):1+rnd(4);
   X.rule=[{say:"Land the "+c[0][0].toLowerCase()+" ones",ok:d=>d.c===c[0]},{say:"Land the ones bringing "+b[0][1],ok:d=>d.b===b[0]},{say:"Anybody but "+c[0][0].toLowerCase(),ok:d=>d.c!==c[0]},{say:"Land the sleepy ones",ok:d=>d.z},{say:cap(c[0][0].toLowerCase())+", and bringing "+b[0][1],ok:d=>d.c===c[0]&&d.b===b[0]}][k];
   X.sign.textContent=X.rule.say;X.sign.classList.remove("hit");void X.sign.offsetWidth;X.sign.classList.add("hit");X.till=S.t+S.lv(16,10.5);S.snd("air-horn",{vol:.14,len:.8},"accept");S.pad({t:"btns",q:X.rule.say,b:[{l:"Land it",i:"🛬",v:1},{l:"Send it around",i:"🔄",v:0}],cols:1})};X.next();
  X.fly=q=>{const want=Math.random()<.5;let d;for(let g=0;g<60;g++){d={c:S.pick(X.c),b:S.pick(X.b),z:Math.random()<.4};if(!!X.rule.ok(d)===want)break}const e=svg(S,"mx-dragon","0 0 120 90",dragon(d.c[1]));e.append(S.mk("i","",d.b[0]),S.mk("small","",d.c[0]+(d.z?" 💤":"")));e.style.setProperty("--ms",X.life*1000+"ms");q.s.append(e);q.d={...d,e,t:S.t};q.k=(q.k||0)+1};
  X.say=(q,land,p)=>{const d=q.d;q.d=null;q.at=S.t+between(.7,1.3);const ok=!!X.rule.ok(d)===land;d.e.classList.add(land?"land":"away");S.after(650,()=>d.e.remove());if(ok){X.n++;plus(X.rows,p.pid);S.mark(p.pid,"ok",String(X.rows[p.pid]));S.snd(land?"land":"transition-air",{vol:.22},"accept")}else{X.miss++;S.mark(p.pid,"bad",land?"wrong dragon":"that was yours");S.snd("dragon-hit",{vol:.25},"reject")}}},
 tap(S,p,m){const X=S.x,q=X.l[p.pid];if(!q||!q.d||S.t-q.d.t<.15)return;X.say(q,m.v===1,p)},
 cpu(S,p){const X=S.x,q=X.l[p.pid];if(!q||!q.d||!S.soon(p,"d"+q.k,.9,X.life-.4))return null;const y=!!X.rule.ok(q.d);return {v:(Math.random()<.74?y:!y)?1:0}},
 tick(S){const X=S.x,t=S.t;if(t>X.till&&S.left>9)X.next();
  Object.values(X.l).forEach(q=>{if(!q.d&&t>q.at&&S.left>1.5)X.fly(q);else if(q.d&&t-q.d.t>X.life){const d=q.d;q.d=null;q.at=t+1.2;d.e.classList.add("away");S.after(650,()=>d.e.remove());S.mark(q.p.pid,"bad","it left")}});
  S.meter(X.n/X.goal,X.n+" of "+X.goal);if(X.n>=X.goal)S.finish({won:true,line:"Everybody's down, and nobody landed on the potato salad.",rows:X.rows})},
 end(S){S.finish({won:false,line:S.x.n+" of "+S.x.goal+". One of them is parked on the church.",rows:S.x.rows})}},

/* ---------- episode 47 ---------- */
{id:"purse",name:"Mama's Purse",story:true,tag:"move",kinds:["quick","word"],secs:0,max:140,bed:["taboo","peak"],bg:"temple",say:"She asks, you dig. Toss things out of the pile until you find the one she wants.",
 frames:[["It's bigger in there","There's weather. Take a flashlight, if you can find it."],["Go in my purse","Don't move anything around. She'll know."],["Church is almost out","And she needs it now."]],
 start(S){const X=S.x;X.i=0;X.won=0;X.rows={};X.last=[];X.w=S.mk("div","mx-purse");X.w.append(svg(S,"bag","0 0 300 230",`<path d="M92 92q0-78 58-78t58 78" fill="none" stroke="#5a2412" stroke-width="16"/><path d="M34 84h232l22 118q2 18-18 18H30q-20 0-18-18z" fill="#8e3b52" stroke="#05030f" stroke-width="7"/><path d="M34 84h232l6 34q-122 40-244 0z" fill="#6d2a3e" stroke="#05030f" stroke-width="6"/><path d="M34 84q116 26 232 0" fill="#1a0a12" stroke="#05030f" stroke-width="6"/><circle cx="150" cy="132" r="15" fill="#ffc62e" stroke="#05030f" stroke-width="6"/>`));X.fly=S.mk("div","fly");X.w.append(X.fly);S.box.append(X.w);
  X.go=()=>{if(X.won>=3||X.gone)return S.finish({won:X.won>=3,line:X.won+" out of "+X.i+" times."+(X.won>=3?" She says you're a good child.":" She's looking at us."),rows:X.rows});S.clear();X.in=[];X.tossed={};let q;do q=S.pick(PURSE);while(X.last.includes(q));X.last.push(q);X.q=q;const hard=S.L>3&&(S.L>6||X.i%2===1);X.life=S.lv(15,10);const N=Math.round(S.lv(10,20))+Math.floor(X.i/2);
   const m={};S.hum.forEach(p=>{const pool=S.shuffle(PURSE.filter(z=>z!==q)).slice(0,N-1),f=rnd(Math.max(1,Math.ceil(N*.45)));pool.splice(f,0,q);m[p.pid]={t:"dig",q:hard?"“Hand me "+q[2]+".”":"“Where's my "+q[1]+"?”",it:pool.map(z=>[z[0],z[1]]),f,key:X.i}});
   S.big(hard?"“Hand me "+q[2]+".”":"“Where's my "+q[1]+"?”","");X.w.before(S.box.querySelector(".mini-big"));S.meter(X.won/3,"Ask "+(X.i+1)+" · "+X.won+" of 3");S.pad({t:"word",big:"Dig!"},m);X.t=S.t;X.live=true;S.snd("transition-magic",{vol:.2},"whoosh")};X.go()},
 tap(S,p,m){const X=S.x;if(!X.live||X.in.includes(p.pid))return;if(m.f){X.in.push(p.pid);plus(X.rows,p.pid,X.in.length===1?2:1);S.mark(p.pid,"ok",X.in.length===1?"first!":"found it");S.snd("ding",{vol:.3},"accept");return}
  S.mark(p.pid,"in","digging");if(X.fly.children.length<14){const e=S.mk("span","",S.pick(PURSE)[0]);e.style.setProperty("--x",between(-38,38).toFixed(1)+"vw");e.style.setProperty("--r",rnd(720)-360+"deg");X.fly.append(e);S.after(1000,()=>e.remove())}},
 cpu(S,p){const X=S.x;if(!X.live||X.in.includes(p.pid))return null;return S.soon(p,"p"+X.i,X.life*.35,X.life*1.15)?{f:1}:Math.random()<.35?{n:1}:null},
 tick(S){const X=S.x;if(!X.live)return;const l=X.life-(S.t-X.t),s=String(Math.max(0,Math.ceil(l)));if(S.clock.textContent!==s){S.clock.textContent=s;S.clock.classList.toggle("low",l<=3);if(l<=3&&l>0)S.snd("tick-hi",{vol:.25},"tick")}
  if(l>0&&X.in.length<S.pl.length)return;X.live=false;S.clock.textContent="";const ok=X.in.length>=half(S);if(ok)X.won++;else X.gone=S.miss();S.pl.forEach(p=>{if(!X.in.includes(p.pid))S.mark(p.pid,"bad","still in there")});S.big(ok?S.pick(["“Thank you, baby.”","“That's the one.”","“See? Right where I left it.”"]):S.pick(["“Never mind. I'll do it.”","“It was right on top.”","“Lord.”"]),X.q[0]+" "+cap(X.q[1]));S.snd(ok?"ding":"buzzer-wrong",{vol:.32},ok?"accept":"reject");S.pad({t:"word",big:ok?"Got it!":"Too late",sub:cap(X.q[1])+" "+X.q[0],key:"r"+X.i});X.i++;S.after(2300,X.go)}},

/* ---------- episode 53 ---------- */
{id:"coat",name:"Spot the Gray Coat",story:true,tag:"talk",kinds:["guess","word"],secs:0,max:240,bed:["agenda","suspicion"],bg:"bluff",say:"Everybody says it twice. The gray coat only ever agrees with whoever spoke last. Who is it?",...Q,
 frames:[["One of them's with the Static","They're very agreeable. That's the problem."],["It's a lovely party","Somebody here has no opinions of their own."],["Listen twice","A real person sticks to their story."]],
 start(S){const X=S.x;X.used=[];quiz(S,{need:2,line:(w,n)=>"We caught "+w+" out of "+n+".",make:(S,i)=>{
   const n=S.L<4?4:S.L<8?5:6,who=S.shuffle(GUESTS).slice(0,n),t=S.turn("sides",SIDES),r=rnd(n),easy=S.L<4;
   /* Everybody has a side and keeps it. The coat repeats the side of the one before, and the order is dealt again until that makes them change sides. */
   let side,o1,o2,a,b;for(let g=0;g<400;g++){side=who.map(()=>rnd(2));o1=S.shuffle(who.map((_,k)=>k));o2=S.shuffle(who.map((_,k)=>k));const p1=o1.indexOf(r),p2=o2.indexOf(r);if(p1<1||p2<1||o1[n-1]===o2[0])continue;a=side[o1[p1-1]];b=side[o2[p2-1]];const c=side.filter((s,k)=>k!==r&&s===1).length;if(a!==b&&c>0&&c<n-1)break}
   const f1=S.shuffle(FIRST),f2=S.shuffle(AGAIN),ag=S.shuffle(AGREE),talk=[];o1.forEach((k,j)=>talk.push([k,k===r&&easy?fill(ag[0],t[1+a]):fill(f1[j],t[1+(k===r?a:side[k])])]));o2.forEach((k,j)=>talk.push([k,k===r&&easy?fill(ag[1],t[1+b]):S.L>5&&k!==r&&j&&side[o2[j-1]]===side[k]&&Math.random()<.5?fill(ag[2+j%3],t[1+side[k]]):fill(f2[j],t[1+(k===r?b:side[k])])]));
   const gap=Math.round(S.lv(2500,1850)),hair=S.shuffle([0,1,2,3,4,0]),skin=S.shuffle(["#8d5a3b","#6b4129","#a9714b","#4e2f1f","#c08a5e","#7a4a30"]),col=S.shuffle(HUES.slice(0,5).map(c=>c[1]).concat("#ff7ac0"));
   return {plain:1,q:"Who's the gray coat?",pre:900+talk.length*gap+300,wait:"Listen",waitSub:"Who keeps changing sides?",secs:14,cols:2,rest:3800,opts:who.map(l=>({l})),judge:rightIs(S,r,"It was "+who[r]+"."),cpu:smart(S,r,n,.55),
    draw(b){b.append(S.mk("p","mx-topic",t[0]));const g=S.mk("div","mx-party");X.g=who.map((w,k)=>{const e=svg(S,"mx-guest","0 0 120 150",guest(col[k],skin[k],hair[k]));e.append(S.mk("b","",w));g.append(e);return e});b.append(g);
     talk.forEach(([k,l],j)=>S.after(800+j*gap,()=>{g.querySelectorAll("p").forEach(q=>q.remove());X.g.forEach(e=>e.classList.remove("on"));if(j===n)b.querySelector(".mx-topic").textContent=t[0]+" One more time.";const e=X.g[k];e.classList.add("on");e.append(S.mk("p","",l));S.snd("ui-blip",{vol:.16,rate:.8+k*.1},"tick")}))},
    ask(b){b.querySelectorAll(".mx-party p").forEach(q=>q.remove());X.g.forEach(e=>e.classList.remove("on"));b.querySelector(".mx-topic").textContent="Who changed sides?"},done(){X.g[r].classList.add("caught")}}}})}}
];
window.GN_MINI_GAMES.push(...list);
})();
