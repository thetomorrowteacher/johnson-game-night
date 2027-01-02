/* Which game a decision leads to. There is no vote on the next game: what the family, or one of them, just decided picks it, and this file says which one
   and why. saga.js (chooseWorld) takes the first game of the answer that can be played tonight, and the last one of them is where they end up when the
   lock on the way in beats them (saga-locks.js).
     L[n]       episode n: one line for every answer, in order: first decision A, B, second A, B, third A, B. Episodes 1 to 13 have two more, for the other
                way their story can go (saga-book.js, fork B with a decision of its own)
     ROAD       the same for episodes 54 to 57 on the two other roads
     a line     "games | why": at least two games, and one sentence that is read right after "Because we picked ...". It has to be true whatever comes after it,
                and say what kind of game comes next: who can lie, who can think, who can hold on
     WHY[trait] for an answer that isn't in here: a wild one, life on the ship, a deal with the Chair
     HOW[n]     who decides, per decision: vote (everybody, in the open), one (one person, in the open), secret (one person, and nobody knows who),
                ballot (everybody, and nobody ever sees who picked what). Episodes 1 to 13 by decision; the rest take turns through TURNS
   The two answers of a decision never share a game. tools/check-saga.js looks at all of it. */
window.GN_SAGA_LEADS=(function(){
"use strict";
const L={
1:`pot says sort|The knock turns friendly. It wants somebody to listen, so we go where people look out for each other.
flaugin capcity think|It's dark now, and we can't see who's there. We need to know who's telling the truth.
runback lawn racer|We saw something run from the window. So we run after it.
glitch rules ladder|The sound leaves a trail of clues. Somebody has to put them together.
sort taboo uno|It's learning our names, one word at a time. So we go where the words are.
chess escape capcity|Now everything on this ship has a new password. We've got to outsmart it.
pot says spades|One sandwich is gone, and it was hungry. So we follow it to the next kitchen.
front heist rent|We got the socks back, and it slipped away. Now we have to be sneaky too.`,
2:`says pot taboo|Big Mama says fine, then help me. She knows who was here tonight, so we start with the people.
capcity front rent|We said dinner's late. Now we have to keep that story going.
think sort chess|Slow and careful worked. The next minutes need a cool head too.
brawl runback lawn|The ice is in pieces, and so are the minutes. They're rolling away, so we have to be quick.
pot spades says|He ate, and he starts to talk. He tells us where people used to sit together.
rent uno front|He'll give us the hour back, for a price. So now we have to make a deal.
ladder rules think|Backward, it makes sense. It's a code, and there's more of it.
racer lawn buckets|Sahab runs off with it, and she's having the time of her life. We have to catch a cat.`,
3:`front rent capcity|We're customers now. So we smile, and we keep up the act.
brawl racer buckets|He knows who we are. So there's no point in being quiet.
sort goods think glitch|Now we've got everybody's papers. Somebody has to put them in order.
pot goods says lawn|One bill is gone, and one neighbor can breathe. Word gets around, and the neighbors want to help.
chess rules agenda|He talks, and we listen for what he leaves out. This is a game of thinking ahead.
runback lawn buckets|He isn't smiling anymore. So we'd better move.
says pot spades|Everybody gets a chair, and everybody gets a say. So we go and ask the people.
racer runback floor|We're on the roof, and it's slippery up here. This one's for quick feet.`,
4:`says pot copycat|He likes that. Friends help each other, so he sends us to the people he trusts.
think rules sort|He's got a question for us too. He wants to see how we think.
wave sort taboo|Blip hums the numbers back to us. Now we have to hear what it means.
lawn heist racer|The jar's too small, and now Blip's all over the place. We have to round it up.
rent uno capcity|The computer's fast, and it feels a little like cheating. So now we have to earn it.
ladder chess think|Our own eyes, one star at a time. It takes patience, and a good head.
runback buckets brawl|We reached in, and it's moving. Now we have to keep up with it.
pot says spades|The clock knocks back. Somebody's in there, and they'd like some company.`,
5:`pot says spades|The captain eats, and then the captain naps. So we've got time to take care of each other.
brawl lawn buckets|The captain put our complaint in the litter box. So now it's a fight for the chair.
racer runback rent|We follow the dot. It's fast, and it won't sit still.
think sort chess|The map's got scratches on it. They mean something, and we've got to work it out.
copycat spades says|Blip has a little hat now. A new first mate has to learn the crew.
rules court ladder|It's the cat's call. And the cat only ever says yes or no.
pot taboo capcity|We asked nicely. The captain likes that, and wants to be entertained.
glitch sort uno|The captain's logbook is full of clues. Mostly paw prints, but also clues.`,
6:`capcity brawl floor|She's loud, and she's got a story to tell. So we'd better be good talkers.
pot says wave|She's quiet, but she misses somebody. So we go where people share.
runback buckets racer|We jump it anyway. Now we've got to keep our feet under us.
chess rent think|A ferry needs a plan. Who goes first, and who waits?
rules court sort|Now both of them know. And both of them think they're right.
spades taboo says|We keep it to ourselves. So we have to help without saying why.
wave copycat pot|The note's on its way. Now we find out if two people can still think alike.
uno front lawn|The plate goes across, and people start asking questions. We'd better keep moving.`,
7:`rules ladder think|We learned the whistle. Every fort has a code, so we practice ours.
says pot taboo|The kids are calm, and they'd like to play. Quietly.
wave copycat spades|Blip's whispering now. We have to understand each other without making noise.
lawn buckets runback|We made a bigger noise, and heads are turning. Now we have to cover for it.
brawl floor racer|We stood up straight, like we belong here. Now we can't look scared.
chess escape capcity|Everybody's holding their breath. One wrong move counts now.
front uno rent|We waved, and somebody waved back. So now we have to act like sailors.
sort heist glitch|We're down low, where nobody's looking. We do the next part without being seen.`,
8:`floor brawl buckets|We danced our way in, and now there's a crowd. They want to see what else we've got.
rent uno front|We carry her crates, and nobody asks who we are. We look like we work here.
pot says wave|Everybody cried, and then everybody talked. So we stay with the people.
racer runback lawn|She's mad now, and she spins it faster. So we have to be fast too.
spades taboo copycat|She tells us about her brother. He always knew what she meant without a word.
ladder glitch think|The machine has numbers on it. If we can read them, we can turn it around.
buckets runback racer|We battled her, and she smiled. Now she wants to see us move.
says sort pot|We let her have it. She likes that, and sends us to her people.`,
9:`pot says taboo|No phones. So we have to talk to each other, like the old days.
capcity front rent|She loved our story. Now she wants another one, and it'd better be good.
runback buckets lawn|The light swings out over the rocks. We have to keep up with it.
ladder rules sort|The radio works, one short word at a time. We have to get every letter right.
wave spades copycat|Blip's calling home. It's a tune we almost know.
think chess heist|We saved the battery. So now we have to do more with less.
glitch escape rules|We know something's coming. So we'd better work out what it is.
says pot spades|We asked if we're okay. That's the kind of question you answer together.`,
10:`runback racer brawl|We're in the game, and the game's in us. So we run.
ladder glitch rules|The code's got a pattern in it. Somebody hid it there for us to find.
pot says taboo|Blip's so proud that it opens a door for us. It wants to play with us.
think sort chess|Blip wants to fix it. So we all sit down and think.
front heist agenda|He looked right at us, and we smiled. Now we have to act normal.
spades uno says|He takes the controller, and sits down. He likes people who like games.
lawn pot buckets|The cat wants tuna, and now so does every cat in there. We've got company.
escape chess capcity|We let the game run, and we watch what it does. There's a way out in there somewhere.`,
11:`pot says spades|The oldest Uncle Ray knows everybody's plate. So we start with the family.
rent uno brawl|Whoever's got the charcoal is the boss. So now everybody wants to make a deal.
think sort glitch|The back has names on it, and dates. We have to put them in order.
taboo wave copycat|We don't look, and we can't talk about it either. That's hard in this family.
floor runback buckets|Now we're in the line, and it doesn't stop for anybody. Keep up.
capcity front racer|We changed the song, and everybody's looking for who did it. Act natural.
says pot taboo|Ennis ate it, and smiled. That's love, and the family saw it.
heist agenda lawn|The plant won't tell anybody. But we can't get caught either.`,
12:`court pot says|We're on Morpheus' side. So we need people who will speak up with us.
chess floor rent|We have to ask the hard questions now. And we have to be ready for the answers.
sort glitch think|The message comes back in pieces. Somebody has to put the words in order.
spades wave taboo|It stays deleted. So we have to trust each other without the proof.
copycat says wave|Blip's on the stand. Nobody ever asked it to speak before, so we have to listen well.
rules capcity agenda|We object. So now we have to find out another way who's telling the truth.
pot spades front|Somebody knocks back from inside the wall. They'd like us to come and find them.
brawl escape runback|The wall's open, and there's a whole hallway behind it. We go in.`,
13:`page pot says|All of us, together. So the next one only works when we hold on to each other.
glitch think heist|The camera sees more than we do. So we look first, and then we move.
wave sort taboo|We heard something of ours in there. Now we follow that one sound.
rent racer uno|Our pockets are full of sounds. Now we have to get out with them.
says copycat spades|It told us its name. So now we get to know it.
rules chess capcity|It won't say it straight. So we ask it another way.
brawl runback floor|The choir's out, and it's loud, and everything in here is moving. So are we.
escape ladder front|It's quiet enough to think now. There has to be a way through.`,
14:`pot says spades|Knock first. That's how you live with people, so we practice being good neighbors.
rent sort uno|Everybody's got a chore now. Somebody has to hand them out, and nobody wants the dishes.
runback lawn brawl|We opened the closet, and it shot right past us. After it!
taboo copycat rules|It answered, but not in words. We have to work out what it's saying.
says wave court|They're still working it out. While they do, we see how well we know each other.
chess think floor|They each have their own half of the ship now. This one's about holding your ground.`,
15:`heist glitch front|We're looking for a bag nobody has seen. So we look where we aren't supposed to.
capcity says floor|He'll see us. Now we need a good story, and the nerve to tell it.
think ladder sort|The book's full of things we didn't know. And somebody wants to see if we paid attention.
pot spades agenda|We gave them back, and didn't peek. People trust us a little more now.
taboo uno copycat|He's got one letter. He wants the rest, and he'd like to play while he learns.
court brawl lawn|We spoke up, and now we've got to stand by it.`,
16:`brawl copycat floor|They wanted the real ones. Now we have to prove that's us.
front capcity agenda|Nobody looks at the extras. So we keep our heads down and play a part.
glitch ladder think|The last page is missing a few words. Maybe we can work them out.
says spades pot|We read it together, out loud. It's about us, so we should know how it goes.
wave taboo sort|Blip's trying to tell us something, and it doesn't have the words for it yet.
escape rules chess|Somebody gave it a pen. Whoever it is, they plan ahead. So do we.`,
17:`buckets runback racer|We play it floating. So everybody has to learn to move all over again.
capcity uno front|The crowd's getting restless. We need to keep them busy, and keep a straight face.
pot says spades|Soup helps. Gravity wants company more than it wants a doctor.
rent sort chess|The schedule's a mess. No wonder Gravity's tired, so we work out a better one.
wave copycat taboo|It didn't think anybody noticed. So we show it that we pay attention.
lawn floor brawl|The whole crowd's on its feet. Now we have to keep up that energy.`,
18:`rules front uno|He's got the knock. Now he needs the manners, and there are a lot of rules.
says taboo pot|Small talk is just knowing what people like. So we practice on a hundred of them.
racer runback lawn|She's way up there, and she doesn't wait for anybody.
sort ladder think|A note needs the right words, in the right order. We go and find them.
capcity spades copycat|Our worst party made Smokey laugh. He wants to hear more stories.
pot chess escape|It's nice and quiet under this mountain. When he's ready, we'll find the way out together.`,
19:`rent racer lawn|We got the speakers, and they weigh more than the car. We need a fast way to move them.
says pot agenda|We've got the door. So we have to know who's who.
copycat rush wave|Blip felt the beat, and now it can't stop. So we follow the music.
rules chess ladder|No Blip on the wires. So we have to do this the careful way.
think escape glitch|The fuse is fixed, and there are eleven more. Somebody has to work out which is which.
floor buckets brawl|Everybody's clapping, and the floor's shaking. Nobody's standing still now.`,
20:`pot goods taboo says|We were nice, and now the clerk's being nice too. He'd like us to help somebody first.
brawl floor court|The manager's here, and wants to see us prove it.
wave spades copycat|A little lost moon. It can't tell us where it lives, so we have to listen.
sort think glitch|We stick to the list. It's a long list, and it's in the wrong order.
rent uno heist|Everything has our tag on it now. That's going to take some explaining.
runback racer lawn|That was the alarm, and everybody's running. So we run too.`,
21:`says sort copycat|Nineteen names, and we've got them all. Now they want to know if we know them.
buckets uno capcity|Now they want another game. And another one.
pot spades wave|Coral sits down next to that student. Turns out it's about who you sit with.
ladder glitch think|The grades don't add up. Somebody's hiding how smart they are.
taboo rules heist|The bell's shy. So we go after it without making a fuss.
brawl runback lawn|We're the bell now. It's loud, and the halls are full.`,
22:`pot rent uno|They both wanted the treat. So now we have to make a deal with two cats.
brawl buckets runback|The glass broke, and both of them ran. Different ways.
heist escape glitch|She opens one door after the other. She's looking for something, and we go along.
says wave spades|We stay with this one. If she's ours, we'll know it by the little things.
copycat taboo page|She puts her head on Esse's hand. Now we do this together.
think sort chess|She shows us on the map. Somebody has to work out what it means.`,
23:`rent sort spades|We carry, and we lift, and we do what she says. Everybody gets a job.
lawn rules flaugin|We watch the road. We have to know who belongs here, and who doesn't.
pot says taboo|We wait with him. Nobody gets left behind, so we keep each other company.
runback racer heist|We go and get his brother. It's a run there, and a run back.
page copycat wave|Blip's holding on tight. We go through this one side by side.
think ladder chess|There's a light at the end. We get there one careful step at a time.`,
24:`says pot wave|He liked that one. He deals in memories, so we'd better know ours.
capcity front flaugin|We've got nothing, and we look like we've got plenty. Keep that face on.
spades taboo copycat|The lullaby's going home. The people here saw that, and they want to sit with us.
rent chess uno|We kept our money. So now we have to be smart about it.
heist glitch lawn|We peeked. Now we know what we're after, and somebody knows that we know.
rules agenda court|He touches his ear when he's lying. So we keep watching.`,
25:`lawn brawl runback|We stand right next to it. Somebody has to hold the line.
says taboo capcity|The host knows now, and keeps talking anyway. That's what we need: people who talk.
wave pot copycat|Blip tells us, very quietly. We have to listen with all we've got.
floor racer chess|Blip told us, and it isn't happy with us. So we finish this fast.
rush buckets uno|Louder. The hole doesn't like it, so we keep the noise up.
spades sort page|Something true. It works, and now we need to find more of it.`,
26:`court floor brawl|We argued, and nobody won. So we take it out on a game.
think wave rules|We listened all the way to the end. Now we've got something to think about.
pot says spades|Everybody got a goodbye. So we make the most of the time that's left.
lawn page runback|We're not saying goodbye. So we hold on, and we don't let go.
racer buckets heist|It's right in front of us. We can't stay here, so we lead it away.
escape chess ladder|It went down the wrong hall. That buys us time, if we're smart about it.`,
27:`copycat wave taboo|No words. Just hands and faces, so that's how we play the next one.
sort ladder glitch|We write it down. Every letter counts now.
rush spades says|We can feel it in the floor. So we follow the beat to the people.
lawn chess heist|As long as that drum's safe, we've got a chance. So we stand guard.
brawl floor pot|We sat down next to it, and it didn't move. We've got the nerve, so we keep going.
rules agenda think|We watched it for a while. It does the same thing every time, and that's a clue.`,
28:`heist says spades|The ants like our plan. They know the way in, and they want to come.
front capcity uno|We're the caterers. So now we have to look like it.
runback racer lawn|We're through the crack, and it's tight, and it's moving.
rules chess rent|We went in through the front. There's a guard, and the guard has questions.
wave pot taboo|The ocean opens one eye. We'd better be gentle.
escape page think|It's still asleep. Nobody drops anything, and nobody sneezes.`,
29:`pot rent spades|The coffee's hot, and she nods. Now we keep everybody else happy too.
lawn brawl court|Nobody gets past us. She's working.
ladder think sort|The paper's right. So we do it her way, one line at a time.
racer floor buckets|We run it again, and again. We have to be quick, there's a rocket waiting.
rush wave copycat|Tap, tap, tap. She's got her rhythm back, so now we keep the beat.
chess escape taboo|Silence. We have to do this without a sound.`,
30:`runback brawl racer|The door flew open, and now it's raining socks. Grab what you can.
think rules chess|We wait, and we watch it turn. There's a pattern in there.
says uno pot|It's 1994, and she's got stories. So we play along.
court capcity floor|She didn't like hearing that. So now we have to show her.
glitch heist front|He's out there somewhere. We've got a name, and one sock.
sort spades copycat|Everything has a place, and she knows all of them. So we fold, and we learn.`,
31:`ladder think glitch|There's something in the engine that isn't a part. We work out what it is.
brawl racer runback|It's spinning. Now there's no time to be scared.
rules chess court|The teacher has a point. So we do this by the book.
buckets lawn says|We told her she can do it. Now everybody on the field is cheering.
wave copycat spades|She hears us up there, and she sings back. So we stay in tune.
capcity taboo rent|Keep talking. As long as she can hear us, she knows where the ground is.`,
32:`pot says spades|It's nice on this porch. The neighbors wave us over.
racer heist rent|We walk ahead with the light. Somebody has to find the way.
lawn brawl buckets|They don't like being waved off. So we stand in front of our street.
court think sort|There's something wrong with these papers. We can prove it, if we read closely.
taboo uno wave|We rest here. So there's time for a game on the steps.
page runback chess|We carry the whole store. That only works when everybody lifts.`,
33:`pot wave says|Morpheus gets a blanket, and some company. So we sit with it.
racer brawl buckets|We turned it off and on again. Everything's moving, and a little too fast.
rent capcity front|The Romans like our couch. So we'll have to talk them out of it.
spades taboo copycat|They can keep it. They liked that, and they asked us to stay and play.
page escape dnd|We're in the dream now, and it doesn't make sense in here. Stay together.
think ladder rules|It's cooling down. Now Morpheus can think again, if we help.`,
34:`wave copycat taboo|It taps back. We're talking, and we don't even know what about.
sort think glitch|It's all in a book somewhere. We have to find the right page.
rent pot spades|A nest takes blankets, and pillows, and everybody's coat. We have to go and collect.
racer brawl lawn|The engine's hot, and the ship's going way too fast. Hold on.
buckets runback floor|That was a pretty good roar. Now the little one wants to see what else we can do.
says page dnd|Smokey's on the line, and he's crying. He tells us how dragons do it, so we listen.`,
35:`brawl lawn floor|We opened it. It's right there on the porch, so we stand our ground.
chess rules heist|Nobody moves. We wait it out, and we think ahead.
pot says spades|She's got what she needs from us. Now she needs to know who her neighbors are.
runback rent buckets|We hold the ladder, and it's a long way up. Steady.
court capcity taboo|We read it out loud, for the whole street. Now everybody's got something to say about it.
wave sort copycat|Blip knows that handwriting. It's trying to tell us what it says.`,
36:`think sort chess|Nobody watches boring people. So we find something quiet to do.
brawl buckets floor|They want a show, so here's a show.
front capcity flaugin|We yell, and we wink. The cameras believe it, so we keep acting.
pot says page|A hug isn't good television. So they send us off to do a task together.
heist runback racer|They go first. We have to get them past the cameras, and quickly.
agenda glitch rules|Nine seasons, and they know everything about this house. We work out what they're telling us.`,
37:`says uno taboo|Nobody knows who they're sitting next to. So they have to talk.
chess floor court|Now they're face to face. Every move counts.
heist front rules|The coats are in the closet, and so is the other thing. Nobody can find out.
pot spades copycat|It was a present from a grandfather. Now everybody's got a story to share.
wave page chairs|Same dish, two plates, and the room gets quiet. Maybe they're more alike than they think.
sort think glitch|Two recipes, and they're almost the same. We look for what's different.`,
38:`says spades sort|She remembers half of it, and who sang it with her. So we ask around.
uno buckets floor|The kids know it fast, and they know it loud. So we try to keep up.
copycat rush wave|Blip leads, and we follow. Listen close.
ladder capcity think|We write our own. So we need good words, and the nerve to sing them.
brawl runback lawn|We took the verse, and we can't stop now.
pot taboo page|We wait, and nobody rushes Eden. Then we go on together.`,
39:`runback racer floor|The smallest voice goes first, and the rest of us run after it.
page spades copycat|All together. So nobody does the next one alone.
wave pot taboo|We looked at it, and it isn't what we thought. We go closer, gently.
brawl lawn chess|We keep walking, and it pushes back.
says think sort|It wants something. We listen, and we work out what it is.
rush buckets uno|We sing it, all of it. And now we keep the beat going.`,
40:`court brawl floor|They live here too, they say. So now we have to settle it.
capcity front uno|We're the neighbors. So we have to act like we know this street.
glitch sort think|There's writing on the back. It's a clue, and it isn't the only one.
says spades copycat|We leave it. They look happy in it, and we'd like to know them better.
ladder chess rules|A lot, says Blip. So we need a way to cross them off.
wave pot page|Blip closes its eyes, and points. So we trust it, and we stay close.`,
41:`front uno rent|We're staff now. We carry a tray, and we look busy.
brawl says floor|Family, we said. They want to see some proof.
pot wave taboo|Sahab takes her time. She'll decide after a snack, so we make one.
court rules think|We made a speech to the whole senate. They want to hear our proof.
spades lawn copycat|The dogs just want somebody to play with. So we play.
chess heist agenda|We warned them. Now everybody's making plans, and so are we.`,
42:`pot sort taboo|Coral's book is about dinner, and about us. We help her look for the missing words.
runback racer dnd|It jumped off the shelf. So we chase a book through a library.
brawl buckets heist|The page turns, and the whole room moves. Now we have to keep up.
spades says page|We read it with him. It's better with two, and so is the next one.
rent uno front|Time costs more than we thought. So we have to trade for it.
capcity ladder think|We need a first line that's good enough. So we need our best words.`,
43:`rush floor buckets|The drums are ours. So we've got to keep them going, all the way down Bay Street.
front rent sort|It's a lot of costume. Somebody has to put it all together.
runback racer brawl|Eden's already half a block ahead. Keep up!
says spades wave|The old man knows every step, and everybody's name. So we listen to him.
copycat taboo uno|Blip's a costume now, and the crowd loves it. They want to see it again.
pot lawn page|Blip's got the cowbell. Now the whole group has to stay together around it.`,
44:`says spades wave|One of them knew the color of the flowers. So did the other one. We need harder questions.
glitch ladder escape|They both fixed it, and both used tape. So we need a harder puzzle.
pot taboo copycat|They talk for a long time, and nobody listens in. Almost nobody.
chess heist flaugin|They can't be in one room. So we need a plan, and some good lying.
wave page rent|It's too quiet over there, he says. Nobody ever plays anything. So we show him.
think sort rules|The blueprints are perfect. That's what's wrong with them, so we look closer.`,
45:`brawl racer runback|It's us on the phone, and we said one word. Run.
chess rules lawn|It rings, and it rings. Somebody really wants us to pick up, so we wait.
glitch escape think|There's nothing behind the walls. Just lines, like a drawing. So we look for the mistake.
pot says uno|One night. Dinner's perfect, and nobody's arguing. That's the clue, isn't it?
spades taboo copycat|The house likes being thanked. It opens a room it hasn't shown us before.
floor court buckets|It won't let go that easily. We have to win our way out.`,
46:`runback racer lawn|From up here we can see all four hundred. And they can see us.
think sort ladder|The strip needs lines, and numbers, and everybody in the right order.
says chess chairs|The oldest dragon sits first. So we have to know who's who.
uno pot spades|Sweet tea fixes a lot. Now everybody wants to sit down and play.
wave taboo copycat|It ate the whole plate, and then it looked at us. We think it wants to talk.
page buckets dnd|The little one sat right down next to it. Now they want to play, so we play.`,
47:`escape runback rules|We've got a rope. So we can go further down than we should.
uno pot rent|Everybody in here is hungry. So we've got something to trade.
says taboo spades|They know Mama in this town. Everybody's got a story, and the way out is in one of them.
lawn racer brawl|It's a long way up, and the pile's moving.
buckets page floor|The wind's got us, and we're flying. Hold on to each other.
sort think chess|Folded, and put away. Mama would like that, so we do the next thing neatly too.`,
48:`brawl buckets lawn|We're on their side. So they want to see if we can play.
pot court sort|The mamas heard that. Now we have to get these kids to listen.
spades copycat page|He's never been picked before. He's a really good partner.
capcity chess uno|Captain picks the next game, and he's been thinking about it for a hundred years.
says wave taboo|He listens, and then he tells us about his. So we know what he's scared of.
racer runback floor|The corner's further than it looks. And all the kids are coming along.`,
49:`says pot taboo|The teller knows us by name. She wants to see if we know each other.
heist escape brawl|The vault's open, and it's closing. So we go now.
spades wave copycat|It's for somebody he let down. He needs company, so we stay with him.
ladder sort rules|The form's forty pages long, and every word counts.
page lawn uno|It's got more in there than we thought. All those little kind things. We go on together.
rent chess capcity|Blip's got a savings account. Now it wants to learn about money.`,
50:`says spades copycat|They're all waving, and we know every face. Or we should.
racer rent runback|There's a lot of ship to fix, and they'll be here any minute.
sort think ladder|Every piece goes somewhere. We've just got to work out where.
pot uno chairs|Everybody eats first. There's one pot, and a whole lot of people.
taboo wave page|We laughed, and the engine coughed. So we need to make each other laugh again.
brawl rush buckets|We knocked, and the engine knocked back. So we keep knocking, louder.`,
51:`says wave pot|We said it out loud. Now everybody's got something to say.
uno rent chess|One more game. Nobody wants to go to bed.
spades copycat taboo|It didn't think it had a place. So we deal Blip in.
page lawn brawl|The box is empty again, and everything's back on the shelf. Nobody's leaving tonight.
think ladder escape|Morpheus stays on. So we give the ship one last checkup.
sort capcity front|Let it rest, we said. So everybody tells a story about it, and we put them all away.`,
52:`runback racer brawl|The closest one is Eden, and Eden's already running.
spades page pot|Everybody goes. All of us, in one very small hallway.
says chairs taboo|There are never enough chairs. So everybody shares, and everybody talks.
rush buckets floor|The music's up, and the whole lawn's moving.
capcity wave copycat|We tell them all of it. They want to hear it again, with the voices.
think chess sort|We show them. Step by step, the way we learned it.`,
53:`chairs pot says|It sits down, and it doesn't touch the tea. It looks at the chairs for a long time.
capcity flaugin rules|It talks, and it's very polite, and we don't believe a word. So we find out what's true.
court brawl floor|It's been so long since anybody argued out here. People are coming out to watch.
glitch ladder think|There's a tiny light in the back of her TV. Somebody put it there.
spades wave copycat|Nine names, in the same handwriting. We hold on to each other for this one.
sort escape heist|There's a second page behind the first one. We can almost read it.`,
54:`runback escape dnd|Down, and it's dark, and it goes on for miles.
rules ladder wave|The hum gets louder when we're right. So we keep guessing.
says pot taboo|They said yes, and then they put coffee on. They know something about that wire.
heist front agenda|Nobody's seen us. Let's keep it that way.
spades copycat uno|It takes the sandwich. It hasn't had company in a long time, so we sit for a minute.
chess glitch sort|The box is open, and there are a hundred wires. Only one of them matters.`,
55:`think sort glitch|Thirty-one near misses in one hour. The numbers tell us where to look.
lawn pot spades|We walk them across, one by one. Everybody gets home.
brawl racer floor|It didn't want to cross. But it did, and now it's mad.
court capcity chess|He's got a good answer, and a better one after that. So we back him up.
ladder rules heist|The arm moves. One small piece at a time, we get it right.
runback buckets page|We're standing in the middle, and nobody hit us. So it works!`,
56:`says pot spades|They all pick up on the first ring. Now they want to know how we've been.
brawl rent uno|They picked up, and they remember everything. We might owe some people a game.
taboo copycat wave|Eleven million people, all talking at once. It's beautiful, and we can't hear a thing.
rush floor buckets|Everybody's singing it. So now we have to keep them all in time.
court capcity flaugin|It's very polite, and it's lying. So we lie right back.
heist chess rules|The Static's on hold, and it hates the music. That gives us time to think.`,
57:`pot chairs spades|She holds on to it for a while. Then she pulls up a stool for us.
ladder think rules|She can't say it out loud. But she can give us a hint.
racer brawl runback|Faster! Our hands hurt, and the wall's losing.
page rent sort|Everybody's got a new job now. It goes better, as long as nobody mixes up the wires.
says wave taboo|We looked. It's us, at the table, on the first night. Nobody knew we were being watched.
lawn floor heist|We pulled it, and every light on the wall turned red. Now it knows we're here.`,
58:`wave says copycat|We talk to it, and after a while one little light comes on.
escape glitch ladder|The panel's off, and there are a lot of wires in here. We need to find the right one.
runback floor page|We walk. All of us, across the whole dark sky. Don't look down.
racer spades pot|Somebody we helped once has a car. Of course they do.
brawl lawn buckets|Seven worlds, and not much time. Go, go, go!
rush sort taboo|Seven little lights, all in a row. We leave something of ours in each one.`,
59:`pot chairs says|It says good evening back. Somebody raised it right, and there's food on the table.
brawl floor lawn|We said its name, and every screen in the room went white.
spades taboo wave|We tell it about the spaghetti. It almost laughs, and it wants to hear more.
think rules capcity|We don't know how, we say. And it says: show me, then.
page copycat uno|We looked at each other, and nobody had to say a thing. It saw that.
court chess sort|We vote on it, right there at the table. It's never seen anybody do that.`,
60:`pot spades says|We said sorry, and we meant it. So we start with a plate for everybody.
capcity court uno|It's a long story, with a wormhole in it. So we'd better tell it well.
wave taboo chairs|Nine people say it back to us. It's a start, and now everybody can sit down.
buckets lawn rent|Hungry! That gets the first laugh in a very long time.
runback brawl floor|We picked it up. And somebody yelled: food fight.
copycat page heist|Sahab found it. Now the whole table's watching her, and smiling.`};
const ROAD={
seat:{54:`brawl floor says|Our own names, on their badges. They have to say them out loud now.
front agenda capcity|We've got the name they wanted. So now we have to be that person.
pot uno spades|It smells like home in here, and people are looking up from their soup.
chess rules heist|It tastes like nothing. So we eat, and we watch how this place works.
buckets lawn runback|One laugh, and the whole room turns around. So we move on, fast.
taboo wave copycat|They said thank you, without a sound. Somebody in here still remembers how.`,
55:`think glitch agenda|She isn't angry. She's thinking, so we try to see what she sees.
says flaugin taboo|Everybody on the bus is looking at the floor. So we have to read their faces.
spades wave page|It's so quiet that we can hear each other breathe. So we stay close.
ladder court rules|She says it's her right. Every word of it counts, so we learn the words.
heist capcity racer|It snapped the notebook shut, but we saw the page.
sort chess front|It said: I don't know anymore. That's new, and we have to work out what it means.`,
56:`pot says spades|We put the plate on the desk, and Ennis smells it. So there's somebody in there.
heist uno runback|The stapler's in the plant, and the chair's facing the wall. Ennis noticed.
brawl buckets floor|The memo's in little pieces, and Ennis is smiling. Just a bit.
court ladder capcity|Ennis read it out loud, and stopped halfway. It sounds wrong, and now Ennis hears it too.
taboo wave copycat|We said what we miss. Ennis looked up, and we could see it was helping.
chess rent escape|It's a very good chair. That's the trap, so we have to get up and think.`,
57:`court brawl floor|We said no, and the whole table gasped. So now we have to explain ourselves.
rules agenda chess|Nobody knows what happens. Nobody ever tried, so we find out.
says chairs pot|Ace can see that card now. There's a name on it, and a seat.
spades wave copycat|Nobody's asked Ace anything in years. The answer takes a while, and we wait for it.
buckets uno runback|Five voices, all different, all at once. They can't keep up with that.
taboo think sort|There it is, a little gap. So we pick our words, and we're ready for the next one.`},
table:{54:`rush floor racer|We heard the music from two worlds away. That has to be the one who dances.
pot wave says|The light's on, and there's one plate on the table. We knock.
sort ladder glitch|That's their own handwriting. Now we help them read the rest.
spades taboo copycat|One bite, and they remember a kitchen. So we keep going.
court think rules|It was about a fence, and who built it. We can settle that.
chess front heist|Opposite ends, and nobody tells them. So we need a good plan.`,
55:`says taboo pot|Somebody's singing in there, and somebody's stirring. We listen to what people say when they're waiting.
think ladder rules|The clock's loud, and it's late. We listen for the minute it all went wrong.
spades chess wave|Lee keeps looking at the door. Lee believes in us, and that hurts.
page copycat heist|The little one's under the table, where nobody looks. So we go down there too.
lawn runback buckets|Even with our ears covered, we can hear it. We have to get out of the way.
sort court glitch|We remember every word. Somebody will have to say them out loud one day, and put them right.`,
56:`rent sort uno|That's forty pounds of potatoes. Somebody hand out the jobs.
racer runback lawn|The food's hot, and it has to stay hot. So we drive.
court capcity floor|They've been arguing about that crust for years. Now they want us to be the judge.
brawl buckets page|Now they've each got a rolling pin. We may have made a mistake.
chess think rules|She's got a reason for every seat. So we learn how she thinks.
pot says chairs|There's room for one more crate. Georgia says there always is.`,
57:`brawl buckets floor|We caught it, and it stings. And there's another one coming.
lawn runback heist|It went right over us. We stay low, and we keep moving.
wave chairs taboo|She takes them back, one word at a time. It gets a little quieter.
court sort ladder|We read them to her, and she hears how they sound now.
escape page dnd|We're going in. Hold hands, and don't let go.
pot copycat spades|Blip goes in, because Blip is small too. And we wait for it, all together.`}};
const WHY={
h:["That came from the heart. So we go where people need each other.","It was the kind thing to do, and somebody noticed. They want us to come along."],
n:["That took nerve. We're going to need some more of it.","No going back now. So we go fast."],
b:["That was smart. The next part takes a clear head too.","We thought it through, and it leads somewhere. So we keep thinking."],
k:["That was slick. Let's see if we can get away with it twice.","It worked, more or less. Now we have to keep a straight face."]};
/* who decides */
const HOW={1:{q0:"vote",q1:"one",q2:"one",fin:"ballot"},2:{q1:"secret"},3:{q0:"ballot"},4:{q2a:"ballot",fin:"ballot"},5:{q0:"secret"},6:{q2b:"ballot",fin:"ballot"},7:{q0:"secret"},8:{q1:"ballot"},9:{q1:"secret"},10:{q0:"ballot",fin:"ballot"},11:{q0:"secret"},12:{q1:"ballot"},13:{fin:"ballot"}};
const TURNS=[["vote","one","secret","vote"],["secret","vote","one","ballot"],["one","ballot","vote","vote"],["ballot","secret","one","vote"],["vote","one","ballot","vote"],["one","secret","vote","ballot"]];
/* i: 0, 1, 2 the episode's own decisions, 3 the last one. fork: which way a chapter went, for its third decision */
const how=(n,i,fork,book)=>{const h=HOW[n];if(h&&book)return h[i>2?"fin":i>1?"q2"+(fork?"b":"a"):"q"+i]||"vote";return n>=60&&i>2?"vote":TURNS[(n-1)%TURNS.length][i]};
const parse=s=>s.split("\n").map(l=>{const [g,w]=l.split("|");return {g:g.trim().split(/\s+/),why:w}});
const done={};
const all=(n,road)=>{const k=(ROAD[road]&&ROAD[road][n]?road:"")+n;return done[k]||(done[k]=parse(ROAD[road]&&ROAD[road][n]||L[n]||""))};
/* the games and the reason of one answer. i: which decision of the night (0 to 2), a: which answer, b: the third decision of a chapter's other way */
const of=(n,road,i,a,b)=>all(n,road)[i*2+a+(b?2:0)]||null;
/* the arrival: where we are and what we're going to play, read by the narrator. A new game needs a line here (tools/check-saga.js) */
const GO={
  flaugin:"We're in the ship's own lounge, on red alert. We're going to play Flaugin.",
  copycat:"We land on Planet Polly, where everybody repeats everybody. We're going to play Parrot.",
  glitch:"We land in Neo Memphis, in the year 2147. We're going to play Tweakin.",
  agenda:"We're at the Core Hub, and everybody wants something. We're going to play Secret Agenda.",
  think:"We land at a tower with a question on every floor. We're going to play Don't Overthink It.",
  rules:"We land at the Gate of Kesh, and it keeps a secret rule. We're going to play RuleBreakers.",
  taboo:"We land in Say Less City, where some words are not allowed. We're going to play Talmbout.",
  wave:"We're inside Morpheus' own dream. We're going to play Vibe Check.",
  goods:"We stop at a little corner store in the asteroid belt, and nothing's where it goes. We're going to play Put It Back!",
  aintme:"We check in at a gold hotel, and one of us is up to something. We're going to play Ain't Me.",
  mafia:"We land at Junkanoo Cay, after dark. We're going to play Man Gone.",
  spades:"We land at a cookout on the Moon, and there's a seat for us. We're going to play Spades.",
  uno:"We're inside the arcade, down on level seven. We're going to play Stack.",
  escape:"The door shuts behind us. We're going to play Locked In.",
  floor:"We land on the rooftops of Neo Nassau. We're going to play Run the Block.",
  ladder:"We're down in the motherboard, one letter at a time. We're going to play Switch It.",
  buckets:"Four courts, on four planets, and no two fall the same. We're going to play Buckets.",
  runback:"We land at the Ring Yard, out by Saturn. We're going to play Run It Back.",
  brawl:"We're up on the top deck of our own ship. We're going to play Square Up.",
  page:"Two stories are stuck together, and we're inside both. We're going to play Same Page.",
  racer:"There's a road out here, and it goes past the stars. We're going to play Space Racer.",
  dnd:"We open a book in the library, and it opens us right back. We're going to play Dungeons and Johnsons.",
  chess:"We land in a kingdom with a crack down the middle. We're going to play Check Yaself.",
  sort:"We land at the Floating Archive, where every word Earth ever wrote down is floating around loose.",
  lawn:"We're on our own front porch, and something is on the grass. We're going to play Get Off My Lawn.",
  court:"The Core Hub has turned into a courtroom. We're going to play Order in the Court.",
  heist:"We're very small, and we're on the kitchen floor of our own ship. We're going to play The Smallest Heist.",
  rush:"We land on a street before sunrise, and the whole street is dancing. We're going to play Rush!",
  capcity:"We land in a city in the clouds, and it's made of stories. We're going to play Cap City.",
  front:"We check in at a hotel on a comet, and nobody is who they say. We're going to play Frontin'.",
  says:"We walk into a game show, and the lights are still on. We're going to play Says Who?",
  rent:"We land in a town that goes around in a circle. We're going to play Rent's Due.",
  pot:"We land in Big Mama's kitchen, out on Titan. We're going to play Don't Touch the Pot.",
  chairs:"We sit down at a long table, by candlelight. We're going to play Nine Chairs."
};
return {L,ROAD,WHY,HOW,TURNS,GO,how,all,of};
})();
