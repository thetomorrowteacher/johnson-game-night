/* How a night moves: where it starts, how the family goes into a world, and what comes of it. saga.js runs it.

   MIDDLE: these nights start in the middle of the trouble: [what's happening, who, what they say]. The title comes after, then how it got to that. The others set off from the ship.
   WAY: every world has three ways in. Each is a level of the game that's played there, and each sends the story down its own branch afterwards:
     quiet: somebody small notices   -> a side quest
     loud:  the Static notices       -> an offer from the Chair, and it watches closer
     odd:   time notices             -> a jump through time, or an earlier night. The level comes with a twist.
     won, lost: what is told when they come back out, [text]
   OUT: out of chances. Whatever the family picks has a price, and it's told at the next break. CAUGHT: when they get out while they can, somebody was left behind. */
window.GN_SAGA_WAYS=(function(){
"use strict";
const N="ennis",C="coral",Z="essence",D="eden",Q="sahab",M="morpheus",X="blip";
const MIDDLE={
 2:["The kitchen's on fire, a little. Forty people are watching us through the window, holding forks.",N,"It's not a fire. It's a SEAR."],
 5:["We're scrubbing the deck of our own ship, in tiny sailor hats. We don't know whose idea this was. Yes, we do.",D,"He's looking. Scrub. SCRUB."],
 8:["We're on a dance floor that's running backwards. Ennis just un-ate a sandwich.",C,"Nobody spin! Last time somebody spun, it was March!"],
 10:["We're four pixels tall, and there's a spike coming.",Z,"Jump. Jump! That was too EARLY!"],
 12:["All rise. We're in handcuffs, they're made of light, and the judge is washing a paw.",N,"Your Honor, I'd like to approach the scratching post."],
 13:["We're running down a hallway made of old TV, and every door has our kitchen behind it.",D,"Which one's the REAL kitchen?"],
 16:["We're on a stage, under the lights. Somebody who looks just like Coral is doing Coral's lines, and she's better.",C,"Oh, no she is NOT."],
 17:["We're on the ceiling. So is the couch, and so are the snacks.",D,"Nobody let go of the snacks."],
 20:["We're sliding down a hill of keys and umbrellas, and a small planet's rolling after us.",N,"Whose moon is that? WHOSE MOON IS THAT?"],
 22:["Two white cats, one doorway. Nobody's blinked for four minutes.",Z,"If they touch, I think it's bad."],
 24:["Coral's hand is up. We don't have that much money. We don't have any money.",N,"Put it down. Put it DOWN. She's not putting it down."],
 26:["We're outside the ship, in the dark, on a rope. Something's got the other end.",C,"Don't pull. Let it think it's winning."],
 28:["We're hiding behind a crouton. The guards have six legs each.",Z,"They heard us. Nobody crunch."],
 30:["It's midnight, the dryers are all running, and one of the sheets just turned around.",D,"That's a sheet. Tell me that's a sheet."],
 32:["Our whole street's flying over the ocean. Mr. Willie's still watering his lawn.",N,"Who's DRIVING?"],
 34:["The engine room's glowing, and something in there just hiccupped fire.",C,"Everybody who touched it, hands up. Sahab. Paw."],
 36:["There's a camera in the refrigerator. There's one in the toaster, too. We're live, and somebody's voting on Ennis.",N,"What do you mean, bottom two?"],
 39:["It's so quiet that we can hear the lights. We're holding hands, and we're walking toward it.",Z,"Don't whisper. It likes whispers."],
 42:["Eden's hanging off a ladder forty shelves up, and the book's trying to bite.",D,"It's got our NAME on it! I'm not letting go!"],
 44:["There are two of them at the breakfast table. They both reach for the hot sauce, and they both say, “After you.”",C,"One of y'all is not my husband."],
 45:["We went out the front door. We're in the living room. We went out the front door again.",Z,"Third time. Same couch. The couch is laughing."],
 46:["Somebody's got orange sticks and nobody knows what they mean. Neither do the four hundred dragons.",N,"Is this go? I think this is go. THAT'S NOT GO."],
 48:["Bottom of the last inning. The sun's been setting for three hours, and Eden's on second.",D,"RUN means RUN, Dad!"],
 50:["The hallway's full, the kitchen's full, and a brass band's stuck in the elevator.",C,"Shoes OFF! I don't care how many feet you have!"]
};
const WAY={
 quiet:{n:"The quiet way in",say:"Somebody small might notice.",tr:"h",
  won:["We went in soft, and nobody heard us but one. It's been waiting by the ship, and it needs a favor.","Quiet pays. Somebody down there saw how careful we were, and followed us home to ask for help.","No alarms, no fuss. Just one little knock on the airlock, about knee high.","We were so quiet that a stranger told us a secret by accident. Now it's kind of our problem."],
  lost:["We tiptoed right into the wrong room. But somebody small saw us fall, and helped us up, and now we owe them one.","It didn't work. Being quiet did mean we heard somebody crying behind a wall, though.","We lost that one softly. On the way out, somebody tugged on Ennis' sleeve."]},
 loud:{n:"The loud way in",say:"The Static will hear you.",tr:"n",
  won:["We kicked the door, and it was open, and it was GREAT. They heard that all the way down the hall. So did somebody else.","That was the loudest thing we've done all week. Every screen on the ship just turned to look at us.","They're still cheering back there. One person in the crowd wasn't. They had a gray coat, and a phone.","We won it big, and we won it loud. Now there's a call for us. It's not a number anybody knows."],
  lost:["We went in loud, and we came out louder. Somebody very quiet was taking notes the whole time.","Everybody heard us lose that. Everybody. The screens are warming up.","That went wrong with trumpets. And now there's a chair on the TV."]},
 odd:{n:"The way that isn't on the map",say:"Comes with a twist. Time might slip.",tr:"b",
  won:["That door wasn't there when we came back out. By our watches we were gone ten minutes. By the clock it's yesterday.","It worked, but we came out of a different door than we went in. Check what year it is.","Nobody's ever gone in that way before. The ship's having trouble deciding when we are.","We won, and Esse's watch is running backwards. Hold on to something."],
  lost:["Wrong door. Very wrong door. We fell for a while, and we're not sure how long “a while” was.","We got turned around in there. It's lunchtime again. It's lunchtime a hundred years ago.","That way in wasn't a way out. The Banneker had to come and get us from last week."]}
};
/* names for the three ways, so they don't read the same at every stop */
const SAY={quiet:["Slip in the back","Go in soft","Act like we work here","Tiptoe","Follow the cat"],loud:["Kick the door","Walk in singing","Straight through the front","Go in hot","Make an entrance"],odd:["Try the painted door","Take the wrong stairs","Go in through last week","Ask the mirror","Climb in the window that isn't there"]};
const OUT={
 open:["That was our last chance. The lights are going out, one by one, and it's coming down the hall.","No chances left. The Banneker's engine is coughing, and the door behind us is closing.","That's it, we're out. Somebody turned the world's volume down to almost nothing."],
 q:["We're out of chances. What do we do?","How do we get out of this one?","Somebody say something. What now?"],
 opts:[["Fight for one more","Win a mini game, get one chance"],["Call the Chair","Three more chances. We'd owe a favor."],["Get out while we can","We might not all make it"]],
 more:["“I was hoping you'd call,” it says. The lights come back on, all at once. It didn't even ask for anything. It said it would.","The screen flickers. “Of course,” it says. “That's what friends are for.” We're not friends. The door opens anyway."],
 on:["We run. The door slams behind us, and we count heads. We count them again.","We make it to the ship by about an inch. Then somebody says, “Wait. Where's…”"]};
/* {n}: who's missing. [what happened, the question, [answer, what it does, trait] three times] */
const CAUGHT=[
 ["{n} didn't make it out. There's a screen on the wall, and {n}'s on it, in a very clean room, with a glass of water.","How do we get {n} back?",["Go back in","We go right back in through the same door. Nobody says a plan out loud. {n}'s already picked the lock with a spoon.","n"],["Trade them a song","They've never been offered one before. They listen to all of it. When it's over, the door's open, and nobody's looking at us.","h"],["Send the cat","Nine minutes later Sahab walks {n} out the front door. Nobody will ever tell us how.","k"]],
 ["{n}'s seat is empty. There's a gray card on it. It says WE HAVE YOURS. YOU HAVE OURS.","They want to trade. Trade what?",["Find out who we have","There's a gray coat hiding in our closet. It doesn't want to go back. So we get {n} out another way, and it draws us the map.","b"],["Offer them Ennis' chili","They take one pot of it, and they send {n} back, and a note. It says: WE HAVE QUESTIONS.","k"],["Don't trade. Knock","We knock, all of us, in rhythm. {n} knocks back from the other side. After that, it's just a wall.","n"]],
 ["We got away clean. Then the radio comes on, and it's {n}'s voice, very calm, saying that everything's fine. {n} has never once said that.","What do we say back?",["Something only {n} would argue with","It takes four seconds. “That is NOT how it happened,” says {n}, and the whole signal breaks in half, and there's our door.","b"],["Just keep talking","We tell {n} about dinner. We go on for an hour. Somewhere in the middle of it, the calm voice starts to laugh.","h"],["We're coming, be loud","{n} is loud. {n} is SO loud. We follow it straight through three walls.","n"]],
 ["We're one short. {n}'s outside the window, waving, about forty feet from the ship and getting smaller.","Quick. How do we reach {n}?",["Tie the sheets together","Six sheets, a tablecloth and somebody's good curtains. {n} catches the end of it with one hand, like it was planned.","k"],["Turn the ship around","Morpheus says it can't be done. Coral says, “Do it.” It gets done. The kitchen's on the ceiling, but {n}'s home.","n"],["Open the door and sing","Sound doesn't travel in space. {n} says it did. {n} says it pulled.","h"]]
];
return {MIDDLE,WAY,SAY,OUT,CAUGHT};
})();
