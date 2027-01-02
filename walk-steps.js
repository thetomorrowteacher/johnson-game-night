/* What the walkthroughs teach (walk.js plays them). One list per game, three to six steps, each one thing to DO on the phone.
   Before a first round people get three steps at most: all of them, or the ones named in GN_WALK_FIRST at the bottom. The "?" on a phone has every step.
   The line that says what to press ("Tap KITCHEN") is made from the control, so `s` only has to say why.
   {t: title, s: what to know, <one control to try>, ok: said when it's done, no: said on a wrong tap}
   The controls:
     seq:{rows:[[look,[item,...]],...],go:[...]}  press the items named in `go`, in order. An entry that is a list takes any of them.
                                                  item = "Label" or ["Label","small text"]. look = card, word, pick, big, key, tile, bad, power.
                                                  set:[{SHOE:"SHOP"},...] renames items after press 1, 2, ...
     hold:{face:[small,big,hint]}                 press and hold a secret card
     press:"HOLD"                                 press and hold a button
     slide:{ends:[left,right],to:73,look:"dial"}  slide to a spot (0 to 100). look = dial, run, wheel or bar
     swipe:"Hold"                                 swipe the ball up
     board:{units:[[kind,team,row,column],...],go:"move"|"hit"|"guard"}   a corner of the chess board. The first unit is the player's.
   Say what the real screen says: the buttons here have the names they have in the game. */
window.GN_WALK_STEPS={
chess:[
  {t:"Tap a blue dot to move",s:"No chess needed. Your phone shows a blue dot everywhere your piece can go. This is a Knight. It jumps.",board:{units:[["N",0,1,3],["K",0,0,4],["P",1,4,1]],go:"move"},ok:"That's a move.",no:"Tap one of the blue dots."},
  {t:"Tap a red ring to hit",s:"A red ring is somebody you can reach. Land on them to fight. Knock them out and you take their spot.",board:{units:[["R",0,1,2],["K",0,0,4],["P",1,4,2],["P",1,3,5]],go:"hit"},ok:"Got them! Your piece levels up.",no:"Look for the red ring."},
  {t:"Keep your King covered",s:"Gold is yours here. A King with somebody right beside them only takes half the damage. Move your Rook next to the gold King.",board:{units:[["R",0,3,4],["K",0,0,3],["N",1,4,2]],go:"guard"},ok:"Now that King is hard to hurt.",no:"Closer. Land on a dot that touches your King."},
  {t:"You might run a few pieces",s:"Nobody waits for a turn. A piece that just moved has to catch its breath, so tap another one of yours and keep going.",seq:{rows:[["tile",[["♞","resting"],["♜","ready"],["♟","ready"]]]],go:[["♜","♟"]]},ok:"That one's ready to go.",no:"The Knight is still catching its breath."},
  {t:"Every piece has a power",s:"The purple button is your power. It says what it does. Use it, wait a little, use it again.",seq:{rows:[["power",[["Storm","Hit every enemy next to you"]]]],go:["Storm"]},ok:"Boom."},
  {t:"Go get the other King",s:"A King can get back up a couple of times. Knock the other one down for good and your side wins. Bring friends. Knocked out yourself? You're back in 10 seconds as a Pawn.",board:{units:[["Q",0,1,1],["K",0,0,3],["K",1,4,4],["P",1,4,2]],go:"hit",at:"K"},ok:"That's the whole game!",no:"The King is the one with the cross on top."}
],
flaugin:[
  {t:"Peek at your card",s:"Everybody gets the same secret word, except one person. Hold the card to look, and don't let anybody see.",hold:{face:["Secret word","PENGUIN","Somebody's card doesn't have this"]},ok:"Now you know the word."},
  {t:"Say one word that fits",s:"On your turn, say one word out loud. Show the others that you know, but don't give it away to the one who doesn't.",seq:{rows:[["pick",["WADDLE","PENGUIN","PIZZA"]]],go:["WADDLE"]},ok:"Close enough to prove it, not enough to give it away.",no:"Too easy, or it doesn't fit. Try another one."},
  {t:"No word? You're the Flauger",s:"If your card says Flauger, act like you know. Listen to the others and say something that could fit.",hold:{face:["You're the","FLAUGER","Blend in!"]},ok:"Keep a straight face."},
  {t:"Vote for who's flaugin'",s:"Talk it out, then tap the person you think never had the word.",seq:{rows:[["pick",["Said “cold”","Said “um, fur?”","Said “tuxedo”"]]],go:["Said “um, fur?”"]},ok:"Caught! A caught Flauger gets one guess at the word.",no:"A penguin doesn't have fur. Who said that?"}
],
copycat:[
  {t:"Hold to see your mission",s:"Everybody gets a secret mission. One person's mission is a little different. That's the Parrot, and their card says so.",hold:{face:["Your mission","SAY “FOR SURE”","Work it in without getting noticed"]},ok:"Keep that to yourself."},
  {t:"Debate, and sneak it in",s:"The TV gives you a topic. Argue about it out loud, and do your mission while you talk.",seq:{rows:[["pick",["“Beach, for sure.”","“My mission is for sure.”"]]],go:["“Beach, for sure.”"]},ok:"Smooth.",no:"Don't tell them. Just slide it in."},
  {t:"Vote for the Parrot",s:"Who was doing something different from everybody else? Catch the Parrot for +2. If the Parrot gets away, that's +4 for them.",seq:{rows:[["pick",["“For sure!”","“Maybe...”","“Oh, for sure.”"]]],go:["“Maybe...”"]},ok:"That's the Parrot.",no:"That one sounds like everybody else."}
],
glitch:[
  {t:"Read your case file",s:"Everybody has the same case file, but one file has some details wrong. It might be yours, and nobody will tell you.",seq:{rows:[["card",[["9 PM","Time"],["Kitchen","Place"],["The cake","Took"]]],["big",["Got it, I'm ready"]]],go:["Got it, I'm ready"]},ok:"Your file stays on your phone the whole time.",no:"Read it, then tap the button."},
  {t:"In the hot seat, say it out loud",s:"When it's your turn, your phone tells you which line to say. Say exactly what your file says.",seq:{rows:[["card",[["9 PM","Time"]]],["big",["I said it, next"]]],go:["I said it, next"]},ok:"Next person's turn.",no:"Say it, then tap the button."},
  {t:"Does it match yours?",s:"Your file says 9 PM. Somebody just said 11 PM.",seq:{rows:[["pick",["✓ Matches","✗ Not in my file"]]],go:["✗ Not in my file"]},ok:"Somebody's file is off. Theirs, or yours.",no:"9 PM and 11 PM aren't the same."},
  {t:"Vote for who's tweakin'",s:"The one whose details keep not matching everybody else's is tweakin'. If nothing matches YOUR file, it might be you.",seq:{rows:[["pick",["3 matches","No matches","3 matches "]]],go:["No matches"]},ok:"Caught: +3.",no:"Look for the one who matches nobody."}
],
agenda:[
  {t:"Hold to read your agenda",s:"The TV shows one decision with four choices. Your agenda is a secret goal. If it comes true, you get 3 points.",hold:{face:["Your agenda","MAKE PIZZA WIN","Don't tell anybody"]},ok:"That's what you're after tonight."},
  {t:"Pick, then talk them into it",s:"Make a secret first pick. Then debate, make deals and bluff. While you talk, tap which way you're leaning. Everybody sees the count.",seq:{rows:[["pick",["Pizza","Tacos","Wings","Fish fry"]]],go:[["Pizza","Tacos","Wings","Fish fry"]]},ok:"You can switch, and you can bluff."},
  {t:"Cast your final vote",s:"Your agenda is to make pizza win. This is the vote that counts.",seq:{rows:[["pick",["Pizza","Tacos","Wings","Fish fry"]]],go:["Pizza"]},ok:"If pizza wins, that's +3 for you.",no:"Your agenda needs pizza to win."}
],
rules:[
  {t:"Test a word",s:"The gate has a secret rule. Send it any word, and the TV says ACCEPTED or REJECTED for everybody to see.",seq:{rows:[["word",["BALLOON"]],["big",["Test it"]]],go:["Test it"]},ok:"BALLOON: ACCEPTED.",no:"Tap Test it."},
  {t:"Look for the pattern",s:"BALLOON and PIZZA got in. DOG and CAT didn't. Which word should get in too?",seq:{rows:[["pick",["COFFEE","MILK","TEA"]]],go:["COFFEE"]},ok:"Double letters! COFFEE has two sets.",no:"Look at the letters: baLLOOn, piZZa."},
  {t:"Think you know it?",s:"Open “I know the rule!” and pick it from the list. You only get a couple of guesses, so test first. First to crack it gets +5.",seq:{rows:[["big",["I know the rule!"]],["pick",["It's a food","It has double letters","It's long"]]],go:["I know the rule!","It has double letters"]},ok:"Cracked it!",no:"Open the list first. Then: what do BALLOON and PIZZA share?"}
],
taboo:[
  {t:"Describe the word",s:"On your turn you see a word and some banned words. Get your team to say the word without using any of them.",seq:{rows:[["card",[["BEACH","Not: sand, water, ocean"]]],["pick",["“You build castles there”","“It's sand and water”"]]],go:["“You build castles there”"]},ok:"Good one. No banned words.",no:"Sand and water are banned."},
  {t:"They got it? Tap Got it",s:"Every word is a point. Stuck? Tap Skip and move on. The clock keeps running.",seq:{rows:[["big",["Got it ✓"]],["key",["Skip"]]],go:["Got it ✓"]},ok:"+1. Next word!",no:"They said it! Take the point."},
  {t:"Other team's turn? Listen hard",s:"You can see their card. If they say a banned word, hit BUZZ. They just said “sand”.",seq:{rows:[["card",[["BEACH","Not: sand, water, ocean"]]],["bad",["BUZZ!"]]],go:["BUZZ!"]},ok:"Buzzed! No point for them.",no:"Hit the red button."}
],
wave:[
  {t:"If you're the Psychic",s:"Only you see the secret spot on the scale. Give one clue that lands right there. The spot is on the hot side.",seq:{rows:[["pick",["A cup of cocoa","A snowball","A glass of water"]]],go:["A cup of cocoa"]},ok:"Hot, but not lava. That's a clue.",no:"The secret spot is on the hot side."},
  {t:"Everybody else slides a guess",s:"The clue is “a cup of cocoa”. How hot is that? Slide to where you think the spot is.",slide:{ends:["Cold","Hot"],to:76,look:"dial"},ok:"Then tap Lock it in."},
  {t:"Lock it in",s:"Bullseye is +4, close is +3, in the zone is +2. The Psychic gets the average, so a good clue pays.",seq:{rows:[["big",["Lock it in"]]],go:["Lock it in"]},ok:"The TV opens the dial."}
],
mafia:[
  {t:"Hold on to your secret role",s:"Opps snatch people at night. Big Mama protects. The Nosy Neighbor peeks. Everybody else is Family.",hold:{face:["Your secret role","BIG MAMA","Keep one person safe each night"]},ok:"Don't tell anybody."},
  {t:"At night, tap one name",s:"Everybody taps somebody, so nobody can tell who's who. You're Big Mama tonight. Pick anyone to keep safe.",seq:{rows:[["pick",["Your cousin","Your uncle","You"]]],go:[["Your cousin","Your uncle","You"]]},ok:"Done. Phone face down."},
  {t:"In the morning, talk, then vote",s:"The TV says who's gone. Talk about who's acting off, then vote somebody out. The Family wins when every Opp is out.",seq:{rows:[["pick",["Your cousin: “Who, me?”","Your uncle: “I was asleep.”"]],["key",["Skip (no one)"]]],go:[["Your cousin: “Who, me?”","Your uncle: “I was asleep.”","Skip (no one)"]]},ok:"Votes stay secret until the reveal."}
],
aintme:[
  {t:"Hold to see your card",s:"One of you is the Snake, and messes the jobs up on purpose. Everybody else wants them done right.",hold:{face:["Your secret card","IT AIN'T YOU","The Snake is somebody else"]},ok:"Keep that to yourself."},
  {t:"Do the job together",s:"Every job is different, and the TV tells you what to do. In the lift, you said out loud that you'd load 5 bags.",seq:{rows:[["key",["3","5","9"]]],go:["5"]},ok:"Just like you said. Did everybody else?",no:"You told them 5."},
  {t:"Lock in a name",s:"The job went wrong. The tracks say the Snake is your cousin or your uncle, and your uncle helped. Who is it?",seq:{rows:[["pick",["Your cousin","Your uncle"]],["big",["Lock it in"]]],go:["Your cousin","Lock it in"]},ok:"Got them. Name the Snake at the end and the gold is yours.",no:"Your uncle helped. Tap the other one, then Lock it in."}
],
spades:[
  {t:"You have a partner",s:"Your partner sits across from you. Each round, everybody plays one card, and the best card wins all four. That's called a book."
    ,seq:{rows:[["card",["9♥","K♥","4♥","J♥"]]],go:["K♥"]},ok:"The King is highest, so that seat wins the book.",no:"Same suit, so the highest one wins."},
  {t:"Say how many books you'll win",s:"Look at your hand and bid. High cards and spades win books. Yours and your partner's bids are added up.",seq:{rows:[["card",["A♠","K♠","A♦","3♣"]],["key",["1","3","10"]]],go:["3"]},ok:"Two big spades and an Ace: 3 is about right.",no:"Count the cards that should win: A♠, K♠, A♦."},
  {t:"Follow the suit",s:"Hearts was led. If you have a heart, you have to play one. Tap a card, then tap it again.",seq:{rows:[["card",["Q♥","5♣","2♠"]]],go:["Q♥","Q♥"]},ok:"Played.",no:"You have a heart, so it has to be the heart. Tap it twice."},
  {t:"No hearts? Cut it",s:"If you don't have the suit, you can play a spade. Any spade beats every other suit.",seq:{rows:[["card",["5♣","9♦","2♠"]]],go:["2♠","2♠"]},ok:"The little spade takes the book.",no:"Spades beat everything. Tap the spade twice."}
],
uno:[
  {t:"Match the top card",s:"The top card is a red 7. Play the same color or the same number. Tap a card, then Play.",seq:{rows:[["card",["Red 7 on top"]],["card",["Red 2","Blue 5","Green 9"]],["big",["Play"]]],go:["Red 2","Play"]},ok:"Red on red.",no:"Pick the red one, then tap Play."},
  {t:"Got doubles? Play them together",s:"Cards with the same number go down all at once.",seq:{rows:[["card",["Red 2","Blue 2","Green 9"]],["big",["Play 2 cards"]]],go:["Red 2","Blue 2","Play 2 cards"]},ok:"Two cards gone in one turn.",no:"Tap Red 2, then Blue 2, then Play."},
  {t:"Somebody hit you with a +2",s:"Put a draw card on top and it moves to the next person. No draw card? Then you have to take them all.",seq:{rows:[["card",["+2","Red 4"]],["bad",["Take +2 cards"]]],go:["+2"]},ok:"Now the next person owes four.",no:"You have a +2 in your hand!"},
  {t:"Down to one card? Call it",s:"Tap the button before somebody catches you, or you draw two. First one with an empty hand wins.",seq:{rows:[["big",["Call LAST CARD!"]]],go:["Call LAST CARD!"]},ok:"You're safe."}
],
floor:[
  {t:"You own a square",s:"Every square on the TV has a person and a category. When it's your turn, pick a neighbor to battle. You play THEIR category.",seq:{rows:[["pick",[["Your neighbor","Movies"],["Other neighbor","Food"]]]],go:[["Your neighbor","Other neighbor"]]},ok:"Battle time."},
  {t:"Your clock runs until you're right",s:"Tap the right answer and your clock stops, and theirs starts. Which movie is 🦁👑?",seq:{rows:[["pick",["Frozen","The Lion King","Finding Nemo"]]],go:["The Lion King"]},ok:"Now they're on the clock.",no:"Wrong costs you time. Try again."},
  {t:"Don't know it? Pass",s:"A pass costs 3 seconds, but it's better than being stuck. Run out of time and your squares are gone. Last one standing runs the block.",seq:{rows:[["key",["Pass (−3 sec)"]]],go:["Pass (−3 sec)"]},ok:"Next question."}
],
ladder:[
  {t:"Change one letter",s:"Get from SHOE to SHIP. Tap the letter you want to change, then tap the new one.",seq:{rows:[["tile",["S","H","O","E"]],["key",["A","P","T"]]],go:["E","P"],set:[null,{E:"P "}]},ok:"SHOP. That's a real word, so it counts.",no:"Tap the E, then tap P."},
  {t:"Every step is a real word",s:"You're at SHOP and you need SHIP. One more letter.",seq:{rows:[["tile",["S","H","O","P"]],["key",["A","I","U"]]],go:["O","I"],set:[null,{O:"I "}]},ok:"SHIP! First one there gets +3.",no:"Tap the O, then tap I."},
  {t:"Stuck? Go back a step",s:"Undo takes back your last word. The TV shows how close everybody is, but never your words.",seq:{rows:[["key",["↶ Undo SHOP"]]],go:["↶ Undo SHOP"]},ok:"Try another way around."}
],
sort:[
  {t:"Tap a word, then its shelf",s:"Sixteen words belong on four shelves, four on each. The words are split up over everybody's phones, so talk.",seq:{rows:[["word",["KITCHEN","TACO"]],["big",["Shelf A: Rooms","Shelf B: Food"]]],go:["KITCHEN","Shelf A: Rooms"]},ok:"The fourth word checks the shelf.",no:"Tap KITCHEN, then the shelf with rooms."},
  {t:"A wrong shelf lets go",s:"If the four don't belong together, they all float off and you lose air. So ask the others before you put the last one on.",seq:{rows:[["card",["PORCH","HALLWAY","GARAGE"]],["word",["PIZZA","BEDROOM"]],["big",["Shelf A"]]],go:["BEDROOM","Shelf A"]},ok:"Four in a row. The shelf lights up.",no:"Which one is part of a house? Then tap the shelf."},
  {t:"One word belongs nowhere",s:"Throw that one out the airlock for +2, and remember it. All those words add up to something.",seq:{rows:[["word",["HELLO"]],["bad",["Airlock"]]],go:["HELLO","Airlock"]},ok:"Gone. Remember it.",no:"Tap the word, then the airlock."}
],
escape:[
  {t:"Read your clue out loud",s:"Nobody else has your clue, and you don't have theirs. Every lock takes all of them together.",hold:{face:["Only you can see this","THE FIRST NUMBER IS 4","Say it to the room"]},ok:"Now listen to the others."},
  {t:"Anybody can type the code",s:"You had 4. Somebody else had 2, and then 7. Type it in.",seq:{rows:[["key",["2","4","7"]]],go:["4","2","7"]},ok:"Click. Wrong tries are free, but hints cost time.",no:"4, then 2, then 7."},
  {t:"The last door takes everybody",s:"At the end, everybody holds their button at the same time.",press:"HOLD",ok:"And you're out."}
],
dnd:[
  {t:"Pick your hero",s:"You're all on one team. Every hero is good at something else, so spread out.",seq:{rows:[["pick",[["Warrior","Biggest muscles, thickest armor"],["Rogue","Quick hands, bigger crits"],["Bard","Talks and sings the way out"],["Wizard","Smart, squishy, explosive"]]]],go:[["Warrior","Rogue","Bard","Wizard"]]},ok:"That's you tonight."},
  {t:"Vote, then roll the big die",s:"When the story stops, vote on what to do. Then everybody taps to roll. Half the family has to make it.",seq:{rows:[["tile",["d20"]]],go:["d20"],set:[{d20:"17"}]},ok:"17! High is good."},
  {t:"In a fight, pick one move",s:"A big hit is coming. Pick the move that keeps you standing.",seq:{rows:[["pick",[["Attack","Swing at a foe"],["Defend","Harder to hit, heal 2"],["Potion","Heal about 9"]]]],go:["Defend"]},ok:"That cuts the hit to a third.",no:"When a big hit is coming, Defend."}
],
buckets:[
  {t:"Hold the ball",s:"Your phone is the ball. Put your thumb on it and hold tight.",press:"Hold",ok:"Got it."},
  {t:"Now shoot",s:"Flick the phone like a jump shot, or swipe up if you picked swiping. Here, swipe the ball up.",swipe:"Shoot",ok:"Good release.",no:"Push it up the screen."},
  {t:"Not too hard, not too soft",s:"Every planet pulls differently. The green zone shows how hard to shoot there. You get warm-up shots first.",slide:{ends:["Soft","Hard"],to:62,look:"bar"},ok:"Right in the green."}
],
runback:[
  {t:"Slide your thumb to run",s:"Watch your runner on the TV, not your phone. Left thumb slides, and you run that way.",slide:{ends:["◀","▶"],to:92,look:"run"},ok:"Go!"},
  {t:"Tap Jump. Hold to go higher",s:"Right thumb jumps. A quick tap is a hop, a long press is a big jump.",press:"Jump",ok:"Way up there."},
  {t:"You also have one power",s:"You pick it before the run. The button fills back up after you use it.",seq:{rows:[["pick",[["Drop a Step","A step under your feet"],["I Got You","A bubble around everybody close"],["Heavy Drop","Slam the floor"],["Bounce Pass","A ball that breaks bots"]]]],go:[["Drop a Step","I Got You","Heavy Drop","Bounce Pass"]]},ok:"Locked in."},
  {t:"Your special move",s:"This one is all yours. It fills up while you play, faster when you help. When it says Ready, tap it and watch the TV.",seq:{rows:[["power",[["Special move","Ready!"]]]],go:["Special move"]},ok:"That's you!"},
  {t:"In a bubble? Shout",s:"If you get hit, you float in a bubble until somebody touches it. If everybody is in a bubble at once, that costs a chance.",seq:{rows:[["bad",["Pop your teammate"]]],go:["Pop your teammate"]},ok:"They're back."},
  {t:"Doors, rooms and chases",s:"A shut door opens when every lamp is lit, so split up and touch them. If the doors lock behind you, break every bot. If a giant record rolls up, run!",seq:{rows:[["pick",["Lamp 1","Lamp 2"]]],go:["Lamp 1","Lamp 2"]},ok:"The door is open.",no:"Touch lamp 1, then lamp 2."}
],
brawl:[
  {t:"Slide your thumb to move",s:"Watch your fighter on the TV, not your phone. Your left thumb moves you. Slide down to guard.",slide:{ends:["◀","▶"],to:92,look:"run"},ok:"There you go."},
  {t:"Tap Hit, and slide while you do",s:"A tap is a quick jab. Slide up, down or sideways while you tap and it's a different hit.",seq:{rows:[["key",["▲","▶","▼"]],["bad",["Hit"]]],go:[["▲","▶","▼"],"Hit"]},ok:"Now you've got four hits, not one.",no:"Pick a direction, then tap Hit."},
  {t:"Hold Hit for the big one",s:"Stand on the ground and keep it held. Let go when they're close.",press:"Hit",ok:"That one sends people."},
  {t:"Watch their number",s:"Every hit makes somebody more shook. The higher the number, the farther they fly. Who do you go after?",seq:{rows:[["pick",["12%","118%","40%"]]],go:["118%"]},ok:"One good hit and they're gone.",no:"The highest number flies the farthest."},
  {t:"Fell off? Get back",s:"Tap Jump again in the air. Still short? Slide up and tap Trick, and you shoot straight up.",seq:{rows:[["key",["▲"]],["power",["Trick"]]],go:["▲","Trick"]},ok:"Back on the deck.",no:"Up first, then Trick."},
  {t:"Your super",s:"It fills when you hit and when you get hit. When it says Ready, tap it.",seq:{rows:[["power",[["Your super","Ready!"]]]],go:["Your super"]},ok:"That's you!"}
],
page:[
  {t:"Slide your thumb to move",s:"Find yourself on the TV. Your crew has one half, the other crew has the other half.",slide:{ends:["◀","▶"],to:92,look:"run"},ok:"That's you."},
  {t:"Jump, then jump again",s:"The second tap, up in the air, is your page's trick. It might be a glide, a dash or a bounce. The button says which.",seq:{rows:[["key",["Jump"]],["power",[["Jump again","Dash"]]]],go:["Jump","Jump again"]},ok:"Over the gap.",no:"Jump first, then again in the air."},
  {t:"Hit your switch",s:"Stand by it and tap the yellow button. It has a different name on every page.",press:"Hack",ok:"Look at their half. You just made them a bridge."},
  {t:"Be their eyes",s:"Their floor looks solid, but only some of it is. The real way is on your phone. Which one do you call out?",seq:{rows:[["card",[["Middle","is real"]]],["pick",["“Left!”","“Middle!”","“Right!”"]]],go:["“Middle!”"]},ok:"They made it across because of you.",no:"Look at the map on your phone."},
  {t:"Same time",s:"When both switches light up, both crews hit together. Count it down out loud.",seq:{rows:[["pick",["3","2","1"]],["power",["Hack"]]],go:["3","2","1","Hack"]},ok:"Same page!",no:"Three, two, one, then hit it."}
],
racer:[
  {t:"Steer. That's all, at first",s:"Your ship goes on its own. Tilt the phone like a wheel, or slide your thumb if you picked that. Here, slide.",slide:{ends:["Left","Right"],to:80,look:"wheel"},ok:"Nice line."},
  {t:"Hold Slide in a bend",s:"Sliding fills up your boost. Let go when the sparks change color.",press:"Slide",ok:"Boost is filling up."},
  {t:"Spend it: Boost and Item",s:"Hold Boost on the straight parts. Drive through question boxes for an Item, then tap to use it.",seq:{rows:[["big",["Boost"]],["key",["Item"]]],go:["Boost","Item"]},ok:"First over the line wins.",no:"Boost first, then the item."}
],
ride:[
  {t:"Stay seated and look around",s:"Point your phone at the TV, the walls, the ceiling, the floor. The ride breaks through all of them.",slide:{ends:["Wall","TV"],to:85,look:"run"},ok:"Look everywhere."},
  {t:"Zap the bugs",s:"Put the circle on a bug, then tap before it reaches the couch.",seq:{rows:[["tile",["👾"]]],go:["👾"],set:[{"👾":"💥"}]},ok:"Zapped."},
  {t:"Do what the TV says",s:"Lean, hands up, look down: do it with your phone, all together. Half the couch has to move or it costs a chance.",seq:{rows:[["card",["LEAN LEFT!"]],["pick",["Lean left","Lean right"]]],go:["Lean left"]},ok:"The whole couch made it.",no:"The other left."}
],
lawn:[
  {t:"Look around and walk",s:"Your phone is your eyes. In the yard, drag to look, and use the round pad to walk. Try sliding over to the street.",slide:{ends:["Porch","Street"],to:80,look:"run"},ok:"There they are. Don't wave."},
  {t:"Get some juice",s:"Juice grows everything. Tap the question button and answer right, or walk up and tap the glowing drops.",seq:{rows:[["big",["? Get juice"]],["pick",["Memphis","Nashville","Knoxville"]]],go:["? Get juice","Memphis"]},ok:"+50 juice. (Beale Street is in Memphis.)",no:"Open the question first. Which city has Beale Street?"},
  {t:"Grow something loud",s:"Pick a plant at the bottom, then tap a square in the yard. Put poppers near the porch, so they have room to work.",seq:{rows:[["card",[["Okra Popper","100 juice"],["Collard Wall","50 juice"]]],["tile",["Square by the porch"]]],go:[["Okra Popper","Collard Wall"],"Square by the porch"]},ok:"It's growing. It already has an attitude.",no:"Pick the plant first, then the square."},
  {t:"Throw your slipper",s:"Tap a Nodder, or hit Throw for the closest one. Enough hits and they wake up, say sorry and go home.",seq:{rows:[["big",["Throw"]]],go:["Throw","Throw"]},ok:"“My bad!” And they're gone."},
  {t:"Answer the Wake-up Call",s:"The Big Yawn puts the whole garden to sleep. Everybody gets the same question, and half of you have to get it right.",seq:{rows:[["pick",["Mars","A sandwich","Tuesday"]]],go:["Mars"]},ok:"EVERYBODY'S UP!",no:"Which one is a planet?"}
],
court:[
  {t:"Pick your evidence",s:"One side says they did it, the other side says they didn't. On your turn, pick a card and show it. TRUE is worth 1 point. MADE UP is worth 2, if nobody catches you.",seq:{rows:[["pick",["TRUE: gravy on the sleeve","MADE UP: the goat saw it"]],["big",["Show it to the court"]]],go:[["TRUE: gravy on the sleeve","MADE UP: the goat saw it"],"Show it to the court"]},ok:"Now argue it out loud!",no:"Pick a card first, then show it."},
  {t:"Made up? Object!",s:"When the other side talks, ask yourself: true, or made up? Catch a made up one and it's thrown out. Be wrong, and it costs the room a chance.",seq:{rows:[["card",["“The goat saw it.”"]],["bad",["OBJECTION!"]]],go:["OBJECTION!"]},ok:"It was made up. Thrown out!",no:"Hit the red button."},
  {t:"On the jury? Just vote",s:"If nobody objects, the jury votes. Do you believe it? The side with more points wins.",seq:{rows:[["card",["“There's gravy on the sleeve.”"]],["big",["I believe it","No way"]]],go:[["I believe it","No way"]]},ok:"That's all there is to it.",no:"Tap one of the two."}
],
heist:[
  {t:"Say what you see",s:"Your phone shows one part of the map: guards, walls, keys or traps. Nobody else sees yours, so talk.",hold:{face:["Only you see","A GUARD ON THE LEFT","Say it out loud"]},ok:"Now they know."},
  {t:"Your arrow moves everybody",s:"The crew moves as one, and the arrows are split up over the phones. There's a guard on the left. The way out is to the right.",seq:{rows:[["key",["←","→"]]],go:["→"]},ok:"Everybody moves.",no:"There's a guard that way!"},
  {t:"Key, door, gap",s:"Get the key, open the door, reach the gap. A guard or the clock costs one of three chances.",seq:{rows:[["tile",["🔑","🚪","OUT"]]],go:["🔑","🚪","OUT"]},ok:"In and out.",no:"Key first, then the door, then out."}
],
rush:[
  {t:"Tap when the note hits the line",s:"You're one part of the band. Notes come down your phone, and each side has its own button. You're the drum here: low, high, low.",seq:{rows:[["big",["Low","High"]]],go:["Low","High","Low"]},ok:"That's the beat. The better you play, the louder you get.",no:"Low, then high, then low."},
  {t:"Hold the long ones",s:"A long note has a tail. Keep your thumb down until the tail is gone.",press:"Blow",ok:"Beautiful."},
  {t:"Call and answer",s:"When it says Listen, wait one bar. Then give it right back. You heard: high, high, low.",seq:{rows:[["big",["Low","High"]]],go:["High","High","Low"]},ok:"Right back at them.",no:"High, high, low."}
],
goods:[
  {t:"Tap it, then tap its shelf",s:"One shelf already has two sodas on it. Tap the loose soda, then tap the shelf with the two sodas.",seq:{rows:[["pick",["Soap","Soda"]],["big",["Shelf with two sodas","Shelf with one candle"]]],go:["Soda","Shelf with two sodas"]},ok:"Three sodas on one shelf. Sold! Now you can see what was behind them.",no:"Pick up the soda first, then tap the shelf with two sodas."},
  {t:"Get the tip",s:"A customer on the TV wants chips. The first person to sell chips gets $25 extra.",seq:{rows:[["card",[["Wanted: chips","+$25"]]],["pick",["One more soap","One more bag of chips"]]],go:["One more bag of chips"]},ok:"You beat everybody to it. That's a $25 tip.",no:"Soap sells too, but the tip is on the chips."},
  {t:"Stuck? Shake it",s:"No room on any shelf? Shake the whole store, and everything lands somewhere new.",seq:{rows:[["big",["Shake the shelves"]]],go:["Shake the shelves"]},ok:"You get three shakes each shift. Most money when the doors open wins the shift."}
],
pot:[
  {t:"Leave it, or take it",s:"The money in the pot belongs to everybody. Every Sunday your phone makes you a secret offer. Leave this one alone.",seq:{rows:[["card",[["$100","In an open jar"]]],["big",["Leave it alone","Take $100"]]],go:["Leave it alone"]},ok:"The pot grows when nobody takes anything.",no:"Not this time! Leave it alone."},
  {t:"Now take it",s:"It's yours to keep, if nobody works out that it was you. But the pot loses double.",seq:{rows:[["card",[["$100","In an open jar"]]],["big",["Leave it alone","Take $100"]]],go:["Take $100"]},ok:"You got $100. The pot lost $200. The TV only says “1 hand went in.”",no:"Go on, just for practice. Take it."},
  {t:"Talk, then vote",s:"Who did it? Two votes or more can cut somebody, and what they took goes back. Coral looks nervous.",seq:{rows:[["pick",["I trust y'all","Coral","Unc"]]],go:["Coral"]},ok:"Caught! Get cut three times and the game's over. Most money at the end wins.",no:"Look who's nervous: Coral."}
],
capcity:[
  {t:"Take the chair",s:"You get a question. Pick an answer, even if you have to guess. Only your phone will say if it's right.",seq:{rows:[["pick",["An elephant","A kangaroo","A frog"]]],go:[["An elephant","A kangaroo","A frog"]]},ok:"Right or wrong, now you have to sell it."},
  {t:"Tell them how you know it",s:"Hold the card to see if you were right. If you weren't, make something up. Keep the same face either way.",hold:{face:["Only you can see this","YOU'RE WRONG.","Sell it anyway"]},ok:"Somebody's auntie always told them something."},
  {t:"Cap or no cap?",s:"When somebody else is in the chair, you vote. They say their cousin is a whale doctor, and they can't stop smiling. They made that up.",seq:{rows:[["pick",["No cap","That's cap"]]],go:["That's cap"]},ok:"You read it right. That's a floor for you.",no:"“No cap” means you believe them. Look at that smile."}
],
front:[
  {t:"You're somebody else tonight",s:"Your phone gives you a made-up page. Pick who you want to be. Nobody else sees it.",seq:{rows:[["pick",["Fresh Laces","Island Time"]]],go:[["Fresh Laces","Island Time"]]},ok:"That's you now. Tell nobody."},
  {t:"Don't sound like you",s:"Say you're always cold, and everybody knows it. Which answer hides you best?",seq:{rows:[["pick",["It's freezing in here","Peas and rice, please"]]],go:["Peas and rice, please"]},ok:"They'll never know.",no:"Everybody would know that's you! Try the other one."},
  {t:"Then guess who's who",s:"After three questions, you put a name on every page. Every right guess is a point, and so is every person you fool.",seq:{rows:[["big",["I'm ready"]]],go:["I'm ready"]},ok:"Let's go."}
],
says:[
  {t:"Guess what most people said",s:"We asked 100 neighbors. Which answer do you think most of them gave for “something with wheels”?",seq:{rows:[["pick",["A car","A suitcase","An office chair"]]],go:["A car"]},ok:"41 of them said it.",no:"Think of the first thing anybody would say."},
  {t:"Three misses and it's gone",s:"Your team has missed twice. One more, and the other team can steal the points. Pick the safe one.",seq:{rows:[["pick",["A bike","A pirate ship","A piano"]]],go:["A bike"]},ok:"22 said that. Still your board.",no:"Not one neighbor said that. Try the obvious one."}
],
bingo:[
  {t:"Find it on your card, and tap it",s:"The TV just called B 7. This is your B column. Got it?",seq:{rows:[["tile",[["4","B"],["7","B"],["12","B"]]]],go:["7"]},ok:"That's a mark. If you miss one, it still counts later.",no:"Look for the 7."},
  {t:"Fill the shape, then holler",s:"The TV shows the shape everybody needs. You had one square to go, and they just called it.",seq:{rows:[["tile",[["61","O"]]],["big",["HOLLER!"]]],go:["61","HOLLER!"]},ok:"The whole hall heard that.",no:"Tap the 61 first, then holler."},
  {t:"Pour the gravy",s:"Tap while the ball is still up and you get a bite on your plate. Two bites buys gravy.",seq:{rows:[["big",["Gravy"]],["pick",["Unc, 1 to go","Coral, 4 to go"]]],go:["Gravy",["Unc, 1 to go","Coral, 4 to go"]]},ok:"They have to wipe it off before they can see. Rude. Beautiful.",no:"Press Gravy, then pick who gets it."}
],
rent:[
  {t:"Roll, then buy the street",s:"Your phone is your wallet. The board is on the TV. Land on an open street and you can buy it.",seq:{rows:[["big",["🎲 Roll"]],["big",["Buy it for $140"]]],go:["🎲 Roll","Buy it for $140"]},ok:"That's yours. Anybody who lands there pays you.",no:"Roll first, then buy."},
  {t:"Get two that match",s:"Two streets with the same shape double your rent, and then you can build. Which one goes with your ▲?",seq:{rows:[["pick",["● Fish Fry Row","▲ Peach Court","★ Station Square"]]],go:["▲ Peach Court"]},ok:"Double rent!",no:"Look for the same shape: ▲."},
  {t:"Build any time",s:"It doesn't have to be your turn. Tap to put up a food truck, and the rent jumps.",seq:{rows:[["card",["Peach Court"]],["pick",["▴ $70"]]],go:["▴ $70"]},ok:"Rent just went way up.",no:"Tap the price to build."},
  {t:"One secret bid",s:"When somebody passes on a street, everybody bids once. Nobody sees your number until the end.",slide:{ends:["$0","$200"],to:60,look:"bar"},ok:"Bid's in. Keep a straight face."},
  {t:"Make a deal",s:"Trade streets or cash with anybody, any time. They get it on their phone.",seq:{rows:[["pick",["You want ▲ Peach Court"]],["pick",["You add $150"]],["big",["Send the offer"]]],go:["You want ▲ Peach Court","You add $150","Send the offer"]},ok:"Now watch their face.",no:"Pick what you want, add cash, then send it."}
],
think:[
  {t:"Answer in secret",s:"Everybody gets the same puzzle. Tap your answer, then lock it in. What comes next: 2, 4, 6, ?",seq:{rows:[["pick",["7","8","10"]]],go:["8"]},ok:"Right. Your lamp stays lit, and that's a point.",no:"It goes up by two each time."},
  {t:"Keep your lamp lit",s:"A miss puts your lamp out, but you keep playing. How do you light it again?",seq:{rows:[["pick",["Two right in a row","Ask nicely","You can't"]]],go:["Two right in a row"]},ok:"Two right in a row, and it's lit. That works once.",no:"Nope. You do it by getting puzzles right."},
  {t:"At the top you choose",s:"Three sure points, or a try at the pot? Miss the last one and you get nothing from the pot. Try it: go for the pot.",seq:{rows:[["pick",["Take 3","Go for the pot"]]],go:["Go for the pot"]},ok:"Brave. Now go climb.",no:"Good choice too. For practice, tap the pot."}
],
chairs:[
  {t:"Read your clue out loud",s:"Nine people need their own chairs back. Your phone has a clue nobody else can see.",seq:{rows:[["card",["Pearl sits by the window."]],["big",["I read it out"]]],go:["I read it out"]},ok:"Now listen for the others.",no:"Read it to the room, then tap the button."},
  {t:"Tap a guest, then a chair",s:"It's one table for everybody, so anybody can move anybody. Pearl sits by the window.",seq:{rows:[["pick",["Pearl"]],["tile",[["🪑","window"],["🪑 ","kitchen"]]]],go:["Pearl","🪑"]},ok:"Pearl's home.",no:"Tap Pearl first, then the chair by the window."},
  {t:"Everybody sitting? Check the table",s:"A wrong check burns the candles down, so agree first. If they go out, that costs one of three chances.",seq:{rows:[["big",["Check the table"]]],go:["Check the table"]},ok:"Supper's served."}
]
};
/* games with more than three steps: the three to learn before a first round */
window.GN_WALK_FIRST={chess:[0,1,5],brawl:[0,1,4],runback:[0,1,4],page:[0,1,2],lawn:[1,2,3],rent:[0,1,2],flaugin:[0,1,3],glitch:[0,2,3],uno:[0,1,3],spades:[0,1,2]};
