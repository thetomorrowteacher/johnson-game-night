/* Adventures for Dungeons & Johnsons (games/dnd.js).
   An adventure is a map of nodes. Kinds of node:
     choice: the party votes on one of three plans, then everyone rolls that plan's skill. `win` or `lose` says what happens.
     riddle: the party votes on an answer.
     fight:  foes are [monster, how many per hero, least, most]. A boss is ["boss id", 0, 1, 1].
   Every outcome can carry fx: hp (each hero loses), heal, potion, gold, edge (heroes swing with advantage in round 1),
   ambush (foes go first), weak (foes start with this share of their HP), clue (the party learns something about the boss).
   The Johnsons travel through space and time; `where` is the stop this story happens on.
   Sahab, the family cat, is already there every time: `cat` is what Sahab is up to on that page. It is usually a hint.
   `go` is the next node; "end" finishes.
   Every boss has a reason. When the boss is nearly beaten the party votes: finish the fight, or use what they learned (`mercy`).
   Each clue found makes the mercy roll easier, and mercy has its own ending. */
window.GN_DND={
SKILLS:{STR:["💪","Muscle"],DEX:["🤸","Quickness"],INT:["🧠","Smarts"],WIS:["👁️","Senses"],CHA:["😎","Charm"]},
/* hp, armor to beat, bonus to hit, damage [dice, sides, plus] */
FOES:{
  goblin:{name:"Goblin",e:"👺",hp:13,ac:11,hit:3,dmg:[1,6,1]},
  bandit:{name:"Bandit",e:"🥷",hp:15,ac:12,hit:4,dmg:[1,6,1]},
  slime:{name:"Slime",e:"🟢",hp:18,ac:8,hit:3,dmg:[1,6,1]},
  spider:{name:"Giant Spider",e:"🕷️",hp:15,ac:12,hit:4,dmg:[1,6,2]},
  skeleton:{name:"Skeleton",e:"💀",hp:16,ac:12,hit:4,dmg:[1,6,2]},
  mummy:{name:"Mummy",e:"🧟",hp:20,ac:10,hit:4,dmg:[1,8,1]},
  scarab:{name:"Scarab",e:"🪲",hp:12,ac:13,hit:4,dmg:[1,6,1]},
  crab:{name:"King Crab",e:"🦀",hp:16,ac:13,hit:3,dmg:[1,6,1]},
  ghost:{name:"Ghost Pirate",e:"🏴‍☠️",hp:17,ac:12,hit:4,dmg:[1,6,2]},
  chick:{name:"Chickcharney",e:"🦉",hp:16,ac:12,hit:4,dmg:[1,6,1]},
  guardian:{name:"Stone Guardian",e:"🗿",boss:"mid",hp:17,ac:12,hit:5,dmg:[1,8,2],big:["Ground Slam","raises both fists over its head"]},
  pharaoh:{name:"King Mem-Fizz",e:"👑",boss:"end",hp:24,ac:13,hit:5,dmg:[1,8,2],big:["Curse of a Thousand Years","starts chanting, and the whole room glows green"]},
  lusca:{name:"The Lusca",e:"🐙",boss:"end",hp:24,ac:12,hit:5,dmg:[1,8,2],big:["Whirlpool","starts to spin, and the water pulls at your feet"]},
  dragon:{name:"Old Smokey",e:"🐉",boss:"end",hp:24,ac:13,hit:5,dmg:[1,8,2],big:["Fire Breath","takes a deep, deep breath"]}
},
STORIES:{
bbq:{name:"The Dragon Who Took the Barbecue",e:"🐉",blurb:"Old Smokey stole the family cookout. Go get the ribs back.",where:["Planet Hickory","Two moons, one dragon"],sahab:"Sahab eats the last rib. Nobody says a word.",start:"a",steps:8,
  winText:"Old Smokey flops over, burps a smoke ring and gives everything back. The ribs are still warm. The whole village eats tonight, and there is one plate left over with nobody's name on it.",
  mercy:{q:"Old Smokey is down to his last breath of fire. What do y'all do?",hit:"Finish the fight",talk:"Fix him a plate and invite him",skill:"CHA",dc:15,
    win:"He stares at the plate. \"For me? Three hundred years on that mountain, and nobody ever asked me to come.\" He carries the whole smoker back down himself, and he brings the potato salad.",
    lose:"\"Y'all are just saying that because you're losing!\" He is not ready to hear it."},
  loseText:"Old Smokey yawns, waves goodbye with one claw and eats the last rib. The village will be talking about this cookout for years.",
  nodes:{
  a:{t:"choice",set:"tavern",title:"The Cookout Is Cancelled",cat:"Sahab is sitting on the empty plate, looking at the innkeeper like somebody owes the family an answer.",text:"The village cookout was minutes away when a shadow covered the sun. Old Smokey, the dragon, grabbed every rib, every wing and the whole smoker. He left one thing behind: an empty plate. The innkeeper slams the door. \"Nobody goes up that mountain. Y'all better have a good reason.\"",
    opts:[
     {label:"Sweet-talk the innkeeper into helping",skill:"CHA",dc:11,win:{text:"She laughs and packs a healing potion for everyone. Then she gets quiet. \"You know, nobody ever did send that dragon an invitation.\"",fx:{potion:1,clue:1},go:"b"},lose:{text:"She rolls her eyes and points at the door. You leave with nothing but attitude.",go:"b"}},
     {label:"Study the old map on the wall",skill:"INT",dc:11,win:{text:"The map shows a shortcut behind the goblin camp. You'll get the jump on them!",fx:{edge:1},go:"b"},lose:{text:"You held it upside down for ten minutes. The goblins heard you coming.",fx:{ambush:1},go:"b"}},
     {label:"Arm-wrestle the blacksmith for gear",skill:"STR",dc:12,win:{text:"BAM! The table breaks. The blacksmith hands over a sack of gold, impressed.",fx:{gold:40},go:"b"},lose:{text:"Your arm goes numb. So does your pride.",fx:{hp:3},go:"b"}}]},
  b:{t:"fight",set:"forest",title:"Goblins in the Woods",cat:"Sahab watches from a branch, licking sauce off one paw. The branch snaps. Sahab acts like that was the plan.",text:"The trail is covered in barbecue sauce, and a gang of goblins is licking it off the leaves. They look up. They do not want to share.",foes:[["goblin",1,2,8]],go:"c"},
  c:{t:"choice",set:"forest",title:"The Broken Bridge",cat:"Sahab is already on the other side. Nobody saw how. One ear is turned toward the rocks.",text:"The rope bridge over the gorge is hanging by one thread. Far below, something big goes \"plop.\" On the other side, smoke curls out of a cave.",
    opts:[
     {label:"Swing across on a vine",skill:"DEX",dc:12,win:{text:"You fly over like it's nothing and land right at the cave's back door.",fx:{gold:20},go:"d1"},lose:{text:"The vine snaps. You splash down in the gorge, and the \"plop\" was slimes.",fx:{hp:3},go:"d2"}},
     {label:"Push a tree over to make a bridge",skill:"STR",dc:12,win:{text:"TIMBER! It lands perfectly. You stroll across like you own the mountain.",go:"d1"},lose:{text:"The tree falls the wrong way, then so do you. There are slimes down here.",fx:{hp:3},go:"d2"}},
     {label:"Listen for a safer way down",skill:"WIS",dc:10,win:{text:"You hear water dripping behind a rock: a hidden stair, with a pouch of gold on it!",fx:{gold:40},go:"d1"},lose:{text:"You follow the dripping sound straight into a nest of slimes.",go:"d2"}}]},
  d1:{t:"fight",set:"cave",title:"The Web Room",cat:"Sahab bats a web and a chicken wing drops. Dinner.",text:"The cave is full of webs, and every web is holding a chicken wing. Scratched into the rock: \"COOKOUT TODAY,\" three hundred times. Eight-legged shapes drop from the ceiling.",foes:[["spider",1,2,8]],go:"e"},
  d2:{t:"fight",set:"cave",title:"Slime Time",cat:"Sahab is sitting in the chair that has never been used.",text:"Green blobs wobble at you from every side. One of them is wearing a goblin's hat. Behind them, a tiny table is set for two, and only one chair has ever been used.",foes:[["slime",1,2,8]],go:"e"},
  e:{t:"riddle",set:"cave",title:"The Talking Door",cat:"Sahab swats at the innkeeper's pocket watch, tick, tock, tick, tock.",text:"A stone door opens one eye. \"Nobody gets to Smokey without my riddle. I have hands, but I can't hold your plate. What am I?\"",opts:["A clock","A glove","A crab","A cousin"],ans:0,
    win:{text:"\"Correct. Finally, somebody with sense. Be nice to him in there. I'm the only one he talks to.\" It swings open on a shelf of healing potions.",fx:{potion:1,clue:1},go:"f"},lose:{text:"\"Wrong! It's a clock!\" The door sneezes a cloud of hot pepper on everybody.",fx:{hp:3},go:"f"}},
  f:{t:"choice",set:"lair",title:"The Sleeping Dragon",cat:"Sahab is asleep on Old Smokey's tail. The dragon is smiling.",text:"There he is. Old Smokey is curled around the smoker, snoring sparks, with a rib in each claw. Next to him is a stack of party hats, still in the plastic. This is your one chance to set things up.",
    opts:[
     {label:"Tiptoe in and take the high ground",skill:"DEX",dc:13,win:{text:"Not a sound. You're in position, and he has no idea.",fx:{edge:1},go:"g"},lose:{text:"Crunch. You stepped on a potato chip. One giant eye opens.",fx:{ambush:1},go:"g"}},
     {label:"Slip extra hot sauce on his rib",skill:"INT",dc:12,win:{text:"He takes a sleepy bite. His eyes water. His belly gurgles. He is NOT at full strength.",fx:{weak:.82},go:"g"},lose:{text:"He loves hot sauce. He wakes up feeling amazing.",fx:{ambush:1},go:"g"}},
     {label:"Sing him a deeper sleep",skill:"CHA",dc:12,win:{text:"He smiles in his sleep. \"Save me a plate,\" he mumbles. The whole party feels brand new.",fx:{heal:12,edge:1,clue:1},go:"g"},lose:{text:"You went for the high note. You should not have gone for the high note.",fx:{hp:2,ambush:1},go:"g"}}]},
  g:{t:"fight",set:"lair",title:"Old Smokey",cat:"Sahab pushes a party hat across the floor, right up to the dragon's claw.",text:"The dragon spreads his wings and the whole cave turns orange. \"MY. RIBS.\"",foes:[["dragon",0,1,1]],go:"end"}}},
pyramid:{name:"Curse of the Mars Pyramid",e:"🔺",blurb:"Something woke up under the red pyramid on Mars.",where:["New Memphis, Mars","2210, under the red pyramid"],sahab:"Sahab is asleep on the throne. The crown fits.",start:"a",steps:8,
  winText:"King Mem-Fizz drops his crown and sinks back into the dark. The green light fades, the canal goes quiet, and every horn on Beale Street finds the right note again.",
  mercy:{q:"King Mem-Fizz is flickering like a bad light bulb. What do y'all do?",hit:"Finish the fight",talk:"Play him the end of his song",skill:"CHA",dc:15,
    win:"The last note hangs in the air. The King closes his eyes. \"Four thousand years I waited to hear how it ends.\" He drops his crown in your hands and dances all the way back to bed.",
    lose:"\"FLAT!\" he roars. \"Four thousand years, and you come in FLAT!\""},
  loseText:"King Mem-Fizz adds your names to his wall, right next to the last family who tried. At least he spelled them right.",
  nodes:{
  a:{t:"choice",set:"tavern",title:"Trouble on Beale Street",cat:"Sahab is lying on the trumpet player's shoe and will not move until he finishes talking.",text:"Every horn on Beale Street just played the same wrong note at the same time. Outside, the big red pyramid by the canal is glowing green. An old trumpet player grabs your sleeve. \"He's awake. The King under the pyramid. That's HIS song, and it never did have an ending. Y'all got to put him back to bed.\"",
    opts:[
     {label:"Ask the trumpet player what he knows",skill:"CHA",dc:11,win:{text:"\"The band ran off before the last note. He's been waiting on it ever since.\" He hums it for you and hands out his grandmama's lucky tonic.",fx:{potion:1,clue:1},go:"b"},lose:{text:"He talks for an hour about 1962. None of it is about the King.",go:"b"}},
     {label:"Follow the green light by the canal",skill:"WIS",dc:11,win:{text:"You spot the bandits guarding the side door before they spot you.",fx:{edge:1},go:"b"},lose:{text:"You follow it right into a trap. Bandits step out of the fog.",fx:{ambush:1},go:"b"}},
     {label:"Pry open the pyramid's side door",skill:"STR",dc:12,win:{text:"The door pops off, and a bag of old coins falls out with it.",fx:{gold:40},go:"b"},lose:{text:"The door wins. Your back does not.",fx:{hp:3},go:"b"}}]},
  b:{t:"fight",set:"forest",title:"Tomb Robbers",cat:"Sahab has already stolen the one thing in the big hat.",text:"A crew of tomb robbers had the same idea, and they got here first. \"This is OUR pyramid,\" says the one with the biggest hat.",foes:[["bandit",1,2,8]],go:"c"},
  c:{t:"choice",set:"pyramid",title:"The Hall of Tiles",cat:"Sahab hops blue, gold, blue, blue, then trips and glares at the floor like it started something.",text:"Inside, the floor is covered with painted tiles. One of them clicks when a pebble rolls over it, and a dart zips across the room. Two dark halls wait on the other side.",
    opts:[
     {label:"Work out the pattern in the tiles",skill:"INT",dc:12,win:{text:"Blue, gold, blue, blue. You dance across, and a secret drawer of gold slides open.",fx:{gold:40},go:"d1"},lose:{text:"Blue, gold, blue... nope. Darts everywhere! You dive down the nearest hall.",fx:{hp:4},go:"d2"}},
     {label:"Run and jump the whole thing",skill:"DEX",dc:13,win:{text:"One leap, two leaps, and a slide. Somebody should have filmed that.",fx:{edge:1},go:"d1"},lose:{text:"You almost had it. Almost. Darts hurt.",fx:{hp:4},go:"d2"}},
     {label:"Feel for the air and find a hidden path",skill:"WIS",dc:11,win:{text:"A cool breeze leads you around the whole trap, past a shelf of old healing jars.",fx:{potion:1},go:"d1"},lose:{text:"That breeze was a wall opening. Something in there is chittering.",go:"d2"}}]},
  d1:{t:"fight",set:"pyramid",title:"Wrapped Up",cat:"In here, every wall has a painting of a cat on it. They all look like Sahab. Sahab acts like this is normal.",text:"Coffins line the hall. Each mummy is holding a tiny horn. One by one, the lids slide open. \"Shhhhh,\" says the first mummy. \"The King is sleeping.\"",foes:[["mummy",.8,2,7]],go:"e"},
  d2:{t:"fight",set:"cave",title:"Bug Problem",cat:"Sahab taps along with the beetles, adds one more note, then falls over the drum.",text:"The walls are moving. No. The walls are beetles, and they're clicking the same tune over and over. It stops at the same spot every time.",foes:[["scarab",1.2,3,9]],go:"e"},
  e:{t:"riddle",set:"pyramid",title:"The Wall of Questions",cat:"Sahab looks back at the trail of paw prints on the dusty floor.",text:"Golden letters burn across the wall: \"The more you take, the more you leave behind. What are they?\"",opts:["Footsteps","Coins","Naps","Selfies"],ans:0,
    win:{text:"The letters turn into gold and rain down on your heads. Under them is sheet music, with the last line torn off.",fx:{gold:60,clue:1},go:"m"},lose:{text:"The wall buzzes like a game show, and the floor gives everyone a shock.",fx:{hp:3},go:"m"}},
  m:{t:"choice",set:"pyramid",title:"The King's Bedroom Door",cat:"Sahab scratches politely at the door and waits to be let in, like an old friend.",text:"Behind this door, someone is snoring in an ancient language. A stack of 4,000-year-old snacks sits beside it, still wrapped.",
    opts:[
     {label:"Read the sleeping spell on the door",skill:"INT",dc:13,win:{text:"You read it backwards, and half of the King's power drains out of the door handle.",fx:{weak:.82},go:"g"},lose:{text:"You read it forwards. That was the WAKE UP spell.",fx:{ambush:1},go:"g"}},
     {label:"Eat the ancient snacks",skill:"STR",dc:11,win:{text:"Still crunchy! Everyone feels strangely powerful.",fx:{heal:14},go:"g"},lose:{text:"Some things should stay wrapped.",fx:{hp:4},go:"g"}},
     {label:"Knock and say \"Housekeeping!\"",skill:"CHA",dc:12,win:{text:"\"Come in,\" yawns a voice. \"Did you bring the band?\" He's not even dressed for battle.",fx:{edge:1,clue:1},go:"g"},lose:{text:"\"I said NO housekeeping,\" booms a very awake voice.",fx:{ambush:1},go:"g"}}]},
  g:{t:"fight",set:"pyramid",title:"King Mem-Fizz",cat:"The King bows to Sahab. Sahab does not bow back.",text:"The King rises, ten feet tall and glowing green. \"Four thousand years of sleep, and THIS is my alarm clock?\"",foes:[["pharaoh",0,1,1]],go:"end"}}},
bluehole:{name:"Secret of the Blue Hole",e:"🌀",blurb:"A Bahamian colony on an ocean planet. The Lusca has the treasure.",where:["Andros Prime","A planet that's all ocean"],sahab:"Sahab is asleep in the treasure chest. That was the treasure all along.",start:"a",steps:8,
  winText:"The Lusca lets go of the chest and slides away into the dark, looking back once. By sunset the drums and cowbells are out, and there's a Junkanoo with your names on every costume.",
  mercy:{q:"The Lusca is tired, but she still won't move off that chest. What do y'all do?",hit:"Finish the fight",talk:"Lift the chest off her egg",skill:"WIS",dc:15,
    win:"You heave the chest aside. Under it, a little blue egg wobbles, cracks, and eight tiny arms wave hello. The Lusca wraps the whole family in the softest hug in the ocean, then pushes the treasure at you like it's trash.",
    lose:"She thinks you're reaching for the egg. Wrong move, baby. Wrong move."},
  loseText:"The current spits you out on the beach, soaked, with a conch on your head. An old man looks up from his dominoes. \"She does do that.\"",
  nodes:{
  a:{t:"choice",set:"beach",title:"Low Tide on Andros Prime",cat:"Sahab is on the dock next to the oldest fisherman, sharing his lunch and all his secrets.",text:"The fishermen won't go out. Something in the Blue Hole pulled down three boats and the island's treasure chest. \"The Lusca,\" they whisper. \"Half shark, half octopus, all bad mood. And she never bothered nobody before this week.\" The way there runs through the pine forest.",
    opts:[
     {label:"Help Auntie at the conch stand first",skill:"DEX",dc:11,win:{text:"You crack fifty conchs in a minute. She fills your pockets with bush medicine. \"That chest fell off a boat, you know. Right on top of she house.\"",fx:{potion:1,clue:1},go:"b"},lose:{text:"You crack zero conchs and one thumb.",fx:{hp:2},go:"b"}},
     {label:"Search the old shipwreck",skill:"WIS",dc:11,win:{text:"Under the captain's bed: a sock full of gold, and a good view of the crabs before they see you.",fx:{gold:40,edge:1},go:"b"},lose:{text:"The captain's bed is full of crabs. Now so is the beach.",fx:{ambush:1},go:"b"}},
     {label:"Win the fishermen over with a story",skill:"CHA",dc:12,win:{text:"By the end they're crying and handing you their lucky coins.",fx:{gold:50},go:"b"},lose:{text:"\"Das it?\" says one. Tough crowd.",go:"b"}}]},
  b:{t:"fight",set:"beach",title:"Crab Attack",cat:"Sahab is riding one of the crabs. Badly.",text:"The sand starts to bubble. Out come crabs the size of coffee tables, clicking like Junkanoo cowbells.",foes:[["crab",1,2,8]],go:"c"},
  c:{t:"choice",set:"forest",title:"The Pines of Andros Prime",cat:"Sahab gives the birds a slow blink. Every one of them blinks back.",text:"Two red eyes blink in the pine trees, then twenty. Chickcharneys! The old folks say treat them kindly and you get good luck for life. Treat them badly, and, well.",
    opts:[
     {label:"Greet them politely and offer a snack",skill:"CHA",dc:11,win:{text:"They bow! One tucks a feather behind your ear, and everyone feels lucky and healthy.",fx:{heal:12,edge:1},go:"d1"},lose:{text:"They do not like plantain chips. Who doesn't like plantain chips?",go:"d2"}},
     {label:"Bow your head and slip past quietly",skill:"DEX",dc:12,win:{text:"Not one twig snaps. You find the pirates' camp and their pouch of gold.",fx:{gold:40},go:"d1"},lose:{text:"SNAP. Twenty heads turn all the way around.",fx:{ambush:1},go:"d2"}},
     {label:"Remember what the old stories say",skill:"INT",dc:11,win:{text:"\"Carry a flower!\" You pick one, and they show you a shelf of bush medicine.",fx:{potion:1},go:"d1"},lose:{text:"Was it carry a flower, or NEVER carry a flower? It was never.",go:"d2"}}]},
  d1:{t:"fight",set:"beach",title:"Dead Men Do Talk",cat:"Sahab walks right through a pirate and sneezes.",text:"A cold wind blows. See-through pirates step out of the fog, arguing about who dropped the treasure chest overboard. Then they notice you.",foes:[["ghost",.9,2,7]],go:"e"},
  d2:{t:"fight",set:"forest",title:"Bad Luck Birds",cat:"Sahab sits beside the nest and does not touch it. Not even a little.",text:"The Chickcharneys hop down from the pines on three-toed feet, red eyes glowing. Their nest is full of little blue shells, and they are very protective. Somebody's about to have a very unlucky night.",foes:[["chick",1,2,8]],go:"e"},
  e:{t:"riddle",set:"bluehole",title:"The Mermaid's Toll",cat:"Sahab is soaking wet, standing on the towel, furious.",text:"At the edge of the Blue Hole, a mermaid holds up one finger. \"Answer and swim free. What gets wetter the more it dries?\"",opts:["A towel","A sponge cake","The sun","A fish"],ans:0,
    win:{text:"\"Smart family!\" She hands you pearls and healing seaweed. \"And be gentle down there. She's a new mother.\"",fx:{potion:1,gold:30,clue:1},go:"f"},lose:{text:"\"A towel, baby. A towel.\" She splashes you with a wave that feels like a slap.",fx:{hp:3},go:"f"}},
  f:{t:"choice",set:"bluehole",title:"Down in the Deep",cat:"Sahab is in a bubble, one paw on the glass, looking under the chest and not at it.",text:"The water goes from blue to black. Bubbles as big as cars roll up past you. The treasure is right there, under a pile of very long arms. She isn't guarding the gold. She's trying to push it.",
    opts:[
     {label:"Tie her tentacles in a knot",skill:"DEX",dc:13,win:{text:"Over, under, and pull. Three arms down before she even blinks!",fx:{weak:.82},go:"g"},lose:{text:"You tied yourself in the knot.",fx:{hp:3,ambush:1},go:"g"}},
     {label:"Read the current and pick your spot",skill:"WIS",dc:12,win:{text:"You float in on the perfect current, right behind her. Something small and blue is glowing under the chest.",fx:{edge:1,clue:1},go:"g"},lose:{text:"The current picks a spot for you. It's right in front of her face.",fx:{ambush:1},go:"g"}},
     {label:"Bang a drum rhythm on the rocks",skill:"STR",dc:12,win:{text:"BOOM ba-doom BOOM. The rhythm fills everybody up. You could fight ten Luscas.",fx:{heal:14},go:"g"},lose:{text:"Off beat. She hates that.",fx:{ambush:1},go:"g"}}]},
  g:{t:"fight",set:"bluehole",title:"The Lusca",cat:"The Lusca sees Sahab and, for one second, stops.",text:"Eight arms unfold. Then a hundred teeth. She sees the whole family and smiles.",foes:[["lusca",0,1,1]],go:"end"}}}
}};
