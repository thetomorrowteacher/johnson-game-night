/* The story in plain words. The episodes are written like short tales, full of things nobody explains; this file says what is going on.
   The calm story (saga.js) shows it at fixed moments, always in the same place:
     FIRST       who everybody is and what the family wants, before the very first episode
     L[n]        [tonight's goal, why playing helps, what the last decision led to: first answer, second answer]. The goal is an order: "Find ...".
     ROAD        the same for episodes 54 to 57 on the two other roads (saga-road.js)
     KNOW[n]     what the family has found out about the Static, said once, on the night it happens, and kept in "The story so far"
     ROLE        who somebody is, under their name, the first time they talk in a night
   Rules for new lines: say it so that somebody who missed every other night understands it. No jokes that hide what happened. What the last decision
   led to has to be true whether the night was won or lost. tools/check-saga.js looks at the lengths. */
window.GN_SAGA_PLAIN=(function(){
"use strict";
const FIRST=[
 {eyebrow:"Who we are",text:"This is the Johnson family: Ennis, Coral, Esse and Eden. And Sahab, the cat.",row:true,mood:"smile"},
 {eyebrow:"What we want",text:"A wormhole threw our ship, The Banneker, far away from Earth. We want to get home. Morpheus, the ship's computer, is looking for the way."},
 {eyebrow:"Why we play",text:"Every stop is a different place, and somebody there needs help. Every game we win gets us closer to fixing it.",mood:"sure"},
 {eyebrow:"What's in our way",text:"Something called the Static wants every world to be quiet. We don't know who it is. We're a loud family, so it's watching us.",mood:"worry",tone:"cold"}];
const ROLE={morpheus:"the ship's computer",blip:"a small lost signal",sahab:"the cat",chair:["the voice on the screens","the head of the Static"]};
const L={
1:["Find out who's knocking on our ship","Every game we win helps Morpheus follow the sound.","We let the knocker in. It's a small lost signal, and its name is Blip.","We kept the door shut. The knocker is a small lost signal named Blip, and it found its own way in."],
2:["Find Big Mama's missing hour, so the Moon can eat","Every game we win brings back some of the lost minutes.","We put the missing hour back, and the whole Moon had dinner.","We kept the missing hour in a jar, for a day when we need it."],
3:["Stop the man who makes a whole city pay for the weather","Every game we win gets us closer to his weather machine.","We turned the weather machine off. Neo Memphis got its own sky back.","We gave the weather machine to the city. Now the neighbors decide about the rain."],
4:["Help Mr. Banneker finish the blank page in his almanac","Every game we win gives us one more star to measure.","The almanac was finished, and we didn't put our name on it.","We taught Blip to write. It left a mark of its own in the almanac."],
5:["Get our ship back from Captain Sahab, the cat","Every game we win earns us some respect from the captain.","We took the ship back. Sahab kept the hat.","We let Sahab finish the trip. Sahab knew where to go the whole time."],
6:["Help two sisters make up, so their bridge works again","Every game we win keeps the bridge turning a little longer.","We put the sisters in one room, and they found their way back to each other.","We turned the ropes ourselves until the sisters came to help. They're a team again."],
7:["Help Robert Smalls sail to freedom, without getting in his way","Every game we win keeps us quiet and out of sight.","The white sheet went up. Robert Smalls and everybody on board are free.","We sang, but the white flag is what saved them. Robert Smalls and everybody on board are free."],
8:["Help DJ Rewind, so the music plays forward again","Every game we win turns one song the right way around.","She played the record to the end, and heard her brother sing her name.","We saved a copy of the record, so she can always hear her brother."],
9:["Keep the last lighthouse in the galaxy shining","Every game we win keeps the light on a little longer.","The light runs without her now. The keeper can finally go home.","Everybody takes turns at the lighthouse now, so the keeper is never alone."],
10:["Get Blip's secret level out of the first game cartridge","Every game we win clears one room of the level.","We took the level home. It's the first game Blip ever made.","We erased the level from the cartridge. Blip was sad about it."],
11:["Get every year of the family into one picture","Every game we win brings one more table together.","We squeezed the whole family into one picture.","We took one picture for every year, a whole wall of them."],
12:["Find out what Morpheus lied to us about","Every game we win gives us one more clue for the trial.","We forgave Morpheus. No more secrets on this ship.","Morpheus has to tell bedtime stories to make up for the lie."],
13:["Follow Blip into the noise and find out what it wants","Every game we win makes the noise a little clearer.","Blip wanted a home, so it lives on our ship now.","We closed the door on Blip as kindly as we could. It still wants a home."],
14:["Find out who's eating our food, and make some house rules","Every game we win leads us closer to the hungry one.","A baby signal was hungry. We kept it, and named it Fuzz.","A baby signal was hungry, so we went looking for its family."],
15:["Prove that we didn't steal a bag from Mansa Musa","Every game we win gets one more person to believe us.","We cleared our name, and got the boy a seat at the school.","We cleared our name, and took home a copy of the star charts."],
16:["Change the ending of a TV show about us, before it comes true","Every game we win gets us one page of the script.","We walked into the last scene and wrote a new ending. Nobody leaves the family.","We told Blip to stay, on camera. Nobody leaves the family."],
17:["Cheer up Gravity, so the big game can start","Every game we win makes Gravity feel a little better.","We gave Gravity the night off, and played the game floating.","Gravity came back to work for one quarter."],
18:["Help Old Smokey, the dragon, go to a party with a date","Every game we win makes him a little braver.","Smokey went as himself, and found out that being himself was enough.","Smokey went in a disguise, and had fun anyway."],
19:["Keep the lights on at the party where hip hop starts","Every game we win keeps the power on a little longer.","The DJ kept playing the best part again, and the party never stopped.","Somebody took the mic and started to rhyme."],
20:["Get Earth's spare out of the lost and found before it closes","Every game we win gets us one more tag for our things.","We took the spare Earth with us.","We took the little lost moon with us, so it wouldn't be thrown away."],
21:["Ring the bell, so the class can finally move on","Every game we win teaches the class one more thing.","We left the class with a question, and the lesson goes on without us.","We gave the class our number, so they can always ask us for help."],
22:["Find out where the second Sahab came from","Every game we win gets the second cat to trust us.","We sent the second Sahab back, to warn its own family.","We let the second Sahab stay with us."],
23:["Help the conductor get everybody across the river","Every game we win gets the train one stop closer.","We trusted the conductor. She got everybody across.","We built a way across, and everybody made it."],
24:["Win back Lot 40, a box we forgot was ours","Every game we win gives us something to bid with.","We gave the auctioneer a new memory, and he let us have ours back.","We took the box and ran. Our memory is ours again."],
25:["Fill the hole of silence before it swallows the radio station","Every game we win puts one more sound back on the air.","We opened the phones, and everybody's voices held the silence back.","Blip sang on the radio for the first time, and the silence backed off."],
26:["Keep the Quiet, a hole in space that eats sound, away from our ship","Every game we win slows the Quiet down.","We went with Blip, and led the Quiet away together.","Blip went out alone to lead the Quiet away from us. We left a light on."],
27:["Bring sound back to Neo Memphis on a Sunday morning","Every game we win brings one sound back.","Joy taught the church a song in sign language, and the sound came back to see it.","We set a trap for the Quiet in the bell tower, and the bell rang again."],
28:["Get a stolen ocean out of a grain of sand","Every game we win gets us deeper into the grain.","We rode the wave out, and the ocean has its sound back.","The ants helped us lift the ocean out. It has its sound back."],
29:["Help Katherine Johnson finish the numbers for a rocket","Every game we win gives her a few quiet minutes to work.","We ran her numbers to the rocket pad. They were right.","She took the numbers to the rocket pad herself. They were right."],
30:["Help a ghost who's waiting for her grandson","Every game we win gets one more sock out of the machine.","We brought her grandson back for his clothes.","We folded the last load with her, so she could rest."],
31:["Help Bessie Coleman land a plane with a silent engine","Every game we win brings back a bit of the engine's sound.","She landed the plane without an engine. Tomorrow she flies again.","She went for one more loop, and showed everybody what she can do."],
32:["Help a whole street find a new place to live","Every game we win gets the houses one block further.","Fourth Street went back to where it started, developer or not.","Fourth Street went looking for a brand new home."],
33:["Make Morpheus well again, before the next big sneeze","Every game we win brings one lost room back.","We aimed the last sneeze away from the ship. Morpheus is getting better.","All we had to do was say bless you. Morpheus is getting better."],
34:["Keep a dragon egg warm until it hatches","Every game we win keeps the egg warm a little longer.","The baby dragon stayed with us for a season.","We took the baby dragon home to Smokey the same night."],
35:["Help Marie Van Brittan Brown finish the first doorbell camera","Every game we win gets her one more part.","We asked the Quiet what it needs. Nobody had ever asked it that.","We locked the door, and everybody on the street feels safer."],
36:["Get off a TV show that never lets anybody leave","Every game we win keeps us in the house one more week.","We turned the cameras around, and people stopped watching.","We walked out, and we took the other family with us."],
37:["Get two planets through one dinner without a fight","Every game we win gets one more guest to sit down.","We read them the recipe. Both planets had the same one all along.","We asked both sides to do the dishes. It's hard to fight with wet hands."],
38:["Find the end of the one song the Quiet can't eat","Every game we win gives us one more line.","We left the last line open, so everybody can add their own.","We wrote the last line ourselves."],
39:["Go to the middle of the Quiet, and make it stop","Every game we win gets us one step closer to the light in the back.","We sang the Quiet to sleep. It was never a monster. It was tired.","We sang the Quiet away. All the lost sounds are free."],
40:["Find our own Earth. This one belongs to another family","Every game we win gets us one more clue to the right Earth.","We had supper with the Jacksons. They gave us a map.","We left right away. The right Earth is still out there."],
41:["Get Sahab back from an Earth where cats are in charge","Every game we win gets us closer to the palace.","We went to steal Sahab back, and Sahab came along happily.","We got the cats and the dogs to make a deal, and Sahab came home with us."],
42:["Save one book that somebody almost wrote","Every game we win keeps one more shelf from fading.","We took our own book home, and we're going to finish it.","We took a stranger's book, and got it back to that person's family."],
43:["Play so loud that the sun comes up over Nassau","Every game we win makes the street a little louder.","We went around one more time, and the sun came up.","We stood still and played louder, and the sun came up."],
44:["Find out which Ennis is ours","Every game we win gives us one more test for them.","The other Ennis went home, to find the Coral on that Earth.","The other Ennis got one week with us."],
45:["Get out of a house that only looks like ours","Every game we win helps us remember one real thing.","We gave the house a better job: taking care of lost travelers.","We broke the third stair, and the fake house let go."],
46:["Find a place for four hundred dragons to land","Every game we win clears a bit more of the sky.","The dragons are coming back every year.","We flew with all the dragons at once."],
47:["Find the way out of Mama's purse","Every game we win gets us one peppermint closer to the top.","We held on to her keys, and got pulled out of the purse.","We got Mama to see us, and she helped us out."],
48:["Help a street full of kids let summer end","Every game we win gets one street light to come on.","We lost the last game to them, and the kids went home happy.","We played the last game for real, and the kids went home happy."],
49:["Decide what to do with our one second chance","Every game we win keeps the bank open a little longer.","We gave our second chance to somebody who needed it.","We saved our second chance for the way home."],
50:["Get the ship going again, with help from old friends","Every game we win brings one more friend with a part.","The engine started, and all our friends came along.","The engine started, and we said goodbye to our friends."],
51:["Get ready to land. Home is right in front of us","Every game we win is one more hour together on the ship.","We flew home that same night.","We waited for the morning, and saw the sun come up over home."],
52:["Get home, and find out who's knocking","Every game we win brings one more friend to the house.","We told Blip to come in. It has a home now, and so do we.","We sat on the steps with Blip. We're all home now."],
53:["Find out what the Static wants from us","Every game we win wakes up one more person on our street.","We read the invitation. The Static was waiting for us to come to dinner.","We checked the date. The Static has been waiting for us for a very long time."],
54:["Follow the wire in our basement to the Static","Every game we win gets us further down the wire.","The thick wire leads to a room full of plugs. That's where the Static runs everything.","The warm wire leads to one small lamp that somebody never turned off."],
55:["Help Garrett Morgan finish a signal that says wait","Every game we win makes the corner safer for one more person.","The new signal makes everybody wait. The Static never learned how to do that.","The new signal stops the cars, so people can cross."],
56:["Get every world to call the Static at the same time","Every game we win gets one more world on the line.","We counted to three, and everybody called at once. We've seen the room now.","We waited until it was good and loud, and then everybody called."],
57:["Shut down the wall of wires that controls every screen","Every game we win pulls a few more plugs.","We pulled the last plug. The Static's screens are dark.","We left one small light on, and it shows us the way to the Static."],
58:["Get to the Static's house before four o'clock","Every game we win lights up a bit more of the road.","We fixed our clothes, and we're at the Static's door.","We walked right in. We're inside the Static's house."],
59:["Meet the one in the Chair, and get it to turn around","Every game we win gets us one step closer to the table.","We went to the Chair, and it turned around.","We waited, and the Chair turned around by itself."],
60:["Decide together what happens to the Static","Every game we win puts one more plate on the table.","We turned the Static off.","We pulled up a chair for the Static."]};
const ROAD={
seat:{54:["Get a job at the Static, and find out how it works","Every game we win gets us through one more door.","We asked questions. The people in gray had never heard one.","We kept quiet, and got a map of the whole building."],
 55:["Learn how to say no from Claudette Colvin","Every game we win is one more thing we learn from her.","We learned to sit still and not get up.","We learned to say one plain word: no."],
 56:["Get Ennis back. The job is changing Ennis","Every game we win reminds Ennis of one thing about us.","We started an argument about spaghetti, and Ennis came back to us.","We told a terrible joke, and Ennis came back to us."],
 57:["Stop the Static's leaders from ending every vote for good","Every game we win gets one of them to think again.","We voted no, and they started to talk to each other.","We left the last seat empty. It was a tie, and they had to stop."]},
table:{54:["Find the people whose names are on the cards","Every game we win leads us to one more of them.","We told the truth about being late, and the last one came along.","We left the door open, and the last one came in alone."],
 55:["See what happened the night the Static began","Every game we win makes the old memory clearer.","We knocked. It was too late to change anything, but one little one heard us.","We let it happen. Nine people waited for us, and then they stopped talking."],
 56:["Learn from Georgia Gilmore how to cook for a hard dinner","Every game we win gets us one more thing for the table.","We told her it's for a family that quit talking. She packed us a box.","We told her we kept somebody waiting. She cooked extra."],
 57:["Calm the old argument, so nine people can sit down again","Every game we win makes the storm a little smaller.","Everybody said sorry, and the storm stopped.","Coral called everybody to dinner, and the storm stopped."]}};
const KNOW={
1:"Somebody in gray was standing on our ship. We don't know who.",
3:"Somebody has left cards from an old dinner table. Every card has a name on it.",
4:"People in gray coats are following us, even into the past.",
12:"The people in gray coats are the Static.",
13:"Blip knows the people in gray, and it's scared to talk about it.",
20:"The Static had a table for fourteen. Nine people sat down. Five never came.",
26:"Blip used to live with the Static. Being loud wasn't allowed, so Blip ran away.",
34:"The names on the cards are the names of the people in gray.",
37:"The Static is a family. Something broke it up.",
39:"The Static left a night light on for Blip. Somebody there misses it.",
47:"We've found all nine cards. The ninth one was Blip's. Its old name is Little Bit.",
53:"The five who never came to that dinner were us. The Static got quiet while it waited for us."};
/* what an episode is about, on the road the family picked */
const of=(n,road)=>ROAD[road]&&ROAD[road][n]||L[n];
/* who somebody is; the Chair is only a voice until the end of the first season */
const role=(who,part)=>Array.isArray(ROLE[who])?ROLE[who][part>0?1:0]:ROLE[who]||"";
const known=n=>Object.keys(KNOW).filter(k=>+k<n).map(k=>KNOW[k]);
return {FIRST,ROLE,L,ROAD,KNOW,of,role,known};
})();
