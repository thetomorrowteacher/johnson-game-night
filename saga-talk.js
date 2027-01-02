/* What the crew says to each other all night, whatever the episode is about. saga.js picks from here and doesn't repeat a line until
   the rest have had a turn. A conversation is a list of [speaker, line]. Everybody talks their own way:
   ennis: plans too much, dry. coral: runs this ship, never raises her voice. essence: fixes things, few words. eden: loud, hungry, fearless.
   morpheus: the ship's computer, polite, doesn't get jokes. blip: the little signal, ALL CAPS, new to being alive. sahab: a cat.
   PLACE: how each game is described when the family picks where to go next, [place, one reason, one catch].
   WRONG: wrong turns, [what happens, choice, choice, the bad one (0 or 1), what goes wrong, what the other one does]. The family can go back or live with it.
   SECRET: one question for one phone only, [question, A, B, credits line if A, credits line if B]; {n} is the player's name. */
window.GN_SAGA_TALK=(function(){
"use strict";
const N="ennis",C="coral",Z="essence",D="eden",Q="sahab",M="morpheus",X="blip";
const t=(...l)=>l;
const won=[
 t([D,"Who did that? WE did that."],[C,"Bring it down one notch."],[D,"we did that."]),
 t([N,"All according to plan."],[Z,"You didn't have a plan."],[N,"I had a plan to get one."]),
 t([M,"Congratulations. I had prepared a sad song."],[C,"Save it."],[M,"I will. For soon."]),
 t([Z,"That was close."],[D,"That was not close."],[Z,"I turned the danger light off so you'd focus."]),
 t([D,"Do we get a trophy?"],[N,"You get the memory."],[D,"So, no trophy."]),
 t([C,"Everybody got everything they came with?"],[N,"I'm missing a shoe."],[Q,"…"],[N,"I see the shoe."]),
 t([X,"WE WON."],[Z,"You were on the other side."],[X,"I SWITCHED WHEN IT GOT GOOD."]),
 t([M,"The chance of that working was four percent."],[D,"And you let us do it?"],[M,"You looked happy."]),
 t([N,"I'd like to thank everybody who believed in me."],[C,"Name one."],[N,"I'd like to thank everybody."]),
 t([Z,"Ship's running smooth."],[N,"Why do you sound worried?"],[Z,"It's never running smooth."]),
 t([D,"Tell Big Mama what we did."],[C,"Which part?"],[D,"Not the middle."]),
 t([C,"I'm proud of y'all."],[D,"Can I get that in writing?"],[C,"It's expired."])
];
const lost=[
 t([D,"We don't talk about that one."],[C,"We're going to talk about that one."],[D,"I knew it."]),
 t([N,"What did we learn?"],[Z,"Don't stand next to you."],[N,"Besides that."]),
 t([M,"I recorded it. Would you like to see it slower?"],[N,"No."],[M,"There is a part where you say “trust me.”"]),
 t([C,"Shake it off."],[D,"I'm shaking."],[C,"Off, baby. Shake it off."]),
 t([Z,"Good news. The ship still flies."],[C,"What's the bad news?"],[Z,"Mostly left."]),
 t([D,"The ref was cheating."],[N,"There was no ref."],[D,"EXACTLY."]),
 t([X,"I LAUGHED. WAS THAT WRONG?"],[C,"A little."],[X,"I WILL LAUGH QUIETER."]),
 t([N,"Technically, we almost won."],[M,"Technically, the Moon is almost cheese."],[N,"Whose side are you on?"]),
 t([Q,"…"],[N,"Don't look at me like that."],[Q,"…"],[N,"Fine. It was my fault."]),
 t([D,"Can we eat about it?"],[C,"We can always eat about it."],[Z,"Finally, a plan."]),
 t([C,"Nobody say anything for ten seconds."],[M,"May I count them?"],[C,"Morpheus."]),
 t([Z,"I can fix it."],[N,"The ship?"],[Z,"I meant our reputation. The ship's harder."])
];
const ship=[
 t([D,"Who ate my leftovers?"],[M,"I have footage."],[N,"Nobody asked you, Morpheus."]),
 t([C,"Why is it cold in here?"],[Z,"Somebody opened a window."],[C,"In SPACE?"]),
 t([N,"I made everybody sandwiches."],[D,"What's in them?"],[N,"Effort."]),
 t([M,"You have eleven missed calls from Big Mama."],[C,"Eleven?"],[M,"Twelve."]),
 t([D,"If we go back in time, do I still have homework?"],[Z,"It'd be on a stone tablet."],[D,"Never mind."]),
 t([Z,"Don't touch that button."],[D,"What's it do?"],[Z,"I don't know. That's why."]),
 t([Q,"…"],[C,"Sahab wants to go left."],[N,"We're not taking directions from a cat."],[M,"Turning left."]),
 t([N,"In my day, we didn't have a talking ship."],[M,"In your day, you called me at two in the morning."],[N,"We were workshopping."]),
 t([C,"Who left a cup on my console?"],[D,"What cup?"],[C,"The one that's floating."]),
 t([D,"I'm bored."],[Z,"We're being chased by a living radio wave."],[D,"I know. Still."]),
 t([M,"I wrote a joke."],[N,"Let's hear it."],[M,"A family walks into a black hole."],[Z,"…And?"],[M,"That is the joke. It takes forever."]),
 t([C,"Seat belts."],[D,"I'm wearing two."],[C,"One of those is the cat."]),
 t([Z,"There's a noise in the engine."],[N,"What kind?"],[Z,"The kind that stops when you check."]),
 t([N,"Family meeting."],[D,"We just had one."],[N,"That was lunch."]),
 t([M,"I have named the vacuum cleaner."],[C,"What did you name it?"],[M,"Steven. Sahab does not respect Steven."]),
 t([D,"Are we the good guys?"],[C,"We try to be."],[Z,"We have parking tickets on nine moons."])
];
/* once Blip is on board */
const friend=[
 t([X,"WHAT IS A NAP?"],[C,"It's when you rest a minute."],[X,"I HAVE BEEN AWAKE SINCE THE FIRST RADIO."],[C,"Baby, go lie down."]),
 t([X,"I LEARNED A SONG."],[D,"Which one?"],[X,"THE MICROWAVE."]),
 t([X,"IS SAHAB MY FRIEND?"],[Q,"…"],[N,"That's a yes."],[Z,"That's not a yes."]),
 t([X,"I MADE DINNER."],[N,"This is a plate of batteries."],[X,"I MADE MY DINNER."]),
 t([X,"DO I HAVE A BIRTHDAY?"],[C,"You do now."],[X,"IS IT TODAY?"],[C,"It can be today."]),
 t([X,"SOMEBODY SAID “BE COOL.” I LOWERED THE HEAT."],[Z,"That's why my fingers hurt."]),
 t([D,"Can you do my voice?"],[X,"CAN YOU DO MY VOICE?"],[D,"I don't sound like that."],[C,"You do."]),
 t([X,"I BROKE SOMETHING. I AM TELLING YOU FIRST."],[C,"Thank you for telling me."],[X,"IT WAS THE OVEN."],[C,"…Thank you for telling me."])
];
/* two or three quick lines in the middle of a game, between its rounds */
const round=[
 t([D,"I'm just getting warm."],[C,"You're sweating."]),
 t([N,"Remember the plan."],[Z,"Which one?"],[N,"The good one."]),
 t([M,"You are being watched."],[D,"By who?"],[M,"By me. I am a fan."]),
 t([C,"Somebody is about to act up."],[N,"Why are you looking at me?"]),
 t([Z,"I ran the numbers."],[D,"And?"],[Z,"Run."]),
 t([Q,"…"],[M,"Sahab has placed a bet."]),
 t([X,"DO IT AGAIN BUT LOUDER."],[C,"Do not do it louder."]),
 t([D,"Watch this next one."],[Z,"That's what you said last time."],[D,"And you watched."]),
 t([N,"I've seen this movie."],[C,"How does it end?"],[N,"I fell asleep."]),
 t([M,"Your heart rates are up."],[C,"It's called having family."]),
 t([Z,"Something's off."],[N,"Off like how?"],[Z,"Like it's letting us win."]),
 t([D,"Nobody told me there'd be a next one."],[C,"There's always a next one."]),
 t([N,"Quick water break."],[Z,"The water's floating."],[N,"Quick water chase."]),
 t([X,"I AM ROOTING FOR EVERYBODY."],[D,"You can't do that."],[X,"IT IS EXHAUSTING."]),
 t([C,"I don't like how quiet that got."],[M,"I can add thunder."],[C,"No, thank you."]),
 t([D,"Did we just make it worse?"],[Z,"Define worse."]),
 t([M,"A stranger outside is waving."],[N,"Friendly waving?"],[M,"It has a clipboard."]),
 t([C,"Fix your face."],[D,"This is my face."],[C,"Fix your other face."])
];
const retry=[
 t([N,"Okay. That was practice."],[Z,"It didn't say practice."],[N,"It never does."]),
 t([D,"Put me back in."],[C,"You were never out."],[D,"Then put me MORE in."]),
 t([M,"I have changed the room."],[C,"Did you make it easier?"],[M,"I made it different."]),
 t([Z,"I know what we did wrong."],[N,"What?"],[Z,"All of it. But in order."]),
 t([X,"I THOUGHT THAT WAS VERY GOOD."],[D,"We lost."],[X,"YES. BUT LOUDLY."]),
 t([C,"We are not leaving on that."],[N,"Agreed."],[Q,"…"],[C,"Sahab agrees."])
];
/* before the family picks the next world */
const pick=[
 t([M,"Two doors just opened. I can only hold one."],[C,"Then we vote."]),
 t([Z,"I've got two signals."],[N,"Which one's safer?"],[Z,"That's funny."]),
 t([D,"I get to pick."],[C,"We ALL get to pick."],[D,"I get to pick loudest."]),
 t([N,"Fork in the road."],[Z,"We're in space."],[N,"Fork in the space."]),
 t([M,"One of these is a mistake."],[C,"Which one?"],[M,"I would not want to ruin it."]),
 t([Q,"…"],[N,"Sahab's sitting on the map."],[D,"What's under the tail?"]),
 t([X,"I HAVE BEEN TO BOTH. THEY ASKED ME TO LEAVE."],[Z,"Which one asked nicer?"]),
 t([C,"Whatever we pick, nobody complains later."],[N,"Define later."],[C,"Nobody."])
];
/* after the credits */
const tag=[
 t([Q,"…"],[M,"I agree. They did not notice the second cat."]),
 t([D,"Is it over?"],[C,"It's over."],[D,"Then who's driving?"]),
 t([N,"I left the stove on."],[C,"On the ship?"],[N,"On the Moon."]),
 t([M,"I found the leftovers."],[D,"Who took them?"],[M,"Playing footage."],[N,"Unplug it. UNPLUG IT."]),
 t([X,"IS THIS THE PART WHERE WE CLAP?"],[C,"Go ahead, baby."],[X,"I DO NOT HAVE HANDS."]),
 t([Z,"What does this button do?"],[D,"You said never touch it."],[Z,"I got curious."]),
 t([C,"Whose shoe is this?"],[N,"It has six toes."],[C,"That's not what I asked."]),
 t([M,"Big Mama is on line one."],[N,"Tell her we're asleep."],[M,"She says she can see you."]),
 t([D,"Next time, I'm the captain."],[Q,"…"],[D,"Next time, I'm the second captain."]),
 t([N,"To the family."],[Z,"That's grape juice."],[N,"To the family AND the grape juice."]),
 t([X,"GOOD NIGHT, ENNIS. GOOD NIGHT, CORAL. GOOD NIGHT, TOASTER."],[M,"Good night."],[X,"I WAS TALKING TO THE TOASTER."]),
 t([C,"Did anybody lock the door?"],[Z,"Which door?"],[C,"The one that's open."]),
 t([M,"Rolling the blooper reel."],[N,"There's a blooper reel?"],[M,"It is four hours long. It is mostly you."]),
 t([D,"I wrote a song about tonight."],[C,"How's it go?"],[D,"LOUD."]),
 t([Z,"We've got a stowaway."],[C,"Who?"],[Z,"It's a pigeon. It says it knows us."]),
 t([Q,"…"],[N,"Why's the cat wearing my watch?"],[M,"It is not your watch anymore."])
];
/* somebody has something to say about the way the vote went, by the trait of the answer */
const react={
 h:[[C,"That's how we were raised."],[D,"We're so nice. It's embarrassing."],[N,"That's going to cost us. Worth it."],[Z,"Soft. I'd have done the same."],[X,"YOU ARE KIND. I AM TAKING NOTES."],[M,"I have filed that under “family.”"]],
 n:[[D,"LET'S GO."],[C,"I'm going to act like I didn't see that."],[Z,"Bold. Dumb, but bold."],[N,"No turning back. I checked."],[M,"I am holding on to something. I do not have hands."],[X,"AGAIN. DO THAT AGAIN."]],
 b:[[Z,"Finally. Somebody's thinking."],[N,"That's what I would've said."],[C,"See? We can be smart when we want to."],[D,"That was a lot of thinking for one door."],[M,"That was correct. I am as surprised as you."],[X,"I DO NOT GET IT. I LOVE IT."]],
 k:[[N,"There's always a deal."],[C,"I don't know where you learned that."],[D,"I respect the hustle."],[Z,"We're going to owe somebody for that."],[M,"I did not hear that. I hear everything."],[X,"IS THAT ALLOWED? GOOD."]]
};
/* Channel One: everybody voted, and they didn't agree */
const disagree=[["chair","You couldn't agree. I never have that problem."],["chair","So many opinions. I've put them away for you."],[M,"The vote was not unanimous. The Static has rounded it off."],[X,"DISAGREEING IS LOUD. THEY DO NOT LIKE LOUD. I DO."],[C,"We were THIS close."],[Z,"I would've won if you'd all just listened to me."]];
/* nobody voted, or it was a tie */
const nobody=[["chair","Nobody chose. That's all I've ever needed."],["chair","You were quiet. I took that as a yes."],[M,"No answer. The Static has voted for you."],[X,"THEY PICKED FOR US. THEY ALWAYS PICK WHEN IT IS QUIET."],[C,"Somebody pick something. Too late."],["chair","Don't get up. I've done it for you."]];
const outvoted=["{n} would like it on the record: “Not my idea.”","{n} voted the other way, and we'll all be hearing about it later.","{n} did not pick this. Remember that.","{n} was watching a completely different movie."];

const PLACE={
 flaugin:["The ship's lounge","Somebody's got the password, and somebody's lying.","One of us isn't one of us."],
 copycat:["Planet Polly","The snacks are free.","The parrots talk back."],
 glitch:["Neo Memphis, 2147","There's a case nobody's solved.","It never stops raining."],
 agenda:["The Core Hub","The mail came. It's got our names on it.","Everybody's got a secret."],
 think:["A tower with a question on every floor","The lamp at the top has been dark for five hundred years.","One floor at a time. Nobody has to know everything."],
 rules:["The gate at Kesh","It's the shortest way through.","It only says yes and no."],
 taboo:["Say Less City","The whole city runs on whispers.","The alarms can hear you."],
 wave:["Morpheus' dream","It's quiet in there. And pink.","Nobody's come out the same."],
 aintme:["The Grand Meridian","A gold hotel, and nobody on the night shift.","Somebody in our uniform isn't helping."],
 mafia:["Junkanoo Cay","There's a beach and a drumline.","Not everybody on it is real."],
 spades:["The Moon cookout","There's a plate with our name on it.","Uncle Ray's already shuffling."],
 uno:["Inside the arcade","Everything's glowing.","The door only opens for an empty hand."],
 escape:["The locked room","The thing we need is in there.","So are the locks."],
 floor:["Neo Nassau rooftops","You can see the whole city.","You have to win every roof."],
 ladder:["The motherboard","It's a shortcut through Morpheus.","It's one letter wide."],
 buckets:["Four courts, four planets","They play for keeps out there.","Gravity's a suggestion."],
 runback:["The Ring Yard","Earth's lost records are out there.","So is Scrap Daddy."],
 brawl:["The top deck","It settles things.","Nobody gets hurt. Feelings, maybe."],
 page:["The Stuck Books","Two stories, one spine.","Bring somebody you can yell at."],
 racer:["The star road","It's the fastest way anywhere.","We won't be the only ones on it."],
 dnd:["The book in the library","It's a whole other world.","The book has teeth. Also, a dragon."],
 chess:["The cracked kingdom","They'll owe us a crown.","Both kings think they're right."],
 sort:["The Floating Archive","Every word Earth ever wrote down is in there.","Nothing's where it goes, and nothing stays put."],
 lawn:["Our own front porch","The whole block's walking around asleep.","They're coming for the light. Somebody get a slipper."],
 court:["The Core Hub, courtroom mode","Somebody did something, and it's got to be settled.","The judge is a cat."],
 heist:["The floor of the ship","What we need is under there.","We'd have to be ant sized."],
 rush:["The street before sunrise","Somebody's got to wake the sun up.","It only gets up for a band."],
 capcity:["A city in the clouds, made of stories","The towers are shrinking, a floor at a time.","They only grow when somebody tells it good."],
 front:["A hotel on a comet","Every door's shut, and everybody's got a fake name.","Our people are in there. We just have to recognize them."],
 says:["A game show with the lights still on","A hundred neighbors answered. The answers got scrambled.","All we have to do is know our people."],
 rent:["The town that goes in a circle","Every deed in town just went blank.","Somebody's got to own it. Better us than the Static."],
 goods:["Miss Opal's, in the asteroid belt","One corner store, and nothing's where it goes.","The last snacks before Jupiter. Let's help."],
 pot:["Big Mama's kitchen, on Titan","There's one pot, and it belongs to everybody.","Somebody's been in it. I'm not saying who."],
 bingo:["The hall on Saturn's rings","Somebody turned off the loudest room in space.","The lights only come back if we holler."],
 chairs:["The long table","There's nine people who need to get home.","Nobody remembers who sat where."]
};
const WRONG=[
 ["The map says go through the red door. The blue door's humming.","Red door","Blue door",0,"It's a broom closet. It locked behind us. The brooms are not friendly.","The blue door hums us all the way through. It knew the tune."],
 ["There's a bridge up ahead. It's made of light, or it's a drawing.","Walk across","Throw something first",0,"It's a drawing. We're falling, but slowly, and Morpheus is narrating it.","Ennis' other shoe goes straight through. Good shoe."],
 ["A very friendly robot wants to hold our bags.","Hand them over","Keep walking",0,"It's not a robot. It's three raccoons, and now they're dressed like us.","The robot falls apart into three disappointed raccoons."],
 ["The ground's soft here. The long way's an hour.","Cut across","Take the long way",0,"It's not ground. It's somebody's birthday cake, and they're looking at us.","We walk an hour around a cake the size of a stadium. We'd have been in it."],
 ["Something's asleep in the hallway, and it's big.","Tiptoe past","Wake it up politely",0,"Eden's sneakers squeak. It sits up. It sits up some more.","It says good morning and moves over. It thought nobody was ever going to ask."],
 ["The vending machine has one snack left, and it's glowing.","Eat it","Leave it alone",0,"We can see sounds now. The engine is purple, and it's yelling.","The snack climbs out by itself and thanks us."],
 ["We found our own footprints. They're going the other way.","Follow them","Go our own way",0,"We walk in a circle until we meet us. They look tired. They ask US for directions.","Good call. Behind us, somebody who looks like us says a bad word."],
 ["A sign says DO NOT PULL. Under it is a very nice lever.","Pull it","Read the back of the sign",0,"Gravity turns over. We live on the ceiling now, and so does the soup.","The back says SERIOUSLY. We respect a sign with range."],
 ["Two guards. One always lies, and one just likes attention.","Ask the tall one","Ask them both to dance",0,"The tall one sends us straight into the laundry. It's a deep laundry.","Neither one can lie and two-step at the same time. We're through."],
 ["The tunnel splits. One side smells like barbecue.","Follow the barbecue","Take the other side",0,"It's a trap. It's a good one. We can't even be mad. We're in a net, with sides.","From the other tunnel we hear a net drop on nobody, and somebody sigh."],
 ["The elevator's got one button, and it says UP. We're going down.","Press it","Take the stairs",0,"It goes up. It goes up so far that we wave at the ship.","Nine hundred steps, and there's a lady selling lemonade at every hundred."],
 ["The crowd thinks we're the band.","Play along","Tell the truth",1,"They boo the truth. They throw soft fruit. Coral catches one and eats it.","Esse finds a beat on a trash can. We're asked for an encore, and given a ride."],
 ["Border patrol wants to know what's in the box.","Say “nothing”","Say “the cat”",0,"They open the box. Sahab steps out like a head of state. Now there's a form for that.","They look in, see that face, and close the box very gently."],
 ["The water's calm. A little too calm.","Swim it","Build a raft",0,"It's calm because it's holding its breath. It lets go. We're on a different planet.","The raft floats eight feet, turns around, and says it'll take us itself."],
 ["The statue's holding out its hand.","Shake it","Bow",0,"It's got a grip like Uncle Ray. It's not letting go until we hear about its knees.","It bows back. It's been three hundred years, and it still has manners."],
 ["Esse says cut the green wire. Morpheus says cut the red one.","Cut green","Cut red",1,"That was Morpheus' favorite wire. Now the ship only speaks in riddles.","The door slides open. Esse doesn't say a word. Esse doesn't have to."]
];
const SECRET=[
 ["You know who ate Eden's leftovers. Eden's asking.","Tell","Cover for them","{n} told on whoever ate the leftovers.","{n} knows who ate the leftovers, and is taking it to the grave."],
 ["You found a coin that isn't yours.","Keep it","Leave it out","{n} came home one coin richer.","{n} left a stranger's coin where a stranger could find it."],
 ["Sahab wants your seat.","Give it up","Stay put","{n} gave Sahab the good seat.","{n} looked Sahab in the eye and stayed put."],
 ["Morpheus asks if you like the new song. You don't.","Be honest","Be nice","{n} told Morpheus the truth about the song.","{n} said the song was “interesting.”"],
 ["There's a button marked FUN.","Press it","Walk away","{n} is the one who pressed the button.","{n} did not press the button, and thinks about it every day."],
 ["Blip asked you to keep a secret.","Keep it","Tell the crew","{n} is keeping a secret for Blip.","{n} told everybody Blip's secret. It was a surprise party."],
 ["You can see how tonight ends, or not.","Look","Don't look","{n} already knew how it ends.","{n} wanted to be surprised."],
 ["Somebody's crying in the engine room.","Go in","Send Coral","{n} sat in the engine room with somebody until they felt better.","{n} knew exactly who to send."],
 ["The last slice is just sitting there.","Eat it","Split it","{n} ate the last slice. Alone. Standing up.","{n} cut the last slice into five very small slices."],
 ["You broke the good cup.","Confess","Glue it","{n} said “that was me” before anybody asked.","{n} is very good with glue."],
 ["You found the captain's diary.","Read one page","Put it back","{n} read one page. It was all recipes.","{n} put the diary back, and moved it an inch so the captain would know."],
 ["A stranger wants a ride home. It's way out of the way.","Take them","Wish them luck","{n} took the long way, for a stranger.","{n} gave a stranger good directions and a sandwich."],
 ["You could change one thing about tonight.","Change it","Leave it","{n} changed one thing. Nobody's noticed yet.","{n} wouldn't change a thing."],
 ["Your shadow's half a second late.","Ask about it","Say nothing","{n}'s shadow was tired. They talked it out.","{n} is pretending that's normal."],
 ["Uncle Ray dealt you an extra card.","Say so","Say nothing","{n} gave the card back. Uncle Ray was testing you.","{n} still has the card."],
 ["You get to name a star.","Name it after family","Name it after yourself","There's a star out there with a family name on it, thanks to {n}.","There's a star called {n}. It's very bright, and it knows it."]
];
return {won,lost,ship,friend,round,retry,pick,tag,react,nobody,disagree,outvoted,PLACE,WRONG,SECRET};
})();
