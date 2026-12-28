/* Birthday adventures: a small story of its own for the days before somebody's birthday, and the party on the day.
   It has nothing to do with the season: no episode number, nobody from its story, and nothing in the season's drawer.
     GN_PARTY.offer()     the buttons for the lobby and for the first screen, or [] when nobody's birthday is near: [{label, sub, run}]
     GN_PARTY.door()      the same first button for the home screen, which opens the room: {label, run} or null
     GN_PARTY.play(i)     part i. The last part is the party, and it waits for the day itself
     GN_PARTY.busy()      true from the first scene to the last
     GN_PARTY.come()      the room is opened for a birthday, so the lobby doesn't start explaining a game: came() says so, once
   It is on when the edition is a birthday (editions.js). What the family chose is kept on the TV in GN_SAVE, drawer "party":
     {coral:{y:2027, got:{0:[first pick, second pick, mini games won]}}}, and the party remembers it.
   A story is an entry in STORIES. A part:
     {t, sub, open:[shots], q1, at, m1, r1:[won, lost], talk:[shots], q2, m2, end:[won, lost], late:[one line for each second pick, said at the party]}
     A shot is a line of text, or [who, text]. q: [question, A, what it does, B, what it does, who picks alone when they are in the room].
     m: [tag, title, sub], a mini game from side.js. at: {t, at}, a painted place from saga-stage.js.
   The parts never say when the birthday is, how old somebody gets or where anybody lives: this file is public. */
window.GN_PARTY=(function(){
"use strict";
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const NAME={coral:"Coral",ennis:"Ennis",essence:"Esse",eden:"Eden",sahab:"Sahab",morpheus:"Morpheus"},COLOR={coral:"#ff8a70",ennis:"#ffc62e",essence:"#6fd0ff",eden:"#8ee05a",sahab:"#e9e2f5",morpheus:"#43e0ff"};
const STORIES={
coral:{name:"Coral's birthday adventure",parts:[
  {t:"The Day That Walked Off",sub:"Part 1. Something is missing from the calendar.",
    open:["Morpheus checked the calendar this morning. There's a hole in it, right where Coral's birthday goes.",["morpheus","The day is not cancelled. It has walked off. It took a bag."],["coral","How does a whole day pack a bag?"],["eden","Rolling suitcase, probably."]],
    q1:["How do you find a missing day?","Follow the glitter","It goes down the hall, out the airlock and across half a galaxy. Somebody had cake in that bag.","Ask the other days","Tuesday didn't see anything. Tuesday never sees anything. Friday saw it go into the Office of Lost Days."],
    at:{t:"The Office of Lost Days",at:"A planet with no clocks"},m1:["nerve","Take a number","The clerk only helps people with good timing."],
    r1:["The clerk stamps our form twice and waves us through. Nobody has ever been waved through.","Wrong window. The clerk lets us in anyway, because Sahab is sitting on the forms."],
    talk:["The day is on a bench in the back, swinging its feet, with the bag on its knees.","“Every year I show up,” it says, “and every year Coral spends me on everybody else.”",["ennis","That's fair."],["coral","Well, somebody has to know where the scissors are."]],
    q2:["What do we tell it?","This year, we do the work","The day looks at Ennis. Then at Eden. Then at the cat. “All of you?” We nod. The cat blinks, and it counts.","Come see what we planned","We planned nothing. Esse draws a beautiful diagram of nothing. The day likes the balloons in it."],
    m2:["team","Carry its bags","A whole day weighs more than you'd think."],
    end:["The day comes home with us and takes the guest room. It won't unpack until it sees a cake, a guest list and a wish.","We drop a suitcase, and an extra hour rolls out. The day says to keep it. It comes home with us, but it won't unpack until it sees a cake, a guest list and a wish."],
    late:["Nobody asks Coral where the scissors are. Ennis found them. It took two days.","Esse's diagram of nothing is framed on the wall. It's the only thing that went exactly to plan."]},
  {t:"The Cake That Fought Back",sub:"Part 2. Baking is mostly running.",
    open:["Coral's cake needs three things: flour, sugar, and a spoonful of starlight. We have flour.",["essence","I read the recipe twice. Step four just says “Be brave.”"],["ennis","I've been cooking for years. How hard can it be?"],["sahab","…"]],
    q1:["Who's in charge of the batter?","Ennis, from memory","From whose memory, we don't know. It's purple now. It smells incredible.","Esse, by the numbers","Every spoon is level. Every egg is weighed. The batter is perfect, and a little nervous."],
    at:{t:"The Kitchen Nebula",at:"Deep space, 2190"},m1:["move","It's rising","It's rising fast. Hold it down!"],
    r1:["We wrestle it back into the pan. It respects us now.","It gets out of the pan and does one lap of the kitchen. We let it. It needed that."],
    talk:["The starlight grows at the very back of the nebula, on a low branch, like a peach.",["eden","It's warm. It's humming."],["coral","That's the song from every birthday we ever had on this ship."],["morpheus","I have it on file. Ennis is flat in all of them."]],
    q2:["How much starlight goes in?","One careful spoonful","The cake glows like a lamp left on for somebody.","The whole peach","The cake lights up the kitchen, the hall, and a moon next door. The moon says thank you."],
    m2:["brain","Decorate it","Three layers, one steady hand each, and don't let the cat help."],
    end:["It stands up straight, three layers high. The day comes out of the guest room in a robe just to look at it.","It leans to the left. So does the ship, now, a little. The day comes out in a robe to look, and says it's got character."],
    late:["The cake glows softly all through dinner. Nobody needs another light.","The cake is so bright that three ships stop by to ask if this is the space station."]},
  {t:"The Guest List",sub:"Part 3. It got longer.",
    open:["Coral wrote down eight names. We sent eight invitations.",["morpheus","We have received four thousand answers."],["coral","I said eight."],["eden","They all say the same thing. “Coral helped me once.”"]],
    q1:["Four thousand people want to come. What now?","Tell them all yes","The ship makes a sound like a chair pulling up another chair.","Ask what Coral did for them","A bus driver. A lost astronaut. A whole choir. Coral fixed something for each one, and forgot about it by lunch."],
    at:{t:"The Long Table",at:"A world where nobody eats alone"},m1:["brain","Who sits where?","Remember the names. All of them, if you can."],
    r1:["Every seat has the right name on it. Even the astronaut's, and that one's hard to spell.","Two choirs end up at one table. It's the loudest corner of the party, and the best one."],
    talk:["One chair is left over, right in the middle. No name on it.",["essence","Whose is that?"],["ennis","The one who's always standing up to get somebody something."],["coral","Oh. That's me."]],
    q2:["How do we keep Coral in that chair?","Everybody brings one thing","Four thousand plates come through the door. There's nothing left to get up for.","Put the cat on Coral's lap","Those are the rules. You can't get up when there's a cat. Nobody made the rules. The cat made the rules."],
    m2:["talk","Practice the song","All together this time. On the same note, if possible."],
    end:["Four thousand people hit the same note, and the stars lean in. The day has started to unpack.","There are at least nine versions of the song going at once. It's a mess and it's wonderful. The day has started to unpack."],
    late:["Every guest brought one thing. There are eleven potato salads. Coral is being very kind about it.","Sahab has been on Coral's lap for three hours. Nobody has asked Coral for anything in three hours."]},
  {day:true,t:"Coral's Day",sub:"The party. It's today!",
    open:["The day comes out of the guest room, all dressed up. It looks good. It looks like it slept.",["morpheus","Good morning, Coral. There is nothing on your list today. I checked it twice, and then I hid it."],["coral","What am I supposed to do, then?"],["eden","Sit down! That's it. That's the whole plan!"]],
    q1:["Who lights the candles?","Everybody, one each","It takes a while. Everybody says one good thing about Coral before they light theirs. Ennis needs a minute.","The starlight does it","One breath of starlight, and they all catch at once, like a tiny skyline."],
    at:{t:"Coral's Party",at:"The Banneker"},room:"quarters",m1:["team","Get the cake to the table","Four pairs of hands, one very tall cake, and the cat is in the hallway."],
    r1:["It lands on the table without a wobble. The cat walked in front the whole way, like security.","There's a thumbprint in the icing. Nobody's saying whose. It's Eden's size."],
    talk:["LATE",["ennis","Coral, this ship flies on a lot of things. Mostly it flies on you."],["essence","I checked the math on that. It's correct."]],
    q2:["Make a wish, Coral. Keep it or share it?","Keep it secret","Coral closes both eyes and smiles. Nobody asks. Eden almost asks.","Share it with the crew","Coral says it out loud, and that's fine. It was going to come true anyway. We're all standing right here.","coral"],
    m2:["move","Blow them out","Everybody helps. That's a lot of candles, and we're not saying how many."],
    end:["They go out all at once, and for one second there's only starlight. “Same time next year?” says the day. It leaves its bag here.","One candle won't go out. It keeps burning, right there in the middle. “Leave it,” says the day. “That one's mine.” It leaves its bag here."]}
]}};
let A=null,on=false,scene=null;
const id=()=>window.GN_EDITION?GN_EDITION.id():"";
const who=()=>(/^birthday-([a-z]+?)(-soon)?$/.exec(id())||[])[1]||window.GN_EDITION&&GN_EDITION.coming&&GN_EDITION.coming()||"";
const today=()=>/^birthday-/.test(id())&&!/-soon$/.test(id());
const year=()=>new Date().getFullYear();
const got=w=>{const x=GN_SAVE.get("party",{})[w];return x&&x.y===year()?x.got:{}};
const keep=(w,i,v)=>GN_SAVE.patch("party",d=>{if(!d[w]||d[w].y!==year())d[w]={y:year(),got:{}};d[w].got[i]=v});
const people=()=>A&&A.H?A.humans():[];

/* ---------- a scene ---------- */
const readMs=t=>Math.max(2600,1300+String(t).split(/\s+/).length*330);
function backdrop(p,i){
  const P=i>0&&p.at&&window.GN_SAGA_STAGE?GN_SAGA_STAGE.place(p.at):null;if(P)return P;
  const im=mk("img","pty-bg");im.alt="";im.src=GN_EDITION.art("worlds/rooms/"+(p.room||"deck")+".jpg");return im;
}
/* everybody is on stage the whole time, in their party hats. Whoever talks steps forward. */
function show(p,shots,step,mood){
  return new Promise(done=>{
    const h=A.H,box=mk("div","pty"+(step?" there":"")),set=mk("div","pty-set"),words=mk("div","pty-box"),cast={};let i=-1,t=0,off=null,over=false;
    box.setAttribute("role","region");box.setAttribute("aria-label",p.t);words.setAttribute("aria-live","polite");
    ["ennis","coral","sahab","essence","eden"].forEach((k,n)=>{const f=mk("div","pty-who "+k);f.style.setProperty("--i",n);f.append(A.AV.el(k,mood||"idle","xl full",NAME[k]));cast[k]=f;set.append(f)});
    box.append(backdrop(p,step),mk("div","pty-shade"),set,words,mk("p","cine-skip","Next: Enter. Skip: Esc, or use your phone"));document.body.append(box);
    const end=()=>{if(over)return;over=true;clearTimeout(t);clearInterval(watch);document.removeEventListener("keydown",key,true);if(off)off();scene=null;box.classList.add("out");setTimeout(()=>box.remove(),reduce?0:280);done()};
    const next=()=>{
      if(over)return;clearTimeout(t);if(++i>=shots.length)return end();
      const s=shots[i],say=Array.isArray(s),ti=s&&s.title,w=say?s[0]:"";words.textContent="";words.className="pty-box "+(say?"say":ti?"title":"cap");box.classList.toggle("titled",!!ti);
      Object.entries(cast).forEach(([k,f])=>{f.classList.toggle("talk",k===w);A.AV.pose(f.firstChild,k===w&&k!=="sahab"?"talk":mood||"idle")});
      if(ti){words.append(mk("p","eyebrow",s.eyebrow||""),mk("h2","",ti));if(s.sub)words.append(mk("p","",s.sub));if(s.win&&A.FX.confetti)A.FX.confetti(160);A.FX.play(s.win?"solve":"swoosh")}
      else if(say){words.style.setProperty("--c",COLOR[w]);words.append(mk("b","",NAME[w]),mk("p","",s[1]==="…"?"(stares)":s[1]));if(window.GN_SAGA_STAGE)GN_SAGA_STAGE.hum(w,s[1],["essence","eden"].includes(w))}
      else words.append(mk("p","",s));
      t=setTimeout(next,ti?(s.win?6500:3800):s[1]==="…"?1700:readMs(say?s[1]:s));
    };
    const key=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(["Enter"," ","ArrowRight"].includes(e.key)){e.preventDefault();e.stopPropagation();next()}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!e.repeat)window.GN_GO?GN_GO.skip(end):end()}};
    document.addEventListener("keydown",key,true);box.addEventListener("click",next);
    if(window.GN_GO)off=GN_GO.add({opts:shots.length>1?[{label:"Next",run:next},{label:"Skip scene",run:end}]:[{label:"Skip scene",run:end}]});
    const watch=setInterval(()=>{if(A.H!==h)end()},500);scene={end};next();
  });
}
/* ---------- a choice: a hidden mini game, so the phones already know how to show it ---------- */
let Q=null;
const vote={id:"partypick",name:"A choice",hidden:true,secs:0,max:26,card:500,bed:["home","lobby"],suite:"home",bg:"quarters",get eyebrow(){return Q?Q.t:""},
  start(S){
    const q=Q.q,solo=q[5]&&S.hum.filter(p=>p.av===q[5]);S.x.who=solo&&solo.length?solo:S.hum;S.x.v={};S.x.alone=!!(solo&&solo.length);
    const bg=S.box.parentNode.querySelector(".mini-bg");bg.textContent="";bg.append(backdrop(Q.p,Q.step));
    S.big(q[0],S.x.alone?S.x.who[0].name+" decides this one.":"Pick on your phone.");
    const g=S.mk("div","mini-opts n2 pty-opts");S.x.b=[q[1],q[3]].map((l,i)=>{const b=S.mk("button","mini-opt");b.type="button";b.append(S.mk("b","",l),S.mk("div","mini-voters"));b.onclick=()=>vote.pick(S,i);g.append(b);return b});S.box.append(g);
    S.x.key=e=>{const i="12".indexOf(e.key);if(e.key&&i>=0&&!e.metaKey&&!e.ctrlKey){e.preventDefault();e.stopPropagation();vote.pick(S,i)}};document.addEventListener("keydown",S.x.key,true);S.x.stop=()=>document.removeEventListener("keydown",S.x.key,true);
    const pad={t:"btns",q:q[0],b:[{l:q[1]},{l:q[3]}],once:1,change:1},map=S.x.alone?Object.fromEntries(S.pl.filter(p=>!S.x.who.includes(p)).map(p=>[p.pid,{t:"word",big:S.x.who[0].name+" decides",sub:q[0]}])):null;S.pad(pad,map);
  },
  tap(S,p,m){if(S.x.done||!(m.v===0||m.v===1)||!S.x.who.some(q=>q.pid===p.pid))return;S.x.v[p.pid]=m.v;S.mark(p.pid,"in","");S.x.b.forEach((b,i)=>{const w=b.lastChild;w.textContent="";S.x.who.filter(q=>S.x.v[q.pid]===i).forEach(q=>w.append(S.AV.el(q.av,"idle","",q.name)))})},
  tick(S){const n=Object.keys(S.x.v).length;S.meter(1-S.t/20,"");if(!S.x.done&&(n>=S.x.who.length&&n>0||S.t>20))vote.pick(S)},
  end(S){vote.pick(S)},
  /* most votes, a tie or no votes at all is a coin toss */
  pick(S,i){if(S.x.done)return;S.x.done=true;if(i==null){const v=Object.values(S.x.v),a=v.filter(x=>!x).length,b=v.length-a;i=a===b?Math.random()*2|0:a>b?0:1}Q.r=i;S.x.b.forEach((b,k)=>{b.disabled=true;b.classList.toggle("right",k===i)});S.snd("ding",{vol:.35},"accept");S.finish({won:true,wait:1100})}};
if(window.GN_MINI_GAMES)GN_MINI_GAMES.push(vote);
async function ask(p,q,step){Q={p,q,step,t:p.t,r:null};const r=await GN_MINI.play({id:"partypick",title:q[0],sub:""});const v=Q.r;Q=null;return v==null?(r.id?Math.random()*2|0:null):v}

/* ---------- a part from start to end ---------- */
async function play(i){
  const w=who(),S=STORIES[w],p=S&&S.parts[i];if(!p||on||!A||!A.H||A.mode!=="host"||!people().length||GN_MINI.playing()||p.day&&!today())return false;
  on=true;const H=A.H,ok=()=>A.H===H,old=got(w),game=async m=>{const r=await GN_MINI.play({tag:m[0],title:m[1],sub:m[2],from:"party"});return !!r.won};let wins=0,left=true;
  try{
    A.renderHost();
    await show(p,[{title:p.t,eyebrow:S.name,sub:p.sub}].concat(p.open),0);if(!ok())return false;
    const a=await ask(p,p.q1,0);if(a==null||!ok())return false;
    await show(p,[p.q1[2+a*2]].concat(p.at&&!p.day?[{title:p.at.t,eyebrow:"Setting course"}]:[]),0);if(!ok())return false;
    const w1=await game(p.m1);if(!ok())return false;wins+=w1;
    /* the party looks back at what the family did on the way there */
    const late=S.parts.map((x,k)=>x.late&&old[k]?x.late[old[k][1]]:null).filter(Boolean);
    await show(p,[p.r1[w1?0:1]].concat(p.talk).flatMap(s=>s==="LATE"?late:[s]),1);if(!ok())return false;
    const b=await ask(p,p.q2,1);if(b==null||!ok())return false;
    await show(p,[p.q2[2+b*2]],1);if(!ok())return false;
    const w2=await game(p.m2);if(!ok())return false;wins+=w2;keep(w,i,[a,b,wins]);left=false;if(p.day&&window.GN_EDITION)GN_EDITION.played();
    const n=S.parts[i+1];
    await show(p,[p.end[w2?0:1],p.day?{title:"Happy birthday, "+NAME[w]+"!",eyebrow:"From the whole crew",win:true}:{title:n&&n.day?"See you at the party":"To be continued",eyebrow:p.t,sub:n&&!n.day?"Next: "+n.t:"The last part opens on the day.",win:true}],p.day?1:0,"win");
    if(p.day&&window.GN_GEAR)setTimeout(()=>GN_GEAR.bring("birthday-candle","From "+NAME[w]+"'s birthday party. It never went out."),600);
    return true;
  }finally{on=false;if(ok()&&A.H){A.renderHost();A.broadcast()}if(left)A.FX.play("tap")}
}
function offer(){
  const w=who(),S=STORIES[w];if(!S)return [];const g=got(w),n=S.parts.length-1,l=[],next=S.parts.findIndex((p,i)=>!p.day&&!g[i]);
  const add=(i,label)=>l.push({label,sub:S.parts[i].t,run:()=>play(i)});
  if(today())add(n,g[n]?"Play "+NAME[w]+"'s party again":"Start "+NAME[w]+"'s party");
  if(next>=0)add(next,S.name+", part "+(next+1));else if(!today())add(0,"Play "+S.name+" again");
  return l;
}
/* is there a party for this person that nobody has played yet? */
const left=w=>{const S=STORIES[w];return !!S&&!got(w)[S.parts.length-1]};
let from=false;
/* the button on the home screen: it opens the room, and the parts wait in the lobby until somebody has joined */
const door=()=>{const o=A?offer()[0]:null;return o&&{label:o.label,run(){from=true;A.launch(null)}}};
return {init(a){A=a},left,door,come(){from=true},came(){const f=from;from=false;return f},offer,play,busy:()=>on,stop:()=>{if(scene)scene.end()},_:{STORIES,got,who,today}};
})();
