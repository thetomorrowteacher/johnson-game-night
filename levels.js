/* The levels of the games that only change their settings, their world and a few lines. Games with their own content
   (Run the Block, Get It Together, Run It Back, Space Racer, Ride Out) keep their levels in games/*.js.
   One level: {id, name, say, place, set, min}
     say    what the family is told before it starts        place  a world from places.js
     set    settings for this level only (see `defaults` in the game)      min   how many players it needs
   Flaugin adds pack, Talmbout and Vibe Check add tag (content-more.js), Man Gone adds news. */
window.GN_LEVELS=(function(){
const L=(id,name,say,place,set,more)=>Object.assign({id,name,say,place,set:set||{}},more||{});
return {
/* ---------- STACK ---------- */
uno:[
  L("classic","Level One","Seven cards. First one out wins. You know this one.","circuit",{}),
  L("pass","Pass the Plate","Play a zero and every hand moves along. Don't get attached.","market",{zero:true}),
  L("lucky","Lucky Sevens","A seven that isn't your last card makes everybody else draw.","carnival",{seven:true}),
  L("wildside","The Wild Side","Eight more wilds in the deck. Nothing is safe.","jungle",{wilds:8}),
  L("calm","Easy Like Sunday","No skips, no reverses, no draw twos. Just numbers and wilds.","snow",{plain:true}),
  L("traffic","Rush Hour","Twice the skips and draws. Somebody is going to be mad.","circuit",{acts:2}),
  L("quick","Quick Hands","Only four cards each. Blink and it's over.","arcade",{start:4,drawMode:"one"}),
  L("long","The Long Way Home","Ten cards each. Get comfortable.","snowtrain",{start:10}),
  L("dig","Dig Till You Find It","Nothing to play? Keep drawing until there is.","crystal",{drawMode:"till"}),
  L("single","One at a Time","No doubling up. One card, one turn.","library",{multi:false}),
  L("cold","No Mercy Icefall","Plus sixes, plus tens, and 25 cards in your hand puts you out.","europa",{brutal:true,mercy:25,stack:true}),
  L("storm","Eye of the Storm","Zeros pass, sevens bite, wilds everywhere. Good luck.","storm",{zero:true,seven:true,wilds:6}),
  L("snap","The Boss Room","Five cards, double the trouble. Finish it.","volcano",{start:5,acts:2,wilds:4}),
  L("flip","The Other Side","Every card has a dark side. One Flip and everybody's hand changes.","crystal",{flip:true}),
  L("anything","Anything Goes","The whole deck is wild. No colors, no numbers, no excuses.","carnival",{all:true}),
  L("dares","I Dare You","Somebody plays a Dare on you? Do it, or draw three.","arcade",{dares:true}),
  L("cannon","The Card Cannon","Drawing fires the cannon. Could be nothing. Could be five.","yard",{blast:true}),
  L("jump","Jump In","Got the exact same card? Play it, even when it isn't your turn.","stadium",{jump:true}),
  L("pairs","Two by Two","Partners. You're not out until both of you are out.","harbor",{teams:true},{min:4}),
  L("trade","Hand Me That","Sevens trade hands, zeros pass them, and the shuffle ruins everything.","market",{zero:true,swap7:true,tricks:true}),
  L("sum","Make It Add Up","Two cards that add up to the top card go down together.","academy",{sum:true}),
  L("runs","Get in Line","Three in a row go down together, and one higher fits on any color.","snowtrain",{runs:true,up:true}),
  L("party","The Block Party","Point fingers, pass the pile, and link two people up. When one draws, they both draw.","yard",{party:true,jump:true}),
  L("phases","Three Phases","Finish three phases, then get rid of every card.","cloud",{mode:"phase",phases:"3"}),
  L("colors","True Colors","Phases again, and this time it's all about color.","reef",{mode:"phase",goals:[[["col",5]],[["col",4],["set",3]],[["col",8]]]}),
  L("count","Count to Twelve","Empty your stash first. The piles only go up.","library",{mode:"count"}),
  L("sprint","Short Stash","Five cards in the stash. Blink and it's over.","circuit",{mode:"count",stash:5}),
  L("ten","The Long Climb","The phases go up, and up, and up. Bring snacks.","temple",{mode:"phase",phases:"10"}),
  L("everything","The Whole Junk Drawer","Big draws, trades, jump ins and runs, all at once.","storm",{brutal:true,mercy:25,tricks:true,swap7:true,zero:true,jump:true,runs:true,up:true})
],
/* ---------- SPADES ---------- */
spades:[
  L("porch","The Back Porch","First to 200. No tricks in the rules, only on the table.","bluff",{to:200},{min:1}),
  L("beale","Beale Street Table","A real game, to 300. Loser buys the wings.","beale",{to:300}),
  L("sand","Sandbag Alley","Five extra books cost you fifty. Bid what you mean.","dunes",{to:250,bag:5}),
  L("ten","Ten for Two Hundred","Bid ten or more and it pays double. Miss it and it costs double.","stadium",{to:400,ten:true}),
  L("quick","Lunch Break","Seven cards each. Quick hands, quick mouths.","academy",{to:150,quick:7}),
  L("five","Five Card Fever","Five cards each. One bad book and you're done.","carnival",{to:100,quick:5,bag:3}),
  L("train","The Night Train","Nine cards each, to 200, before the next station.","snowtrain",{to:200,quick:9}),
  L("deep","Down in the Trench","To 300, and bags count every five.","trench",{to:300,bag:5}),
  L("market","Market Rules","Ten pays double and bags cost. Everything has a price.","market",{to:300,bag:5,ten:true}),
  L("harbor","Junkanoo Night","A short one, to 150, before the drums start.","harbor",{to:150}),
  L("cloud","The High Table","Eleven cards each, to 250. Don't look down.","cloud",{to:250,quick:11}),
  L("hot","Hot Sauce Table","Six cards, ten pays double, bags every three. It burns.","volcano",{to:150,quick:6,ten:false,bag:3}),
  L("court","The Sun Court","To 400. This is the one they'll talk about.","temple",{to:400,bag:10,ten:true})
],
/* ---------- SWITCH IT ---------- */
ladder:[
  L("first","First Rung","Three little words, three letters each.","shrooms",{len:3,count:3,time:180}),
  L("classic","The Climb","Four letters, three ladders, three minutes.","academy",{len:4,count:3,time:180}),
  L("up","Taller Every Time","Three letters, then four, then five.","cloud",{up:true,count:3,time:210}),
  L("sprint","Two-Minute Tower","Four short ladders. Two minutes. Go.","circuit",{len:4,count:4,time:120,path:"short"}),
  L("five","High Rise","Five letters. Every rung counts.","crystal",{len:5,count:2,time:210}),
  L("long","The Long Climb","Fewer ladders, but the tallest ones we have.","storm",{len:4,count:2,time:210,path:"long"}),
  L("snow","Icicle Ladder","Three-letter ladders, and they're long ones.","snow",{len:3,count:3,time:150,path:"long"}),
  L("five3","Library After Dark","Three ladders, five letters, four minutes.","library",{len:5,count:3,time:240}),
  L("rush","Elevator's Broken","Five quick ladders before the doors shut.","arcade",{len:3,count:5,time:150,path:"short"}),
  L("temple","The Thousand Steps","Two long ladders, five letters each.","temple",{len:5,count:2,time:240,path:"long"}),
  L("up5","Launch Tower","Five ladders that keep getting taller.","yard",{up:true,count:5,time:270}),
  L("train","Between the Cars","Four letters, four ladders, on a moving train.","snowtrain",{len:4,count:4,time:200}),
  L("top","The Top Floor","Five letters, three long ladders. Bring snacks.","dome",{len:5,count:3,time:270,path:"long"})
],
/* ---------- MAN GONE ---------- */
mafia:[
  L("block","Our Block","Somebody on this street is not who they say they are.","bluff",{}),
  L("woods","Whisper Woods","Nobody walks alone. Somebody always does.","haunt",{day:80},{news:{
    out:["The path was empty this morning, and so was %'s tent.","Something called %'s name last night. % answered.","We found one shoe by the big tree. It was %'s."],
    save:["Something came to the tents, saw Big Mama with a flashlight, and changed its mind.","The trees leaned in, but somebody was sitting up with a skillet."],
    quiet:["The woods held their breath. Everybody's still here.","Only owls last night. We think they were owls."]}}),
  L("train","The Night Train","Nobody gets off between stations. Somebody did.","snowtrain",{day:90},{news:{
    out:["%'s seat was empty at the last stop. The coat is still here.","The lights blinked in car five. When they came back, no %.","The conductor counted twice. % is gone."],
    save:["Somebody tried the door in car five. Big Mama was leaning on it.","A hand reached out in the tunnel and got slapped."],
    quiet:["The train never slowed down. Everybody's in their seat.","A quiet tunnel. That's worse, somehow."]}}),
  L("deep","Station at the Bottom","One mile down. One of you isn't breathing right.","trench",{day:75},{news:{
    out:["The airlock ran at three in the morning. % isn't in the bunk.","%'s helmet is on the hook. % is not.","The cameras went dark by the pump room. So did %."],
    save:["Somebody opened the airlock. Big Mama closed it, with her foot.","The pump room alarm went off, and a whole aunt was already standing there."],
    quiet:["The water knocked on the glass all night. Only the water.","All bunks full. All eyes open."]}}),
  L("ice","Icefall Base","The heater's broken and so is the trust.","europa",{day:80},{news:{
    out:["There were two sets of tracks going out. None of them came back as %.","%'s coffee froze where it was left.","The door was open and the snow was in. % was out."],
    save:["Something scratched at %'s door. No it didn't. Big Mama was scratching back.","The tracks stop right outside a room with the light on."],
    quiet:["No new tracks. Everybody still cold.","The ground sang all night, and nobody went missing."]}}),
  L("fair","Carnival Comet","Everybody is wearing a face tonight.","carnival",{day:70},{news:{
    out:["The mirror maze let everybody out but %.","% won a prize last night. The prize was not coming back.","The wheel stopped with one empty seat, and it was %'s."],
    save:["Somebody in a mask reached over and got a corn dog to the wrist.","The clown came close, then remembered an appointment."],
    quiet:["The music never stopped, and nobody dropped.","All rides, no trouble."]}}),
  L("library","The Endless Library","Shh. Somebody in here is lying quietly.","library",{day:85},{news:{
    out:["% went to find one more book. That aisle isn't there anymore.","There's a new book on the shelf, and it's called %.","The ladder rolled by itself. Then no %."],
    save:["A shelf tipped over. Big Mama tipped it back.","Somebody whispered in the stacks, and somebody's grandmother said SHH."],
    quiet:["Every page still there. Every person too.","Only dust moved last night."]}}),
  L("market","The Floating Market","A thousand boats, one liar.","market",{day:80},{news:{
    out:["%'s boat came back this morning, empty.","% went for noodles at midnight. The noodles are still hot.","A lantern floated by with %'s name on it."],
    save:["Somebody untied a boat in the dark. Big Mama had already dropped the anchor.","A shadow stepped onto the dock and right into a pot."],
    quiet:["Only fish jumped last night.","Every boat's tied up. Every seat's full."]}}),
  L("yard","The Ring Yard","A big ship graveyard. Emphasis on big.","yard",{day:75},{news:{
    out:["The crane moved last night. % didn't get out of the way in time.","%'s radio is still talking. % isn't on the other end.","A door opened in ship nine. % went to look."],
    save:["Something crawled out of ship nine and met a flashlight and an attitude.","The crane swung, and somebody hit the red button."],
    quiet:["Metal settled. People stayed.","Just the rings turning. Everybody answered roll."]}}),
  L("alone","No Big Mama","Big Mama took the night off. Watch your own back.","storm",{mama:false,day:90}),
  L("blind","Nobody Knows Nothing","The Nosy Neighbor moved out. All you've got is a feeling.","shrooms",{nosy:false,day:90}),
  L("two","Double Trouble","Two Opps tonight. They know each other. You don't know them.","haunt",{opps:2,day:100},{min:7}),
  L("fast","Forty-Five Seconds","Short days, long nights, bad decisions.","circuit",{day:45})
],
/* ---------- CHECK YASELF ---------- */
chess:[
  L("board","The Front Line","A regular army. Knock out their King.","temple",{}),
  L("ponies","Pony Express","The Bishops traded in for horses. Everybody jumps.","dunes",{army:"ponies"}),
  L("priests","Slant City","No Knights. Bishops everywhere. Mind the angles.","crystal",{army:"priests"}),
  L("towers","Tower Defense","Rooks, rooks and more rooks. Straight down the block.","circuit",{army:"towers",mins:6}),
  L("queens","Queens' Night Out","Everybody important is a Queen. It's going to be loud.","carnival",{army:"queens",mins:4}),
  L("crowd","Pawn Stars","One King each and a whole lot of pawns.","stadium",{army:"crowd"}),
  L("nocrown","The Queen Stayed Home","No Queens. Do it yourselves.","snow",{army:"nocrown"}),
  L("mixed","Shuffled Up","Same army, all in the wrong places.","shrooms",{army:"mixed"}),
  L("tank","The Stubborn King","Both Kings can take twice the hits. Bring friends.","volcano",{tough:2,mins:7}),
  L("glass","Glass Kings","Kings with half the health. One good rush ends it.","europa",{tough:.5,mins:4}),
  L("rain","Raining Gifts","Chests keep dropping. Grab one before they do.","storm",{rain:2}),
  L("fast","Double Time","Everybody moves twice as fast. So does the trouble.","arcade",{speed:.6,mins:3}),
  L("last","Out of Order","Mixed armies, tough Kings, gifts from the sky.","yard",{army:"mixed",tough:1.5,rain:1,mins:7})
],
/* ---------- BUCKETS ---------- */
buckets:[
  L("tour","The Usual Tour","Earth, the Moon, then Jupiter. Same shot, new gravity.",null,{play:"three",worlds:3},{tour:["earth","moon","jupiter"]}),
  L("light","Light Work","Three little moons. Barely touch it.",null,{play:"three",worlds:3},{tour:["moon","titan","europa"]}),
  L("heavy","Heavy Lifting","Saturn, Neptune, Jupiter. Eat something first.",null,{play:"three",worlds:3},{tour:["saturn","neptune","jupiter"]}),
  L("deep","Way Downtown","Every shot from way out there.",null,{play:"three",worlds:3,spot:"deep"},{tour:["earth","mars","venus"]}),
  L("free","At the Line","Free throws, and it's very quiet.",null,{play:"three",worlds:3,spot:"free"},{tour:["earth","pluto","sun"]}),
  L("race","The Race","Side by side. The gravity switches halfway.",null,{play:"race"},{tour:["earth","moon"]}),
  L("race2","Sun Run","Start in the Blue Hole and finish by the Sun.",null,{play:"race"},{tour:["reef","sun"]}),
  L("race3","Feather Race","From Jupiter to Pluto. Heavy, then nothing at all.",null,{play:"race",spot:"free"},{tour:["jupiter","pluto"]}),
  L("cat","C-A-T","Call your shot. Miss it and you catch a letter.",null,{play:"horse",word:"CAT"},{tour:["earth","moon","mars"]}),
  L("cat2","Sahab's Court","C-A-T again, on worlds Sahab picked.",null,{play:"horse",word:"CAT"},{tour:["titan","venus","reef"]}),
  L("edge","The Edge of Everything","Neptune, Pluto, and a very long way home.",null,{play:"three",worlds:3},{tour:["neptune","pluto","saturn"]}),
  L("fire","Too Close to the Sun","It starts warm and gets worse.",null,{play:"three",worlds:3,spot:"free"},{tour:["venus","mars","sun"]}),
  L("four","Four Corners","Four worlds, one winner.",null,{play:"three",worlds:4},{tour:["earth","reef","titan","jupiter"]})
]
};
})();
