/* Who the Static are, and the realities the season can branch into. saga.js uses both.

   THE STATIC is an organization, very old and very patient. Nobody on the crew has seen it whole. It owns every channel there is, and it wants
   there to be one: one voice, one picture, nobody arguing. It thinks that's peace. Nine chairs sit around its table. The one at the head is only ever
   seen from behind: a high chair, a glove, a ring, a mechanical eagle on the armrest. The crew calls that one the Chair. It watches the family because they decide things out loud, together,
   and it can't work out why they don't fall apart. The Quiet is something it keeps, and lets out.
   Blip, the small lonely signal that knocks in episode 1, ran away from it. Blip never says so until it's asked.
   In the games the Static is whoever is behind the trouble: agents, stolen passwords, broken machines. Never show its face, and never have it raise its voice.

   CH: the realities, called channels. Each has a rule that changes how the family decides (rule), its own way to open a night (open), decisions that only
   exist there (q), talk, and what the ending looks like from there (end). SPLIT: how reality breaks, asked at the end of every second episode.
   DEAL: offers from the Chair, [offer, take it, what it does, leave it, what it does]. STING: one for each episode, after the credits. READ: what the Chair makes of the way
   the family decided that night, by trait. */
window.GN_SAGA_BRANCHES=(function(){
"use strict";
const N="ennis",C="coral",Z="essence",D="eden",Q="sahab",M="morpheus",X="blip",H="chair";
const t=(...l)=>l;
const CH={
 home:{name:"Our world",n:"Channel 0",rule:"",say:"The one with our kitchen in it.",
  open:["Everything's where we left it. That's how you know it's ours.","Same ship, same stain on the ceiling. We're in the right one."],q:[],
  talk:[t([N,"Is this ours?"],[C,"There's a crack in my mug."],[N,"It's ours."]),t([D,"It smells like home."],[Z,"That's the engine."],[D,"I know what I said."])],
  end:["And for tonight, it's still our world."]},
 one:{name:"Channel One",n:"Channel 1",rule:"Everybody has to agree, or the Static decides.",say:"The one where the Static already won.",
  open:["Every screen in this world shows the same calm face, and it's turned away. Nobody argues here. Nobody sings, either.","The streets are clean and everybody's walking in step. A sign says THANK YOU FOR AGREEING.","There's one radio station, and it's a dial tone. People tap their feet to it."],
  q:[["A woman on the train is humming. People are starting to look.","Hum with her","Two of us, then six. The train car's a choir by the third stop.","n+","Cover for her","You cough until she's off the train. She squeezes your hand.","k"],
   ["The form says CHECK ONE BOX. There's one box.","Draw a second box","The clerk stares at it for a long time. Then the clerk checks it.","n","Fold it into a plane","It flies the length of the office. Nobody's seen anything fly in years.","h"],
   ["A boy asks what a vote is.","Explain it","He asks what happens to the people who lose. You say, “They get dessert too.”","h","Hold one","Eleven kids vote on a name for a pigeon. It's the first election here in forty years.","b"],
   ["They're serving gray for dinner.","Add hot sauce","A whole cafeteria stands up. Somebody weeps.","n","Ask for the cook","She's got a cookbook hidden in the wall. She's been waiting.","h"],
   ["We've been given matching jackets.","Wear them inside out","There's a pocket nobody knew about. There's a map in the pocket.","b","Swap sleeves","Now nobody matches. The cameras can't make sense of us.","k"],
   ["There's a door marked ARGUMENTS. It's bricked up.","Knock on the bricks","Somebody in there knocks back, and says, “It's about TIME.”","n","Read the plaque","LAST USED BY A FAMILY OF FOUR. It has our name on it.","b"]],
  talk:[t([C,"Nobody's raised their voice in an hour."],[D,"I don't like it."],[C,"I don't either."]),t([N,"It's peaceful."],[Z,"So is a brick."]),t([M,"I have been asked to agree with everything."],[N,"Do you?"],[M,"I agree that I was asked."])],
  end:["Behind us, somebody in a gray coat starts whistling. Then somebody whistles back.","On our way out, one window lights up yellow. In this world, that's a riot."]},
 flip:{name:"The Flip",n:"Channel 6",rule:"The fewest votes win.",say:"The one where everything's the other way up.",
  open:["The ship's on the ceiling and the cat's in charge. Dessert is first. Everybody here says goodbye when they meet you.","In the Flip, the kids drive and the grown-ups ask if we're there yet. We are. We've been leaving all day.","It's raining up. People carry their umbrellas by the pointy end."],
  q:[["The crossing guard is a duck. It's holding up a sign that says GO.","Stop","Correct. The duck salutes.","b","Go","You're the only one who went. You're on the news.","n"],
   ["Here, the homework grades you.","Study","You got a B. It wrote “talks too much” on your forehead.","b","Charm it","You got an A, and its phone number.","k"],
   ["A bank teller begs you to take the money.","Take a little","The alarm goes off, and it's applause.","n","Leave a tip","They've never seen a tip. They frame it.","h"],
   ["The Flip's Coral hates plans. The Flip's Ennis is on time.","Introduce them to ours","All four of them are sitting in silence. It's the best show in the galaxy.","n","Keep them apart","They wave at each other through a window, and all four look relieved.","b"],
   ["You're losing an argument, so you're winning it.","Lose harder","You're mayor now.","k","Say sorry","The crowd gasps. You've ruined them.","h"],
   ["Upside down, there's a trapdoor in the sky.","Fall up","It goes to the basement. Of course it does.","n","Close it","Something up there says “thank you.”","h"]],
  talk:[t([D,"I'm the grown-up here."],[C,"Then pay the electric bill."],[D,"I'm the kid here."]),t([Q,"…"],[M,"Yes, Captain."],[N,"Since when?"],[M,"Here? Since always."]),t([Z,"If I'm wrong here, am I right?"],[N,"I think so."],[Z,"Then you're wrong."])],
  end:["We say hello to everybody, and we leave. They cry with happiness, so they must be sad.","The credits run first in this world. You've already seen them. You loved them."]},
 loud:{name:"The Loud",n:"Channel 11",rule:"Decide fast. Nobody here waits.",say:"The one where everybody sings it.",
  open:["Nobody talks in this world. They sing. The bus driver has a solo, and the potholes are the drums.","It's always the chorus here. Even the stop signs have backup singers.","The neighbors complain when it gets quiet."],
  q:[["A police officer asks for your license and a high note.","Hit the note","Three windows and a taillight. You're free to go, and you've got a deal.","n","Hum it","The officer closes both eyes. “My mother used to hum that.”","h"],
   ["The librarian's shouting the rules.","Shout back","It turns out that's how you get a library card.","n","Whisper","The whole building leans in. Nobody's ever heard one. You're asked to do it again.","h"],
   ["Two marching bands meet in the middle of one street.","Turn them into one","Two hundred and twelve people find out they know the same song.","h","Bet on the tubas","Never bet against tubas. We ate free all day.","k"],
   ["A baby's sleeping in the one quiet room in this world.","Guard the door","You hold off a parade with one finger to your lips.","h","Take a nap too","Best forty minutes of the year.","b"],
   ["Someone wants to trade you for your song.","Trade it","You get a better hook and an uncle.","k","Teach it to them","By sundown it's on every corner, and it's still yours.","h"],
   ["The volume knob for the whole world is right there.","Turn it up","Somewhere, a mountain puts its hands over its ears.","n","Turn it down one","For a second, you can hear people breathe. It's a pretty good song too.","b"]],
  talk:[t([D,"I LIVE HERE NOW."],[C,"You do not."],[D,"I DO, THOUGH."]),t([M,"I have never had a solo."],[Z,"Go ahead."],[M,"Beep."],[D,"That was beautiful."]),t([C,"My ears are ringing."],[N,"That's the doorbell."],[C,"It has a bridge."])],
  end:["It ends on a high note. Legally, it has to.","They hold the last chord until we're out of sight. Then they start arguing about who was flat."]},
 rerun:{name:"The Rerun",n:"Channel 4",rule:"Once a night, you can run a decision back.",say:"The one where today already happened.",
  open:["We've been here. The same dog barks twice, and the same man drops the same melon.","It's the same Tuesday as last Tuesday, and Tuesday's tired.","A clock says 7:04. It's said that for eleven years. It's getting good at it."],
  q:[["The man's about to drop the melon again.","Catch it","He looks at you like you've stopped the sun. You kind of did.","h","Bring a bucket","Eleven years of melon, saved. He starts a business.","k"],
   ["You already know what she's going to say.","Say it with her","She laughs. That's new. That's never happened before.","h","Ask a different question","She has to think. She sits down. “Nobody's asked me that,” she says.","b"],
   ["There's a note in your own handwriting: NOT THE LEFT DOOR.","Trust it","Behind the right door there's another note. It says GOOD.","b","Go left","It's a surprise party. You ruined it again.","n"],
   ["One bird is flying the wrong way.","Follow it","It's the only thing here that isn't a rerun. It knows a way out.","n","Leave it be","It comes back tomorrow, which is today, with a friend.","h"],
   ["You've got one line you always say here.","Say it again","The crowd says it with you. It's a catchphrase now.","k","Say nothing","The whole day trips over the gap, and skips ahead a minute.","b"],
   ["The dog's about to bark.","Bark first","The dog's so relieved. It's been carrying this town.","n","Pet the dog","It doesn't bark. It just doesn't need to.","h"]],
  talk:[t([N,"Didn't we do this?"],[Z,"Didn't we do this?"],[N,"Stop that."]),t([D,"What's for dinner?"],[M,"What was for dinner."],[D,"Aw, man."]),t([C,"I've had this conversation before."],[N,"Do I win it?"],[C,"No."])],
  end:["The dog barks once. Only once. The whole street stops to listen to what comes next.","The clock says 7:05. People come outside to look at it."]},
 other:{name:"The Other Way",n:"Channel 9",rule:"Everything you ever decided, you decided the other way.",say:"The one where we picked the other thing.",
  open:["This is the world where we picked the other thing. Every time. We keep running into people who are mad about it.","There's a statue of us, and we don't remember doing that. We go around the back to read the plaque.","The other us left a list on the fridge. It says THINGS WE'D TAKE BACK. It's laminated."],
  q:[["We find the other us, asleep in the other ship.","Wake them up","They say, “Oh good. Which one did YOU pick?” We're there all night.","n","Leave a note","It says: YOU DID FINE. Coral adds a heart.","h"],
   ["A stranger thanks you for something you never did.","Accept it","You're carrying their thanks around for somebody. You'll know who.","h","Explain","They say, “Well. Somebody who looks like you is all right.”","b"],
   ["A stranger's furious about something you never did.","Say sorry anyway","It takes the air right out of it. They ask you in.","h","Ask what happened","It's a good story. You'd be mad too.","b"],
   ["Here, you never got on the ship.","Visit that house","The lights are on. Somebody in there is looking at the stars, hard.","h","Keep flying","You leave the ship's horn on, just for a second, just in case.","n"],
   ["The road not taken is right there. There's a toll.","Pay it","It loops back. They always do. The view was worth it.","k","Turn around","The toll man says, “Everybody says that. Then they come back.”","b"],
   ["There's a photo from the night we picked wrong.","Keep it","We look happy in it. That's the strange part.","h","Trade it for theirs","They wanted ours just as bad.","k"]],
  talk:[t([Z,"Are they happier than us?"],[N,"They've got a pool."],[Z,"That's not what I asked."]),t([D,"Other me is taller."],[C,"Other you wears heels."]),t([C,"Do you ever wonder?"],[N,"About what?"],[C,"The other door."],[N,"Every time. Then somebody yells “dinner.”"])],
  end:["On the way out we pass them coming the other way. Nobody waves first. Then everybody does.","Somewhere, right now, they're being told what we'd have done. We hope it sounds good."]},
 paper:{name:"The Drawing",n:"Channel 7",rule:"There's always a third answer. Nobody knows what it is.",say:"The one somebody's still drawing.",
  open:["The sky's got pencil lines in it. The mountains aren't colored in yet, and somebody's humming, very big, up above.","Everything here is drawn, and whoever's drawing it changes their mind a lot.","Careful where you lean. That wall isn't dry."],
  q:[["There's a giant eraser coming over the hill.","Run","It gets the hill, and one of Ennis' eyebrows.","n","Ask it to fix something","It takes out one bad Tuesday. We don't remember which.","b"],
   ["You find a pencil as big as a tree.","Draw a door","It opens. It opens onto lunch.","b","Draw a friend","He's got three arms and he's thrilled about all of them.","h"],
   ["You've got a speech bubble, and it's empty.","Write something nice","It floats around all day saying it to people.","h","Pop it","It says POP, in very big letters.","n"],
   ["The page is about to turn.","Hold it down","You get four more seconds. You use them to look around.","h","Jump with it","New page. It's all ocean. Nobody drew a boat.","n"],
   ["Somebody drew Sahab with a hat.","Leave it","Sahab knows. Sahab is deciding what to do about it.","n","Erase it gently","A slow blink. The highest honor there is.","h"],
   ["In the corner there's a signature.","Read it","It's in crayon. It's one of ours, from a long time ago.","h","Add yours","It's getting crowded down there. It looks right.","k"]],
  talk:[t([N,"Why do I look like that?"],[Z,"You're in profile."],[N,"Forever?"]),t([D,"Somebody colored me outside the lines."],[C,"That tracks."]),t([M,"I am a circle."],[C,"You look very nice."],[M,"I am a very nice circle."])],
  end:["Whoever's up there writes THE END, looks at it, and rubs out THE.","The last thing we see is a hand putting us on the fridge."]},
 hours:{name:"The Small Hours",n:"Channel 3",rule:"One person decides. Everybody else can only shout.",say:"The one where it's always three in the morning.",
  open:["It's three in the morning, and it's always three in the morning. One light's on, and it's in the kitchen.","Everybody's asleep but us, and the street lights are talking low.","Somewhere a train goes by. There's no track. It just likes to be heard."],
  q:[["There's somebody else up. They're eating cereal in the dark.","Sit down","You don't say much. It's the best talk you've had all year.","h","Turn the light on","It's you. You're having the good cereal.","n"],
   ["A worry's sitting at the end of the bed.","Ask what it wants","It wanted to know if you locked the door. You did.","b","Move over","It curls up and goes to sleep. It was tired too.","h"],
   ["The street light says it knows a shortcut.","Follow it","It walks you all the way home, and it doesn't say a word about it.","n","Stay on the road","There's an all-night bakery. The road knew.","b"],
   ["The phone's ringing, and it's three in the morning.","Answer it","“Were you asleep?” “No.” “Me neither.” That's the whole call.","h","Let it ring","It stops. Then it knocks.","n"],
   ["A late-night salesman swears it slices anything.","Order two","It slices the moon in half. There's a money-back guarantee.","k","Change the channel","The screen stays black a second too long. There's a chair in it.","b"],
   ["Everybody's dreams are leaking under the doors.","Mop them up","You wring out the bucket, and it rains piano.","k","Wade in","Somebody's flying. Somebody's late for a test. Somebody's holding a hand.","h"]],
  talk:[t([N,"Why are we whispering?"],[C,"I don't know."],[N,"Me neither."]),t([D,"I'm not tired."],[C,"Your eyes are closed."],[D,"I'm not tired with my eyes."]),t([M,"I dim myself at this hour."],[Z,"Why?"],[M,"It seems polite."])],
  end:["It's 3:01. Nobody says anything. We all saw it.","The kitchen light goes off behind us. Somebody finally went to bed."]}
};
const SPLIT=[
 "The screen tears down the middle, and there are two of everything. We can only stay in one.",
 "Somebody just changed the channel, and we were on it.",
 "The road splits. Not the road. The night.",
 "Morpheus says there are now two of tonight. It would like us to pick one before it gets a headache.",
 "There's a crack in the window. It isn't in the glass.",
 "The Static turned the dial. We've got one hand on it too.",
 "Every choice leaves a little door behind. Two of them just opened.",
 "Two moons. Two ships. Two of us, waving. One wave each."
];
const splitTalk=[
 t([Z,"That's two realities."],[N,"Which one's ours?"],[Z,"Whichever one we get in."]),
 t([D,"Can we do both?"],[M,"No."],[D,"What if we're fast?"],[M,"Still no."]),
 t([C,"Hold hands."],[N,"Is it dangerous?"],[C,"No. I just want to."]),
 t([M,"If you choose wrong, I will miss you."],[N,"You're coming with us."],[M,"Then I will miss me."]),
 t([X,"THEY TURNED THE DIAL. THEY DO THAT WHEN THEY ARE LOSING."],[Z,"Who's they?"],[X,"PICK QUICKLY PLEASE."])
];
/* the Chair comes on every screen */
const DEAL=[
 ["You are tired. I can give you this one. No trick. You'll simply owe me.","Take the win","One stop turns gold on the map. Somewhere, a pen scratches your name.","Turn it down","Interesting, says the voice. It almost sounds pleased."],
 ["Your computer lies to you out of love. I would only ever tell you the truth. Ask me one thing.","Ask","“Yes,” it says, before you've finished. “They will be fine.” It costs more than it sounds.","Hang up","Morpheus turns the screens back on, one at a time. “Thank you,” it says."],
 ["I can take the arguing away. Just the arguing. You would keep the rest.","Take it","It's very peaceful. After an hour, nobody can remember how to pick a movie. Coral gives it back.","Keep arguing","Four people start explaining why at the same time. The line goes dead."],
 ["One of you doesn't believe in this trip. I won't say who.","Ask who","There's a pause. “All of you,” it says. “On different days.”","Don't ask","Nobody looks at anybody. Then Eden says, “It's me, on Mondays,” and everybody laughs."],
 ["You have something of mine. It's small, and it says HEY.","Offer to talk","It names a time and a place. It doesn't name what happens after.","Say “wrong number”","Blip gets under the cat. The cat allows it."],
 ["I've saved you a seat. It's a good chair.","Sit in it for a second","It's so comfortable. You can see everything from here. You get up fast.","Stay standing","“They always say that first,” it says, to somebody we can't see."],
 ["I can show you home. Right now. Look.","Look","There's the porch, and the light's on. You could cry. That's what it was for.","Close your eyes","You already know what it looks like. That's the part they can't get."],
 ["Let me choose once. If I choose badly, you'll never hear from me again.","Let it choose","It chooses well. That's what's scary about it.","Choose for yourselves","We choose worse. It's ours, though."],
 ["Every family stops talking in the end. I'm only early.","Ask it about its family","It's quiet for a while. Then the picture goes.","Talk over it","Everybody at once, about nothing. The lights flicker, and it's them that's flickering."],
 ["Nine chairs. One is empty. Guess whose name is on it.","Guess","The screen writes four names, and smiles with a line where a mouth would go.","Don't play","“That's the right answer,” it says. “I hoped you wouldn't know that.”"]
];
/* one for each episode, in order: [line, line]. All said from behind the chair */
const STING=[
 ["Something of ours is missing.","Then find out who opened the door."],
 ["They gave back an hour. They could have kept it.","Write that down."],
 ["The weather man is out of business.","He was one of ours. Send flowers."],
 ["Who are they?","A family.","No. Who do they work for?"],
 ["They take orders from a cat.","Then find out what the cat wants."],
 ["Two sisters are speaking again. That's eleven years of work.","Put the family on my wall."],
 ["We've met that name before. Johnson.","1862. It was raining."],
 ["I heard a song today. I didn't choose it.","Find the station. Close it."],
 ["One light. One lighthouse. We'd turned off all the others.","Leave it on. I want to see who comes."],
 ["The little one made a game.","It never made anything for us."],
 ["All of them, in one yard. They kept adding chairs.","How many chairs do we have?","Nine."],
 ["They forgave the machine.","I'd have unplugged it."],
 ["They gave it a room. I gave it the whole sky.","Season's over. Now we start."],
 ["They've put it on the chore chart.","That's how it begins."],
 ["He gave the gold away. I've never understood him, either."],
 ["The show was ours. The ending wasn't.","Who let them write?"],
 ["Nothing holds them down. Make a note.","Something always does. Find it."],
 ["Dragons, now.","I'd like it if there weren't dragons."],
 ["I felt that one through the floor.","So did I. We'll say we didn't."],
 ["We lose planets there on purpose.","They've started returning them."],
 ["Nineteen children asked a question today.","That's nineteen more than we planned for."],
 ["Two cats. One of them was mine.","Which one?","I'd hoped you could tell me."],
 ["That train again.","I've been trying to catch it since before there was track."],
 ["They paid for a memory with a better one.","I didn't know you could do that."],
 ["The small one said the name of it. On the air.","Then let it out. Let it go to them."],
 ["We let it out, and they stood in the hallway.","All of them?","All of them. In front of a cat."],
 ["You can't hear anything in that city.","And yet I'm told there was singing."],
 ["We hid an ocean in a grain of sand.","They brought ants."],
 ["She was right to the last decimal. She's cost us the moon.","Never build a wall near a woman with a pencil."],
 ["Even our laundromats."],
 ["Who gave her wings?","Nobody. That's the trouble."],
 ["We bought the block.","It walked away.","Blocks don't walk.","It had a barber shop."],
 ["The machine was sick. We had one door open, and nobody took it.","They were all in there making soup."],
 ["It hatched.","I said no more dragons."],
 ["She asked it if it needed help.","It sat down on the step. It has never sat down for me."],
 ["Channel nine was ours.","They turned the cameras around. I saw my own chair.","Did they see me?"],
 ["A hundred years, that war. It ran itself.","Then somebody asked for the salt."],
 ["They left the last line open.","So anybody could finish it?","That's what frightens me."],
 ["They put it to bed. My oldest thing, and they sang it to sleep.","Nobody has ever sung to me.","Turn that off."],
 ["Send them the wrong Earth.","Which one?","Send them all of the wrong ones."],
 ["There's a world where I lost to cats.","I don't visit."],
 ["There's a book on that shelf with my name on it.","I never wrote it. I meant to."],
 ["I stopped the sun.","They were loud about it."],
 ["We sent a perfect copy.","And?","He liked it there. He asked for the recipe."],
 ["I built them a house out of everything they miss.","They thanked it."],
 ["How many dragons?","All of them."],
 ["I was in a purse once.","I've said too much."],
 ["A hundred years of summer, and they talked it into September.","I'd have liked to play."],
 ["I have an account there.","What's the balance?","I've never asked."],
 ["Look at that. Everybody they ever helped.","If I broke down tonight, who would I call?","Don't answer that."],
 ["They're almost home. The ninth chair's still empty.","Then I'll go myself."],
 ["The door's open, and the light's on. They set out a plate.","For who?","It's got my name on it.","…Turn the chair around."]
];
const READ={h:["They keep leading with the heart. It's the easiest part to find.","Kind again. I keep waiting for the bill."],n:["No fear in them. Fear, I can work with.","They jump first. One day I'll move the ground."],b:["They thought it through. I don't like it when they think.","Careful tonight. They're learning how I play."],k:["They made a deal. Good. I'm very good at deals.","Hustlers. I started out that way."]};
/* small signs that somebody is watching, during a game */
const WATCH=["Every clock in the room just clicked at the same time.","One of the windows blinked.","The picture tears for a second. There's a chair in it.","Somebody's humming on the wire. It stops when you do.","A brass eagle's sitting on the roof. It turns its head, and it clicks.","The red light on the camera was off a minute ago.","Someone in the crowd isn't clapping. You look again, and there's a coat on a hook."];
return {CH,SPLIT,splitTalk,DEAL,STING,READ,WATCH};
})();
