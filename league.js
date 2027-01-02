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
  eden:["Eden","Explorer","Baller and singer who makes friends on every world"],
  sahab:["Sahab","The cat","All sass. Zero balance."]
};
const cut=[8,14,21,27,35,39,45];
const SAY=["In a universe right next door to ours, an inventor built a mind that could turn dreams into real things, and called it Morpheus.",
  "Then Earth ran into trouble. And the answers were out there, across all of space, and all of time.",
  "So one family climbed aboard The Banneker, and started the "+NAME+"!",
  "One dreams it up, and builds it. One sees the whole plan, and makes sure nobody gets left behind.",
  "One flies the ship just by thinking. And one can walk into any world with a ball and a song, and leave with friends.",
  "And then there's the cat. All sass. Zero balance.",
  "They go far. They learn it all. And they bring it back to Earth. Get in!"];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
/* One painted shot, like a panel in a comic: a slow push in, with who it is in the corner. at: seconds before it covers the one below. */
function shot(pic,who,at){const f=el("figure","lg-shot"),i=el("img");i.src="worlds/story/"+pic+".webp";i.alt="";f.append(i);if(at)f.style.setProperty("--at",at+"s");
  if(who){const c=CREW[who],b=el("figcaption");b.append(el("b","",c[0]),el("span","lg-rank",c[1]),el("span","lg-does",c[2]));f.append(b)}return f}
const shots=(...a)=>s=>{const w=el("div","lg-shots");w.append(...a.map((x,i)=>{const f=shot(...x),n=a[i+1];if(n){f.classList.add("then");f.style.setProperty("--go",n[2]-.4+"s")}return f}));s.append(w)};
const crew=form=>GN_CINE.car([{av:"ennis"},{av:"coral"},{av:"essence"},{av:"eden"}],form);
const EARTH='<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="#2f7fc4" stroke="#15130e" stroke-width="5"/><path d="M42 52Q70 26 96 38T92 74Q72 78 70 96T46 104Q22 78 42 52ZM112 92Q140 78 160 96T150 146Q128 168 118 142T112 92ZM118 26Q150 28 166 58Q140 66 126 50Z" fill="#3fa34d" stroke="#15130e" stroke-width="4" stroke-linejoin="round"/></svg>';
const SCENES=[
  shots(["morpheus"]),
  shots(["crew"],["doors",null,5.6]),
  s=>{s.append(crew("transport"));const h=el("p","lg-name");h.append(el("small","","The League of"),"Space and Time Travel",el("small","","Education Corps"));s.append(h)},
  shots(["ennis","ennis"],["coral","coral",4.8]),
  shots(["esse","essence"],["eden","eden",6.4]),
  shots(["sahab","sahab"]),
  s=>{const e=el("div","lg-earth home");e.innerHTML=EARTH;const f=el("div","lg-forms");["transport","rover","core"].forEach((k,i)=>{const c=crew(k);c.style.setProperty("--i",i);f.append(c)});s.append(e,f);const h=el("p","lg-name one");["Go far.","Learn it all.","Bring it back to Earth."].forEach((t,i)=>{const w=el("span","",t+" ");w.style.setProperty("--i",i);h.append(w)});s.append(h)}
];
/* On captions alone the film runs slower, so there is time to look and to read. */
const PACE=.62;
let cur=null;
/* The reading that matches SAY. Empty: the film runs on its captions. voice/league.mp3 is still the reading of the first script. */
const VOICE="";
function stop(){
  if(!cur)return;const c=cur;cur=null;cancelAnimationFrame(c.raf);if(c.off)c.off();if(c.audio){c.audio.pause();c.audio.removeAttribute("src")}
  document.removeEventListener("keydown",c.key,true);document.body.classList.remove("tut-on");c.box.remove();
  if(c.back&&c.back.isConnected)c.back.focus({preventScroll:true});if(c.o.onEnd)c.o.onEnd();
}
function play(o){
  if(cur||!window.GN_AV||!window.GN_CINE)return false;o=o||{};
  const box=el("div","tut league");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","The story of the League");
  const sky=GN_CINE.sky(),stage=el("div","lg-stage"),foot=el("div","tut-foot"),cap=el("p","tut-cap"),dots=el("div","tut-dots");cap.setAttribute("aria-live","polite");
  const bars=cut.map(()=>{const d=el("i"),b=el("b");d.append(b);dots.append(d);return b});
  const skip=el("button","btn-big tut-skip","Skip");skip.type="button";const quit=()=>window.GN_GO?GN_GO.skip(stop):stop();skip.onclick=quit;
  foot.append(cap,dots);box.append(sky,stage,foot,skip);
  const c=cur={o,box,back:document.activeElement,raf:0,t0:performance.now(),audio:null,at:-1};
  document.body.append(box);document.body.classList.add("tut-on");if(window.GN_GO)c.off=GN_GO.add({label:"Skip the film",run:stop});
  c.key=e=>{if(e.key==="Escape"||e.key===" "||e.key==="Enter"){e.preventDefault();e.stopPropagation();if(!e.repeat)quit()}else if(e.key==="Tab"){e.preventDefault();skip.focus()}};
  document.addEventListener("keydown",c.key,true);skip.focus({preventScroll:true});
  if(VOICE&&o.sound!==false){const a=new Audio(VOICE);c.audio=a;a.play().catch(()=>{if(c.audio===a)c.audio=null})}
  const loop=now=>{
    if(cur!==c)return;const a=c.audio;let t=(now-c.t0)/1000*(a?1:PACE);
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
  brawl:["Boxers step into a punch because the push comes from the floor. The legs and hips do most of the work, and the arm delivers it.","A lighter thing flies farther from the same hit. That's Newton's second law: the same push on less mass means more speed.","Falling cats turn themselves around in the air by bending in the middle and twisting each half a different way.","Your eyes and hands need about a quarter of a second to answer something you see. Good players win by guessing what comes next."],
  page:["Before a book goes to print, a person called a copy editor reads every word and fixes the mistakes. Many still mark them in red.","Two people clapping on the same beat don't wait to hear each other. They guess when the next one is coming, and the guess gets better.","A pop-up card works because two halves pull on one fold. Take away one half and nothing stands up.","The oldest stories we have were told out loud long before anybody wrote them down, so every teller changed them a little."],
  racer:["Racing drivers lean and brake because a turn pushes you outward. Bank the road, and the road does some of the pushing back.","There is no air in space, so a real spaceship can't steer with a wheel or wings. It turns by firing small thrusters.","In space nothing slows you down but gravity and your own engines. Voyager 1 has been coasting for most of the time since 1977.","Phones feel which way is down with a chip that has tiny moving parts, smaller than a grain of sand. That's how tilt steering works."],
  ride:["On a roller coaster you feel light over the top of a hill because you and the seat are falling together. Riders call it airtime.","Your phone knows which way it's pointing from a gyroscope: a tiny piece of silicon that shakes all the time and twists a little when you turn.","Most big coasters have no engine on board. A chain or a launch gives them energy at the start, and gravity spends it the rest of the way.","You can feel dizzy on a ride that isn't moving. Your eyes say go, your inner ear says stop, and your brain gets both messages at once."],
  sort:["Things don't float up there because gravity is gone. The space station and everything in it are falling around Earth together, so nothing presses on the floor.",
    "Sorting is how brains and computers find things. Put four ideas in one group, and you only have to remember the group.",
    "The Library of Alexandria sorted its scrolls by subject over 2,200 years ago, and kept a list so people could find them.",
    "Old TVs hissed and sparkled when no station was on. A tiny part of that static was light left over from the start of the universe."],
  park:["The tallest hill on a coaster almost always comes first. The train spends that height as speed, and never gets all of it back.","Flying rides in theme parks barely move at all. The seat tilts a little, the screen does the rest, and your brain fills in the sky.","Falling feels like floating because everything around you is dropping at the same speed. Astronauts feel it all day long.","Garrett Morgan, a Black inventor, patented a traffic signal in 1923 with a third position, a pause between stop and go. Ride operators still work by lights like that."],
  lawn:["Okra came to the Americas from West Africa. In several Bantu languages it's called ki ngombo, and that's where the word gumbo comes from.",
    "Many Black families in the South painted their porch ceilings a soft blue called haint blue. The Gullah Geechee tradition says it keeps restless spirits out.",
    "Sleepwalking happens in the deepest part of sleep, mostly in the first few hours of the night. It's a lot more common in kids than in grown folks.",
    "Yawning really is contagious. People even yawn from reading about it. You might be doing it right now."],
  court:["In a criminal trial, nobody has to prove they didn't do it. The other side has to prove that they did.",
    "Lawyers really do shout objection. A common one is hearsay: telling the court what somebody else said, when that person isn't there to be asked.",
    "Macon Bolling Allen became one of the first Black lawyers in the United States in 1844, in Maine.",
    "Charlotte E. Ray became the first Black woman lawyer in the United States in 1872."],
  heist:["Ants can carry many times their own weight. The smaller a body is, the more muscle it has for what it weighs.",
    "An ant can fall off a table and walk away. Air slows small, light things down long before they land hard.",
    "Water is sticky when you're tiny. A single drop can hold on to an ant like a trap.",
    "Ants follow each other by smell. The first one leaves a trail, and everybody who finds food makes it stronger."],
  rush:["Junkanoo fills the streets of The Bahamas before sunrise on Boxing Day, and again on New Year's Day.",
    "Goatskin drums get warmed by a fire before a rush. Heat pulls the skin tight, and the drum sounds brighter.",
    "Junkanoo costumes are built from cardboard and wire, then covered by hand in thin strips of crepe paper.",
    "In December 2023, UNESCO put Junkanoo on its list of the world's living heritage."],
  capcity:["In a 1977 study, people rated the same statements three times, two weeks apart, and believed the repeated ones more each time, even the false ones. Hearing something again makes it feel true.",
    "Most people spot a lie only a little more than half the time. That's close to flipping a coin.",
    "“Cap” is a word for a lie in Black American slang, and “no cap” means you're serious. Atlanta rappers helped carry it around the world."],
  front:["Mary Ann Evans signed her books George Eliot, so people would read the work before they judged the writer.",
    "Benjamin Franklin had a made-up name at 16. He wrote to a newspaper as a widow called Silence Dogood, and it printed 14 of those letters without knowing who he was.",
    "Everybody has habits in how they write, like favorite words and where the commas go. Experts who study that can often tell who wrote something nobody signed."],
  says:["In the 1890s, W.E.B. Du Bois went door to door in Philadelphia, asking thousands of Black families about their lives. It's one of the first big social surveys in America.",
    "In 1936 a magazine heard from over two million people about who would be president, and still got it wrong. It mostly asked people with cars and telephones.",
    "A good survey picks people at random. About a thousand of them can tell you a lot about a whole country."],
  rent:["In 1920s Harlem, families threw rent parties. A piano player, a plate of food and a little money at the door paid the landlord.",
    "Lizzie Magie patented The Landlord's Game in 1904, to show how rent makes a few people rich. It's the grandmother of the board games about buying streets.",
    "After yellow fever hit Memphis in the 1870s, Robert Church bought up land when everybody else was leaving. He became one of the first Black millionaires in the South.",
    "The Greenwood neighborhood in Tulsa had so many Black owned shops, theaters and hotels that people called it Black Wall Street."],
  goods:["The first store where you picked your own groceries off the shelf opened in Memphis, in 1916. Before that, somebody behind the counter got everything for you.",
    "People who work in stores have a name for pulling things to the front of the shelf so it looks full: facing.",
    "The first thing ever sold with a bar code was a pack of chewing gum, in Ohio, in 1974.",
    "Ceres is the biggest thing in the asteroid belt. It's round like a planet, so scientists call it a dwarf planet."],
  pot:["In the Bahamas, families and friends save together in an asue: everybody puts in the same amount, and each time a different person takes the whole pot, until everybody has had a turn.",
    "Saving clubs like the asue have no contract and no bank. They only work because people trust each other, and they have been around for hundreds of years.",
    "Scientists have a name for this puzzle: the prisoner's dilemma. Everybody does better together, but each person is tempted to go alone.",
    "Titan, a moon of Saturn, is the only moon we know with thick air, clouds and rain. The rain isn't water, though. It's liquid methane."],
  chairs:["Nine people can sit in nine chairs 362,880 different ways. One good clue can throw out most of them.",
    "Before clocks were common, people marked lines on candles and told the time by how far they had burned.",
    "When a puzzle has too many answers, cross out what can't be true. Whatever is left is easier to look at.",
    "Smell is wired close to the parts of the brain that keep memories. That's why one plate of food can bring back a whole room."],
  runback:["Saturn's rings are mostly chunks of water ice, from grains like sand to pieces as big as a house.","Saturn's rings stretch about 280,000 kilometres across, but in most places they are only about 10 metres thick.","Saturn has no solid ground to stand on. It is mostly hydrogen and helium, all the way down until it gets squeezed into liquid.","People really do pick up scrap in space: in 2024 a Japanese satellite flew right up beside an old rocket stage to practise clearing space junk."],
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
  aintme:["Casinos use teams of cameras for the same reason you do: one person sees a hand, and another one sees the whole table.",
    "People who lie aren't always nervous. Checking what somebody said against what happened works better than watching their face.",
    "Nine people in ten would rather lose a little than be called a cheater. That's why saying your number out loud helps."],
  mafia:["Pirates and sailors kept a night watch in shifts, so somebody was always awake while the rest slept.",
    "Being loud is not proof, and being quiet is not either. Look for what somebody did, not how they acted.",
    "Junkanoo is a real Bahamian street parade, held before sunrise on Boxing Day and New Year's Day."],
  think:["In 1732 Muhammad al-Kishnawi, a scholar from Katsina, in what is now Nigeria, wrote about number squares where every row adds up to the same total. He told his readers to never give up on a hard one.",
    "Ahmad Baba of Timbuktu wrote more than 40 books. A library there has his name today, and it keeps over 18,000 old handwritten books and papers.",
    "The Ishango bone was found in Central Africa and may be about 20,000 years old. Somebody cut 168 small lines in it, in three rows, and people still argue about what they were counting."],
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
