/* "Last time on Adventures with the Johnsons": what every episode opens with, before the opening titles.
   Built like the start of an old action cartoon: a narrator, quick cuts of what really happened, the rivalry, the worst moment, silence, how it ended,
   somebody in the dark who heard all of it, and one question that only tonight can answer.
     keep(g,e,stops,fin)    what is worth remembering of a night. saga.js saves it in the season (last), so it moves to another TV with the season
     from(night,e)          the same from keep.js's logbook, for a night that was played before this file existed
     shots(o)               the shots for scene(): {n, e, end, log, last, road, line, chair, final, calm, note, games, place, turn}. calm: only what somebody has to know tonight,
                            and note is the ending again in plain words. Empty on the very first night
     hook(n, road)          the question for tonight
   The narrator's own lines (HOOK and SAID) never change, so they can get a voice: tools/saga-lines.js lists them. */
window.GN_SAGA_RECAP=(function(){
"use strict";
/* One for each episode. It asks what the episode is about and never tells what happens. */
const HOOK={
1:"New year, same ship, and a universe that still hasn't learned to leave us alone. Will we choose any differently this time?",
2:"But tonight, an hour goes missing, and dinner was in it! Can we find six o'clock before the whole Moon goes to bed hungry?",
3:"But who sells the rain? And what does it cost to make it stop? Tonight, we go see the man with the bill!",
4:"A blank page, in the one book that can't have one! Can we fix the almanac before a whole harvest goes wrong?",
5:"But a new captain has taken the ship, and there's hair all over the chair! Is this the end of Ennis' command?",
6:"Two sisters! One bridge! And nobody's speaking! Can we keep the rope turning long enough to get across?",
7:"One harbor, one stolen warship, and one very dangerous morning. Can we help without getting in the way?",
8:"The music's running backwards, and so are the people! Who is DJ Rewind, and what's waiting at the start of the song?",
9:"One light left in the whole galaxy, and nobody to talk to. What does the lighthouse keeper want from us?",
10:"There's a level in that game, and nobody made it. So who's been playing? Tonight, somebody has to press start!",
11:"Every reunion there ever was! Eleven Uncle Rays! One grill! Will anybody make it out with a plate?",
12:"Our own ship, on trial! What has Morpheus been hiding, and can we handle the truth about it?",
13:"The noise has a word in it, and the word is HOME. Where is Blip trying to take us? Tonight, we follow it!",
14:"New season! New roommate! And something on this ship is very, very hungry. Who ate the cereal?",
15:"One bag of gold, gone! And everybody in Cairo is looking right at us! Can we clear the family's name?",
16:"Somebody's playing us on television, and somebody in the last scene is leaving. Who wrote that ending?",
17:"Gravity called in sick! How do you win a championship when nothing comes down?",
18:"Three hundred years old, and no date! Can the four of us find a plus one for a dragon?",
19:"Two turntables, one hot night, and the lights are about to go. Can we keep the party alive?",
20:"Somebody lost a planet, and it looks a lot like ours! Has anybody got the receipt?",
21:"First period has lasted four days! What does it take to ring that bell?",
22:"Two cats, one ship! Which one's ours? And what does the other one know?",
23:"A train that only stops for people who are ready to go. Are we? All aboard, and keep your voice down!",
24:"Lot forty belongs to us, and nobody remembers what's in the box. What did we forget?",
25:"There's a hole in the middle of the music, and Blip is scared of it. What's hiding on the air?",
26:"It eats sound, and we're the loudest family in space! Has Blip already packed a bag?",
27:"Sunday morning, and not one sound! No choir! No birds! No bacon! What did the Quiet do to Neo Memphis?",
28:"A whole ocean, hidden in one grain of sand! How small would you go to get it back?",
29:"A rocket on the pad, and one woman checking the numbers. Can she find her place with the sound turned off?",
30:"Two in the morning, and one dryer still turning. Who's folding all those socks?",
31:"An engine with no sound, and a sky full of people watching! Can Bessie Coleman bring it down?",
32:"The whole block got up and left! Where do you go when your street won't stay put?",
33:"One sneeze, and the kitchen's gone! Can we cure Morpheus before the bathroom gets any more 1985?",
34:"There's an egg behind the engine, it's the size of a couch, and it's moving! Who's going to be home when it hatches?",
35:"The bell's ringing, and we know who's out there. Would you open the door?",
36:"Nine hundred cameras, one house, and somebody goes home every week! Who signed that contract?",
37:"Two armies! One dinner! And we're the ones carrying the plates! Will anybody make it to dessert?",
38:"One song it could never eat, and nobody knows how it ends. Have we had the missing line all along?",
39:"This is it! The bottom of the silence! What's been sitting down there in the dark, and who left the light on?",
40:"Home at last! So why is somebody else's name on the mailbox?",
41:"An Earth where cats run everything! What has Sahab not been telling us?",
42:"Every book that almost got written, and a whole shelf with our name on it! Do we dare open one?",
43:"Two in the morning, and the sun won't get up! How loud does a street have to be?",
44:"Two of them! One breakfast table! Which Ennis is the real one?",
45:"Everything's right! The house! The mailbox! The stair! So who's that on the phone, and why are they scared?",
46:"Four hundred dragons, and only so much sky! Who told them there'd be food?",
47:"It's bigger on the inside! Can anybody find the way out of Mama's purse before the last hymn?",
48:"A hundred years of the last day of summer! Who's going to tell those kids to come inside?",
49:"One minute till closing, and one second chance! Whose name is going on it?",
50:"No engine! No signal! No time! Who do you call when you've helped everybody?",
51:"Home's right there! So why is nobody landing the ship?",
52:"The key fits, the stair creaks, and there's a knock at the door. After all this way, are we finally home?",
53:"But that's not Blip at the door! Who's been waiting on us, and what did we promise them?",
58:"Every channel, gone! No music! No Morpheus! And two hours to get to dinner! What's behind the last door?",
59:"We know that room. We know that chair. Tonight, will it finally turn around?",
60:"Sunday, four o'clock. One table, one Chair, and one last vote. How does it end? That's up to you!",
pull:{54:"The wire goes down and down, and something's pulling back! What's holding the other end?",55:"Stop! Go! And nothing in between! Can one good idea slow the whole thing down?",56:"Eleven million phone numbers, and one long afternoon! What happens when everybody calls at once?",57:"One wall, nine thousand cables, and one that says please leave on. Do we pull the plug?"},
seat:{54:"Gray coats, and they fit! Can we walk in the front door of the Static and still walk out as ourselves?",55:"One bus, one seat, and one word the Static never understood. Can we learn how to say it?",56:"Two promotions, a corner office, and no jokes since Thursday! Is there any Ennis left in there?",57:"Eight people who have never once disagreed! What happens when somebody clears their throat?"},
table:{54:"Nine cards! Seven strangers! One very large table! Will anybody come to dinner?",55:"A yellow kitchen, a long time ago, and everybody's watching the door. What happened that Sunday?",56:"Three in the morning, and the chicken's frying! Who's paying for all this gas, and can they keep a secret?",57:"There's a storm over that table, and it's made of words! How do you stop an argument that old?"}
};
const SAID={on:"Last time on",show:"Adventures with the Johnsons",sub:"Game Night",but:["But then…","But just when it looked safe…","And then everything changed."],one:["It all came down to one question","One last choice. No take-backs"],dark:["And somebody in the dark was listening","And far away, somebody was watching"],now:["And tonight","And now, tonight"]};
/* What the narrator says out loud where the words on the screen are different every time: who chose what, who lost the vote. */
const TELL={title:"Last time, on Adventures with the Johnsons… GAME NIGHT!",pick:["We had a choice to make.","Somebody had to decide, and fast.","There was no easy way out."],
  rival:["But not everybody agreed!","And somebody did not like it one bit."],stops:["And every stop was ours!","We won some. Some got away.","And not one stop went our way."],scar:"But we paid for it.",
  won:n=>n.toUpperCase()+". Ours!",lost:n=>n.toUpperCase()+". That one got away!"};
const at=(l,n)=>l[n%l.length];
/* the people who lost a vote make the best rivals */
const RIVAL=["{n} voted the other way, and has not let it go.","{n} said it was a mistake. {n} said it twice.","{n} wanted no part of it, and came along anyway.","{n} would like it on the record that this was not the plan."];
const hook=(n,road)=>n>53&&n<58?(HOOK[road]||HOOK.pull)[n]:HOOK[n];

/* whole sentences only, as many as fit */
function brief(t,max){t=String(t||"");if(t.length<=max)return t;const l=t.match(/[^.!?]+[.!?]+[”"]?\s*/g)||[t];let s="";for(const x of l){if(s&&(s+x).trim().length>max)break;s+=x}return s.trim()}
/* the decision to tell about: the episode's own before any other, and best of all one they fought over */
const SKIP=/^(The Chair's offer|When reality split|Out of chances|The way in|First stop|Stop \d+)$/;
function top(list,e){let b=null,w=-1;list.forEach(p=>{if(p.go||SKIP.test(p.q)||p.q===e.fin[0]||/^Back in “/.test(p.q)||p.by==="static")return;const k=(e.q.some(q=>q[0]===p.q)?3:0)+(p.no&&p.no.length?2:0)+(p.t?1:0);if(k>=w){w=k;b=p}});return b&&{q:b.q,a:b.a,t:b.t||"",no:(b.no||[]).slice(0,2)}}
const some=s=>s.map(x=>[x.game,x.won===false?0:1]);
function keep(g,e,stops,x){return Object.assign({n:g.n,p:top(g.picks,e),s:some(stops),scar:g.scar||"",owed:g.picks.some(p=>p.q==="The Chair's offer"&&p.tr==="k")?1:0},x)}
function from(night,e){if(!night)return null;const p=night.log.filter(l=>l.q).map(l=>({q:l.q.q,a:l.q.o[l.q.r],no:l.q.no,by:l.q.by,go:l.q.go}));return {n:night.n,p:top(p,e),s:some(night.log.filter(l=>l.g).map(l=>l.g))}}

/* three stops are enough: the first, one that got away if there was one, and the last */
function three(s){if(s.length<4)return s;const i=s.findIndex((x,k)=>k&&k<s.length-1&&!x[1]);return [s[0],s[i>0?i:s.length>>1],s[s.length-1]]}
function shots(o){
  if(!o.e||!o.log)return [];const e=o.e,l=o.last||{},out=[],add=x=>x&&out.push(x),name="“"+e.t+"”";
  add({k:"title",eyebrow:SAID.on,title:SAID.show,sub:SAID.sub,cue:"win",tone:"gold",ms:3600,dash:1,say:[TELL.title]});
  if(o.calm)add({k:"cap",eyebrow:name,text:brief(e.open[0],95),say:[brief(e.open[0],95)],mood:"look",tone:"night"});
  else add({k:"cap",eyebrow:name,text:brief(e.open[0],95),say:[brief(e.open[0],95)],mood:"look",tone:"night",move:"push"});
  if(!o.calm){
    three((l.s||[]).filter(s=>o.games[s[0]])).forEach(([g,won],i,a)=>add({k:"cap",at:{game:g},row:1,mood:won?"win":"lose",tone:won?"gold":"cold",eyebrow:o.games[g].name,text:(o.place[g]||o.games[g].name)+(won?i===a.length-1&&i?". Ours too!":". Ours!":". That one got away."),ms:2300,say:[(won?TELL.won:TELL.lost)(o.games[g].name)],cue:won?"reward":"lose",dash:won?1:0,move:"crash"}));
    if(!(l.s||[]).length&&o.log.of)add({k:"cap",row:1,mood:o.log.won*2>o.log.of?"win":"lose",text:o.log.won+" of "+o.log.of+(o.log.won===1?" stops was ours.":" stops were ours."),say:[TELL.stops[o.log.won===o.log.of?0:o.log.won?1:2]],hold:1,ms:2600});
  }
  if(l.p){add({k:"cap",at:{},eyebrow:l.p.q,text:"We said “"+l.p.a.replace(/[.]$/,"")+(/[?!…]$/.test(l.p.a)?"”":".”")+(l.p.t?" "+brief(l.p.t,95):""),mood:"sure",tone:"wonder",say:[at(TELL.pick,o.n)],hold:1});
      if(!o.calm&&l.p.no.length&&!(o.line||[]).length)add({k:"cap",eyebrow:"Not everybody agreed",text:RIVAL[o.n%RIVAL.length].replaceAll("{n}",l.p.no[0]),say:[at(TELL.rival,o.n)],hold:1,mood:"worry",face:o.faceOf(l.p.no[0]),tone:"danger",move:"crash",cue:"question",dash:1})}
  if(!o.calm){
    add((l.scar||o.turn)&&{k:"cap",at:{},eyebrow:at(SAID.but,o.n),text:brief(l.scar||o.turn,125),say:[at(SAID.but,o.n),l.scar?TELL.scar:brief(o.turn,125)],hold:l.scar?1:0,mood:"shock",tone:"danger",cue:"danger",move:"dutch"});
    if(!o.final)add({k:"cap",at:{},say:[at(SAID.one,o.n)+".",e.fin[0]],hold:1,eyebrow:at(SAID.one,o.n),text:e.fin[0]+(o.log.fin!=null?" We said “"+e.fin[o.log.fin?3:1].replace(/[.]$/,"")+".”":""),mood:"worry",tone:"dread",cue:"question",move:"creep"});
  }
  /* black, quiet, and then how it ended */
  add(o.end&&{k:"cap",at:{},eyebrow:o.calm?"How it ended":o.final||"",note:o.calm?o.note:"",text:brief(o.end,150),say:[brief(o.end,150)],mood:o.good?"win":"think",who2:o.crew,cue:"reveal",beat:!o.calm,tone:o.good?"gold":"cold",move:"crane"});
  if(!o.calm){(o.line||[]).slice(0,1).forEach(x=>add(Object.assign({at:{},tone:"wonder",say:[x.text]},x)));
    add(o.chair&&{k:"cap",at:{room:"chair"},say:[at(SAID.dark,o.n)+"."],hold:1,eyebrow:at(SAID.dark,o.n),text:"“"+o.chair+"”"+(l.owed?" And now we owe it a favor.":""),plain:1,tone:"dread",cue:"watch",move:"creep"})}
  add({k:"cap",at:{},eyebrow:at(SAID.now,o.n),text:hook(o.n,o.road),say:(/^But |tonight/i.test(hook(o.n,o.road))?[]:[at(SAID.now,o.n)+"…"]).concat(hook(o.n,o.road)),mood:"sure",tone:"danger",cue:"reveal",beat:false,dash:1,move:"crash"});
  return out;
}
/* every line the narrator can say, for the recording: tools/recap-voice.js */
function lines(all,turn,games,more){const out=new Set([TELL.title,TELL.scar].concat(TELL.pick,TELL.rival,TELL.stops,SAID.but,SAID.one.map(x=>x+"."),SAID.dark.map(x=>x+"."),SAID.now.map(x=>x+"…")));
  games.forEach(n=>{out.add(TELL.won(n));out.add(TELL.lost(n))});Object.values(HOOK).forEach(x=>typeof x==="string"?out.add(x):Object.values(x).forEach(y=>out.add(y)));
  all.forEach(e=>{out.add(brief(e.open[0],95));out.add(e.fin[0]);e.ends.forEach(x=>out.add(brief(x,150)));if(turn(e))out.add(brief(turn(e),125))});more.forEach(x=>out.add(x));out.delete("");return [...out]}
return {HOOK,SAID,TELL,RIVAL,lines,hook,brief,keep,from,shots};
})();
