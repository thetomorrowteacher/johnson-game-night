/* Beats: the small moments inside a round.
   1. Cut-ins: somebody from the crew leans in at the bottom of the TV with a line, Sahab walks through, something flies by. They never stop the
      game, never take a tap, and never come more than about once a minute.
   2. Events: at a quiet moment between two turns something happens and the whole family decides on their phones. What they pick changes the trip:
      a chance won or lost, points for somebody, a twist that starts right now. One per round at most, and never while a clock is running for somebody's turn.
   A game can add its own lines: beats:{idle:[…],lead:[…],last:[…]} on the plugin, and its own quiet phases: quiet:["ready"]. */
window.GN_BEATS=(function(){
"use strict";
let A=null,key="",began=0,next=0,lead="",said="",box=null,evented="",warned="",prevPhase="";
const quiet=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* where an event can happen without cutting anybody off */
const QUIET={taboo:["ready"],floor:["floor"],spades:["bid"],mafia:["dawn"],wave:["clue"],flaugin:["talk"],copycat:["talk"],glitch:["talk"],agenda:["talk"],ladder:["reveal"]};
/* games that fill the whole screen or have their own people talking */
const BUSY=["says","front","aintme","capcity","think","rent","pot","goods","dnd","runback","brawl","arcade","page","racer","ride","sort","court","heist","lawn","rush","chairs"];
const LINES={
  idle:["I'm not saying anything. I'm just looking.","Somebody in here is way too quiet.","Y'all hear that? Me neither.","Who touched the thermostat? We're in space.","I had a plan. It was a good plan.","That's not how we practiced it.","Did anybody lock the ship?","I need everybody to be serious for one minute.","My phone's at nine percent. So am I.","Nobody look at me. I'm thinking.","I've seen better. I've also seen worse.","This is why we don't invite company.","Somebody's about to be mad.","Quit breathing so loud.","I can feel the comeback.","Remember when this was a calm evening?","Okay, that was smooth.","Hold on, let me put my drink down.","If we lose this, we don't tell anybody.","One of y'all is lying and I love it."],
  lead:["New leader! Don't get comfortable.","Look who's up top!","Oh, so we're doing THIS now.","The view's nice up here, huh?","Somebody check that score. Check it again."],
  tie:["It's tied up! Nobody blink.","Dead even. Lord have mercy.","Same score. Different attitude."],
  last:["Ten seconds! Move!","Clock's about gone, y'all!","Now or never!","That's the clock. GO."],
  hearts:["Last chance, family. No pressure. Some pressure.","This is the one. Sit up straight.","One heart left and I can hear it."]
};
const pick=(k,extra)=>{const list=(extra||[]).concat(LINES[k]||[]);let s=A.store.get("beats",[]),p=list.filter(x=>!s.includes(x));if(!p.length){s=s.filter(x=>!list.includes(x));p=list}const x=A.shuffle(p)[0];A.store.set("beats",s.concat(x).slice(-60));return x};
function clear(){if(box){box.remove();box=null}}
/* somebody leans in from the bottom corner */
function lean(who,mood,text,o){
  o=o||{};clear();if(!A.AV)return;const b=mk("div","beat "+(o.c||"")+(o.right?" right":""));b.setAttribute("aria-hidden","true");
  b.append(A.AV.el(who.av||who,mood,"xl full",who.name||""));if(text)b.append(mk("p","",text));document.body.append(b);box=b;A.sound(o.sound||"lean");setTimeout(()=>{if(box===b){b.classList.add("out");setTimeout(()=>{if(box===b)clear()},400)}},o.ms||3800);
}
/* Sahab walks along the bottom of the screen like nothing is going on */
function stroll(){if(quiet)return;clear();const b=mk("div","beat-cat"+(Math.random()<.5?" back":""));b.setAttribute("aria-hidden","true");const i=mk("i");i.style.backgroundImage="url(avatars/sahab/"+(b.classList.contains("back")?"run-l":"run-r")+".webp)";b.append(i);document.body.append(b);box=b;setTimeout(()=>{if(box===b)clear()},9000)}
/* the Banneker crosses behind everything */
function fly(){if(quiet)return;clear();const b=mk("div","beat-ship");b.setAttribute("aria-hidden","true");const i=mk("img");i.src=GN_EDITION.art("avatars/ship/"+["core","rover","transport"][Math.floor(Math.random()*3)]+".webp");i.alt="";b.append(i);document.body.append(b);box=b;A.sound("ship");setTimeout(()=>{if(box===b)clear()},4200)}
const crew=()=>A.shuffle((A.H.roster||[]).map(p=>A.who(p)));

/* ---------- events ---------- */
/* o: [label, what happens]. What happens gets E (the tools below) and returns the line the TV says about it. */
const EVENTS=[
  {t:"Sahab found a box. It's ticking.",s:"Sahab is very proud of it.",o:[["Open it",E=>E.odds(.65)?E.points("last",3,"It was a clock. An expensive clock."):E.burst("It was not a clock.")],["Throw it out the airlock",()=>"It played a little song on the way out. Everybody feels bad."],["Give it back to the cat",E=>E.points("random",2,"Sahab trades it for something better.")]]},
  {t:"The radio's talking. It knows your names.",s:"Nobody turned the radio on.",o:[["Answer it",E=>E.odds(.5)?E.points("all",1,"It's Blip. \u201cI like this game. Can I watch?\u201d"):E.twist("static","It hangs up. Then the lights flicker.")],["Unplug it",()=>"It was already unplugged."],["Turn it up",E=>E.xp(20,"It's a good song, actually. Everybody plays better.")]]},
  {t:"Morpheus is offering a deal.",s:"\u201cOne chance now, or points for whoever is behind.\u201d",o:[["Take the chance",E=>E.heart(1,"\u201cOne more chance. Don't say I never gave you anything.\u201d")],["Help whoever is behind",E=>E.points("last",4,"\u201cHow kind. How strange.\u201d")]]},
  {t:"Somebody left a door open on deck two.",s:"There's a light on in there.",o:[["Go look",E=>E.odds(.6)?E.points("random",3,"Snacks! Somebody's been hiding snacks."):E.burst("Something looked back.")],["Close it, quietly",E=>E.points("all",1,"Good instincts. Something knocked, once.")],["Send the leader",E=>E.odds(.5)?E.points("lead",2,"The leader comes back with a new hat."):E.points("lead",-2,"The leader comes back without shoes.")]]},
  {t:"There's a button nobody has pressed.",s:"The label says DO NOT.",o:[["Press it",E=>E.odds(.5)?E.twist("over","Overdrive! That's what that does."):E.burst("The label was right.")],["Press it twice",E=>E.odds(.35)?E.points("all",2,"Two presses is the secret. Who knew?"):()=>"It turned on. It turned off."],["Read the label again",E=>E.xp(15,"The back says: thank you for reading.")]]},
  {t:"A small ship wants to dock.",s:"They say they're selling chances.",o:[["Buy one",E=>E.price(E.points("lead",-2),E.heart(1,"The leader paid for it. Say thank you."))],["Ask for a free sample",E=>E.odds(.3)?E.heart(1,"They were so impressed that they said yes."):"They laughed. Then they left."],["Wave them off",()=>"They wave back. It takes a while."]]},
  {t:"The gravity's going out for a second.",s:"Morpheus says to hold on to something.",o:[["Hold on to each other",E=>E.points("all",1,"Awww. Everybody lands together.")],["Hold on to the points",E=>E.points("lead",2,"The leader has a very good grip.")],["Let go",E=>E.odds(.5)?E.points("random",4,"Somebody floated right into first class."):"Somebody's stuck to the ceiling. They're fine."]]},
  {t:"The gray coats are asking about you.",s:"Two of them, at the back door, standing very still.",o:[["Say nobody's home",E=>E.odds(.6)?E.points("all",1,"\u201cUnderstood,\u201d they say, and turn around on the same foot."):E.twist("static","They write something down.")],["Turn the music up",E=>E.xp(20,"They cover their ears and go. Works every time.")],["Invite them to play",()=>"They look at each other. One of them almost says yes."]]},
  {t:"Lost and found is full.",s:"One thing goes home tonight.",o:[["The lucky coin",E=>E.odds(.5)?E.points("random",4,"Heads. Heads is good."):"Tails. Tails is just tails."],["The first aid kit",E=>E.heart(1,"One more chance, slightly used.")],["The mystery sock",E=>E.points("last",2,"There was money in the sock.")]]},
  {t:"Everybody's stomach just growled.",s:"There's time for one thing.",o:[["Share the last plate",E=>E.points("all",1,"One bite each. Best bite ever.")],["Give it to whoever is last",E=>E.points("last",3,"They needed that. They really needed that.")],["Pretend you didn't hear it",()=>"It growled again. Louder."]]},
  {t:"Your future selves are calling.",s:"They look tired. One of them has a cape.",o:[["Ask who wins",E=>E.points("random",2,"\u201cWe're not supposed to say. But it rhymes with\u2026\u201d Click.")],["Ask what went wrong",E=>E.xp(20,"\u201cListen to each other more.\u201d Okay, future.")],["Hang up",()=>"They call back. It's just to say that was rude."]]},
  {t:"The cat has the wheel.",s:"Sahab has never looked more alive.",o:[["Let Sahab drive",E=>E.odds(.55)?E.points("all",2,"That was the best parking job in the galaxy."):E.points("all",-1,"We're going to need a new mailbox. So is somebody else.")],["Take the wheel back",E=>E.points("lead",1,"The leader has scratches and the wheel.")]]},
  {t:"There's a kid's drawing under the door.",s:"It's the whole family. There's one extra person in it.",o:[["Put it on the fridge",E=>E.points("all",1,"It looks good up there.")],["Ask who the extra one is",()=>"On the back, in crayon: \u201cthat's me. -B\u201d"],["Draw them something back",E=>E.xp(25,"You slide it under the door. Somebody giggles in static.")]]},
  {t:"Two doors. One of them's humming.",s:"It's humming your song.",o:[["The humming door",E=>E.odds(.5)?E.heart(1,"Behind it: a karaoke machine and one extra chance."):E.twist("static","It stopped humming when you opened it.")],["The quiet door",E=>E.odds(.5)?E.points("random",3,"A closet. A closet with prizes in it."):"A closet. Just a closet."]]}
];
function tools(){
  const H=A.H,trip=A.trip(),rows=A.standing();
  const who={last:()=>rows.slice(-1),lead:()=>rows.slice(0,1),random:()=>A.shuffle(rows).slice(0,1),all:()=>rows};
  const E={odds:p=>Math.random()<p,
    points(w,n,line){const r=who[w]();r.forEach(p=>trip?A.give(p.pid,n):n>0&&A.xp(p.pid,n*8));return tail(line,r,w,n)},
    heart(n,line){const ok=A.heart(n);if(!ok&&n>0){rows.forEach(p=>A.xp(p.pid,20));return line+" +20 XP each."}return line+(ok?n>0?" +1 chance.":" 1 chance gone.":"")},
    xp(n,line){rows.forEach(p=>A.xp(p.pid,n));return line+" +"+n+" XP each."},
    twist(id,line){if(!H.twist)H.twist=id;return line},
    burst(line){if(window.GN_TWISTS)GN_TWISTS.burst();return line},
    price:(a,b)=>b};
  function tail(line,r,w,n){if(!line)return "";const u=trip?Math.abs(n)+(Math.abs(n)===1?" trip point":" trip points"):n*8+" XP";if(n<0&&!trip)return line;return line+" "+(w==="all"?"Everybody ":r.map(p=>p.name).join("")+" ")+(n>0?"gets ":w==="all"?"loses ":"loses ")+u+"."}
  return E;
}
function event(){
  const H=A.H,t0=Date.now();const seen=A.store.get("events",[]);let pool=EVENTS.filter(e=>!seen.includes(e.t));if(!pool.length){A.store.set("events",[]);pool=EVENTS}
  const e=A.shuffle(pool)[0];A.store.set("events",A.store.get("events",[]).concat(e.t).slice(-EVENTS.length+2));
  const SECS=14;A.hold(SECS*1000+1500);A.sound("surprise");
  GN_GO.vote({eyebrow:"Meanwhile, on the ship",title:e.t,sub:e.s,secs:SECS,opts:e.o.map(o=>({label:o[0]})),done:k=>{if(A.H!==H)return;let r=e.o[k][1](tools());if(typeof r==="function")r=r();
    if(window.GN_SAGA&&GN_SAGA.note)try{GN_SAGA.note("event",{q:e.t,a:e.o[k][0]})}catch(x){}
    A.after();lean(crew()[0]||"sahab",A.shuffle(["shock","win","talk","point"])[0],r,{c:"big",ms:5200,sound:"turnout"})}});
}
/* ---------- the watch ---------- */
function tick(){
  const H=A&&A.H;if(!H||A.mode!=="host"||!A.live()||document.hidden){if(box)clear();key="";return}
  const now=Date.now(),k=H.round+"|"+H.game,P=A.PLUG[H.game]||{},own=P.beats||{};
  if(k!==key){key=k;began=now;next=now+38e3+Math.random()*20e3;lead="";warned="";prevPhase=H.phase;return}
  const turned=H.phase!==prevPhase;prevPhase=H.phase;if(A.busy())return;
  const q=P.quiet||QUIET[H.game]||[];
  if(window.GN_SAGA&&GN_SAGA.calm&&H.tour&&H.tour.season&&GN_SAGA.calm()){if(box)clear();return}   // the calm story: a game is only the game
  if(turned&&q.includes(H.phase)&&evented!==k&&now-began>20e3&&A.people().length&&Math.random()<.6){evented=k;return event()}
  if(BUSY.includes(H.game)||box)return;
  const left=((H.ext&&H.ext.endsAt>now?H.ext.endsAt:H.endsAt)||0)-now,w=k+"|"+H.phase;
  if(left>7500&&left<10500&&warned!==w&&now-began>30e3){warned=w;next=Math.max(next,now+25e3);return lean(crew()[0],"shock",pick("last",own.last),{sound:"hurry"})}
  const s=(H.roster||[]).map(p=>[p.pid,H.scores[p.pid]||0]).sort((a,b)=>b[1]-a[1]);
  if(s.length>1&&s[0][1]>0){const l=s[0][1]===s[1][1]?"tie":s[0][0];if(l!==lead){const was=lead;lead=l;if(was&&now>next-22e3){next=now+45e3;const p=H.roster.find(x=>x.pid===l);return lean(p?A.who(p):crew()[0],p?"win":"shock",pick(p?"lead":"tie",own.lead),{right:true,sound:p?"lead":"tie"})}}}
  if(now>next){next=now+55e3+Math.random()*40e3;const r=Math.random();
    if(H.run&&H.run.hearts===1&&said!==k&&H.run.max>1){said=k;return lean(crew()[0],"think",pick("hearts"),{sound:"heart1"})}
    if(r<.25)return stroll();if(r<.42)return fly();
    lean(crew()[0]||"sahab",A.shuffle(["talk","think","point","idle","sleuth"])[0],pick("idle",own.idle),{right:Math.random()<.5})}
}
return {init(a){A=a;setInterval(tick,1000)},event,lean,stroll,fly,EVENTS,LINES,clear};
})();
