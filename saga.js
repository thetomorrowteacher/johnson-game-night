/* Season mode: every trip is an episode. The story lies over the whole night, whatever games are in it.
   Take-off:       last time on (saga-recap.js), the opening titles, the beginning of the chapter (saga-intro.js: the big story, then tonight), cold open, what the crew says,
                   the first decision, and the game it leads to (tourney.js calls begin)
   In a game:      small decisions while people play, and a scene with a decision between its rounds (phase). Play is never stopped in the middle.
   Between stops:  what the crew thinks of the last one, a decision, a piece of the long story, what the way they went in leads to (a side quest, the Chair, or time),
                   on some nights a new mini game or a boss, then the next game, and the way in (between)
   Choices pick the games, there is no vote on the next one: every answer in saga-leads.js names the games it leads to and says why (doors, chooseWorld). Before some games a
   door is locked: a small puzzle from an escape room (saga-locks.js). Open is a spare chance in there, jammed is another game. The way in (a level) picks the next branch.
   Home:           the last decision and the stops that were won pick one of four endings. Every other night reality splits and the family picks which one
                   to live in. Then credits, a last joke, the Chair, and next time (finale)
   How decisions work: two answers of their own and a wild one, all worth wanting. Who decides changes (way in ask): everybody, one person, one person in secret, or a secret ballot.
   The vote closes when everybody is in. When nobody answers the Static picks,
   like the default in Bandersnatch. A tie goes to whoever has the wheel, and the wheel moves on. A wrong turn can be taken back, like in You vs. Wild, or lived with.
   The season is told in one of two ways, the button "Story" on the season card (pace in the season):
     calm (how it starts; Ennis, December 27: "overwhelming", "hard to follow")  one thing at a time and time to read it. Every night has one goal, in plain words
          (saga-plain.js), which comes back at every stop and in every decision. Per break: how it went, one decision and what it did, one clue or the turn, then
          the next place. Two answers, no way in, no wrong turns, no other realities, and nothing from the story inside the games. A longer trip has one side trip.
     full                everything below
   Every reality (channel) has a rule that changes how votes are counted: see ask, and saga-branches.js.
   Tonight's state is H.tour.saga (saved with the trip). The season is the "saga" drawer of GN_SAVE:
     n: episode, year, trust: Blip's, log: {episode: how it ended}, seen: what was used, ch: the reality we're in, path: the splits taken,
     road: the way to the end picked at episode 53, boss: {boss: 1 when it was beaten},
     eyes: how closely the Static is watching (0 to 12), favors: owed to the Chair, items: side quests won (their number), pace: "full" or nothing (calm)
   The 60 episodes hang together through saga-road.js: crossroads, three roads through the last season, twelve endings, and when each new game shows up.
   Text: saga-plain (what is going on, in plain words), saga-recap, saga-road, saga-ways, saga-episodes, saga-scenes, saga-talk, saga-branches (realities, the Static), saga-more (time, quests, wild answers), saga-places.
   Sound and motion: saga-stage.js. Recording and phone voices: saga-rec.js. */
window.GN_SAGA=(function(){
"use strict";
const EP=window.GN_SAGA_EPISODES,SC=window.GN_SAGA_SCENES,TK=window.GN_SAGA_TALK,REC=()=>window.GN_SAGA_REC||null,BR=window.GN_SAGA_BRANCHES,MO=window.GN_SAGA_MORE,RD=window.GN_SAGA_ROAD,WY=window.GN_SAGA_WAYS,SH=window.GN_SAGA_SHOTS,PL=window.GN_SAGA_PLAIN,BK=window.GN_SAGA_BOOK,LD=window.GN_SAGA_LEADS,LK=()=>window.GN_SAGA_LOCKS||null,NV=window.GN_SAGA_NOVEL,RC=window.GN_SAGA_RECAP,ST=window.GN_SAGA_STAGE||{hum(){},play(){},amb(){},paint(){},place(){return null}},FE=window.GN_FEEL;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let A=null;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TRAIT={h:["heart","#ff7ac0"],n:["nerve","#ff8a3c"],b:["brains","#43e0ff"],k:["hustle","#ffc62e"]};
const WHO={ennis:"Ennis",coral:"Coral",essence:"Esse",eden:"Eden",sahab:"Sahab",morpheus:"Morpheus",blip:"Blip",chair:"The Chair"};
const COLOR={ennis:"#F5C518",coral:"#ff5a4d",essence:"#5fd35f",eden:"#5aaaf0",sahab:"#fff2dc",morpheus:"#43e0ff",blip:"#ff7ac0",chair:"#e9dcc0"};
/* Dot's close ups, for talking. Everybody has several, so a conversation isn't one frozen face. */
const FACE={
 ennis:["ennis-extra-medium-close-02","ennis-extra-medium-close-04","ennis-off-camera-dialogue-01","ennis-expressions-05","ennis-extra-medium-close-06","ennis-off-camera-dialogue-03","ennis-expressions-06"],
 coral:["coral-dialogue-02","coral-dialogue-extended-04","coral-dialogue-extended-02","coral-expressions-04","coral-dialogue-extended-06","coral-dialogue-extended-01","coral-dialogue-extended-05"],
 essence:["essence-narrative-portraits-02","essence-narrative-portraits-04","essence-dialogue-off-camera-02","essence-narrative-portraits-06","essence-dialogue-off-camera-04","essence-narrative-portraits-05"],
 eden:["eden-dialogue-off-camera-02","eden-narrative-portraits-04","eden-expressions-04","eden-narrative-portraits-02","eden-expressions-03","eden-narrative-portraits-06","eden-narrative-portraits-01"],
 sahab:["sahab-expressions-03","sahab-narrative-portraits-05","sahab-gaze-06","sahab-narrative-portraits-06","sahab-narrative-portraits-01"]};
/* which close ups look to the right already; the rest are turned to face the other person when they stand on the right */
const BG={ship:["worlds/story/cast/bg-fwd.webp","worlds/rooms/deck.jpg","worlds/story/cast/bg-side.webp","worlds/rooms/quarters.jpg","worlds/story/cast/bg-over.webp","worlds/rooms/chamber.jpg","worlds/story/cast/bg-rev.webp","worlds/rooms/vault.jpg"],
  home:["worlds/rooms/quarters.jpg","worlds/story/cast/bg-library.webp"]};

/* Every room of the ship is drawn from three sides. When two people talk in one, the camera goes back and forth: the one on the left has the side view
   behind them, the one on the right the view back to the door. Anything else is seen from the front. */
const ANGLE=(src,n)=>{const m=/^worlds\/rooms\/(deck|vault|quarters|chamber)(?:-side|-back)?\.\w+$/.exec(src||"");return m?"worlds/rooms/"+m[1]+["-side.webp","-back.webp",".jpg"][n]:null};
/* the mood on Blip's screen */
const BLIP=(text,mood,tense)=>mood==="shock"||/!/.test(text)?tense&&mood==="shock"?"scared":"shouting":/SORRY|SECRET|MISS|HUNGRY|ALONE|USED TO|RAN\b|DIDN'T/.test(text)?"sorry":/SLEEP|TIRED|NAP|BED\b/.test(text)?"sleepy":tense||mood==="worry"?"scared":/ I |^I |MY |MADE|KNOW/.test(text)?"proud":"happy";
/* The people in the gray coats, when a line says that one is standing there. Never from the front: nobody has seen a face yet. */
const COAT=t=>/dryer|hook|we wore|They fit|and they fit|front door/i.test(t)||!/gray coat/i.test(t)?null:/two gray coats|coats are parked|Eight gray coats/i.test(t)?["hat-back","umbrella-back"]:/walks away|whistl|phone/i.test(t)?["umbrella-side"]:/writing|clipboard|notebook|desk/i.test(t)?["newspaper-side"]:/closet|doesn't want/i.test(t)?["rebel-side"]:["hat-back"];

/* ---------- the season ---------- */
const DB=()=>window.GN_SAVE||{get:(k,f)=>A.store.get(k,f),set:(k,v)=>A.store.set(k,v),del:k=>A.store.del(k)};
const fresh=()=>({n:1,year:1,trust:0,log:{},seen:{},ch:"home",path:[],eyes:0,favors:0,items:[]});
const season=()=>Object.assign(fresh(),DB().get("saga",{}));
const keep=s=>DB().set("saga",s);
const change=f=>{const s=season();f(s);s.eyes=Math.max(0,Math.min(12,s.eyes));s.favors=Math.max(0,s.favors);keep(s);return s};
/* One thing at a time, or everything: see the top. The camera, the heartbeat and the frights are quieter in the calm story too (feel.js). */
const calm=()=>season().pace!=="full";
const plain=n=>PL.of((n-1)%EP.L.length+1,road()),goal=n=>plain(n)[0],tonight=()=>"Tonight: "+goal(G().n);
/* the reality this night happens in. The calm story stays in this one */
const chan=()=>{const id=calm()?"home":season().ch;return Object.assign({id:BR.CH[id]?id:"home"},BR.CH[id]||BR.CH.home)};
/* Episodes 54 to 57 are different on each of the three roads (saga-road.js); the road is picked at the end of 53. */
const road=()=>RD.PATH[season().road]?season().road:"pull";
const epOf=n=>{n=(n-1)%EP.L.length+1;return n>53&&n<58?RD.PATH[road()][n-54]:EP.L[n-1]};
const part=n=>Math.min(4,Math.floor((n-1)/13));
const where=n=>"Season "+(part(n)+1)+", episode "+(n-part(n)*13);
/* What the story has shown for the first time: new games, mini games and bosses. It has a drawer of its own, so starting the season over doesn't lock them again.
   Anything with story:true stays hidden everywhere until found(its id). */
const found=id=>{const f=DB().get("found",{});return !!(f["*"]||f[id])};
const find=id=>{const f=DB().get("found",{});if(!f[id]){f[id]=season().n;DB().set("found",f);if(A&&A.found)A.found(id)}};
const opened=id=>!!(A&&A.GAMES[id])&&(!A.GAMES[id].story||found(id));
const NEW=(n,kind)=>RD.NEW.filter(x=>x[0]===n&&(!kind||x[1]===kind)&&(!x[9]||x[9]===road()));
/* takes turns through a list, over the whole season */
function turn(key,list){
  const s=season(),was=s.seen[key]||[];let free=list.map((_,i)=>i).filter(i=>!was.includes(i));if(!free.length)free=list.map((_,i)=>i).filter(i=>list.length<2||i!==was[was.length-1]);
  const i=A.shuffle(free)[0];s.seen[key]=(free.length===list.length||was.length>=list.length?[]:was).concat(i);keep(s);return i;
}
const one=(key,list)=>list[turn(key,list)];

/* ---------- tonight ---------- */
const T=()=>A&&A.H&&A.H.tour||null;
const G=()=>T()&&T().saga||null;
const on=()=>!!(T()&&T().season&&!T().done&&G());
const ep=()=>epOf(G().n);
function open(){const t=T();if(!t)return null;if(!t.saga)t.saga={n:season().n,did:{},picks:[],tr:{h:0,n:0,b:0,k:0},trust:0,wheel:0,out:{},sec:{},ans:{},stop:-1,mid:0,brk:0,step:0};return t.saga}
const save=()=>{A.saveHost();A.broadcast()};
/* Each part of the night happens once, also when the page was reloaded in the middle of it. */
async function once(key,f){const g=G();if(!g||g.did[key])return;KP("part",g,key);await f();if(G()===g){g.did[key]=1;A.saveHost()}}
/* keep.js writes the night down, for the graphic novel and the cartoon the family can make of it */
const KP=(f,...a)=>{if(window.GN_KEEP)try{GN_KEEP[f](...a)}catch(e){console.warn(e)}};
const crew=()=>A.people();
const list=a=>a.length<3?a.join(" and "):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const lead=()=>{const t=G().tr;return Object.keys(t).sort((a,b)=>t[b]-t[a])[0]};
const fav=()=>season().trust+G().trust;
/* Is Blip part of the family yet? It is from the second season on, or as soon as it trusts them. */
const aboard=()=>G().n>13||fav()>=5;

/* ---------- lines that are spoken ----------
   Every line has an id made from who says it and what it says. When voice/cast/list.js names that id, the family's own voice is played;
   until then it is read as a caption. tools/saga-lines.js writes the script for recording. */
const lineId=(who,text)=>{let h=2166136261;const s=who+"|"+text;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return who+"-"+h.toString(36)};
const spoken=id=>{const v=window.GN_SAGA_VOICES;return v&&v[id]?"voice/cast/"+id+".mp3":null};
const readMs=s=>{const n=String(s).split(/\s+/).length;return calm()?Math.max(4000,2200+n*430):Math.max(1900,900+n*290)};
/* Big musical moments come from the ship's own score, everything else from saga-stage.js. */
const cue=(name,s)=>{const S=window.GN_SCORE,n={hit:"",reward:"good",danger:"danger",transition:"course",lose:"bad"}[name];if(!A.FX.isOn())return;if(n!=null)return n&&ST.play(n);if(ST.has&&ST.has(name))return ST.play(name);if(S&&S.has("story")&&["intro","win","reveal"].includes(name)){S.cue("story",name,s||3);if(name==="intro")ST.play("title")}};
/* The story has songs of its own (score.js: story, static, credits, victory). A scene holds one while it is on, low, under the voices; when the last scene is over
   the game's song comes back. Something quieter and stranger plays in the Chair's room. app.js multiplies the volume by hush().
   Two pieces of music never play over each other: when a recorded feeling (saga-beds.js) plays, the song steps out of the room until it's done. */
let quietTo=1,hushT=0,song="story";const hush=()=>quietTo;
const tune=(id,v)=>{const S=window.GN_SCORE;clearTimeout(hushT);quietTo=v;if(S&&S.hold)S.hold(id);if(S&&S.volume)S.volume(v)};
function setHush(v,tone,feel){
  if(v<1){tune(song,tone&&ST.bedFor&&ST.bedFor(tone,feel)?0:v);
    /* the breath before a big line is silent; in the Chair's room nothing else brings the song back */
    if(!v&&song==="static")hushT=setTimeout(()=>tune(song,.3),1400);return}
  /* another scene may follow right away, and the last chord has to ring out before a game in another key comes back */
  clearTimeout(hushT);hushT=setTimeout(()=>tune(null,1),1300)}

/* ---------- a scene ----------
   shots: {k:"say",who,text} somebody talks · {k:"cap",text,eyebrow} the story is told · {k:"title",eyebrow,title,sub} a card.
   Skip and next work from the TV and from every phone. */
let stage=null;const FILM=window.GN_FILM;
/* Skip on the TV: with more people in the room, they are asked first (go.js) */
const leave=end=>window.GN_GO?GN_GO.skip(end):end();
const mini=()=>!!(window.GN_MINI&&GN_MINI.playing&&GN_MINI.playing());
const busy=()=>!!stage||!!sheet||mini();
/* what is behind the people: a room of the ship, a game's world, a place in time, or the Chair's room */
function backdrop(far,o){
  let spot=null;
  if(o.room){const r=mk("div","saga-room"+(o.room==="council"?" council":o.empty?" empty":""));r.append(mk("i"));far.append(r)}
  else if(o.place&&(spot=ST.place(o.place)))far.append(spot);
  else if(o.game&&window.GN_WORLD&&GN_WORLD.has(o.game)){const w=mk("div","saga-world");w.innerHTML=GN_WORLD.art(o.game);far.append(w)}
  else{const im=mk("img","saga-bg");im.alt="";im.src=o.bg||one("bg",BG.ship);far.append(im)}
}
function draw(o){
  const c=chan(),b=mk("div","saga-scene"+(o.c?" "+o.c:"")),far=mk("div","film-cam");b.setAttribute("role","region");b.setAttribute("aria-label","The story");if(c.id!=="home"&&!o.room)b.dataset.chan=c.id;
  backdrop(far,o);if(o.room==="chair")b.classList.add("dark");
  b.append(far);if(o.recap)b.append(mk("div","saga-dash"),mk("p","saga-bug","Last time"));b.append(mk("div","saga-shade"),mk("div","saga-set"));FILM.dress(b);b.append(mk("div","film-black"),mk("div","saga-box"),mk("p","cine-skip","Next: Enter. Skip: Esc, or use your phone"));
  if(c.id!=="home"&&!o.room&&!o.place)b.append(mk("p","saga-chan",c.n+" · "+c.name));
  b.querySelector(".saga-box").setAttribute("aria-live","polite");
  document.body.append(b);ST.paint(b,o.fx||(o.room?"":c.id==="home"||o.place?"dust":c.id));ST.amb(o.room?"chair":o.amb||(c.id==="home"?null:c.id));song=o.room?"static":o.song||"story";setHush(o.room?.3:.45);return b;
}
function face(who,right,i,mood,near,text){
  const f=mk("div","saga-face"+(right?" r":"")+" "+who);
  if(who==="morpheus"){const o=mk("div","leg-orb saga-orb");o.append(mk("i"),mk("i"),mk("b"));f.append(o)}
  else if(who==="blip"){const s=mk("div","saga-blip"),im=mk("img");im.alt="";im.src="worlds/story/cast/blip-"+BLIP(text||"",mood,mood==="shock"||mood==="worry")+".webp";s.append(im,mk("i"));f.append(s)}
  else if(who==="chair"){const s=mk("div","saga-tv");s.append(mk("i"));f.append(s)}
  /* a close shot of somebody talking: Dot's faces with a real mouth */
  else if(near&&!mood&&SH.FACES&&SH.FACES[who]){const im=mk("img"),F=SH.FACES[who];im.alt="";im.src=SH.src(who==="sahab"?F.neutral:F.closed);f.append(im);f.classList.add("near")}
  else{const im=mk("img");im.alt="";im.src=mood&&SH.has(who)?SH.src(SH.pick(who,mood)):"worlds/story/cast/"+FACE[who][i%FACE[who].length]+".webp";f.append(im);if(i%3===2)f.classList.add("tight")}
  return f;
}
/* the words come in one after the other, a little ahead of reading speed */
function wordsIn(text){const p=mk("p");if(reduce||calm()){p.textContent=text;return p}String(text).split(" ").forEach((w,i)=>{const q=mk("span","saga-w",w);q.style.setProperty("--w",i);if(i)p.append(" ");p.append(q)});return p}
/* what the crew does about it: heart huddles up, nerve runs, brains works it out, hustle poses with the prize */
const ACT={h:["win","win","power","win"],n:["run","leap","run","surge"],b:["think","sleuth","point","think"],k:["point","power","hero","win"]};
let faceN=0,capN=0,starN=0;
/* somebody from the crew for the next shot; they take turns. {id, p}: the drawing, and the player when it isn't one of the family */
const castOf=p=>({id:A.AV.norm(p.av,p.name),p});
function star(){const l=crew().map(castOf);if(!l.length)["ennis","coral","essence","eden"].forEach(id=>l.push({id}));return l[starN++%l.length]}
function closeUp(who,mood,o){who=typeof who==="string"?{id:who}:who;o=Object.assign({tight:Math.random()<.4},o);
  if(SH.has(who.id))return SH.el(SH.pick(who.id,mood),o);
  const d=mk("div","saga-shot guest"+(o.right?" r":"")+(o.back?" behind":""));d.append(A.AV.el(who.id,{think:"think",look:"idle",worry:"think",shock:"shock",sure:"point",smile:"win"}[mood]||"idle","xl full",who.p?who.p.name:""));return d}
/* how a body moves for a drawing's mood, and for something that is said */
const BODY={think:"calm",look:"suspense",worry:"stress",shock:"surprise",sure:"calm",smile:"joy"};
const bodyOf=(text,tone)=>{const loud=/!/.test(text);return ["danger","dread"].includes(tone)?loud?"surprise":"suspense":tone==="cold"?loud?"frustration":"sadness":loud?tone==="gold"?"joy":"surprise":"calm"};
/* the family in a row, each of them feeling it: Dot's poses for the five, the usual drawing for guests */
const FEELING={h:"joy",n:"surprise",b:"awe",k:"comedy",win:"joy",lose:"sadness",think:"awe",worry:"stress",smile:"joy",look:"awe",shock:"surprise",sure:"joy"};
function rowOf(set,ppl,feel,pose){ppl.slice(0,6).forEach((p,k)=>{const id=A.AV.norm(p.av,p.name),fits=feel&&SH.act&&SH.has(id),w=mk("div","saga-stand"+(fits?" feels":""));w.style.setProperty("--i",k);
  w.append(fits?SH.act(id,feel,{i:k,still:FE.still,loop:true}):A.AV.el(id,pose(k),"xl full",p.name));if(fits){w.firstChild.style.scale=A.AV.tall(id);w.firstChild.style.transformOrigin="50% 100%"}set.append(w)});set.style.setProperty("--n",Math.min(6,ppl.length))}
function scene(shots,o){
  o=o||{};shots=shots.filter(Boolean);if(!shots.length||!A.H)return Promise.resolve();shut();const slow=calm();FE.soft(slow);
  if(!o.room&&!o.recap&&G()&&!G().did.scare){const l=FE.scare(shots);if(l){shots=l;G().did.scare=1}}
  if(SH.ready)shots.forEach(s=>{if(s.who2||s.row||s.k==="scare")SH.ready(crew().map(p=>A.AV.norm(p.av,p.name)),s.k==="scare"?"surprise":s.feel||FEELING[s.mood])});
  if(REC())REC().keep();o=Object.assign({bg:one("bg",BG.ship)},o);if(!o.recap)KP("scene",G(),shots,o);else if(A.FX.isOn())shots.forEach(s=>(s.say||[]).forEach(x=>{const u=spoken(lineId("recap",x));if(u)fetch(u).catch(()=>{})}));
  return new Promise(done=>{
    const box=draw(o),set=box.querySelector(".saga-set"),words=box.querySelector(".saga-box"),fx0=o.fx||(o.room?"":chan().id==="home"||o.place?"dust":chan().id);
    let i=-1,t=0,up=0,off=null,voice=null,over=false;const sides={},met={};let nextSide=0;
    /* who is talking, and the first time in a night also what they are */
    const whoIs=(w,name)=>{const b=mk("b","",name),g=G(),r=slow&&g&&PL.role(w,part(g.n));if(r&&(!(g.met||(g.met={}))[w]||met[w])){g.met[w]=met[w]=1;b.append(mk("small","",", "+r))}return b};const h=A.H;
    /* the camera, and the music under it. One time in a scene the picture goes black and quiet right before the big moment. */
    const L={far:box.querySelector(".film-cam"),near:set,words},big=slow?-1:shots.findIndex(FILM.beat);let held=false,waiting=false,lastWho="",lastTone=big>0&&["danger","dread"].includes(FILM.toneOf(shots[big],o))?"cold":"night",takes=0,loudN=0,twos=0,chat=new Set(shots.filter(s=>s.k==="say").map(s=>s.who)).size>1;   // something bad is coming, and it shows
    if(chat)[0,1].forEach(n=>{const u=ANGLE(o.bg,n);if(u)new Image().src=u});
    const quiet=()=>{clearTimeout(t);clearTimeout(up);if(voice){voice.pause();voice=null}};
    const end=()=>{if(over)return;over=true;quiet();clearInterval(watch);document.removeEventListener("keydown",key,true);if(off)off();stage=null;box.classList.add("out");ST.amb(null);ST.under(null);setHush(1);setTimeout(()=>box.remove(),reduce?0:280);if(REC())REC().keep(1);done()};
    const next=()=>{
      if(over)return;quiet();
      if(waiting){waiting=false;held=true}
      else{if(++i>=shots.length)return end();
        /* the hit lands on the beat */
        if(i===big&&!held&&!reduce){waiting=true;box.classList.add("hold");ST.cutoff();setHush(0);t=setTimeout(next,1000*ST.toBeat(1,i?.66:.45));return}
        /* a fright: quiet, a little too long, and then somebody is right there */
        if(shots[i].k==="scare"&&!held){waiting=true;ST.cutoff();setHush(0);t=setTimeout(next,1000*ST.toBeat(1,.9));return}}
      const s=shots[i];let ms=s.ms||0;const tone=lastTone=FILM.toneOf(s,o)||lastTone,landed=held&&i===big,boo=s.k==="scare",at=shots.length<2?.6:i/(shots.length-1);
      box.classList.remove("hold");if(boo)held=false;let pup=null;
      /* a cut to somewhere else, in the middle of a scene */
      if(s.at){L.far.textContent="";backdrop(L.far,Object.assign({},s.at.game||s.at.room?{}:{bg:one("bg",BG.ship)},s.at))}if(o.recap)box.classList.toggle("dash",!!s.dash&&!slow);
      /* a recap has a narrator of its own: s.say is what they say, in one or more clips; the words on the screen can be others, and s.hold gives people time to read those */
      const told=(s.say||[]).map(x=>spoken(lineId("recap",x))).filter(Boolean),src=s.clip||told.shift()||spoken(lineId(s.k==="say"?s.who:"narrator",s.text||s.title));
      /* the strings climb with the scene; the ship's song steps back to let them */
      if(o.song&&!boo)setHush(src&&A.FX.isOn()?.3:landed||s.k==="title"?.8:.5);else if(!o.room&&s.k==="title"){ST.under(null);setHush(.7)}   // a title belongs to the story's own song
      else if(!o.room&&!boo){ST.under(tone,s.feel);ST.level(landed?1:.15+.7*at);setHush(landed||["win","reveal","intro"].includes(s.cue)?.7:.42-.2*at,tone,s.feel)}
      if(landed){ST.hit(tone);if(FE.mode==="full")FILM.shake(L,1.3)}else if(shots[i-1]&&shots[i-1].k==="scare")ST.back();
      words.textContent="";words.className="saga-box "+s.k;ST.paint(box,s.fx||s.act||fx0);
      if(boo){
        set.textContent="";const f=face(s.who,false,0,"shock",false,s.text);f.classList.add("tight","pop");set.append(f);pup=FE.alive(f,{act:"surprise"});
        words.style.setProperty("--c",COLOR[s.who]);words.append(mk("p","",s.text==="…"?"(stares)":s.text));ST.play("sting");ms=1700;
        /* and then everybody else, half a second later, out of their skin */
        const jump=crew().filter(p=>A.AV.norm(p.av,p.name)!==s.who).slice(0,4);
        if(jump.length&&SH.act){ms=2700;up=setTimeout(()=>{if(over||stage===null)return;set.textContent="";rowOf(set,jump,"surprise",()=>"shock")},950)}
      }else if(s.k==="say"){
        const sk=s.who+(s.alt?"2":"");if(sides[sk]==null)sides[sk]=nextSide++%2;const right=!!sides[sk],cat=s.text==="…",name=s.who==="chair"&&part(season().n)<1?"???":WHO[s.who]+(s.alt?", later":"");
        /* two people who have a picture together start their talk in it; after that the camera goes to one of them at a time */
        const nx=shots[i+1],duo=!o.room&&!twos&&!cat&&!s.mood&&!s.alt&&!["danger","dread","cold"].includes(tone)&&nx&&nx.k==="say"&&nx.who!==s.who&&SH.pair&&SH.pair(s.who,nx.who);
        if(duo){twos=1;set.textContent="";const e=SH.el(duo,{});e.classList.add("pair");set.append(e);pup=FE.alive(e,{act:bodyOf(s.text,tone)});lastWho=sk}
        else if(!(o.room&&s.who==="chair")){set.textContent="";
          /* nobody grins while something's wrong */
          const tense=["danger","dread","cold"].includes(tone);takes=lastWho===sk?takes+1:0;
          const near=takes%2===1||i===shots.length-1&&i>0&&!cat,f=face(s.who,right,faceN++,s.mood||(tense?(/!/.test(s.text)?"shock":"worry"):null),near,s.text);f._k=sk;f.style.setProperty("--n",Math.max(2,Math.min(12,s.text.split(" ").length)));if(!cat)f.classList.add("talk");
          /* the longer somebody holds the floor, the closer it gets; and the last line of a scene is always close */
          f.classList.toggle("tight",near&&!f.classList.contains("near"));if(s.alt)f.classList.add("later");set.append(f);
          pup=FE.alive(f,{act:s.feel&&FE.EMO[s.feel].act||bodyOf(s.text,tone),talk:cat?0:(readMs(s.text)-700)/1000});
          if(FE.mode==="full"&&lastWho&&lastWho!==sk&&/!/.test(s.text)&&loudN++%2===0)FILM.whip(L,right?1:-1);lastWho=sk}
        words.style.setProperty("--c",COLOR[s.who]);words.append(whoIs(s.who,name),wordsIn(cat?"(stares)":s.text));if(right)words.classList.add("r");
        if(!ms)ms=(cat?1700:readMs(s.text))+(s.who==="chair"?900:0);if(!src)ST.hum(s.who,s.text,right);
      }else{
        if(s.k==="title"){set.textContent="";const h2=mk("h2");(slow?[String(s.title)]:String(s.title).split(" ")).forEach((w,k)=>{if(k)h2.append(" ");const q=mk("span","saga-tw",w);q.style.setProperty("--w",k);h2.append(q)});words.append(mk("p","eyebrow",s.eyebrow||""),h2);if(s.sub)words.append(mk("p","saga-sub",s.sub));if(!ms)ms=s.sub?4600:3600;if(slow)ms=Math.max(ms,readMs([s.eyebrow,s.title,s.sub].join(" ")));if(s.cue)cue(s.cue,ms/1000);else ST.play("cap")}
        else{if(s.clear!==false||s.who2)set.textContent="";
          /* the camera goes to somebody's face: always when the shot asks for one, else on every other line that has nothing else to show */
          if(s.photo){const f=mk("div","saga-photo"),im=mk("img");im.alt="";im.src="worlds/story/photo.webp";f.append(im);set.append(f)}
          const coat=!s.who2&&!s.row&&!s.photo&&COAT(s.text);if(coat){const f=mk("div","saga-coats");coat.forEach(c=>{const im=mk("img");im.alt="";im.src="worlds/story/cast/coat-"+c+".webp";f.append(im)});set.append(f)}
          if(!s.who2&&!s.row&&!s.plain&&!o.room&&!set.firstChild){const m=s.feel&&!s.mood&&FE.EMO[s.feel].mood||s.mood||s.act&&!(s.full||capN%3===0)&&{h:"smile",n:"sure",b:"think",k:"smile"}[s.act];if(m||!s.act&&i&&capN%2){const e=closeUp(s.face||star(),m||"look",{right:capN%4>1});set.append(e);pup=FE.alive(e,{act:s.feel?FE.EMO[s.feel].act:BODY[m]||"calm"})}capN++}
          if(s.eyebrow)words.append(mk("p","eyebrow",s.eyebrow));words.append(wordsIn(s.text));if(s.note)words.append(mk("p","saga-plain",s.note));if(!ms)ms=readMs(s.text+(s.note?" "+s.note:""))+500;if(s.cue)cue(s.cue,ms/1000);else if(s.act)ST.play(s.act);else if(s.feel&&FE.EMO[s.feel].cue)ST.play(FE.EMO[s.feel].cue);else ST.play("cap")}
        const cast=!s.photo&&(s.who2||(s.act||s.row)&&!set.querySelector(".saga-shot")&&crew().slice(0,4)),feel=s.feel||FEELING[s.mood]||FEELING[s.act];
        if(cast)rowOf(set,cast,feel,k=>s.act?ACT[s.act][k%4]:s.mood||["point","win","talk","think"][k%4]);
      }
      words.classList.toggle("long",String(s.text||"").length>210);if(landed||s.k==="title"&&["danger","tear"].includes(s.cue))words.classList.add("slam");
      if(landed&&s.k==="title")ms+=500;
      const room=L.far.querySelector("img.saga-bg"),from=room&&ANGLE(room.getAttribute("src"),chat&&s.k==="say"&&!set.querySelector(".pair")?sides[s.who+(s.alt?"2":"")]:2);if(from&&room.getAttribute("src")!==from)room.src=from;
      FILM.light(box,tone,!!set.querySelector(".r"));if(!FE.still)FILM.move(L,slow?"creep":FILM.moveOf(s,{room:o.room,first:!i,last:i===shots.length-1}),ms);
      if(i+1===big&&!o.room&&ms>1500)up=setTimeout(()=>ST.riser(1.3),ms-1350);
      if(src&&A.FX.isOn()){const t0=Date.now(),tell=url=>{const v=voice=new Audio(url);v.onended=()=>{if(v!==voice)return;if(told.length)return tell(told.shift());clearTimeout(t);t=setTimeout(next,Math.max(o.recap?700:slow?1100:350,s.hold?t0+ms-Date.now():0))};v.onerror=()=>{};v.play().then(()=>{if(v===voice){clearTimeout(t);t=setTimeout(next,20000)}}).catch(()=>{})};tell(src)}
      t=setTimeout(next,ms);
    };
    const key=e=>{if(e.key==="Enter"||e.key===" "||e.key==="ArrowRight"){e.preventDefault();e.stopPropagation();next()}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!e.repeat)leave(end)}};
    document.addEventListener("keydown",key,true);box.addEventListener("click",next);
    if(window.GN_GO)off=GN_GO.add({opts:shots.length>1?[{label:"Next",run:next},{label:o.recap?"Skip the recap":"Skip scene",run:end}]:[{label:"Skip scene",run:end}]});
    const watch=setInterval(()=>{if(A.H!==h||!T())end()},500);
    stage={end};next();
  });
}
const say=l=>l.map(([who,text,alt])=>({k:"say",who,text,alt}));
const talk=key=>say(one("t:"+key,TK[key]));

/* ---------- a chapter ----------
   A night that is written in saga-book.js is told as a graphic novel: saga-novel.js shows its pages and one narrator reads them, the family's lines too.
   A line somebody of the family has recorded with their own voice is played instead of the narrator's. The last page stays on the TV under a decision. */
const chapter=()=>calm()&&NV&&BK&&window.GN_KEEP_COMIC&&G()?BK.of(G().n):null;
const shut=()=>{if(NV&&NV.is()){NV.close();ST.under(null);setHush(1)}};
const told=p=>p.q&&spoken(lineId(p.w,p.q))||spoken(lineId("read",p.say||p.t||""));
function novel(pages){
  if(!pages||!pages.length||!A.H)return Promise.resolve();if(REC())REC().keep();
  pages.flat(2).forEach(p=>{const u=told(p);if(u&&A.FX.isOn())fetch(u).catch(()=>{});if(!p.stop)KP("scene",G(),[p.q?{k:"say",who:p.w,text:p.q,mood:p.m}:{k:"cap",text:p.t,eyebrow:p.eyebrow,cue:p.cue}],{bg:p.art||p.bg})});
  return new Promise(done=>{
    const h=A.H;let off=null,over=false;const fin=()=>{if(over)return;over=true;clearInterval(watch);document.removeEventListener("keydown",key,true);if(off)off();stage=null;if(REC())REC().keep(1);done()};
    const next=()=>NV.skip(),end=()=>{NV.skip(true);fin()};
    const key=e=>{if(e.key==="Enter"||e.key===" "||e.key==="ArrowRight"){e.preventDefault();e.stopPropagation();next()}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!e.repeat)leave(end)}};document.addEventListener("keydown",key,true);
    if(window.GN_GO)off=GN_GO.add({opts:[{label:"Next",run:next},{label:"Skip ahead",run:end}]});
    const watch=setInterval(()=>{if(A.H!==h||!T()){shut();fin()}},500);stage={end,next};song="story";
    NV.read(pages,{title:ep().t,cast:crew().slice(0,8).map(p=>[p.name,A.AV.norm(p.av,p.name)]),on:()=>A.FX.isOn(),voice:told,ms:t=>readMs(t)+300,gap:p=>p.q||p.beat?1100:850,
      tone:(p,i,n)=>{ST.under(p.tone||"night");ST.level(.12+.3*i/n);setHush(.3,p.tone||"night")},cue:p=>p.cue?cue(p.cue,4):ST.play("cap")}).then(fin,e=>{console.error("novel",e);shut();fin()});
  });
}
/* a decision of the chapter: the narrator asks it, and the page after it depends on the answer. Some are the family's, some are one person's alone, and
   the second one splits the story: the last break of the night is another one for each answer (g.fork) */
async function turning(i,id){
  const g=G(),b=chapter(),f=i>1?b.fork[g.fork||0]:null,x=f?f:{ask:b.ask[i],who:b.who[i],a:b.a[i]},q=ep().q[i],l=x.opts?[[x.opts[0],"",x.opts[1]],[x.opts[2],"",x.opts[3]]]:answers(q);
  const r=await ask({id,q:x.ask,solo:x.who,way:x.who?"one":howTo(i,true),novel:1,opts:l.map(x=>({label:x[0],sub:""})),secs:24,size:"big",say:true});if(!r||!G())return null;
  const a=l[r.pick],pages=x.a[r.pick];count(f&&f.opts?x.ask:q[0],a[0],a[2],r,true);g.picks[g.picks.length-1].t=a[1]||pages.flat(2).map(p=>p.t).filter(Boolean).pop();leadsTo(i,r,a,!!(f&&f.opts));if(i===1)g.fork=r.pick;await novel(pages);return r;
}
/* a line of the chapter that needs no picture of its own is only its words; one that has a picture says so. x: what it looks like otherwise */
const drawn=(l,x)=>Object.assign({},x,typeof l==="string"?{t:l}:Object.assign({who:null},l));
/* the page that says how a stop went */
const wentPage=(x,i,n,text,who)=>[[[{stop:{game:x.game,name:A.GAMES[x.game].name,place:(TK.PLACE[x.game]||[""])[0],i0:i,n,won:x.won!==false},hold:1500,u:1.2,cue:x.won!==false?"reward":"lose"},drawn(text||"",{bg:"worlds/story/cast/bg-over.webp",who,tone:x.won!==false?"gold":"cold",u:1.7})]]];

/* ---------- a decision ----------
   o: {id,q,opts:[{label,sub}],secs,size:"big"|"strip",say:true lets phones add a voice, fair:true ignores the rule of the reality we're in,
       way: who decides. "vote" everybody, in the open · "one" one person, in the open (solo: who; else whoever hasn't for the longest time) · "secret" one person, and only
       their phone knows: the others guess who it is · "ballot" everybody, and nobody sees who picked what. What is hidden never leaves the TV: see pub and credits}.
   Resolves to {pick,votes,by}. by: "" the votes, "wheel" a tie, "static" nobody picked or (Channel One) not everybody agreed, "tv", "rule" the reality's own way. */
let sheet=null,askN=0;
/* a phone can see that it is the one, and no other phone can read who is */
const markOf=(id,pid)=>{let h=5381;const s=id+"|"+pid+"|"+id;for(let i=0;i<s.length;i++)h=Math.imul(h,33)^s.charCodeAt(i);return (h>>>0).toString(36)};
/* whose turn it is to decide alone: whoever did it the longest time ago, over the whole season */
const keyOf=p=>A.whoKey?A.whoKey(p.av,p.name):p.name;
function myTurn(l){const led=season().led||{};return A.shuffle(l).sort((a,b)=>(led[keyOf(a)]||0)-(led[keyOf(b)]||0))[0]}
const ledBy=p=>change(s=>{s.led=s.led||{};s.led[keyOf(p)]=Math.max(0,...Object.values(s.led))+1});
function ask(o){
  const g=G();if(!g||sheet)return Promise.resolve(null);if(REC())REC().keep();const book=o.novel&&NV&&NV.is();if(!book&&o.size!=="strip")shut();
  return new Promise(done=>{
    const c=chan(),strip=o.size==="strip",rule=strip||o.fair||crew().length<2&&c.id!=="loud"?"":c.id,slow=calm(),secs=Math.round(o.secs*(rule==="loud"?.5:slow?1.75:1)),say1=rule&&c.rule&&!["paper","rerun","other"].includes(rule)?c.name+": "+c.rule:"";
    const id=g.n+"."+o.id,h=A.H,ppl=crew(),end=Date.now()+secs*1000;
    /* the picture is somebody making up their mind: whoever has the wheel first, then the others in turn, now and then two of them, now and then the cat */
    const film=!strip&&!book&&!o.opts.some(x=>x.game);
    /* solo: one person decides alone. When they aren't playing tonight, whoever has the wheel does it for them */
    const way=strip||rule&&rule!=="home"?"":o.solo?"one":["secret","ballot"].includes(o.way)?ppl.length>2?o.way:"":o.way==="one"&&ppl.length>1?"one":"",hid=way==="secret"||way==="ballot",lone=!!o.solo||way==="one"||way==="secret";
    const wheel=ppl.length?o.solo&&ppl.find(p=>A.AV.norm(p.av,p.name)===o.solo)||(lone?myTurn(ppl):ppl[g.wheel%ppl.length]):null,sole=(rule==="hours"||lone)&&wheel,guess={};if(lone&&wheel)ledBy(wheel);
    const box=mk("div","saga-ask "+(strip?"strip":"big"+(film?" film":book?" novel":""))+" n"+o.opts.length+(o.opts.some(x=>x.game)?" worlds":"")+(o.c?" "+o.c:""));box.setAttribute("role","group");box.setAttribute("aria-label",o.q);if(c.id!=="home"&&!strip)box.dataset.chan=c.id;
    if(book){NV.ask(true);song="story";const u=A.FX.isOn()&&spoken(lineId("read",o.q));setHush(u?.3:.6);if(u)NV.tell(u,()=>{if(sheet)setHush(.6)})}
    else if(!strip){const im=o.place&&ST.place(o.place)||mk("img","saga-bg");if(im.tagName==="IMG"){im.alt="";im.src=o.opts.some(x=>x.game)?"worlds/story/choice-destination.webp":one("bg",BG.ship)}box.append(im,mk("div","saga-shade"));ST.amb(o.amb||(c.id==="home"?null:c.id));
      /* choosing where to go next has a song of its own */
      song=o.c==="chair"?"static":film?"story":"decision";setHush(song==="static"?.3:.7)}
    let shot=null,who=null;const pic=film?mk("div","saga-pic"):null,feel=strip||slow&&!o.weighs?"calm":rule==="hours"?"stress":FE.of(o),emo=FE.EMO[feel],mood=o.mood||(o.c==="split"?"worry":emo.mood);let pup=null;
    if(film){who=Math.random()<.14?{id:"sahab"}:wheel&&!hid&&askN%2===0?castOf(wheel):star();const right=askN++%2>0;
      if(ppl.length>1&&who.id!=="sahab"&&Math.random()<.3){const b=ppl.map(castOf).find(x=>x.id!==who.id);if(b)pic.append(closeUp(b,"look",{right:!right,back:true,tight:false}))}
      /* not in a hard one, where one face says more: two of them who have a picture together make up their minds side by side */
      const near=!hid&&!FE.tense(feel)&&!o.mood&&o.c!=="split"&&SH.pair&&Math.random()<(who.id==="sahab"?.7:.45)&&A.shuffle(ppl.map(castOf)).map(x=>SH.pair(who.id,x.id)).find(Boolean);
      if(near){pic.textContent="";shot=SH.el(near,{right});shot.classList.add("pair")}else shot=closeUp(who,mood,{right});pic.append(shot,mk("div","saga-light"));box.append(pic);pup=FE.alive(shot,{act:emo.act})}
    const words=mk("div","saga-qa");if(o.eyebrow)words.append(mk("p","eyebrow",o.eyebrow));const boss=o.solo&&sole&&wheel.name+" decides"+(A.AV.norm(wheel.av,wheel.name)===o.solo?".":" for "+WHO[o.solo]+".");/* the narrator says why, the screen says who */
    words.append(mk("h2",boss&&book?"saga-one":"",boss&&book?boss:o.q));
    const how=way==="secret"?"Secret choice. One of you is deciding, and only that phone knows. Keep a straight face.":way==="ballot"?"Secret ballot. Pick on your phone. Nobody will ever see who picked what.":way==="one"&&!book&&wheel?wheel.name+" decides this one. Everybody else can only shout.":say1&&!boss?sole?c.name+": "+wheel.name+" decides. Everybody else can only shout.":say1:"";
    if(how)words.append(mk("p","saga-rule"+(hid?" hush":""),how));if(hid)box.classList.add("hid");
    const row=mk("div","saga-opts"),bar=mk("i","saga-bar"),foot=mk("p","saga-foot","");
    const cards=o.opts.map((x,i)=>{const b=mk("button","saga-opt o"+i);b.type="button";b.style.setProperty("--i",i);
      if(x.game){const im=mk("img");im.alt="";im.src="tiles/"+x.game+".jpg";b.append(im)}
      const w=mk("span","saga-ol");w.append(mk("b","",x.label));if(x.sub)w.append(mk("small","",x.sub));b.append(w,mk("span","saga-votes"));b.onclick=()=>{if(!hid||!crew().length)finish(i,"tv")};row.append(b);return b});
    if(film){const band=mk("div","saga-band");band.append(mk("div","saga-time"),row,foot);box.append(words,band)}else{words.append(row,mk("div","saga-time"),foot);box.append(words)}
    box.querySelector(".saga-time").append(bar);const tone=o.c==="chair"?"dread":emo.tone,heart=film?FE.start(box,feel,ST):null;
    if(film){FILM.dress(box,pic);FILM.light(box,tone,shot.classList.contains("r"))}
    document.body.append(box);if(!strip&&!book){ST.paint(box,o.fx||(c.id==="home"||o.place?"dust":c.id));if(film&&o.c!=="chair"){ST.under(tone,feel);ST.level(.1);setHush(.7,tone,feel);if(emo.cue)ST.play(emo.cue)}}
    let over=false,allAt=0,t=0,beat=0;const votes={},talking={};
    const off=window.GN_GO?GN_GO.add({opts:[]}):null;   // the phones show the question itself, so no other button
    const paint=()=>{
      /* how many phones are done is all that anybody may know */
      if(hid){const l=crew(),k=l.filter(p=>way==="secret"&&p.pid!==wheel.pid?guess[p.pid]!=null:votes[p.pid]!=null).length;foot.textContent=k<l.length?k+" of "+l.length+" phones are done.":"Everybody's done.";return}
      cards.forEach((b,i)=>{const v=b.querySelector(".saga-votes");v.textContent="";crew().filter(p=>votes[p.pid]===i).forEach(p=>v.append(A.AV.el(A.AV.norm(p.av,p.name),"idle","sm",p.name)))});
      const left=crew().filter(p=>votes[p.pid]==null);foot.textContent=lone&&sole&&crew().length?(votes[wheel.pid]==null?"Waiting on "+wheel.name+". The rest of you can say what you would do.":wheel.name+" has picked."):!crew().length?"Pick on the TV: tap one, or press "+(o.opts.length>2?"a number.":"1 or 2."):!left.length&&rule==="one"&&new Set(Object.values(votes)).size>1?"You don't agree yet. Talk somebody into it. You can change your pick.":left.length?(strip?"":"Pick on your phone. ")+(left.length<4?"Waiting on "+list(left.map(p=>p.name))+".":left.length+" to go.")+(wheel&&!strip&&!rule&&crew().length>1?" "+wheel.name+" has the wheel, and breaks a tie.":""):Object.keys(talking).length?"Somebody's talking…":"Everybody's in.";
    };
    const finish=(pick,by)=>{
      if(over)return;over=true;clearInterval(t);document.removeEventListener("keydown",key,true);
      const N=o.opts.length,n=o.opts.map((_,i)=>Object.values(votes).filter(v=>v===i).length),top=Math.max(...n),rand=l=>l[Math.random()*l.length|0];let why="";
      if(pick==null){
        const any=[...Array(N).keys()];
        if(!top){pick=rand(any);by="static"}
        else if(sole){pick=votes[wheel.pid];if(pick==null){pick=rand(any);by="static"}else{by="rule";why=hid?"Somebody decided.":wheel.name+" decided."}}
        else if(rule==="one"&&top<crew().length){pick=rand(any);by="static";why="You didn't agree. So the Static picked."}
        else{const want=rule==="flip"?Math.min(...any.map(i=>n[i]).filter(Boolean)):top,best=any.filter(i=>n[i]===want);
          if(rule==="flip"&&top<crew().length+1){by="rule";why="The fewest votes win here, as long as somebody picked it."}
          if(best.length>1){if(rule==="flip")pick=rand(best);else if(hid){pick=rand(best);why="It's a tie. So we flip a coin."}else{by="wheel";pick=wheel&&best.includes(votes[wheel.pid])?votes[wheel.pid]:rand(best)}}else pick=best[0]}}
      if((by==="wheel"||sole&&!lone)&&G())G().wheel++;
      cards.forEach((b,i)=>{b.disabled=true;b.classList.add(i===pick?"won":"lost")});foot.textContent=why||(by==="static"?"Nobody picked. The Static did.":by==="wheel"&&wheel?"It's a tie. "+wheel.name+" has the wheel.":"");
      /* the heart lets go, and whoever we were looking at finally breathes out */
      if(film){heart.release();ST.cutoff();FILM.light(box,by==="static"?"dread":"gold",shot.classList.contains("r"));if(FE.mode==="full")FILM.shake({far:null,near:pic},.7)}
      /* now and then, and always when it was tense, the answer comes from the whole family at once */
      const all4=film&&(!slow||o.weighs)&&SH.GROUP&&!ppl.map(castOf).some(x=>!SH.has(x.id))&&(heart.tense||by==="wheel"||askN%4===0);
      if(all4){const s2=SH.el(SH.GROUP[by==="static"?"gasp":by==="wheel"?"argue":heart.tense?(feel==="stress"?"hug":"laugh"):"laugh"]);s2.classList.add("cut","all");pic.querySelectorAll(".saga-shot").forEach(e=>e.remove());pic.prepend(s2);FE.alive(s2,{act:by==="static"?"surprise":heart.tense?"relief":"joy"})}
      else if(film&&SH.has(who.id)){const f2=SH.pick(who.id,by==="static"?"shock":heart.tense?"smile":"sure");
        if(pup&&!f2.endsWith("!")&&!shot.classList.contains("fill")&&!shot.classList.contains("pair"))pup.swap(SH.src(f2),f2).act(by==="static"?"surprise":heart.tense?"relief":"joy");
        else{const s2=closeUp(who,by==="static"?"shock":"sure",{right:shot.classList.contains("r"),tight:true});s2.classList.add("cut");shot.replaceWith(s2);FE.alive(s2,{act:by==="static"?"surprise":"calm"})}}
      if(book)NV.hush();ST.play(by==="static"?"nobody":by==="wheel"?"tie":"lock");sheet.closed=pick;save();
      setTimeout(()=>{sheet=null;if(off)off();box.classList.add("out");if(!strip&&!book){ST.amb(null);ST.under(null);setHush(1)}setTimeout(()=>box.remove(),reduce?0:280);save();
        const losers=lone||hid?[]:crew().filter(p=>votes[p.pid]!=null&&votes[p.pid]!==pick);if(G())losers.forEach(p=>{G().out[p.name]=(G().out[p.name]||0)+1});
        if(by==="static"&&!strip)change(s=>{s.eyes++});
        const res={pick,votes,feel,by:by||"",split:rule==="one"&&by==="static"&&losers.length>0,losers,key:id,way,boss:lone&&wheel?wheel.name:""};
        if(way==="secret"&&by!=="static"&&G()){const l=Object.entries(guess);(G().hush=G().hush||[]).push({a:o.opts[pick].label,who:wheel.name,right:crew().filter(p=>guess[p.pid]===wheel.pid).map(p=>p.name),of:l.length})}
        KP("pick",G(),o,res);done(res)},strip?900:why?2300:1500);
    };
    const key=e=>{const i="1234".indexOf(e.key);if(hid&&crew().length)return;if(i>=0&&i<o.opts.length&&!e.metaKey&&!e.ctrlKey){e.preventDefault();e.stopPropagation();finish(i,"tv")}};
    if(!strip)document.addEventListener("keydown",key,true);
    sheet={id,o,secs,strip,votes,feel:heart&&heart.tense&&FE.mode!=="still"?feel:undefined,pic:film&&shot&&!shot.classList.contains("guest")?shot.firstChild.getAttribute("src"):undefined,who:film&&SH.act?Object.fromEntries(ppl.map(p=>[p.pid,A.AV.norm(p.av,p.name)]).filter(x=>SH.has(x[1]))):undefined,mood:feel,talking,closed:null,boss:lone&&sole&&!hid?[wheel.pid,wheel.name]:undefined,hid:hid?way:"",mark:way==="secret"?markOf(id,wheel.pid):undefined,all:way==="secret"?ppl.map(p=>[p.pid,p.name]):undefined,rule:lone||hid?"":sole?wheel.name+" decides this one.":say1,
      guess(pid,who){if(over||way!=="secret"||pid===wheel.pid||pid===who||!ppl.some(p=>p.pid===who)||!crew().some(p=>p.pid===pid))return;const had=guess[pid];guess[pid]=who;if(had==null)A.FX.play("vote");paint();save()},
      vote(pid,i){if(way==="secret"&&pid!==wheel.pid)return;if(over||!(i>=0&&i<o.opts.length)||!crew().some(p=>p.pid===pid))return;const had=votes[pid];votes[pid]=i;if(had!==i){if(had==null)A.FX.play("vote");paint();save()}},
      paint};
    t=setInterval(()=>{
      if(A.H!==h||!T()){over=true;clearInterval(t);document.removeEventListener("keydown",key,true);sheet=null;if(off)off();if(heart)heart.release();ST.amb(null);ST.under(null);setHush(1);box.remove();if(book)shut();return done(null)}
      const now=Date.now(),ppl=crew(),all=way==="secret"?votes[wheel.pid]!=null&&ppl.every(p=>p.pid===wheel.pid||guess[p.pid]!=null):lone&&sole?votes[wheel.pid]!=null:ppl.length&&ppl.every(p=>votes[p.pid]!=null)&&(rule!=="one"||ppl.every(p=>votes[p.pid]===votes[ppl[0].pid])),speak=Object.values(talking).some(x=>now-x<8000);
      bar.style.transform="scaleX("+Math.max(0,(end-now)/(secs*1000))+")";
      if(film&&!over){const left=(end-now)/1000,x=1-left/secs;heart.at(x);ST.level(heart.tense?.2+.8*FE.level(feel,x):left<6?.7:.25)}
      if(!strip&&!all&&end-now<5200&&end-now>0&&now-beat>900){beat=now;if(!heart||!heart.tense)setTimeout(()=>{if(!over)ST.play("tick")},1000*ST.toBeat(1,.02));box.classList.add("last")}
      if(all&&!allAt){allAt=now;paint()}else if(!all)allAt=0;
      if(speak&&now<end+8000)return;
      if(now>=end||allAt&&now-allAt>(o.say?3200:1100))finish();
    },150);
    paint();save();ST.play(strip?"strip":"question");
  });
}
/* What a decision does to the night. tr: "h+" */
function count(q,a,tr,r,big){const g=G();if(!g||!r)return;const k=(tr||"")[0];if(g.tr[k]!=null)g.tr[k]+=big?2:1;if(tr&&tr[1]==="+")g.trust++;if(tr&&tr[1]==="-")g.trust--;
  if(big){g.picks.push({q,a,tr:k,by:r.by||"",no:r.losers.map(p=>p.name)});if(!(g.lead&&g.lead.own))g.lead={a,tr:k,by:byOf(r)}}A.saveHost()}
/* who did it, for "Because ... picked" */
const byOf=r=>r.by==="static"?"the Static":r.way==="secret"?"somebody":r.boss||"we";
/* one of the night's own three decisions: saga-leads.js knows where its answers lead. i: which one, b: the third one of a chapter's other way */
function leadsTo(i,r,a,b){const g=G(),x=r.pick<2&&LD&&LD.of((g.n-1)%EP.L.length+1,road(),i,r.pick,b);if(g)g.lead={a:a[0],tr:(a[2]||"h")[0],by:byOf(r),own:1,g:x?x.g:null,why:x?x.why:""}}
const howTo=(i,book)=>LD?LD.how((G().n-1)%EP.L.length+1,i,G().fork||0,book):"vote";
/* The room hears what it did, somebody has an opinion, and now and then the people who lost the vote get a word in. */
let rowN=0;
function after(text,tr,r,said){
  if(calm())return [text&&{k:"cap",eyebrow:said&&"We picked “"+said.replace(/[.]$/,"")+"”",text,act:(tr||"h")[0],row:true},...clips(r.key)];
  /* the feeling of it: somebody pays for it, or a weight comes off, or it's what their heart, nerve, brains or hustle does */
  const k=(tr||"h")[0],feel=(tr||"")[1]==="-"?"sadness":FE.tense(r.feel)?"relief":{h:"joy",n:"surprise",b:"awe",k:"comedy"}[k],s=[{k:"cap",text,act:k,feel,row:rowN++%2===0}];
  if(r.by==="static")s.unshift({k:"say",...pickNobody(r)});
  s.push(...say([one("react:"+k,TK.react[k])]));
  if(r.losers.length&&G().step++%2===0)s.push({k:"cap",clear:false,text:one("outv",TK.outvoted).replaceAll("{n}",r.losers[0].name)});
  return s.concat(clips(r.key));
}
const pickNobody=r=>{const [who,text]=r&&r.split?one("disagree",TK.disagree):one("nobody",TK.nobody);return {who,text}};
const clips=key=>REC()?REC().clips(key).slice(0,2).map(c=>({k:"cap",clear:false,eyebrow:c.name+" says",text:"“…”",clip:c.url,ms:7000,c:"voice"})):[];
/* A decision's answers: its own two, a wild one that fits any question, and in the Drawing one that nobody knows. Each: [button, what it does, trait] */
function answers(q){
  if(calm())return [[q[1],q[2],q[3]],[q[4],q[5],q[6]]];const w=MO.WILD[turn("wild",MO.WILD)],l=[[q[1],q[2],q[3]],[q[4],q[5],q[6]],w];
  if(chan().id==="paper"){const p=one("paper",MO.PAPER);l.push(["Something else",p[0],p[1],"Nobody knows what it is"])}return l;
}
async function decide(q,o,again){
  const own=again?-1:ep().q.indexOf(q),l=answers(q),r=await ask(Object.assign({q:q[0],way:own<0?"":howTo(own),opts:l.map(x=>({label:x[0],sub:x[3]||""})),secs:24,size:"big",say:true},o));if(!r)return null;
  const a=l[r.pick];count(q[0],a[0],a[2],r,true);if(G()){G().picks[G().picks.length-1].t=a[1];if(own>=0)leadsTo(own,r,a)}await scene(after(a[1],a[2],r,a[0]),o);
  /* the Rerun: once a night, that didn't happen */
  if(chan().id==="rerun"&&!again&&G()&&!G().did.rr){const b=await ask({id:o.id+"rr",q:"Run that back?",eyebrow:"The Rerun, once a night",fair:true,opts:[{label:"Run it back",sub:"It never happened"},{label:"Leave it",sub:"It's fine the way it was"}],secs:12,size:"big"});
    if(b&&b.pick===0&&G()){G().did.rr=1;G().picks.pop();await scene([{k:"title",eyebrow:"Same Tuesday",title:"Again",ms:2200,cue:"rewind",fx:"tunnel"}],o);return decide(q,Object.assign({},o,{id:o.id+"x"}),true)}}
  return Object.assign(r,{text:a[1]});
}
async function wrongTurn(o){
  const w=one("wrong",TK.WRONG),r=await ask({id:"wrong"+G().brk+"."+G().stop,q:w[0],opts:[{label:w[1]},{label:w[2]}],secs:18,size:"big",fair:true,feel:"suspense",eyebrow:"Think about it"});if(!r)return;
  if(r.pick!==w[3]){count(w[0],w[1+r.pick],"b",r,true);return scene([{k:"cap",text:w[5],cue:"reward"},...say([one("react:b",TK.react.b)])],o)}
  await scene([{k:"cap",text:w[4],cue:"danger",eyebrow:"Wrong turn"}],o);
  const back=await ask({id:"back"+G().brk+"."+G().stop,q:"Go back and try the other way?",feel:"suspense",fair:true,opts:[{label:"Go back",sub:"We were never here"},{label:"Live with it",sub:"It's a good story"}],secs:14,size:"big"});if(!back)return;
  if(back.pick===0){count(w[0],"went back","b",r,true);return scene([{k:"title",eyebrow:"Ten seconds earlier",title:"Take two",ms:2200,cue:"rewind",fx:"tunnel"},{k:"cap",text:w[5]}],o)}
  count(w[0],w[1+w[3]]+", and lived with it","n",r,true);G().scar=w[4];return scene(say([one("react:n",TK.react.n)]),o);
}

/* ---------- which game comes next ----------
   There is no vote on it. The decision that was just made picks the game: saga-leads.js has the games and the reason for every answer of the night's own
   decisions; anything else that was decided goes by what it took (FITS). On the night a new game first shows up, it is the one, at the last stop at the latest.
   Then the page says why: because of what they picked, where that takes us, what we play there, and what it's for tonight. At the first and the last stop, and the
   third of a long trip, the way in is locked (saga-locks.js): open it and there's a spare chance behind the door, or it jams and we go in somewhere else. */
const FITS={h:["pot","taboo","says","capcity","wave","spades","copycat","dnd","sort","rush","chairs","lawn"],n:["goods","lawn","runback","brawl","racer","buckets","floor","mafia","dnd","rush","heist"],b:["goods","think","page","glitch","rules","ladder","chess","escape","sort","chairs","court","rent"],k:["aintme","pot","capcity","agenda","front","flaugin","spades","uno","mafia","racer","court","heist","rent"]};
const LONG=["dnd","escape","spades","mafia"];
let gl;const has3d=()=>{if(gl==null)try{gl=!!document.createElement("canvas").getContext("webgl2")}catch(e){gl=false}return gl};
/* the game the last decision leads to, and the one it comes down to when the lock holds */
function doors(i){
  const t=T(),n=Math.max(2,A.phones().length),used=t.plan.slice(0,i),l=G().lead||{},k=l.tr||lead(),ours=l.g||[];
  const ok=x=>opened(x)&&TK.PLACE[x]&&A.GAMES[x].min<=n&&!used.includes(x)&&!(["buckets","runback","brawl","page","racer"].includes(x)&&!has3d())&&!(LONG.includes(x)&&used.some(u=>LONG.includes(u))&&t.n<7)&&!(i===0&&LONG.includes(x));
  const nw=NEW(G().n,"game").map(x=>x[2]).find(x=>A.GAMES[x]&&TK.PLACE[x]&&A.GAMES[x].min<=n&&!used.includes(x)),now=nw&&(i>=t.n-1||(ours.length?ours:FITS[k]).includes(nw));if(now)find(nw);
  const all=Object.keys(A.GAMES).filter(x=>x!==nw&&ok(x)),was=A.store.get("tour:seen",[]).slice(-8),by=(a,b)=>was.includes(a)-was.includes(b);
  const own=ours.filter(x=>all.includes(x)).sort(by),fit=A.shuffle(FITS[k].filter(x=>all.includes(x)&&!own.includes(x))).sort(by),rest=A.shuffle(all.filter(x=>!own.includes(x)&&!fit.includes(x))).sort(by);
  return [now&&nw,...own,...fit,...rest].filter(Boolean).slice(0,2);
}
const goLine=x=>LD&&LD.GO[x]||BK&&BK.GO[x]||"Next stop: "+TK.PLACE[x][0].replace(/^The /,"the ")+".";
const locked=(i,n)=>!!LK()&&crew().length>0&&(i===0||i===n-1||n>4&&i===2);
async function chooseWorld(i){
  const t=T(),g=G();
  /* every game comes out of a decision, also on a long trip, where not every break has one of its own */
  if(!g.lead){await decide(one("ship",EP.SHIP),{id:"way"+i,eyebrow:"On the way"});if(!G())return}
  const d=doors(i);if(!d.length)return;let game=d[0];
  const go=x=>{g.go=g.go||{};g.go[i]=x;g.lead=null;g.picks.push({q:i?"Stop "+(i+1):"First stop",a:TK.PLACE[x][0],tr:"",by:"",no:[],go:1});save()};
  const drive=(who,text,by,cost)=>{g.did.grab=1;go(game);if(cost)change(s=>{s.favors-=2});const p=TK.PLACE[game],t=[{k:"title",eyebrow:by,title:p[0],sub:A.GAMES[game].name+". "+p[2],cue:"danger"}];
    return cost?scene(text.map(x=>({k:"say",who,text:x})),{room:"chair"}).then(()=>scene(t,{game})):scene([{k:"say",who,text}].concat(t),{game})};
  /* a favor is a favor: whoever takes two of the Chair's offers gets a night where the Chair picks the way */
  if(season().favors>=2&&!g.did.grab&&i>0)return drive("chair",["Good evening. You owe me two favors. I'll take them both now.","I'm choosing where you go. It's all right. It's what I do."],"The Chair picked this one",true);
  /* Blip has its own ideas when nobody has been kind to it */
  if(fav()<=-4&&!g.did.grab&&i>0)return drive("blip","YOU TURNED ME AWAY. SO I AM DRIVING.","Blip took the wheel");
  const news=NEW(g.n,"game").find(x=>x[2]===game),book=()=>!!chapter()&&NV.is(),l=g.lead||{tr:lead()},mine=!!(l.g&&l.g.includes(game)),pick=x=>String(x).replace(/[.]$/,"");
  const because=l.a?"Because "+(l.by||"we")+" picked “"+pick(l.a)+"”":"Because of tonight",why=mine?l.why:LD?one("why:"+l.tr,LD.WHY[l.tr]):TK.PLACE[game][1],shut1=locked(i,t.n)&&LK().pick({i,n:t.n,tr:l.tr});
  /* first why, and then, when there is one, what's in the way: both where tonight happens */
  const spot=window.GN_SAGA_INTRO&&GN_SAGA_INTRO.PIC[g.n]||"worlds/rooms/deck.jpg";
  if(book())await novel([[[{t:why,eyebrow:because,bg:spot,who:[star().id,"sure"],tone:"wonder",cue:"turn"}].concat(shut1?{t:shut1.say,bg:spot,pic:{src:"worlds/story/door.svg",x:.5,y:.64,w:.42},tone:"cold",cue:"lock"}:[])]]);
  else await scene([{k:"cap",eyebrow:because,text:why,mood:"sure",cue:"course"},!calm()&&!news&&talk("pick")[0],shut1&&{k:"cap",eyebrow:"Locked",text:shut1.say,mood:"think",cue:"lock"}]);if(!G())return;
  let end=null;if(shut1){end=await LK().open(shut1);if(!G())return}
  const jam=end===false&&d[1]&&!news;if(jam)game=d[1];
  const crewed=window.GN_TOUR&&GN_TOUR.crewGame(game)&&!GN_TOUR.ownLives(game);if(end){g.spare={i,game};if(!crewed&&window.GN_TOUR)crew().forEach(p=>GN_TOUR.give(p.pid,2))}
  const p=TK.PLACE[game],name=A.GAMES[game].name,what=end?"It's open! "+(crewed?"And there was a spare chance behind the door.":"And there were 2 trip points behind it for everybody."):jam?"It won't open. So we go around, and come out somewhere else.":"";go(game);
  if(news)await scene([{k:"title",eyebrow:"Something new",title:news[3],sub:news[5],cue:"reveal"},!calm()&&{k:"say",who:news[4][0],text:news[4][1]}]);if(!G())return;
  const aim=plain(g.n);
  if(book()){
    await novel([(what?[[{t:what,bg:spot,crew:end?"laugh":"gasp",tone:end?"gold":"cold",cue:end?"reward":"lose"},{t:goLine(game),bg:"game:"+game,tone:"wonder",cue:"transition",u:1.5}]]:[[{t:goLine(game),bg:"game:"+game,tone:"wonder",cue:"transition",u:1.6},{t:aim[1],eyebrow:tonight(),bg:"space",pic:{src:"worlds/story/cast/ship-long.webp",x:.5,y:.6,w:.8},tone:"gold"}]])]);return shut()}
  await scene([what&&{k:"cap",eyebrow:end?"Unlocked":"Jammed",text:what,act:end?"k":null,mood:end?null:"worry",cue:end?"reward":"lose"},{k:"title",eyebrow:"We're going to play "+name,title:p[0],sub:p[1]+(calm()?"":" "+p[2]),ms:4200,cue:"transition"},calm()&&{k:"cap",eyebrow:tonight(),text:aim[1]}],{game});if(calm())return;
  await wayIn(i,game);
}
/* tourney.js asks this when it deals the first level of a stop: was there a spare chance behind the door? */
function spare(i,game){const g=on()&&G(),x=g&&g.spare;if(!x||x.i!==i||x.game!==game)return false;g.spare=null;return true}
/* before the credits: who it was. The ballots stay secret for good */
function unmask(){
  const l=G()&&G().hush||[];if(!l.length)return Promise.resolve();
  return scene(l.map(x=>({k:"title",eyebrow:"Somebody decided in secret tonight",title:"It was "+x.who+"!",sub:x.who+" picked “"+String(x.a).replace(/[.]$/,"")+"”. "+(x.right.length?list(x.right)+" guessed it.":x.of?"Nobody guessed it.":"And never said a word."),cue:"reveal",ms:5600})));
}
/* the level each new game opens with on its own night */
const FIRST={court:"morpheus",rush:"sunrise",chairs:"other"};
async function wayIn(i,game){
  const g=G(),n=Math.max(2,A.phones().length);if(!g)return;
  const all=(A.levelsOf?A.levelsOf(game):[]).filter(l=>!(l.min>n)),seen=A.store.get("lv:"+game,[]),up=A.GAMES[game].ladder&&A.ladder,l=up?up(game,all):A.shuffle(all).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id)),f=NEW(g.n).some(x=>x[2]===game)&&all.find(x=>x.id===FIRST[game]);if(f)l.splice(0,0,...l.splice(l.indexOf(f),1));
  const ways=["quiet","loud","odd"],lv=l.length>2?l.slice(0,3):[];
  const r=await ask({id:"in"+i,q:one("inq",["How do we go in?","What's the plan?","Which way in?","How do we want to do this?"]),eyebrow:A.GAMES[game].name+". Each way is a different level, and a different story after",secs:20,size:"big",say:true,opts:ways.map((w,k)=>({label:one("in:"+w,WY.SAY[w]),sub:(lv[k]?lv[k].name+". ":"")+WY.WAY[w].say}))});if(!r||!G())return;
  const w=ways[r.pick];g.way=g.way||{};g.way[i]={game,w,lv:lv[r.pick]?lv[r.pick].id:null};if(w==="loud")change(s=>{s.eyes++});
  g.tr[WY.WAY[w].tr]++;g.picks.push({q:"The way in",a:WY.WAY[w].n,tr:"",by:r.by,no:r.losers.map(x=>x.name),go:1});save();
}
/* tourney.js asks this before it deals the first level of a stop */
function mode(i,game){const g=on()&&G(),x=g&&g.way&&g.way[i];if(g&&calm())return {level:NEW(g.n).some(y=>y[2]===game)&&FIRST[game]||null,odd:false};return x&&x.game===game?{level:x.lv,odd:x.w==="odd"}:null}

/* ---------- what the way in leads to ----------
   Quiet: a side quest. Loud: the Chair calls. Odd: a jump through time, somebody from later, or an earlier night that can be changed.
   When they got out with no chances left, somebody is missing, and that comes first. */
const TURNS=["time","quest","deal","time","quest","redo"],LEADS={quiet:["quest"],loud:["deal"],odd:["time","redo","later","time"]};
async function extra(i,won,out){
  const g=G(),s=season();if(!g)return;const w=g.way&&g.way[i]&&g.way[i].w;
  if(out){g.noMini=true;return caught(i)}
  let k=w?LEADS[w][LEADS[w].length>1?turn("odd",LEADS[w]):0]:TURNS[(g.n-1+i)%TURNS.length];if(k==="redo"&&Object.keys(s.log).length<3)k="later";g.noMini=true;
  if(w)await scene([{k:"cap",eyebrow:"Because of "+WY.WAY[w].n.replace(/^T/,"t"),text:one("way:"+w+won,WY.WAY[w][won?"won":"lost"]),mood:won?"look":"worry"}]);if(!G())return;
  if(k==="quest")return quest(i);if(k==="deal")return deal(i);if(k==="redo")return redo(i);if(k==="later"){await later();if(!G())return}return timeTrip(i);
}
/* out of chances: tourney.js asks which way out. do: "more" three new chances, "play" a mini game for one, "on" leave */
async function out(o){
  const g=open();if(!g)return {do:"on"};await scene([{k:"cap",text:one("outo",WY.OUT.open),cue:"danger",mood:"worry"}],{game:o.game});
  const r=await ask({id:"out"+o.i+"."+Date.now()%1e5,q:one("outq",WY.OUT.q),eyebrow:"Out of chances",feel:"stress",secs:22,size:"big",fair:true,say:true,opts:WY.OUT.opts.map(x=>({label:x[0],sub:x[1]}))});
  if(!r||!G())return {do:"on"};g.picks.push({q:"Out of chances",a:WY.OUT.opts[r.pick][0],tr:"nkh"[r.pick],by:r.by,no:r.losers.map(p=>p.name)});
  if(r.pick===0)return {do:"play"};
  if(r.pick===1){change(s=>{s.favors++;s.eyes++});await scene([{k:"cap",text:one("outm",WY.OUT.more),cue:"stamp"}],{room:"chair"});return {do:"more"}}
  g.caught=o.i;await scene([{k:"cap",text:one("outl",WY.OUT.on),act:"n",full:1}],{game:o.game});return {do:"on"};
}
async function caught(i){
  const g=G(),x=one("caught",WY.CAUGHT),l=crew(),p=l.length?l[Math.random()*l.length|0]:null,n=p?p.name:"Eden",f=t=>t.replaceAll("{n}",n),who=p?castOf(p):{id:"eden"};g.caught=null;
  await scene([{k:"title",eyebrow:"Somebody's missing",title:"Where's "+n+"?",cue:"danger",ms:3000},{k:"cap",text:f(x[0]),mood:"worry",face:who}]);
  const r=await ask({id:"c"+i,q:f(x[1]),eyebrow:"The Static has "+n,feel:"stress",secs:24,size:"big",say:true,opts:x.slice(2).map(a=>({label:f(a[0])}))});if(!r||!G())return;
  const a=x[2+r.pick];count(f(x[1]),f(a[0]),a[2],r,true);await scene([{k:"cap",text:f(a[1]),mood:"smile",face:who,cue:"reward"},...after("",a[2],r).filter(z=>z.k==="say")]);
}
/* ---------- something shows up for the first time ----------
   Mini games and bosses from RD.NEW, at the last break of their night. Until one is built, mini games we already have stand in: one, or three in a row for a boss. */
async function emerge(){
  const g=G(),l=NEW(g.n).filter(x=>x[1]!=="game");if(!l.length)return false;
  for(const x of l){const [,kind,id,name,said,how,tag,won,lost]=x,boss=kind==="boss",o=boss?{fx:"tear"}:{};g.noMini=true;
    await scene([{k:"title",eyebrow:boss?"Boss battle":"Something new",title:name,cue:boss?"danger":"reveal",ms:3600},{k:"say",who:said[0],text:said[1]},{k:"cap",text:how,mood:"sure"}],o);if(!G())return true;
    find(id);let r=null;const M=window.GN_MINI,B=window.GN_BOSS;
    try{
      if(boss&&B&&B.has(id))r=await B.play({id,title:name,sub:how,road:{road:season().road,log:season().log}});
      else if(!boss&&M&&M.has&&M.has(id))r=await M.play({id,title:name,sub:how,from:"story"});
      else if(M&&M.play){let w=0,k=0;const N=boss?3:1;for(let q=0;q<N&&G()===g;q++){const y=await M.play({tag,title:name,sub:N>1?"Round "+(q+1)+" of 3. "+how:how,from:"story"});if(!y||y.skipped)break;k++;if(y.won)w++}r=k?{won:w*2>k}:null}
    }catch(e){console.error("emerge",id,e)}
    if(!G())return true;if(!r||r.won==null)continue;
    if(boss)change(s=>{s.boss=Object.assign({},s.boss,{[id]:r.won?1:0});s.eyes+=r.won?-1:1});g.trust+=r.won?1:0;
    await scene([{k:"cap",text:r.won?won:lost,cue:r.won?"win":"lose",mood:r.won?"smile":"worry"}],o)}
  return true;
}
/* ---------- the long story (saga-road.js) ---------- */
/* what the family has found out about the Static, said plainly, once */
const learned=()=>calm()&&PL.KNOW[G().n]?{k:"cap",eyebrow:"What we know now",text:PL.KNOW[G().n],mood:"think"}:null;
async function thread(){
  const g=G(),s=season();let x=RD.THREAD[g.n];if(!x)return;
  if(x.of)x=(s.log[x.of]||{fin:0}).fin?x.b:x.a;else if(x.by)x=x[road()];
  await scene(x.map((y,i)=>typeof y==="string"?{k:"cap",eyebrow:calm()?"A clue about the Static":"Meanwhile",text:y,mood:"look",cue:i?null:"watch"}:y.card?{k:"title",eyebrow:"Place card "+y.card+" of 9",title:y.name,sub:"In the same handwriting as all the others.",ms:3400,cue:"item"}:{k:"say",who:y[0],text:y[1]}).concat(learned()));
}
/* Last time on: what every episode after the first one opens with. The shots are in saga-recap.js; this is where it finds out what happened. */
function previously(){
  const g=G(),s=season(),old=s.last&&s.last.n===EP.L.length&&g.n===1,n=old?s.last.n:g.n-1,p=old?s.last:s.log[n];if(!n||!p)return [];const e=epOf(n),end=old&&RD.END[p.end],x=[13,26,39].filter(k=>s.log[k]&&k<n).pop(),line=[];
  let last=s.last&&s.last.n===n?s.last:null;if(!last&&window.GN_KEEP)try{last=RC.from(GN_KEEP.shelf().find(k=>k.n===n&&k.done),e)}catch(err){}
  if(x&&(g.n%4===1||g.n>52))line.push({k:"cap",eyebrow:"Because of “"+epOf(x).t+"”",text:RC.brief(RD.CROSS[x][s.log[x].fin?1:0],120),mood:"think"});
  if(g.n>53&&g.n<60)line.push({k:"cap",eyebrow:"The road we picked: "+RD.ROADS[road()],text:RC.brief(RD.FORK.opts.find(o=>o[0]===road())[3],120),mood:"sure"});
  const said=e.sting||BR.STING[n-1]||[];
  return RC.shots({n:g.n,e,log:p,last,road:road(),line,end:end?end[1][0]:old?"":e.ends[p.end||0],final:end?end[0]:old?e.t:"",good:p.won*2>p.of,chair:old?"":said[0],calm:calm(),note:plain(n)[2+(p.fin?1:0)],games:A.GAMES,
    place:Object.fromEntries(Object.entries(TK.PLACE).map(([k,v])=>[k,v[0]])),turn:(SC[e.t]||{}).turn,crew:crew().length?crew().slice(0,4):null,faceOf:nm=>{const q=crew().find(c=>c.name===nm);return q?castOf(q):undefined}});
}
/* The opening titles: the second half of the title film. Not when nothing should move. */
function titles(){
  const S=window.GN_SHIP;if(reduce||FE.still||!S||!S.titles)return Promise.resolve();const h=A.H;
  return new Promise(done=>{let over=false,off=null;const w=setInterval(()=>{if(A.H!==h||!T())cut()},500);
    const fin=()=>{if(over)return;over=true;clearInterval(w);if(off)off();stage=null;setHush(1);done()};
    tune("story",0);const cut=S.titles(fin);if(!cut)return fin();
    stage={end:cut};if(window.GN_GO)off=GN_GO.add({opts:[{label:"Skip the opening",run:cut}]})});
}
/* The beginning of the chapter, every night: the big story so far, and then what tonight is about, read by the narrator (saga-intro.js) */
function intro(){
  const IN=window.GN_SAGA_INTRO,X=window.GN_SAGA_INTRO_TEXT,g=G(),e=ep(),h=A.H,n=(g.n-1)%EP.L.length+1;if(REC())REC().keep();shut();
  const arc=n===1?X.FIRST.map((k,i)=>[i===1?"worm":k,BK.FIRST.flat(2).map(p=>p.say||p.t)[i]]):X.arc(n).slice(1),now=X.of(n,road()),goal=plain(n)[0];
  arc.map(a=>a[1]).concat(now).forEach((t,i)=>{const u=spoken(lineId("read",t));if(u&&A.FX.isOn())fetch(u).catch(()=>{});KP("scene",g,[{k:"cap",eyebrow:i<arc.length?"The story so far":"Tonight",text:t}],{bg:"space"})});
  return new Promise(done=>{
    let over=false,off=null;song="story";
    const x=IN.play({n,where:where(g.n),season:seasonName(g.n),title:e.t,at:e.at,goal,arc,tonight:now,crew:crew().map(p=>({av:p.av,name:p.name})),AV:A.AV,ST,FX:A.FX,on:()=>A.FX.isOn(),voice:t=>spoken(lineId("read",t)),ms:t=>readMs(t)+300,still:reduce||FE.still,
      feel:i=>{const k=["night","wonder","gold","cold"][Math.min(3,i)];ST.under(k);ST.level(.14+.08*i);setHush(.3,k)}});
    const fin=()=>{if(over)return;over=true;clearInterval(w);document.removeEventListener("keydown",key,true);if(off)off();stage=null;ST.under(null);setHush(1);if(REC())REC().keep(1);done()},end=()=>{x.end();fin()},next=()=>x.next();
    const key=e=>{if(e.key==="Enter"||e.key===" "||e.key==="ArrowRight"){e.preventDefault();e.stopPropagation();next()}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!e.repeat)leave(end)}};document.addEventListener("keydown",key,true);
    const w=setInterval(()=>{if(A.H!==h||!T())end()},500);stage={end,next};if(window.GN_GO)off=GN_GO.add({opts:[{label:"Next",run:next},{label:"Skip ahead",run:end}]});
    x.done.then(fin);
  });
}
async function two(x,id,o){for(const [k,q] of [["a",x.a],["b",x.b]]){if(!G())return;await decide(q,Object.assign({id:id+k,eyebrow:x.t},o))}}
async function timeTrip(i){
  const x=one("time",MO.TIME),o={place:{t:x.t,at:x.at},amb:"time"};
  await scene([{k:"title",eyebrow:"Time jump",title:x.at,cue:"jump",fx:"tunnel",ms:4200},{k:"cap",eyebrow:x.t,text:x.open[0]},{k:"cap",text:x.open[1]}],o);
  await two(x,"t"+i,o);if(!G())return;
  await scene([x.f&&{k:"cap",eyebrow:"This part's true",text:x.f,cue:"good"},{k:"title",eyebrow:"Back to tonight",title:"The Banneker",cue:"back",fx:"tunnel",ms:2600}],o);
}
/* the four of them from a later night */
async function later(){await scene([{k:"cap",eyebrow:"Hold on",text:"The air folds, and four people step out of it. They're wearing our clothes.",cue:"tear",fx:"tunnel"},...say(one("later",MO.LATER)),{k:"cap",text:"They leave a note on the table. All it says is “"+epOf(G().n+1).t+".”",cue:"watch"}])}
/* An earlier night, seen from the back of the room. Its ending can be changed, and every episode that remembers it remembers the new one. */
async function redo(i){
  const s=season(),n=+A.shuffle(Object.keys(s.log).filter(k=>+k<G().n&&+k<53))[0];if(!n)return timeTrip(i);const e=epOf(n),was=s.log[n],l=one("redo",MO.REDO),o={amb:"time"},end=a=>e.ends[a*2+(was.won>was.of/2?0:1)];
  await scene([{k:"title",eyebrow:"We've been here before",title:e.t,sub:where(n),cue:"jump",fx:"tunnel",ms:4200},{k:"cap",text:l[0]},{k:"cap",text:l[1]},{k:"cap",eyebrow:"How it went",text:end(was.fin||0)}],o);
  const f=e.fin,r=await ask({id:"redo"+i,feel:"suspense",q:f[0],eyebrow:"The last decision of “"+e.t+"”",fair:true,secs:24,size:"big",amb:"time",opts:[0,1].map(a=>({label:f[a?3:1],sub:a===(was.fin||0)?"What we did":"What we didn't"}))});if(!r||!G())return;
  if(r.pick===(was.fin||0))return scene([{k:"cap",eyebrow:"Leave it",text:"We let it happen just the way it did. It's ours.",act:"h"},{k:"title",eyebrow:"Back to tonight",title:"The Banneker",cue:"back",fx:"tunnel",ms:2400}],o);
  change(q=>{if(q.log[n]){q.log[n].fin=r.pick;q.log[n].end=r.pick*2+(was.won>was.of/2?0:1);q.log[n].redo=1}q.eyes++});G().picks.push({q:"Back in “"+e.t+"”",a:f[r.pick?3:1],tr:"n",by:r.by,no:[]});
  return scene([{k:"cap",eyebrow:"And now it always went like this",text:end(r.pick),act:"n"},{k:"title",eyebrow:"Back to tonight",title:"The Banneker",sub:"Something's a little different. The mugs are on the other shelf.",cue:"back",fx:"tunnel"}],o);
}
/* ---------- side quests ----------
   The challenge itself is one of the mini games (mini.js, window.GN_MINI). Without it, it's a guess between three cups. */
async function play(q){
  if(window.GN_MINI&&GN_MINI.play){try{const r=await GN_MINI.play({kind:q.kind,title:q.t,sub:q.do,secs:30,from:"quest"});return r?r.won:null}catch(e){}}
  const good=Math.random()*3|0,r=await ask({id:"cup"+Date.now()%1e5,q:q.do,eyebrow:q.t,sub:"",fair:true,feel:"suspense",secs:14,size:"big",opts:["The left one","The middle one","The right one"].map(label=>({label}))});return r?r.pick===good:null;
}
async function quest(i){
  const k=turn("quest",MO.QUEST),x=MO.QUEST[k];
  await scene([{k:"title",eyebrow:"Side quest",title:x.t,cue:"quest",ms:3000},...say(x.talk)]);
  const r=await decide(x.q,{id:"s"+i,eyebrow:x.t});if(!r||!G())return;
  await scene([{k:"cap",eyebrow:"Here's the hard part",text:x.do,cue:"question"}]);const won=await play(x);if(!G())return;
  if(won==null)return scene([{k:"cap",text:"We let that one go. It waves. It'll be back.",cue:"n"}]);   // skipped, or nobody played
  if(won){change(s=>{s.items=s.items.concat(k)});G().won=(G().won||[]).concat(k);if(window.GN_UP&&GN_UP.give)crew().forEach(p=>{try{GN_UP.give(p.pid,8)}catch(e){}})}
  await scene([{k:"cap",text:won?x.win:x.lose,cue:won?"good":"bad",who2:crew().slice(0,4),mood:won?"win":"lose"},won&&{k:"title",eyebrow:"We're keeping this",title:x.item[0],sub:"It'll come in handy.",cue:"item",ms:3400}]);
}
/* something they won on another night gets them out of trouble */
function useItem(){const s=season(),had=(G().won||[]),k=s.items.find(q=>!had.includes(q));if(k==null||!MO.QUEST[k])return null;change(q=>{q.items.splice(q.items.indexOf(k),1)});return MO.QUEST[k].item}
/* ---------- the Chair ---------- */
async function deal(i){
  const x=one("deal",BR.DEAL),o={room:"chair"},first=!season().seen.met;
  if(first){change(s=>{s.seen.met=[1]});await scene([{k:"cap",eyebrow:"Every screen on the ship goes quiet",text:"There's a room on them. There's a chair, and somebody in it, and they don't turn around.",cue:"chair"},{k:"say",who:"chair",text:"Don't be frightened. I only wanted to hear what you sound like."}],o)}
  await scene([!first&&{k:"cap",text:"Every screen on the ship goes to the same room. The chair doesn't turn around.",cue:"chair",ms:3600},{k:"say",who:"chair",text:x[0]}],o);
  const r=await ask({id:"d"+i,q:one("dealq",["What do we tell the voice?","Do we take the deal?","Somebody has to answer the chair."]),eyebrow:x[0],feel:"suspense",c:"chair",amb:"chair",secs:22,size:"big",say:true,opts:[{label:x[1],sub:"It counts as a stop. We'd owe a favor."},{label:x[3],sub:"It'll remember."}]});if(!r||!G())return;
  const took=r.pick===0;G().picks.push({q:"The Chair's offer",a:took?x[1]:x[3],tr:took?"k":"n",by:r.by,no:r.losers.map(p=>p.name)});if(took)G().gold=(G().gold||0)+1;change(s=>{if(took){s.favors++;s.eyes++}else s.eyes--});
  await scene([{k:"cap",text:took?x[2]:x[4],cue:took?"stamp":"hang"}],o);await scene(after("",took?"k":"n",r).filter(z=>z.k==="say"||z.clear===false));
}

/* ---------- the four parts tourney.js calls ---------- */
const chanIn=()=>{const c=chan();return c.id==="home"?[]:[{k:"title",eyebrow:"You're watching "+c.n,title:c.name,sub:c.rule,cue:"dial",ms:4400},{k:"cap",text:one("co:"+c.id,c.open)},...say(one("ct:"+c.id,c.talk))]};
async function begin(){
  const M=window.GN_SCORE;if(M&&M.prep&&ST.music())M.prep("story");   // the story's song and its two hits, ready before the first title
  const g=open(),e=ep(),s=SC[e.t]||{talk:[]};g.step=g.step||0;if(REC())REC().start(e);KP("night",g,{n:g.n,t:e.t,at:e.at,where:where(g.n),season:seasonName(g.n)});save();
  const was=previously();if(was.length&&M&&M.prep&&ST.music())M.prep("loud",["main"]);
  await once("prev",()=>scene(was,{recap:1,c:"recap",song:"loud"}));
  await once("titles",titles);
  await once("chan",()=>scene(chanIn()));
  const told0=!!(window.GN_SAGA_INTRO&&window.GN_SAGA_INTRO_TEXT);if(told0)await once("intro",intro);if(!G())return {next:null};
  if(calm()){
    /* who we are, on the first night. Then the goal of the night, what happened, why it matters, and only then a decision */
    const b=chapter();
    if(b){if(g.n===1&&!told0)await once("first",()=>novel(BK.FIRST));await once("open",()=>novel(b.open));if(!NV.is())await novel(b.open.slice(-1));
      await once("q0",async()=>{const r=await turning(0,"q0");if(r&&G())G().q0=r.pick});await once("cost",()=>novel(b.trail));await once("go0",()=>chooseWorld(0));shut();return {next:G()&&G().go&&G().go[0]}}
    if(g.n===1&&!told0)await once("first",()=>scene(PL.FIRST.map(x=>x.row?Object.assign({},x,{row:0,who2:["ennis","coral","essence","eden","sahab"].map(id=>({av:id,name:WHO[id]}))}):x)));
    const [what,how]=plain(g.n);
    await once("open",()=>scene([!told0&&{k:"title",eyebrow:where(g.n)+": "+e.t,title:what,sub:how,cue:"win"},
      {k:"cap",eyebrow:e.at,text:e.open[0],cue:"intro",at:e.at==="The boardroom"?{room:"council"}:null},{k:"cap",clear:false,text:e.open[1]},...(g.n>1?say(s.talk||[]):[]),s.cost&&{k:"cap",eyebrow:"Why it matters",text:s.cost,mood:"worry"}]));
    await once("q0",async()=>{const r=await decide(e.q[0],{id:"q0",eyebrow:tonight()});if(r&&G())G().q0=r.pick});
    await once("cost",()=>{});await once("go0",()=>chooseWorld(0));return {next:G()&&G().go&&G().go[0]};
  }
  /* some nights set off from the ship, some start in the middle of it and tell how it got to that */
  const mid=WY.MIDDLE[g.n],name={k:"title",eyebrow:"Game Night with the Johnsons · "+where(g.n),title:e.t,sub:seasonName(g.n),cue:"win"};
  await once("open",()=>scene(mid?[{k:"cap",eyebrow:"Right in the middle of it",text:mid[0],cue:"danger",mood:"shock"},{k:"say",who:mid[1],text:mid[2]},name,{k:"cap",eyebrow:"How it got to that. "+e.at,text:e.open[0]},{k:"cap",text:e.open[1]},...say(s.talk||[])]
    :[{k:"cap",eyebrow:e.at,text:e.open[0],cue:"intro",at:e.at==="The boardroom"?{room:"council"}:null},{k:"cap",clear:false,text:e.open[1]},name,...say(s.talk||[])]));
  await once("q0",async()=>{const r=await decide(e.q[0],{id:"q0",eyebrow:e.t});if(r&&G())G().q0=r.pick});
  await once("cost",()=>scene([s.cost&&{k:"cap",eyebrow:"What it could cost",text:s.cost},s.cost&&say([one("react:n",TK.react.n)])[0]]));
  await once("go0",()=>chooseWorld(0));
  return {next:G()&&G().go&&G().go[0]};
}
const seasonName=n=>EP.SEASONS[part(n)];
/* a decision that isn't the episode's own: something from the reality we're in, or life on the ship */
const elsewhere=()=>{const c=chan();return c.id!=="home"&&c.q.length&&G().step++%2===0?[one("cq:"+c.id,c.q),"Only in "+c.name]:[one("ship",EP.SHIP),"Meanwhile, on the ship"]};
/* how a stop went, for the logbook */
const went=(g,i,n,p)=>{if(p&&A.GAMES[p.game])KP("stop",g,{i,n,game:p.game,name:A.GAMES[p.game].name,place:(TK.PLACE[p.game]||[""])[0],won:p.won!==false})};
async function between(o){
  const g=open(),e=ep(),s=SC[e.t]||{},i=o.i,last=i===o.n-2,won=o.prev&&o.prev.won!==false,k="b"+i;g.did.open=1;g.noMini=false;went(g,i,o.n,o.prev);
  if(calm())return calmBreak(o,g,e,s,k);
  await once(k+"talk",()=>{if(!won)change(q=>{q.eyes++});return scene([won?{k:"title",eyebrow:"Stop "+(i+1)+" of "+o.n+" is ours",title:"One more "+e.piece,sub:o.prev&&o.prev.cleared>1?o.prev.cleared+" levels"+(o.prev.hearts>0?", with "+(o.prev.hearts===1?"1 chance":o.prev.hearts+" chances")+" left":" before the chances ran out"):"",ms:2400,cue:"reward"}:{k:"title",eyebrow:"Stop "+(i+1)+" of "+o.n,title:"That one got away",ms:2400,cue:"lose"},...talk(won?"won":"lost")],{game:o.prev&&o.prev.game})});
  /* The episode's own decisions go on the first and last breaks; the ones in between are somewhere else. */
  const q=i===0?e.q[1]:last?e.q[2]:null;
  await once(k+"q",async()=>{if(q)return decide(q,{id:k,eyebrow:e.t,or:last?"suspense":null});   // the last one before the end weighs more
    const [x,by]=elsewhere();await scene(talk(aboard()&&i%2?"friend":"ship"));return decide(x,{id:k,eyebrow:by})});
  if(chan().id!=="home"&&q)await once(k+"cq",async()=>{const c=chan();return decide(one("cq:"+c.id,c.q),{id:k+"c",eyebrow:"Only in "+c.name})});
  if(i===0)await once("thread",thread);
  const lost1=g.caught===i||!!(o.prev&&o.prev.out&&!o.prev.cleared),nw=last&&NEW(g.n).some(x=>x[1]!=="game");
  if(!nw||lost1)await once(k+"x",()=>extra(i,won,lost1));
  if(last&&s.turn)await once("turn",()=>scene([{k:"cap",eyebrow:"Wait a minute",text:s.turn,cue:"reveal"}]));
  if(nw)await once("new",emerge);
  if(!nw&&i===Math.min(1,o.n-2)&&(o.n>3||g.n%2===0))await once("wrong",()=>wrongTurn());
  await once(k+"go",()=>chooseWorld(i+1));
  return {next:G()&&G().go&&G().go[i+1]};
}
/* A break in the calm story: how it went, one decision, one more piece of the story, and where to go next. On a trip of five or seven stops the
   breaks in the middle have no decision of the episode's own: the first of them is a side trip, the others go straight on. */
async function calmBreak(o,g,e,s,k){
  const i=o.i,last=i===o.n-2,won=o.prev&&o.prev.won!==false,lost=g.caught===i||!!(o.prev&&o.prev.out&&!o.prev.cleared),wins=T().log.filter(l=>l.won!==false).length+(g.gold||0),nw=last&&NEW(g.n).some(x=>x[1]!=="game");
  g.noMini=true;const b=chapter(),at=i===0?0:last?1:-1;
  if(b&&at>=0){
    await once(k+"talk",()=>{if(!won)change(q=>{q.eyes++});return novel(wentPage(Object.assign({},o.prev,{won}),i,o.n,(won?b.won:b.lost)[at],at?["sahab","look"]:["morpheus"]))});
    if(lost)await once(k+"x",()=>caught(i));
    const more=at?b.fork[g.fork||0].more:b.more;await once(k+"more",()=>novel(more));if(!g.did[k+"q"]&&!NV.is())await novel(more);await once(k+"q",()=>turning(at+1,k));
    if(!at)await once("thread",()=>novel(b.clue));if(last)await once("turn",()=>novel(b.turn));if(nw)await once("new",emerge);
    await once(k+"go",()=>chooseWorld(i+1));shut();return {next:G()&&G().go&&G().go[i+1]};
  }
  await once(k+"talk",()=>{if(!won)change(q=>{q.eyes++});return scene([{k:"title",eyebrow:"Stop "+(i+1)+" of "+o.n,title:won?"We won this one":"That one got away",sub:(wins===1?"1 win":wins+" wins")+" so far. "+tonight()+".",cue:won?"reward":"lose"}],{game:o.prev&&o.prev.game})});
  if(lost)await once(k+"x",()=>caught(i));
  const q=i===0?e.q[1]:last?e.q[2]:null;
  if(q)await once(k+"q",()=>decide(q,{id:k,eyebrow:tonight()}));
  else if(i===1&&!lost)await once(k+"x",async()=>{await scene([{k:"title",eyebrow:"On the way",title:"A side trip",sub:"This isn't about tonight's goal. It's a short stop, and then we go on.",cue:"quest"}]);if(G())await extra(i,won,false)});
  if(i===0)await once("thread",thread);
  if(last)await once("turn",()=>scene([s.turn&&{k:"cap",eyebrow:"Now we understand",text:s.turn,cue:"reveal"},!RD.THREAD[g.n]&&learned()]));
  if(nw)await once("new",emerge);
  await once(k+"go",()=>chooseWorld(i+1));
  return {next:G()&&G().go&&G().go[i+1]};
}
/* Reality splits at the end of every other night. From home there are two ways out, from anywhere else one of them is home. The last night of the year is always at home. */
async function split(){
  if(calm())return;const g=G(),s=season(),here=chan().id;if(g.n>=51){change(q=>{q.ch="home"});return}if(g.n%2===0)return;
  const ids=Object.keys(BR.CH).filter(x=>x!=="home"&&x!==here),seen=s.path.map(p=>p[1]),fresh1=A.shuffle(ids).sort((a,b)=>seen.lastIndexOf(a)-seen.lastIndexOf(b)),two=A.shuffle(here==="home"?fresh1.slice(0,2):[fresh1[0],"home"]);
  await scene([{k:"cap",eyebrow:"Something's wrong with tonight",text:one("split",BR.SPLIT),cue:"tear",fx:"tear"},...say(one("splitT",BR.splitTalk))],{fx:"tear"});
  const r=await ask({id:"split",q:"Which one do we live in?",eyebrow:"Reality is splitting",fair:true,feel:"awe",fx:"tear",c:"split",secs:26,size:"big",say:true,opts:two.map(x=>({label:BR.CH[x].name,sub:BR.CH[x].say+(BR.CH[x].rule?" "+BR.CH[x].rule:"")}))});if(!r||!G())return;
  const id=two[r.pick];change(q=>{q.ch=id;q.path=q.path.concat([[g.n,id,two[1-r.pick]]]).slice(-30)});g.picks.push({q:"When reality split",a:BR.CH[id].name,tr:"",by:r.by,no:r.losers.map(p=>p.name)});
  await scene([{k:"title",eyebrow:id==="home"?"We picked the one with our kitchen in it":"From now on",title:BR.CH[id].name,sub:id==="home"?BR.CH.home.say:"The other door closes. Whoever we'd have been over there, we hope they're having fun.",cue:"dial"}]);
}
async function finale(o){
  const g=open(),e=ep(),n=o.stops.length,w=Math.min(n,o.stops.filter(x=>x.won!==false).length+(g.gold||0)),good=w>n/2,s=season(),c=chan();went(g,n-1,n,o.stops[n-1]);
  const b=g.n!==EP.L.length&&chapter(),z=o.stops[n-1]||{};
  if(b)await once("endtalk",()=>novel([[[wentPage(z,n-1,n,"",null)[0][0][0]].concat(b.call[good?0:1][0][0])]]));
  else await once("endtalk",()=>scene([{k:"title",eyebrow:calm()?"We won "+w+" of "+n+" stops":w+" of "+n+" stops"+(g.gold?", with a little help":"")+" · "+(w===1?"1 "+e.piece:"Pieces of "+e.t),title:"Last call",sub:calm()?tonight()+". There's one decision left, and it says how the night ends.":"Everything we did tonight comes down to this one.",cue:"danger"},...(calm()?[]:talk(aboard()?"friend":"ship"))]));
  if(g.n===EP.L.length)return lastNight(o,w,good);
  await once("fin",async()=>{const f=e.fin,r=await ask({id:"fin",feel:"stress",weighs:1,novel:b?1:0,q:b?b.last:f[0],way:howTo(3,!!b),opts:[{label:f[1]},{label:f[3]}],secs:28,size:"big",say:true,eyebrow:b?"":"The last decision"});if(!r)return;g.fin=r.pick;count(f[0],f[r.pick?3:1],f[r.pick?4:2],r,true);if(!b)await scene(clips(r.key))});
  if(!T())return;const a=g.fin||0,first=g.picks.find(p=>!p.go&&p.q===e.q[0][0]),old=e.m&&s.log[e.m[0]],mem=old&&(c.id==="other"?1-(old.fin||0):old.fin||0);
  if(b)await once("told",()=>novel(b.ends[a*2+(good?0:1)].concat([[[drawn(b.late[g.q0===1?1:0],{bg:"worlds/rooms/quarters-back.webp",who:["blip","smile"],tone:"wonder",u:1.5}),drawn(b.fork[g.fork||0].echo,{bg:"worlds/rooms/quarters-side.webp",tone:"night"})]]])));
  await once("ending",()=>scene([
    !b&&{k:"cap",photo:e.photo&&!a&&good,eyebrow:calm()?"We picked “"+e.fin[a?3:1].replace(/[.]$/,"")+"”":"",text:e.ends[a*2+(good?0:1)],cue:good?"win":"reveal",ms:readMs(e.ends[a*2+(good?0:1)])+1800,who2:crew().length?crew():null,mood:good?"win":"think"},
    calm()&&!b&&{k:"cap",eyebrow:"What we did tonight",text:plain(g.n)[2+a],act:"h"},
    first&&!b&&{k:"cap",eyebrow:calm()?"Because we picked “"+first.a.replace(/[.]$/,"")+"” first":"Because of what you did first",text:g.q0===0||g.q0===1?e.late[g.q0]:"Nobody planned on “"+first.a+"” tonight. They're going to be telling that part for years."},
    old&&{k:"cap",eyebrow:(c.id==="other"?"In this world it went the other way. ":"")+"Remember “"+epOf(e.m[0]).t+"”?",text:e.m[1+Math.min(1,mem)]},
    RD.CROSS[g.n]&&{k:"cap",eyebrow:"This changes things",text:RD.CROSS[g.n][a],mood:"think"},
    g.scar&&{k:"cap",eyebrow:"And we lived with it",text:g.scar},
    c.id!=="home"&&{k:"cap",eyebrow:c.name,text:one("ce:"+c.id,c.end)},
    e.season&&{k:"title",eyebrow:"The end of "+seasonName(g.n),title:"You led with "+TRAIT[lead()][0],sub:fav()>0?"Blip would like it known that it loves you.":"Blip is still deciding about you.",cue:"end"},
    e.f&&{k:"cap",eyebrow:"Brought back to Earth. This one's true.",text:e.f}],{bg:one("bgh",BG.home)}));
  if(!g.did.saved){change(x=>{x.log[g.n]={fin:a,won:w,of:n,at:Date.now(),tr:lead(),end:a*2+(good?0:1),ch:c.id};x.last=RC.keep(g,e,o.stops);x.trust=Math.max(-12,Math.min(20,x.trust+g.trust));x.eyes+=good?-1:1});g.did.saved=1;A.saveHost()}
  await once("split",split);if(g.n===53)await once("fork",fork);
  await wrap(o,e,w);
}
/* The biggest crossroad: three roads to the end of the story. */
async function fork(){
  const f=RD.FORK,g=G();if(!g)return;const r=await ask({id:"fork",feel:"suspense",weighs:1,q:f.q,eyebrow:"This decides how the story ends",secs:34,size:"big",say:true,fair:true,opts:f.opts.map(x=>({label:x[1],sub:x[2]}))}),x=f.opts[r?r.pick:0];if(!G())return;
  change(s=>{s.road=x[0];if(s.log[53])s.log[53].road=x[0]});g.picks.push({q:f.q,a:x[1],tr:"",by:r?r.by:"",no:r?r.losers.map(p=>p.name):[]});
  await scene([{k:"cap",text:x[3],mood:"sure",cue:"reveal"},{k:"title",eyebrow:"The road we picked",title:RD.ROADS[x[0]],cue:"win"}]);
}
/* The last vote of the year. Two answers are always there, one comes from the road, and one had to be earned. Twelve endings; the ones that were found are kept for good. */
function lastVote(){const s=season(),a=["off","pull",RD.ROADOPT[road()]],asleep=s.log[39]&&!s.log[39].fin;a.push(fav()>=8?"blip":s.eyes>=7?"camera":asleep?"hush":fav()>=0?"blip":"camera");return a}
async function lastNight(o,w,good){
  const g=G(),e=ep(),s=season();
  await once("fin",async()=>{const l=lastVote(),r=await ask({id:"last",feel:"stress",weighs:1,q:e.fin[0],eyebrow:"The last vote",secs:40,size:"big",say:true,fair:true,opts:l.map(k=>({label:RD.OPT[k][0],sub:RD.OPT[k][1]}))});if(!r)return;
    const k=l[r.pick],bad=!good||s.favors>0;g.end=r.by==="static"?"static":k==="off"?(good?"off":"offx"):k==="pull"?(good?"pull":"pullx"):k==="sit"&&bad?"sitx":k;g.picks.push({q:e.fin[0],a:r.by==="static"?"Nobody said":RD.OPT[k][0],tr:"h",by:r.by,no:r.losers.map(p=>p.name)});A.saveHost();await scene(clips(r.key))});
  if(!T())return;const end=RD.END[g.end]||RD.END.static;
  await once("ending",()=>scene([...end[1].map((text,i)=>({k:"cap",text,cue:i?null:"reveal",ms:readMs(text)+1800,mood:["look","smile","smile"][i],who2:i===2&&crew().length?crew():null})),{k:"title",eyebrow:"The end",title:end[0],sub:"One of twelve",cue:"win",ms:5200},
    ...[13,26,39].filter(n=>s.log[n]).map(n=>({k:"cap",eyebrow:"Because of “"+epOf(n).t+"”",text:RD.AFTER[n][s.log[n].fin?1:0]})),{k:"cap",eyebrow:RD.ROADS[road()],text:RD.AFTER[road()],mood:"smile"}],{bg:one("bgh",BG.home),song:TUNE[g.end]||"static"}));
  if(!g.did.saved){const f=DB().get("endings",[]);if(!f.includes(g.end))DB().set("endings",f.concat(g.end));change(x=>{x.log[g.n]={fin:0,won:w,of:o.stops.length,at:Date.now(),tr:lead(),end:0,ch:"home"};x.last=RC.keep(g,e,o.stops,{end:g.end||"static",won:w,of:o.stops.length})});g.did.saved=1;A.saveHost()}
  await wrap(o,e,w,end[2]);
}
/* the song under each of the twelve endings: the quiet ones, and the ones with the whole family in them. The rest belong to the Static */
const TUNE={off:"heart",offx:"heart",pull:"heart",pullx:"heart",hush:"heart",all:"victory",sit:"victory",call:"victory",blip:"victory"};
async function wrap(o,e,w,bye){
  const g=G();if(!g)return;const s0=e.sting||BR.STING[g.n-1]||BR.STING[0];
  if(!g.did.next){change(x=>{x.n=g.n+1;if(x.n>EP.L.length){x.n=1;x.year++;x.log={};x.ch="home";delete x.road}});g.did.next=1;KP("done",g,{won:w,of:o.stops.length,next:bye?"":epOf(season().n).t});A.saveHost()}
  shut();await once("unmask",unmask);if(!G())return;await once("credits",()=>credits(o,e,w));
  if(bye){await once("sting",()=>scene([{k:"cap",eyebrow:"Somewhere else",text:"A dark table, and one lamp.",cue:"chair",ms:3600},...bye.map(text=>({k:"cap",text}))],{room:"chair"}));
    const n=DB().get("endings",[]).length;await once("nextup",()=>scene([{k:"title",eyebrow:"Endings found: "+n+" of "+Object.keys(RD.END).length,title:n<12?"There are other ways this goes":"You found them all",sub:"Next time, it starts again. You get to choose differently.",ms:5600,cue:"win"}]));if(REC())REC().stop(e);KP("ready",g);return}
  if(!calm())await once("tag",()=>scene(talk("tag")));
  const b=chapter();if(b){await once("sting",()=>novel(b.coda));await once("nextup",()=>novel([[[{t:b.next,bg:"space",pic:{src:"worlds/story/cast/ship-long.webp",x:.6,y:.62,w:.6},tone:"wonder",cue:"transition"}]]]));if(REC())REC().stop(e);shut();KP("ready",g);return}
  await once("sting",()=>scene([calm()&&!e.photo?{k:"cap",eyebrow:"Meanwhile, far away",text:g.n>12?"The one in the big chair, who runs the Static, is watching us on a screen.":"Somebody in a big chair is watching us on a screen. We don't know who it is yet.",cue:"chair"}:{k:"cap",eyebrow:"Somewhere else",photo:e.photo,text:e.photo?"A dark room, and a wall of screens. Nobody's watching them tonight.":"A dark room, and a wall of screens. Every one of them's showing the same family.",cue:"chair",ms:e.photo?6000:4600},...s0.map(text=>({k:"say",who:"chair",text})),!calm()&&g.n%3===0&&{k:"say",who:"chair",text:one("read:"+lead(),BR.READ[lead()])}],{room:"chair",empty:!!e.photo}));
  await once("nextup",()=>{const x=epOf(season().n),c2=chan();return scene([{k:"title",eyebrow:"Next time"+(c2.id!=="home"?", on "+c2.n:""),title:x.t,sub:calm()?goal(season().n)+".":x.open[0],ms:5200,cue:"transition"}])});
  if(REC())REC().stop(e);KP("ready",g);
}
/* ---------- credits ---------- */
function credits(o,e,w){
  if(REC())REC().keep();const g=G(),h=A.H,played=ST.music();if(played)tune(g.n===EP.L.length?"victory":"credits",REC()&&REC().clips(null).length?.55:.9);else cue("win",6);   // the family's own voices are heard over the song
  return new Promise(done=>{
    const b=mk("div","saga-credits"+(reduce?" still":""));b.setAttribute("role","region");b.setAttribute("aria-label","Credits");const roll=mk("div","saga-roll");
    const block=(t,rows)=>{if(!rows.length)return;const s=mk("section");s.append(mk("h3","",t));rows.forEach(r=>{const p=mk("p");if(Array.isArray(r))p.append(mk("span","",r[0]),mk("b","",r[1]));else p.textContent=r;s.append(p)});roll.append(s)};
    roll.append(mk("p","eyebrow",where(g.n)),mk("h2","",e.t));
    const ppl=crew(),rowc=mk("div","saga-cast");ppl.slice(0,8).forEach((p,i)=>{const f=mk("figure");f.append(A.AV.el(A.AV.norm(p.av,p.name),["hero","point","power","win"][i%4],"xl full",p.name),mk("figcaption","",p.name));rowc.append(f)});if(ppl.length)roll.append(rowc);
    block("Starring",ppl.map(p=>[p.name,"as "+(A.AV.LIST.find(a=>a.id===A.AV.norm(p.av,p.name))||{name:p.name}).name]).concat([["Sahab","as Sahab"],["Morpheus","as the ship"],["Blip","as itself"],["The Chair","would rather not say"]]));
    block("What you decided",g.picks.filter(p=>!p.go).map(p=>[p.q,p.a]));
    block("Where you went",o.stops.map(s=>[(TK.PLACE[s.game]||[A.GAMES[s.game].name])[0],A.GAMES[s.game].name+(s.won===false?", got away":"")]));
    const sec=Object.keys(g.ans).map(n=>{const s=TK.SECRET[g.sec[n]];return s?s[3+g.ans[n]].replaceAll("{n}",n):null}).filter(Boolean);
    block("What nobody else knew",sec);const it=(g.won||[]).map(k=>MO.QUEST[k]&&MO.QUEST[k].item[0]).filter(Boolean);block("What came home with you",it);const c9=chan();if(c9.id!=="home")block("Filmed on location",[c9.name+", "+c9.n]);
    const out=Object.entries(g.out).sort((a,b)=>b[1]-a[1]);block("Outvoted",out.map(([n,x])=>[n,x===1?"once":x+" times"]));
    const top=o.standings&&o.standings[0];if(top)block("Traveler of the night",[top.name]);
    block("Story decisions by",[ppl.length?list(ppl.map(p=>p.name)):"The Static, because nobody else did"]);block("Characters drawn by",["Dot"]);block("Made at home by",["The Johnson family"]);
    roll.append(mk("p","saga-fin","No cats were asked to move."));
    b.append(roll,mk("p","cine-skip","Skip: Enter, or use your phone"));document.body.append(b);
    const voices=REC()?REC().clips(null).slice(0,6):[];let au=null;const speak=()=>{const c=voices.shift();if(!c||!A.FX.isOn())return;au=new Audio(c.url);au.onended=()=>setTimeout(speak,900);au.play().catch(()=>{})};setTimeout(speak,1500);
    let over=false,t=0;const end=()=>{if(over)return;over=true;clearTimeout(t);clearInterval(w8);if(au)au.pause();document.removeEventListener("keydown",key,true);if(off)off();stage=null;setHush(1);b.classList.add("out");setTimeout(()=>b.remove(),reduce?0:400);done()};
    const key=e2=>{if(["Enter"," ","Escape"].includes(e2.key)){e2.preventDefault();e2.stopPropagation();if(!e2.repeat)leave(end)}};document.addEventListener("keydown",key,true);
    const off=window.GN_GO?GN_GO.add({label:"Skip the credits",run:end}):null,w8=setInterval(()=>{if(A.H!==h||!T())end()},500);stage={end};
    const secs=Math.min(48,Math.max(18,roll.offsetHeight/innerHeight*9+8));roll.style.setProperty("--s",secs+"s");
    if(reduce){let y=0;const step=()=>{y+=innerHeight*.8;if(y>roll.offsetHeight-innerHeight*.4)return end();b.scrollTop=y;t=setTimeout(step,6000)};t=setTimeout(step,6000)}else t=setTimeout(end,secs*1000);
  });
}

/* ---------- inside the games ----------
   Between a game's own rounds: a short scene and a decision, while the countdown to the next round waits.
   During talking and thinking games: one small question at the edge of the screen. Never where the phone is a controller or somebody is on a clock. */
const BREAK={spades:["handEnd"],floor:["duelEnd"],ladder:["reveal"],taboo:["turnEnd"],wave:["reveal"],buckets:["board"],racer:["between"],mafia:["dawn"],dnd:["level"]};
const CALM={aintme:["talk"],capcity:["reveal"],think:["show"],says:["board"],copycat:["talk"],flaugin:["clues","talk"],agenda:["talk"],glitch:["talk"],rules:["play"],mafia:["day"],spades:["play"],rent:["play"],uno:["play"],escape:["solve"],chess:["muster"]};
let plan=null,brk=null,ticker=0;
function phase(game,p,round){
  const t=T();if(!t||t.done)return;const g=open();plan=null;const slow=calm();
  if(REC())REC().keep(p==="result"?14:9,p!=="result");
  if(p==="lobby"||game!==t.plan[t.i])return;
  if(g.stop!==t.i){g.stop=t.i;g.mid=0;g.brk=0;g.brkAt=0}
  const retry=p==="result"&&t.stop==="retry",br=retry||(BREAK[game]||[]).includes(p)||p==="roundEnd";
  if(slow){
    /* nothing from the story while people play. Only when a level was lost, once a night, somebody the family helped comes with a chance */
    if(retry&&(aboard()&&!g.did.gift||season().items.length&&!g.did.item))plan={k:"break",at:Date.now()+6500,game,p,retry}}
  else if(br&&g.brk<3&&Date.now()-(g.brkAt||0)>45000)plan={k:"break",at:Date.now()+(p==="result"?6500:4200),game,p,retry};
  else if((CALM[game]||[]).includes(p)&&g.mid<2)plan={k:"mid",at:Date.now()+(g.mid?55000:22000),game,p};
}
function tick(){
  if(!A)return;const cn=A.H&&A.mode==="host"&&T()&&T().season&&!T().done?chan().id:"home";if((document.body.dataset.chan||"home")!==cn){if(cn==="home")delete document.body.dataset.chan;else document.body.dataset.chan=cn}
  if(!A.H||!T())return;
  if(brk){A.H.autoAt=Date.now();A.H.allAt=0}   // the countdown to the next round waits for the story
  if(!on()||!plan||busy()||window.GN_GO&&GN_GO.voting()||A.CINE.playing()||A.H.phase!==plan.p||A.H.game!==plan.game||document.querySelector("dialog[open],.tut"))return;
  if(plan.k==="break"){A.H.autoAt=Date.now()-Math.min(3000,Date.now()-A.H.autoAt)}
  if(Date.now()<plan.at)return;const x=plan;plan=null;(x.k==="break"?gameBreak(x):mid(x)).catch(()=>{}).then(()=>{brk=null;if(REC())REC().keep(3)});
}
const quickOf=game=>{const l=EP.QUICK[game]&&EP.QUICK[game].concat(EP.QUICK.any)||EP.QUICK.any;return one("quick:"+game,l)};
async function gameBreak(x){
  const g=G();brk=x;g.brk++;g.brkAt=Date.now();const id="r"+g.stop+"."+g.brk+"."+Date.now()%1e5,o={game:x.game};
  const lines=calm()?[]:talk(x.retry?"retry":g.brk===2&&aboard()?"friend":"round");
  /* friends help: once a night Blip gives back a chance, or something from a side quest does */
  if(x.retry&&!g.did.gift&&aboard()&&fav()>=3&&A.H.run&&A.H.run.hearts<3){g.did.gift=1;A.H.run.hearts++;lines.push({k:"say",who:"blip",text:"YOU WERE KIND TO ME. HERE. HAVE A CHANCE BACK."});if(A.renderHost)A.renderHost()}
  else if(x.retry&&!g.did.item&&A.H.run&&A.H.run.hearts<3){const it=useItem();if(it){g.did.item=1;A.H.run.hearts++;lines.push({k:"title",eyebrow:"Remember this?",title:it[0],cue:"item",ms:2600},{k:"cap",eyebrow:"One chance back",text:it[1]});if(A.renderHost)A.renderHost()}}
  await scene(lines,o);if(calm()||!G()||A.H.phase!==x.p)return;
  const q=quickOf(x.game),l=answers(q),r=await ask({id,q:q[0],opts:l.map(a=>({label:a[0],sub:a[3]||""})),secs:15,size:"big",eyebrow:"Between rounds"});if(!r||!G())return;
  const a=l[r.pick],k=a[2][0];count(q[0],a[0],a[2],r,false);g.small=(g.small||0)+1;await scene([{k:"cap",text:a[1],act:k},...say([one("react:"+k,TK.react[k])])],o);
}
async function mid(x){
  const g=G();g.mid++;
  /* now and then it isn't a question. Somebody is just watching. */
  if(g.mid===2&&Math.random()<.2+season().eyes*.05){ST.play("watch");const n=mk("div","saga-note watch",one("watch",BR.WATCH));n.setAttribute("role","status");document.body.append(n);setTimeout(()=>n.remove(),5200);return}
  const q=quickOf(x.game),id="m"+g.stop+"."+g.mid+"."+Date.now()%1e5;
  const r=await ask({id,q:q[0],opts:[{label:q[1]},{label:q[4]}],secs:16,size:"strip"});if(!r||!G())return;
  const b=r.pick?3:0;count(q[0],q[1+b],q[3+b],r,false);const n=mk("div","saga-note",q[2+b]);n.setAttribute("role","status");document.body.append(n);ST.play(q[3+b][0]);setTimeout(()=>n.remove(),5200);
  if(A.H&&A.H.phase===x.p&&g.mid<2)plan={k:"mid",at:Date.now()+70000,game:x.game,p:x.p};
}

/* ---------- phones ---------- */
/* Everybody gets one question that only they see. It comes back in the credits. */
function secrets(){const g=G();if(!g||!g.did.cost||calm())return {};const out={};crew().forEach(p=>{if(g.sec[p.name]==null)g.sec[p.name]=turn("secret",TK.SECRET);if(g.ans[p.name]==null)out[p.pid]=g.sec[p.name]});return out}
function pub(){
  const g=G(),s=sheet,rest=["lobby","result"].includes(A.H.phase)&&!s&&!mini(),mic=REC()&&REC().micPub?REC().micPub(rest):null;if(!g)return mic?{mic}:null;
  return {e:where(g.n),t:ep().t,ask:s?{id:s.id,q:s.o.q,o:s.o.opts.map(x=>[x.label,x.sub||""]),secs:s.secs,strip:s.strip,p:s.pic,say:!s.hid&&!!s.o.say&&(!calm()||!!s.o.weighs),done:s.closed,v:s.hid?undefined:s.votes,h:s.hid||undefined,me:s.mark,n:s.all,r:s.rule||undefined,b:s.boss,f:s.feel,w:s.who,m:s.who?s.mood:undefined}:null,
    sec:rest?secrets():null,mic:mic||undefined};
}
function act(p){
  if(p.k==="rtc"){if(window.GN_MICS)GN_MICS.signal(p.pid,p.s);return}
  const g=G();if(!g)return;
  if(p.k==="v"&&sheet&&p.id===sheet.id)return sheet.vote(p.pid,Number(p.i));
  if(p.k==="g"&&sheet&&p.id===sheet.id)return sheet.guess(p.pid,p.who);
  if(p.k==="calm"){FE.calm();if(sheet){delete sheet.feel;save()}return}
  if(p.k==="talk"&&sheet&&!sheet.hid&&p.id===sheet.id){sheet.talking[p.pid]=Date.now();return sheet.paint()}
  if(p.k==="sec"&&(p.i===0||p.i===1)){const w=crew().find(x=>x.pid===p.pid);if(w&&g.sec[w.name]!=null){g.ans[w.name]=p.i;save()}return}
  if(p.k==="clip"&&REC()){const w=crew().find(x=>x.pid===p.pid);if(w&&REC().take(p,w)&&sheet){delete sheet.talking[p.pid];sheet.paint()}}
}
let pb=null,pkey="",pt=0,ph=0,mine={};
function clearPhone(){if(pb)pb.remove();pb=null;pkey="";clearInterval(pt);clearTimeout(ph);document.body.classList.remove("saga-on")}
function phone(s,send,pid){
  if(window.GN_MICS)GN_MICS.phone(s&&s.mic||null,send);
  const a=s&&s.ask&&s.ask.done==null?s.ask:null,sec=s&&!a&&s.sec&&pid!=null&&s.sec[pid]!=null&&mine["s"+s.sec[pid]]==null?s.sec[pid]:null;
  if(!a&&sec==null){if(pb)clearPhone();return}
  const key=a?a.id:"sec"+sec;if(key===pkey&&pb&&pb.isConnected){if(a&&!a.f&&pb.querySelector){clearTimeout(ph);pb.querySelectorAll(".feel-phone,.feel-calm:not(:disabled)").forEach(e=>e.remove())}return}   /* somebody else asked for calm */
  clearPhone();pkey=key;
  pb=mk("div","saga-phone"+(a?a.strip?" strip":" big":" secret"));pb.setAttribute("role","dialog");pb.setAttribute("aria-label","Story decision");
  const row=mk("div","saga-po");let me=null;
  if(a){
    /* you, on your own phone, feeling what the room feels. When you've picked, you calm down */
    const own=a.w&&pid!=null&&SH.act&&SH.has(a.w[pid])?a.w[pid]:null;
    if(own){const f=mk("div","saga-pp me");me=SH.act(own,a.m||"calm",{still:FE.still,loop:true});f.append(me);pb.append(f);pb.classList.add("film")}
    else if(a.p&&/^worlds\/story\/cast\/[\w-]+\.webp$/.test(a.p)){const f=mk("div","saga-pp"),im=mk("img");im.alt="";im.src=a.p;f.append(im);pb.append(f);pb.classList.add("film")}
    /* a secret choice: one phone has the question, all the others have a guess to make, and from across the room they look the same */
    const mark=a.h==="secret",you=mark&&a.me===markOf(a.id,pid),other=mark&&!you;
    pb.append(mk("p","eyebrow",a.h==="ballot"?"Secret ballot":mark?"Secret choice":a.strip?"Quick one":s.t),mk("h2","",other?"One of you is deciding in secret. Who is it?":a.q));
    if(a.h)pb.append(mk("p","saga-rule hush",a.h==="ballot"?"Nobody will ever see what you picked.":you?"It's you. Nobody else knows. Keep a straight face.":"It isn't you. Keep a straight face anyway."));else if(a.b)pb.append(mk("p","saga-rule",a.b[0]===pid?"This one is yours, "+a.b[1]+". Nobody else gets a vote.":a.b[1]+" decides this one. Tap what you would do."));else if(a.r)pb.append(mk("p","saga-rule",a.r));
    const bar=mk("div","saga-time"),i=mk("i","saga-bar");bar.append(i);const t0=Date.now();
    const sealed=()=>setTimeout(()=>{if(!pb||!row.isConnected)return;row.textContent="";row.append(mk("p","saga-done",a.h==="ballot"?"Your vote is in.":"Done. Not a word."))},450);
    if(a.h&&mine[a.id]!=null)sealed();
    if(other)(a.n||[]).filter(x=>x[0]!==pid).forEach(([who,name],k)=>{const b=mk("button","saga-opt o"+k%2);b.type="button";b.append(mk("b","",name));b.setAttribute("aria-pressed","false");b.onclick=()=>{if(mine[a.id]!=null)return;mine[a.id]=who;b.setAttribute("aria-pressed","true");send({k:"g",id:a.id,who});if(navigator.vibrate)navigator.vibrate(20);sealed()};row.append(b)});
    else a.o.forEach(([l,sub],k)=>{const b=mk("button","saga-opt o"+k);b.type="button";b.append(mk("b","",l));if(sub)b.append(mk("small","",sub));b.setAttribute("aria-pressed",String(mine[a.id]===k));
      b.onclick=()=>{if(a.h&&mine[a.id]!=null)return;mine[a.id]=k;[...row.children].forEach((c,j)=>c.setAttribute("aria-pressed",String(j===k)));send({k:"v",id:a.id,i:k});if(me&&!me.done){me.done=1;me.play(FE.tense(a.m)?"relief":a.m==="sadness"?"sadness":"joy")}if(navigator.vibrate)navigator.vibrate(20);
        if(a.h)return sealed();if(a.strip)return setTimeout(clearPhone,500);if(a.say&&REC()&&!pb.querySelector(".saga-mic")){const m=REC().mic(a.id,send);if(m)pb.append(m)}};row.append(b)});
    pb.append(row,bar);if(a.strip){const x=mk("button","saga-x","Not now");x.type="button";x.onclick=()=>{const k=pkey;clearPhone();pkey=k;pb={isConnected:true,remove(){}}};pb.append(x)}
    /* a hard decision: the edge of the phone breathes with the TV. No buzzing. One tap makes it all softer, here and on the TV. */
    if(a.f&&FE.tense(a.f)&&!FE.eased&&!FE.still){const e=mk("div","feel-phone "+a.f),q=mk("button","feel-calm","Too much? Calm the screen");q.type="button";pb.append(e,q);
      const go=()=>{const k=FE.level(a.f,(Date.now()-t0)/(a.secs*1000));FE.swell(e,k,true);ph=setTimeout(go,60000/92.3*(k<.4?2:k<.78?1.5:1))};go();
      q.onclick=()=>{clearTimeout(ph);e.remove();q.textContent="Calmer now, for everybody";q.disabled=true;FE.calm();send({k:"calm"})}}
    pt=setInterval(()=>{i.style.transform="scaleX("+Math.max(0,1-(Date.now()-t0)/(a.secs*1000))+")";const v=document.getElementById("vPlayer");if(v&&v.hidden)clearPhone()},200);
    if(navigator.vibrate)navigator.vibrate(a.strip?15:[25,50,25]);
  }else{
    const q=TK.SECRET[sec];pb.append(mk("p","eyebrow","Just you. Nobody else sees this."),mk("h2","",q[0]));
    [0,1].forEach(k=>{const b=mk("button","saga-opt o"+k);b.type="button";b.append(mk("b","",q[1+k]));b.onclick=()=>{mine["s"+sec]=k;send({k:"sec",i:k});clearPhone()};row.append(b)});pb.append(row);
  }
  document.body.append(pb);document.body.classList.toggle("saga-on",!!a&&!a.strip);
}

/* ---------- on the launch screen ---------- */
let panel="";
/* What has happened, for somebody who missed a night or lost the thread: who is who, what the family knows, and one plain line for every night. */
function soFar(){
  const s=season(),b=mk("div","saga-far"),h=t=>b.append(mk("h4","",t)),ul=(l,c)=>{const u=mk(c||"ul");l.forEach(x=>u.append(mk("li","",x)));b.append(u)};
  h("Who we are");ul(PL.FIRST.map(x=>x.text));
  const k=PL.known((s.n-1)%EP.L.length+1);if(k.length){h("What we know");ul(k)}
  const past=[];for(let n=s.n-1;n>0;n--){const p=s.log[n];if(p)past.push(n+". "+epOf(n).t+": "+plain(n)[2+(p.fin!=null?p.fin?1:0:(p.end||0)>>1)])}
  if(past.length){h("Every night so far");ul(past)}
  if(s.items.length){h("In our pockets");ul([list(s.items.slice(-4).map(k=>(MO.QUEST[k]||{item:["something"]}).item[0].replace(/^(A|An|The) /,x=>x.toLowerCase())))+"."])}
  return b;
}
function card(){
  const c=mk("div","saga-card"),s=season(),e=epOf(s.n),prev=s.log[s.n-1],pe=prev&&epOf(s.n-1),w=mk("div","saga-ct"),slow=calm();
  const again=()=>{A.FX.play("pop");c.replaceWith(card())},btn=(t,f,title)=>{const b=mk("button","saga-reset",t);b.type="button";if(title)b.title=title;if(f)b.onclick=f;return b};
  const c1=chan();w.append(mk("p","eyebrow",where(s.n)+" · "+seasonName(s.n)+(s.year>1?" · Year "+s.year:"")),mk("b","",e.t));
  if(slow){w.append(mk("p","","Tonight: "+goal(s.n)+"."));if(pe)w.append(mk("p","","Last time: "+plain(s.n-1)[2+((prev.end||0)>>1)]))}
  else{w.append(mk("p","",pe?"Last time: "+pe.ends[prev.end||0]:e.open[0]));if(c1.id!=="home")w.append(mk("p","saga-rule",c1.n+", "+c1.name+". "+c1.rule))}
  const ends=DB().get("endings",[]).length;if(ends&&!slow)w.append(mk("p","","Endings found: "+ends+" of "+Object.keys(RD.END).length));if(s.n>53&&s.road)w.append(mk("p","saga-rule","The road you picked: "+RD.ROADS[s.road]));
  const row=mk("div","saga-cr");
  const kb=window.GN_KEEP&&GN_KEEP.button();if(kb)row.append(kb);
  [["far","The story so far"],["set","Story settings"]].forEach(([id,t])=>{const b=btn(t,()=>{panel=panel===id?"":id;again()});b.setAttribute("aria-expanded",String(panel===id));row.append(b)});
  const rm=REC()&&REC().roomButton&&REC().roomButton();if(rm)row.append(rm);c.append(w,row);if(panel==="far")c.append(soFar());if(panel!=="set")return c;
  const set=mk("div","saga-cr saga-set2");c.append(set);if(REC()){const r=REC().button();if(r)set.append(r)}
  set.append(btn(slow?"Story: calm":"Story: full",()=>{change(q=>{q.pace=calm()?"full":""});again()},"Calm tells one thing at a time. Full adds side quests, time jumps, other realities, and questions during the games"));
  /* how strong it all feels. The calm story never goes past gentle, and has no frights. */
  const MODES=["full","gentle","still"],m=slow&&FE.set.mode==="full"?"gentle":FE.set.mode,WHY={full:"A heartbeat, a pulse at the edge of the picture and faces that move in hard decisions",gentle:"A softer heartbeat and pulse, and the camera doesn't shake",still:"No heartbeat, and nothing in the story moves"};
  set.append(btn("Feelings: "+m,()=>{FE.put({mode:slow?m==="still"?"full":"still":MODES[(MODES.indexOf(FE.set.mode)+1)%3]});again()},WHY[m]));
  if(!slow){const jb=btn("Jump scares: "+(FE.scares?"on":"off"),()=>{FE.put({scare:!FE.scares});again()},"At most one a night, never in a decision, and it's always somebody from the family"+(FE.set.mode==="full"?"":". They need Feelings: full"));jb.setAttribute("aria-pressed",String(FE.scares));set.append(jb)}
  /* two taps for what can't be taken back */
  const sure=(t,ask,f,title)=>{let on=0;const b=btn(t,()=>{if(!on){on=setTimeout(()=>{on=0;b.textContent=t},5000);b.textContent=ask;return}clearTimeout(on);f();A.FX.play("swoosh");c.replaceWith(card())},title);set.append(b)};
  if(s.n>1||s.year>1)sure("Start the season over","Erase the story so far? Tap again",reset);
  if(!found("*")&&RD.NEW.some(x=>!found(x[2])))sure("Unlock every game","No surprises left? Tap again",openAll,"New games, mini games and bosses show up as the story reaches them. This opens them all now.");
  return c;
}
/* the lobby before the first stop: tonight's title instead of a game nobody has picked yet */
function reset(){DB().del("saga")}
/* for a host who doesn't want to wait for the story: every new game, mini game and boss at once */
/* a dark stage behind the scenes, so the lobby or the last game doesn't flash through between two pictures. Films, votes and mini games lie above it */
let veil=null;
const staged=f=>async o=>{const v=mk("div","saga-veil");if(veil)veil.remove();veil=v;if(document.body)document.body.append(v);try{return await f(o)}finally{shut();setTimeout(()=>v.remove(),350);if(veil===v)veil=null}};
const openAll=()=>{DB().set("found",Object.assign(DB().get("found",{}),{"*":1}));if(A&&A.found)A.found("*")};
/* something the family decided outside the story (beats.js): it goes in the credits too */
function note(kind,x){const g=on()&&G();if(g&&x&&x.q&&g.picks.length<24){g.picks.push({q:String(x.q),a:String(x.a),tr:"",by:"",no:[]});A.saveHost()}}
function lobby(){const t=T();return t&&t.season&&!t.done&&!t.opened?{eyebrow:where(season().n),title:epOf(season().n).t,say:calm()?"Tonight: "+goal(season().n)+".":epOf(season().n).open[0]}:null}
return {init(a){A=a;if(A.store&&"music" in ST)ST.music=()=>A.store.get("music",true)!==false;clearInterval(ticker);ticker=setInterval(tick,250);if(REC())REC().init(a)},calm,begin:staged(begin),between:staged(between),finale:staged(finale),phase,pub,act,phone,card,lobby,lineId,reset,hush,chan,previously,note,found,now(){const t=A&&A.H&&A.H.tour,n=t&&t.season&&!t.done&&t.saga?t.saga.n:season().n;return Object.assign({},epOf(n),{n})},opened,openAll,out,mode,spare,
  _:{get A(){return A},season,epOf,ask,scene,doors,chooseWorld,G,busy,deal,split,later,quest,timeTrip,emerge,caught,thread,wayIn,lastVote,fork,lastNight,road,change,skip:()=>stage&&stage.end()}};
})();
