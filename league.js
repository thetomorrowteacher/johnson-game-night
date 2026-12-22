/* The League of Space and Time Travel Education Corps: the story behind the game world.
   GN_LEAGUE.play({sound,onEnd}): the opening film, voiced by voice/league.mp3. `cut` holds the second each scene ends.
   GN_LEAGUE.lesson(game,key): what the crew brings back to Earth when a story game ends. */
window.GN_LEAGUE=(function(){
"use strict";
const NAME="League of Space and Time Travel Education Corps";
const CREW={
  ennis:["Ennis","Founder","Educator, inventor and the mind behind Morpheus"],
  coral:["Coral","Founder","Master strategist who makes sure everyone succeeds"],
  essence:["Esse","Pilot","Gamer and designer who flies in sync with Morpheus"],
  eden:["Eden","Explorer","Baller and singer who makes friends on every world"]
};
const cut=[8,14,21,27,35,39,45];
const SAY=["In a universe right next door to ours, an inventor built a mind that could turn dreams into real things, and called it Morpheus.",
  "Then Earth ran into trouble. And the answers were out there, across all of space, and all of time.",
  "So one family climbed aboard The Banniker, and started the "+NAME+"!",
  "One dreams it up, and builds it. One sees the whole plan, and makes sure nobody gets left behind.",
  "One flies the ship just by thinking. And one can walk into any world with a ball and a song, and leave with friends.",
  "And then there's the cat. All sass. Zero balance.",
  "They go far. They learn it all. And they bring it back to Earth. Get in!"];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const av=(id,mood)=>window.GN_AV.el(id,mood,"xl");
const EARTH='<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="#2f7fc4" stroke="#15130e" stroke-width="5"/><path d="M42 52Q70 26 96 38T92 74Q72 78 70 96T46 104Q22 78 42 52ZM112 92Q140 78 160 96T150 146Q128 168 118 142T112 92ZM118 26Q150 28 166 58Q140 66 126 50Z" fill="#3fa34d" stroke="#15130e" stroke-width="4" stroke-linejoin="round"/></svg>';
const ORB='<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#37e6ff" stroke-width="3"><circle cx="100" cy="92" r="62" fill="#0b5f86" fill-opacity=".45" stroke-width="5"/><ellipse cx="100" cy="92" rx="24" ry="62"/><ellipse cx="100" cy="92" rx="46" ry="62"/><path d="M38 92H162M46 62H154M46 122H154M100 30V154"/><ellipse cx="100" cy="92" rx="94" ry="24" stroke="#c86bff"/><ellipse cx="100" cy="176" rx="58" ry="12"/><ellipse cx="100" cy="176" rx="36" ry="7"/></g></svg>';
function card(id,mood){const c=CREW[id],f=el("figure","lg-card");f.append(av(id,mood),el("b","",c[0]),el("span","lg-rank",c[1]),el("span","lg-does",c[2]));return f}
const SCENES=[
  s=>{const w=el("div","lg-dream"),o=el("div","lg-orb");o.innerHTML=ORB;w.append(av("ennis","idle"),o);s.append(w)},
  s=>{const o=el("div","lg-orbit");["🦕","🏛️","🪐","🚀","🥁","🗿","🤖","⛵"].forEach((t,i)=>{const p=el("i","",t);p.style.setProperty("--i",i);o.append(p)});const e=el("div","lg-earth");e.innerHTML=EARTH;s.append(o,e)},
  s=>{const c=GN_CINE.car([{av:"ennis"},{av:"coral"},{av:"essence"},{av:"eden"}]);s.append(c);const h=el("p","lg-name");h.append(el("small","","The League of"),"Space and Time Travel",el("small","","Education Corps"));s.append(h)},
  s=>{const r=el("div","lg-row");r.append(card("ennis","point"),card("coral","think"));s.append(r)},
  s=>{const r=el("div","lg-row");r.append(card("essence","power"),card("eden","win"));s.append(r)},
  s=>{const c=el("div","lg-cat");c.append(av("sahab","idle"));s.append(c,el("p","lg-name one","Sahab"))},
  s=>{const e=el("div","lg-earth home");e.innerHTML=EARTH;s.append(e,GN_CINE.car([{av:"ennis"},{av:"coral"},{av:"essence"},{av:"eden"}]));const h=el("p","lg-name one");["Go far.","Learn it all.","Bring it back to Earth."].forEach((t,i)=>{const w=el("span","",t+" ");w.style.setProperty("--i",i);h.append(w)});s.append(h)}
];
let cur=null;
/* The reading that matches SAY. Empty: the film runs on its captions. voice/league.mp3 is still the reading of the first script. */
const VOICE="";
function stop(){
  if(!cur)return;const c=cur;cur=null;cancelAnimationFrame(c.raf);if(c.audio){c.audio.pause();c.audio.removeAttribute("src")}
  document.removeEventListener("keydown",c.key,true);document.body.classList.remove("tut-on");c.box.remove();
  if(c.back&&c.back.isConnected)c.back.focus({preventScroll:true});if(c.o.onEnd)c.o.onEnd();
}
function play(o){
  if(cur||!window.GN_AV||!window.GN_CINE)return false;o=o||{};
  const box=el("div","tut league");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","The story of the League");
  const sky=GN_CINE.sky(),stage=el("div","lg-stage"),foot=el("div","tut-foot"),cap=el("p","tut-cap"),dots=el("div","tut-dots");cap.setAttribute("aria-live","polite");
  const bars=cut.map(()=>{const d=el("i"),b=el("b");d.append(b);dots.append(d);return b});
  const skip=el("button","btn-big tut-skip","Skip");skip.type="button";skip.onclick=stop;
  foot.append(cap,dots);box.append(sky,stage,foot,skip);
  const c=cur={o,box,back:document.activeElement,raf:0,t0:performance.now(),audio:null,at:-1};
  document.body.append(box);document.body.classList.add("tut-on");
  c.key=e=>{if(e.key==="Escape"||e.key===" "||e.key==="Enter"){e.preventDefault();e.stopPropagation();stop()}else if(e.key==="Tab"){e.preventDefault();skip.focus()}};
  document.addEventListener("keydown",c.key,true);skip.focus({preventScroll:true});
  if(VOICE&&o.sound!==false){const a=new Audio(VOICE);c.audio=a;a.play().catch(()=>{if(c.audio===a)c.audio=null})}
  const loop=now=>{
    if(cur!==c)return;const a=c.audio;let t=(now-c.t0)/1000;
    /* the voice is the clock while it plays; the wall clock covers silence, a slow load or a blocked sound */
    if(a&&a.currentTime>0&&!a.paused&&!a.ended){t=a.currentTime;c.t0=now-t*1000}
    else if(a&&!a.error&&a.currentTime===0){if(t<1.5)t=0;else{a.pause();c.audio=null;c.t0=now;t=0}}
    if(t>=cut[cut.length-1])return stop();
    const i=cut.findIndex(e=>t<e);
    if(i!==c.at){c.at=i;const s=el("div","lg-scene s"+i);SCENES[i](s);stage.replaceChildren(s);cap.textContent=SAY[i];box.classList.toggle("go",i===2||i===6)}
    cut.forEach((e,n)=>{const s=n?cut[n-1]:0;bars[n].style.transform="scaleX("+Math.max(0,Math.min(1,(t-s)/(e-s)))+")"});
    c.raf=requestAnimationFrame(loop);
  };
  c.raf=requestAnimationFrame(loop);return true;
}
/* Real things worth knowing, one for each place the crew visits. */
const LESSONS={
  buckets:["Gravity pulls harder on bigger, heavier worlds. A ball that takes one second to fall on Earth takes about two and a half on the Moon.",
    "On Jupiter you would weigh about two and a half times what you weigh on Earth. The planet is so big that more than a thousand Earths could fit inside.",
    "Ball players talk about arc because a higher shot comes down steeper, and a steeper ball sees a bigger hoop."],
  dnd:{bbq:"Low, slow heat turns the tough parts of a rib soft. And listening ended this fight faster than swinging could.",
    pyramid:"Memphis, Tennessee is named after Memphis, the ancient capital of Egypt. Both cities grew up beside a great river.",
    bluehole:"Andros really has blue holes, deep flooded caves that breathe with the tide. The Lusca is the Bahamian legend about what lives in them."},
  escape:{kitchen:"A recipe is a list of steps in the right order. So is a computer program.",
    studio:"Stax Records made soul music in South Memphis with Black and white musicians in the same band, while the city around them was still divided.",
    nassau:"In 1718 the pirates' time in Nassau ran out, when a new governor sailed in and offered them a pardon."},
  glitch:["Memory is not a video. Your brain rebuilds the story every time you tell it, so honest people can remember it differently.",
    "Detectives ask more than one witness, because two people can see the same thing and tell two different stories.",
    "A good question starts with what, when, where or how. Yes-or-no questions let a mistake hide."],
  agenda:["Strong negotiators ask why. Two people can want different things for the same reason.",
    "Changing your mind when you hear a better reason is a skill, not a loss.",
    "People trust you more when you can say their side out loud before you argue yours."],
  chess:["Chess began in India about 1,500 years ago, as a game about an army.",
    "The Queen used to be one of the weakest pieces. She became the strongest about 500 years ago.",
    "Chess players win by asking one question before every move: what does the other side want?"],
  mafia:["Pirates and sailors kept a night watch in shifts, so somebody was always awake while the rest slept.",
    "Being loud is not proof, and being quiet is not either. Look for what somebody did, not how they acted.",
    "Junkanoo is a real Bahamian street parade, held before sunrise on Boxing Day and New Year's Day."],
  rules:["Scientists work like this: guess the rule, test it, and pay the most attention when the test says no.",
    "A test that could prove you wrong teaches you more than ten that agree with you.",
    "Computers sort your email the same way this gate does, by checking every message against a rule."]
};
function lesson(game,key){
  const L=LESSONS[game];if(!L)return null;const text=Array.isArray(L)?L[(Math.max(1,+key||1)-1)%L.length]:L[key];if(!text)return null;
  const p=el("div","panel lg-lesson"),d=el("div");const e=el("span","lg-globe");e.innerHTML=EARTH;d.append(el("h3","","Brought back to Earth"),el("p","",text));p.append(e,d);return p;
}
return {play,stop,lesson,playing:()=>!!cur,cut,LESSONS};
})();
