/* The story as a graphic novel, read out loud. Every episode with a chapter here is told in pages (saga-novel.js) instead of single screens; an episode
   without one is told the calm way (saga.js, saga-plain.js). One narrator reads everything, the family's lines too, until their own voices are recorded.
     L[n]       the chapter of episode n:
       open     pages up to the first decision · ask[0..1] what the narrator says when a decision opens · who[0..1] the one person who decides it alone, or nobody:
                then the family votes · a[q][answer] pages after it
       fork     the story splits at the second decision: fork[answer] has a last break of its own: {more, ask, who, opts:[label,trait,label,trait] when it isn't
                the episode's own third question, a, echo: what is left of it at the end}
       trail    the page before "where to first" · more: the pages before the second decision · won[i], lost[i] after stop 1 and after the last stop before the end · clue, turn pages in between
       call[0]  most stops won, call[1] not: the way to the last decision · ends[0..3] like the episode's own ends · late[0..1] what the first decision led to
       won, lost, late and echo are only words, or a panel when they have a picture of their own
       coda     what happens far away · next: what the narrator says about the next episode
     GO[game]   one line for every place we can fly to · FIRST pages before the very first episode
   A page is a list of rows, a row is a list of panels. A panel:
     t text of the story · q, w something said, and by whom · say what the narrator reads, when it isn't t. A line of somebody's always needs one: “…,” says Eden.
     art a whole picture as it is · bg a place, with who:[somebody, mood] or crew:"gasp" (laugh, gasp, argue, hug) in front · pic:{src,x,y,w} something in it, or a list of them (sound, hand, socks, folded and button are drawn by keep-art.js, more by keep-props.js; w:1 fills the panel)
     u how wide it is in its row · tone the light · sfx big lettering · cue a sound · low: the words at the bottom
   Rules for a new chapter. Every scene starts where the one before it stopped: "then", "but", "so", never "meanwhile" twice. Present tense, "we", said the way
   somebody tells it on a porch. A panel holds one moment and takes under 12 seconds to say. What the family wants tonight is said on the page before the
   first game. The words after a decision have to be true whatever comes next. tools/check-saga.js looks at all of it. */
window.GN_SAGA_BOOK=(function(){
"use strict";
const R="worlds/rooms/",C="worlds/story/cast/",W="worlds/story/",DOOR=R+"deck-back.webp",DECK=R+"deck.jpg",BEDS=R+"quarters-side.webp",HALL=R+"quarters-back.webp",ROOM=W+"chair-room.webp",SHIP=C+"ship-long.webp";
const FIRST=[
 [[{t:"This is the Johnson family. Ennis, Coral, Esse and Eden. And Sahab, who runs the place.",art:W+"choice-equipment.webp",u:2,low:1},
   {t:"A wormhole threw our ship a long, long way from Earth.",bg:"space",pic:{src:SHIP,x:.5,y:.66,w:.82,tilt:-.12},tone:"wonder",cue:"transition"}],
  [{t:"We've been trying to get home ever since.",art:C+"bg-fwd.webp",tone:"night"},
   {t:"Morpheus, the ship's computer, is looking for the way. So far, it's a lot of looking.",bg:C+"bg-over.webp",who:["morpheus"]},
   {t:"But we've got each other. And we've got game night.",bg:R+"vault.jpg",crew:"laugh",tone:"gold"}]]];
const GO={sort:"We land at the Floating Archive, where every word Earth ever wrote down is floating around loose."};
const L={1:{
 open:[
  [[{t:"Four billion miles from home, it's quiet.",bg:"space",pic:{src:SHIP,x:.62,y:.6,w:.44},u:2.2,tone:"night"},
    {t:"The ship is asleep. Even the cat is asleep.",bg:HALL,pic:{src:"cockpit/sahab-nap.webp",x:.5,y:.74,w:.56},tone:"night",u:1.2}],
   [{t:"Then somebody knocks.",bg:DOOR,u:2,tone:"danger",sfx:"Knock knock knock",cue:"knock"},
    {t:"Everybody's up.",bg:BEDS,crew:"gasp",tone:"cold"}]],
  [[{q:"It isn't a rock. Rocks don't knock in rhythm.",w:"morpheus",say:"“It isn't a rock,” says Morpheus. “Rocks don't knock in rhythm.”",bg:C+"bg-fwd.webp",u:1.5},
    {t:"There's nobody out there to knock. There's nobody for four billion miles.",bg:"space",pic:{src:"sound",x:.76,y:.62,w:.3},tone:"cold",u:1.5}],
   [{t:"But there it goes again.",bg:DOOR,tone:"danger",sfx:"Knock knock",cue:"knock"},
    {q:"Somebody should answer it.",w:"eden",m:"smile",say:"“Somebody should answer it,” says Eden.",bg:HALL,tone:"gold"},
    {q:"And what if it gets in?",w:"coral",m:"worry",say:"“And what if it gets in?” says Coral.",bg:HALL,tone:"cold"}]],
  [[{t:"Because if it gets in, it can turn off anything with a wire. And out here, that's the air.",bg:C+"bg-side.webp",tone:"danger",who:["ennis","worry"],u:1.7},
    {t:"So all of us stand at the airlock, and nobody wants to be first.",bg:DOOR,crew:"argue",tone:"night",u:1.5}]]],
 ask:["So. Do we answer it?","It's Esse's window, so this one's all on Esse. Nobody else gets a vote."],who:[null,"essence"],
 a:[[
   [[[{t:"We knock back.",bg:DOOR,who:["essence","sure"],tone:"gold",sfx:"Knock knock",cue:"knock"},
      {t:"And it knocks back faster, like a kid who finally found somebody to play with.",bg:"space",tone:"wonder",pic:{src:"sound",x:.5,y:.6,w:.62},sfx:"Knockknockknock",u:1.5}],
     [{t:"Sahab leaves the room.",bg:HALL,pic:{src:C+"sahab-actions-06.webp",x:.6,y:.62,w:.5},tone:"night"},
      {t:"Then the sound takes off. It goes skipping into the dark, and Morpheus turns the ship to follow.",bg:"space",pic:{src:SHIP,x:.6,y:.64,w:.62,tilt:-.16},tone:"wonder",u:1.7,cue:"transition"}]]],
   [[[{t:"We turn off every light, and we sit in the dark like the rent man's outside.",bg:HALL,crew:"hug",tone:"dread",u:1.5},
      {t:"The knocking gets slower. Then it gets sad.",bg:DOOR,tone:"cold",sfx:"Knock…",cue:"knock"}],
     [{t:"It drifts off into the dark, all by itself.",bg:"space",tone:"cold",pic:{src:"sound",x:.6,y:.66,w:.4}},
      {t:"And we feel bad enough to go after it.",bg:"space",pic:{src:SHIP,x:.6,y:.64,w:.62,tilt:-.16},tone:"wonder",u:1.7,cue:"transition"}]]]],
  [[[[{t:"Esse opens the blinds. There's nothing out there but stars.",bg:BEDS,who:["essence","look"],tone:"night",u:1.3},
      {t:"And one patch of static on the glass, shaped like a hand.",bg:"space",tone:"dread",pic:{src:"hand",x:.62,y:.56,w:.34,tilt:-.06},u:1.5}],
     [{t:"So Esse puts a hand up to match it. And it waves.",bg:BEDS,who:["essence","smile"],tone:"wonder",u:1.6},
      {q:"We do not high five space.",w:"ennis",m:"worry",say:"“We do not high five space,” says Ennis.",bg:HALL,tone:"cold",u:1.4}]]],
   [[[{t:"Esse traces the sound back, and back, and back.",bg:BEDS,pic:{src:C+"essence-actions-07.webp",x:.72,y:.62,w:.3},tone:"wonder",u:1.4},
      {t:"It's older than the ship. It's older than anybody on the ship.",bg:"space",tone:"dread",pic:{src:"sound",x:.62,y:.6,w:.5},u:1.4}],
     [{t:"And it goes straight through our laundry room.",bg:HALL,crew:"gasp",tone:"gold"}]]]]],
 fork:[
  {more:[[[{t:"And now that it's met Esse, it wants to meet everybody. It says good morning like Ennis.",bg:DECK,who:["ennis","worry"],tone:"cold",u:1.4},{t:"It laughs like Eden, and Eden isn't laughing.",bg:HALL,who:["eden","worry"],tone:"dread",u:1.3}]]],
   ask:"That's Eden's laugh, so Eden gets to decide. Everybody else can only shout.",who:"eden",
   a:[[[[{t:"So Eden teaches it our names.",bg:DECK,crew:"laugh",tone:"gold"},
        {t:"It says Eden's first. Eden is going to be impossible about this.",bg:HALL,who:["eden","smile"],tone:"gold",u:1.5}]]],
      [[[{t:"So Eden changes the password, and every door on the ship locks.",bg:HALL,tone:"danger",sfx:"Clunk",u:1.4},
        {t:"That includes the bathroom. Ennis is in the bathroom.",bg:DOOR,who:["ennis","shock"],tone:"cold",u:1.4}]]]],
   echo:{t:"And there's still a hand on Esse's window. Nobody wipes it off.",bg:BEDS,pic:{src:"hand",x:.6,y:.62,w:.3},tone:"night"}},
  {more:[[[{t:"So we follow Esse's trace to the laundry room. And behind the dryer, there's a closet that isn't on any map.",bg:HALL,who:["essence","think"],tone:"cold",u:1.7},
        {t:"It's full of socks. Every sock we ever lost.",bg:DOOR,pic:{src:"socks",x:.5,y:.66,w:.8},tone:"wonder",u:1.4}],
       [{q:"I blamed that dryer for years.",w:"coral",m:"shock",say:"“I blamed that dryer for years,” says Coral.",bg:HALL,tone:"gold"}]]],
   ask:"Most of those are Coral's socks, so Coral gets to decide. Everybody else can only shout.",who:"coral",opts:["Leave a sandwich","h+","Take the socks back","k-"],
   a:[[[[{t:"Coral leaves a sandwich in there, and shuts the door real quiet.",bg:HALL,who:["coral","smile"],tone:"gold",u:1.4},
        {t:"By morning the sandwich is gone. And the socks are folded.",bg:DOOR,pic:{src:"folded",x:.5,y:.66,w:.8},tone:"wonder",u:1.4,cue:"reward"}]]],
      [[[{t:"Coral takes back every single sock.",bg:HALL,who:["coral","sure"],tone:"gold",u:1.4},
        {t:"That night the dryer turns on all by itself. And it sounds like it's crying.",bg:DOOR,tone:"cold",sfx:"Waaah",u:1.4}]]]],
   echo:{t:"And we never lose another sock. We don't ask.",bg:BEDS,pic:{src:"socks",x:.6,y:.62,w:.7},tone:"night"}}],
 trail:[[[{t:"So that's tonight. We follow the knock, and we find out who's knocking.",art:W+"choice-anomaly.webp",u:1.8,low:1},
   {t:"Every game we win, Morpheus hears it a little clearer.",bg:C+"bg-over.webp",who:["morpheus"],low:1,u:1.2}],
  [{t:"And the trail goes three ways.",art:W+"doors.webp"}]]],
 won:["We win, and Morpheus gets a clean piece of the sound. It isn't noise. It's a song, with one part missing.","We win again, and there's more of the song. Now it sounds like somebody talking."],
 lost:["We lose that one, and the sound slips right past us. But we heard it up close. It's a song, with one part missing.","That one gets away from us. But the sound doesn't leave. It follows us home."],
 more:[[[{t:"That night, it knocks again. Only this time, it's at Esse's window.",bg:BEDS,who:["essence","worry"],tone:"cold",sfx:"Tap tap",cue:"knock"}]]],
 clue:[[[{t:"In the morning there's a button on the floor by the airlock. It's gray. Nobody on this ship owns one gray thing.",bg:DOOR,pic:{src:"button",x:.52,y:.68,w:.5},tone:"cold",u:1.6},
   {q:"So who was standing here?",w:"essence",m:"think",say:"“So who was standing here?” says Esse.",bg:DOOR,tone:"dread",u:1.3}]]],
 turn:[[[{t:"And that's when we get it. It was never knocking to get in.",bg:DECK,who:["coral","think"],tone:"wonder",u:1.4,cue:"reveal"},
   {t:"It was knocking to see if anybody would answer.",bg:"space",tone:"wonder",pic:{src:"sound",x:.52,y:.6,w:.86},u:1.4}]]],
 call:[
  [[[{t:"Now Morpheus has enough of the song to play it back. It isn't a warning. It's somebody asking if they can stay.",bg:C+"bg-fwd.webp",who:["morpheus"],tone:"wonder",u:1.5},
     {t:"So here we are, back at the airlock. And it knocks one more time. Soft.",bg:DOOR,tone:"night",sfx:"Knock",cue:"knock",u:1.5}]]],
  [[[{t:"We never got the whole song. We got enough to know it isn't a warning. It's somebody asking if they can stay.",bg:C+"bg-fwd.webp",who:["morpheus"],tone:"cold",u:1.5},
     {t:"So here we are, back at the airlock. And it knocks one more time. Soft.",bg:DOOR,tone:"night",sfx:"Knock",cue:"knock",u:1.5}]]]],
 last:"Last call. Do we open the door?",
 ends:[
  [[[{t:"We open the door. Just an inch.",bg:DOOR,who:["ennis","sure"],tone:"gold"},{t:"And every light on the ship hums our own song back to us. The missing part was us.",bg:DECK,crew:"hug",tone:"gold",u:1.7,cue:"win"}],
    [{t:"Whatever it is, it's small, and it's been by itself for a long time. We call it Blip.",bg:HALL,who:["blip","smile"],tone:"wonder"}]]],
  [[[{t:"We open the door before we're ready, and it rushes in like a draft.",bg:DOOR,crew:"gasp",tone:"danger",sfx:"Whoosh",u:1.5,cue:"danger"},{t:"Every screen on the ship says HEY.",bg:R+"chamber.jpg",tone:"wonder",sfx:"Hey!"}],
    [{t:"It's small, and it's loud, and it fits right in. We call it Blip.",bg:HALL,who:["blip","shock"],tone:"gold"}]]],
  [[[{t:"The door stays shut, and the knocking fades out behind us.",bg:"space",pic:{src:SHIP,x:.6,y:.64,w:.62},tone:"cold",u:1.5},{t:"Then the toaster says goodnight.",bg:R+"vault.jpg",crew:"gasp",tone:"wonder"}],
    [{t:"It found its own way in. It's small, and it only wanted company. We call it Blip.",bg:HALL,who:["blip","smile"],tone:"wonder"}]]],
  [[[{t:"We hold the door. But nobody checked the vents.",bg:DOOR,who:["coral","shock"],tone:"danger",u:1.4,cue:"danger"},{t:"And now something in the wall is learning how to laugh.",bg:HALL,tone:"dread",sfx:"Heh heh heh",u:1.4}],
    [{t:"It's small, and it's got jokes. We call it Blip.",bg:HALL,who:["blip","shock"],tone:"gold"}]]]],
 late:["It never forgets that we knocked back. Some nights, it plays our knock in the pipes.","It never forgets the night the lights went out. When it feels left alone, it flickers them."],
 coda:[[[{t:"And far away, in a room full of screens, somebody in a big chair sits up.",art:ROOM,tone:"dread",low:1,cue:"chair",u:1.5},
   {q:"Something of ours is missing. Find out who opened the door.",w:"chair",say:"“Something of ours is missing,” says the voice in the chair. “Find out who opened the door.”",bg:"chair",tone:"dread",u:1.5}]]],
 next:"That's one. Next time: Big Mama's Missing Hour."
}};
const of=n=>L[n]||null;
/* every line the narrator has to read for a chapter, once */
function lines(n){const out=[],b=n?L[n]:{first:FIRST},add=s=>{if(s&&!out.includes(s))out.push(s)};
  const walk=x=>{if(typeof x==="string")return add(x);if(Array.isArray(x))return x.forEach(walk);if(x&&(x.t||x.q))return add(x.say||x.t);if(x)Object.keys(x).forEach(k=>k==="who"||k==="opts"||walk(x[k]))};walk(b);return out}
return {L,FIRST,GO,of,lines};
})();
