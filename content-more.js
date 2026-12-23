/* More rounds for the talking games, and the levels that use them. Family friendly, ages 8 and up.
   Loads after content.js and levels.js, before app.js.
   GN_PACKS    Flaugin packs, "Word:clue,clue,clue|…". The clues are what computer players say.
   GN_CLUES    word -> clues, for every pack, the first eight included.
   copycat, glitch, agenda and rules are added to GN_CONTENT with lv, the tag of the level they belong to.
   GN_DECKS    Talmbout cards and Vibe Check scales by tag. */
(function(){
const C=window.GN_CONTENT,LV=window.GN_LEVELS;
const L=(id,name,say,place,set,more)=>Object.assign({id,name,say,place,set:set||{}},more||{});

/* ================= FLAUGIN ================= */
const PACK=(name,blurb,s)=>({name,blurb,list:s.split("|").map(x=>{const i=x.indexOf(":");return [x.slice(0,i),x.slice(i+1).split(",")]})});
const NEW={
space:PACK("Outer Space","Out past the Banneker's windows","Saturn:Rings,Gas,Big|Black hole:Dark,Gravity,Swallow|Comet:Tail,Ice,Streak|Rocket:Launch,Fuel,Loud|Space suit:Helmet,White,Air|Alien:Strange,Visitor,Green|Telescope:Lens,Far,Zoom|Mars:Red,Dusty,Neighbor|Satellite:Orbit,Signal,Metal|Meteor:Falling,Rock,Crash|Moon boots:Heavy,Footprint,Bounce|Galaxy:Spiral,Billions,Swirl|Eclipse:Shadow,Rare,Glasses|Sunspot:Hot,Dark,Flare|Space rover:Wheels,Slow,Explore|Constellation:Dots,Pattern,Night"),
soul:PACK("Sunday Dinner","Save me a plate","Mac and cheese:Baked,Gooey,Side|Collard greens:Leafy,Simmer,Pot|Cornbread:Crumbly,Yellow,Skillet|Fried chicken:Crispy,Drumstick,Golden|Sweet potato pie:Orange,Crust,Slice|Black-eyed peas:Lucky,Beans,Spot|Peach cobbler:Fruity,Warm,Syrup|Ribs:Bones,Messy,Rub|Potato salad:Creamy,Suspicious,Cookout|Gumbo:Stew,Okra,Louisiana|Catfish:Whiskers,Fried,River|Deviled eggs:Halves,Paprika,Tray|Hot wings:Spicy,Drums,Ranch|Banana pudding:Wafers,Layers,Cold|Grits:Breakfast,Smooth,Butter|Sweet tea:Pitcher,Ice,Sugar"),
island:PACK("Island Time","Slow down, you're in the Bahamas now","Conch shell:Spiral,Pink,Listen|Junkanoo:Drums,Feathers,Parade|Coconut:Shell,Milk,Crack|Hammock:Lazy,Swing,Rope|Sailboat:Wind,Mast,Drift|Starfish:Arms,Flat,Tidepool|Flip-flops:Rubber,Toes,Slap|Snorkel:Tube,Mask,Breathe|Hurricane:Wind,Season,Boarded|Palm tree:Tall,Sway,Fronds|Stingray:Flat,Tail,Glide|Pineapple:Spiky,Sweet,Rings|Cowbell:Clang,Shake,Metal|Pirate ship:Flag,Plank,Cannon|Coral reef:Colorful,Alive,Bumpy|Lobster:Claws,Butter,Trap"),
music:PACK("Turn It Up","Every one of these makes noise","Drum set:Sticks,Loud,Beat|Piano:Keys,Pedals,Bench|Trumpet:Brass,Blow,Valves|DJ:Decks,Mix,Headphones|Karaoke:Lyrics,Brave,Screen|Saxophone:Smooth,Jazz,Reed|Microphone:Cord,Testing,Hold|Marching band:Uniforms,Halftime,Step|Choir:Robes,Harmony,Sunday|Record player:Needle,Spin,Vintage|Guitar:Strings,Strum,Neck|Headphones:Ears,Private,Wireless|Dance battle:Circle,Moves,Judges|Violin:Bow,Chin,Classical|Beatbox:Mouth,Rhythm,Spit|Concert:Crowd,Tickets,Stage"),
tech:PACK("Plugged In","Have you tried turning it off and on?","Laptop:Keyboard,Fold,Charger|Drone:Fly,Propellers,Camera|Robot:Metal,Beep,Program|Smart watch:Wrist,Steps,Tap|Video call:Mute,Faces,Frozen|Password:Secret,Forgot,Letters|Charger:Cord,Missing,Plug|3D printer:Layers,Plastic,Make|Search engine:Ask,Results,Type|Emoji:Yellow,Tiny,Feelings|Wi-Fi:Bars,Router,Invisible|Game controller:Buttons,Thumbs,Vibrate|Selfie stick:Long,Arm,Tourist|Virtual reality:Headset,Dizzy,Bump|Computer virus:Sick,Popup,Protect|Podcast:Voices,Episodes,Listen"),
style:PACK("Fresh Fit","Check the drip","Sneakers:Laces,Fresh,Box|Hoodie:Pocket,Warm,Strings|Sunglasses:Shade,Dark,Cool|Durag:Waves,Tie,Silky|Earrings:Pair,Shiny,Dangle|Necktie:Knot,Sunday,Choke|Baseball cap:Brim,Backwards,Fitted|Box braids:Hours,Parts,Protective|Backpack:Zipper,Straps,Books|Wristwatch:Tick,Face,Band|Winter coat:Puffy,Zip,Bulky|Bow tie:Fancy,Neck,Crooked|Rain boots:Puddles,Rubber,Tall|Gold chain:Heavy,Shine,Neck|Pajamas:Bedtime,Comfy,Matching|High heels:Tall,Ouch,Click"),
rides:PACK("Get In, We're Late","If it moves, it's in here","School bus:Yellow,Loud,Stops|Helicopter:Blades,Hover,Rescue|Submarine:Deep,Periscope,Underwater|Skateboard:Wheels,Tricks,Ramp|Motorcycle:Helmet,Two,Loud|Tuk-tuk:Three,Street,Bargain|Hot air balloon:Basket,Float,Flame|Fire truck:Siren,Ladder,Red|Train:Tracks,Whistle,Cars|Canoe:Paddle,Tippy,Quiet|Limousine:Long,Fancy,Prom|Tractor:Farm,Slow,Field|Scooter:Kick,Sidewalk,Small|Ferry:Boat,Crowded,Across|Roller skates:Rink,Wobble,Eight|Golf cart:Quiet,Slow,Grass"),
story:PACK("Once Upon a Time","Storybook things","Dragon:Scales,Fire,Hoard|Magic carpet:Fly,Rug,Wish|Mermaid:Tail,Sing,Sea|Genie:Lamp,Three,Smoke|Giant:Tall,Stomp,Beanstalk|Crystal ball:Future,Glow,Round|Knight:Armor,Horse,Brave|Trickster spider:Clever,Web,Folktale|Witch's broom:Fly,Sweep,Stick|Treasure chest:Locked,Gold,Buried|Talking mirror:Honest,Wall,Vain|Unicorn:Horn,Rare,Sparkle|Troll bridge:Toll,Under,Grumpy|Magic beans:Trade,Grow,Tiny|Golden goose:Eggs,Greedy,Honk|Time machine:Past,Dial,Oops"),
holiday:PACK("Holiday Mix","Every day's a day off","Fireworks:Boom,Sky,July|Turkey:Carve,Stuffing,Leftovers|Costume:Pretend,October,Mask|Wrapping paper:Tear,Tape,Surprise|Kinara:Candles,Seven,December|Birthday cake:Candles,Wish,Slice|Valentine card:Heart,Sweet,Envelope|Egg hunt:Basket,Hidden,Spring|Party hat:Pointy,Elastic,Silly|Candy cane:Striped,Hook,Mint|Water festival:Splash,April,Soaked|Family reunion:T-shirts,Cousins,Potluck|Countdown:Ten,Midnight,Shout|Piñata:Swing,Blindfold,Candy|Snow globe:Shake,Tiny,Glass|Lantern:Glow,Paper,Float"),
culture:PACK("For the Culture","If you know, you know","Step show:Stomp,Clap,Matching|Barbershop:Clippers,Debate,Chair|Double dutch:Ropes,Rhythm,Jump|Church fan:Paper,Wave,Hot|Jazz club:Smoky,Late,Horns|Spades table:Partners,Trash-talk,Bids|Quilt:Patches,Stitch,Grandma|Hot comb:Stove,Straight,Ear|Homecoming:Alumni,Band,Weekend|Soul Train line:Dance,Two,Funky|Kente cloth:Woven,Gold,Pattern|Block party:Street,Speakers,Neighbors|Cypher:Circle,Rhymes,Freestyle|Afro pick:Fist,Comb,Seventies|Electric Slide:Everybody,Turn,Wedding|Cookout:Grill,Invited,Plate"),
learn:PACK("Smart Folks","Big ideas from the classroom","Pop quiz:Surprise,Groan,Paper|Growth mindset:Yet,Effort,Believe|Science fair:Volcano,Poster,Ribbon|Rubric:Boxes,Points,Grading|Recess:Bell,Outside,Run|Field trip:Bus,Permission,Partner|Study group:Snacks,Table,Notes|Flash cards:Flip,Memorize,Stack|Curiosity:Why,Question,Explore|Teamwork:Together,Share,Group|Essay:Paragraphs,Draft,Long|Library:Quiet,Shelves,Borrow|Debate club:Argue,Podium,Turns|Report card:Letters,Nervous,Fridge|Hands-on project:Build,Glue,Messy|Homeroom:Morning,Attendance,Seats"),
spooky:PACK("Bump in the Night","Not too scary. Probably.","Haunted house:Creaky,Empty,Dare|Bat:Upside-down,Wings,Cave|Full moon:Howl,Bright,Round|Skeleton:Bones,Rattle,Closet|Shadow:Follows,Dark,Flat|Spider web:Sticky,Silk,Corner|Thunderstorm:Flash,Rumble,Power|Basement:Stairs,Cold,Light-switch|Graveyard:Stones,Quiet,Fog|Mummy:Wrapped,Ancient,Slow|Werewolf:Hairy,Howl,Change|Owl:Hoot,Eyes,Night|Creaky door:Slow,Oil,Hinges|Flashlight:Beam,Batteries,Camping|Scarecrow:Straw,Field,Arms|Nightmare:Sleep,Sweat,Gone"),
invent:PACK("Bright Ideas","Somebody had to think of it","Traffic light:Three,Stop,Corner|Light bulb:Bright,Glass,Idea|Elevator:Up,Buttons,Awkward|Zipper:Teeth,Stuck,Pull|Refrigerator:Cold,Hum,Magnets|Umbrella:Rain,Fold,Inside-out|Super Soaker:Pump,Summer,Aim|Peanut butter:Sticky,Jar,Sandwich|Compass:North,Needle,Lost|Printing press:Ink,Pages,Old|Battery:Power,Dead,Double-A|Vacuum cleaner:Loud,Carpet,Suck|Glasses:Frames,See,Smudge|Wheel:Round,Roll,Ancient|Escalator:Stairs,Moving,Mall|Potato chips:Crunch,Bag,Salty"),
world:PACK("Passport Stamps","Famous spots around the planet","Pyramids:Triangle,Sand,Ancient|Eiffel Tower:Iron,Tall,Romantic|Angkor Wat:Temple,Sunrise,Stone|Colosseum:Arena,Round,Gladiators|Great Wall:Long,Bricks,Climb|Acropolis:Columns,Hill,Marble|Table Mountain:Flat,Clouds,Cape|Big Ben:Clock,Chime,Tower|Grand Canyon:Deep,Layers,Edge|Taj Mahal:White,Dome,Love|Statue of Liberty:Torch,Crown,Green|Niagara Falls:Mist,Roar,Barrel|Hagia Sophia:Dome,Old,Echo|Leaning Tower:Crooked,Photos,Oops|Victoria Falls:Smoke,Thunder,Wide|Stonehenge:Circle,Mystery,Rocks")
};
const CLUES={};window.GN_PACKS={};
Object.entries(NEW).forEach(([k,p])=>{GN_PACKS[k]={name:p.name,blurb:p.blurb,words:p.list.map(x=>x[0])};p.list.forEach(([w,c])=>CLUES[w]=c)});
/* clues for the first eight packs */
("Giraffe:Tall,Spots,Neck|Penguin:Waddle,Ice,Tuxedo|Elephant:Trunk,Huge,Memory|Octopus:Eight,Ink,Squishy|Kangaroo:Pouch,Hop,Boxing|Hamster:Wheel,Cheeks,Tiny|Crocodile:Teeth,Swamp,Snap|Owl:Night,Hoot,Wise|Dolphin:Smart,Splash,Clicks|Zebra:Stripes,Herd,Black-and-white|Turtle:Slow,Shell,Old|Panda:Bamboo,Roll,Sleepy|Bee:Buzz,Sting,Busy|Flamingo:Pink,Balance,Leg|Horse:Gallop,Saddle,Mane|Shark:Fin,Teeth,Bite|"+
"Pizza:Slice,Box,Cheesy|Pancakes:Syrup,Stack,Flip|Spaghetti:Twirl,Long,Sauce|Watermelon:Seeds,Summer,Juicy|Popcorn:Movie,Butter,Kernels|Ice cream:Cone,Melt,Scoop|Sandwich:Bread,Lunch,Half|Mango:Sweet,Sticky,Tropical|Sushi:Rolls,Rice,Raw|Tacos:Shell,Tuesday,Crunchy|Cereal:Milk,Bowl,Morning|Carrot:Orange,Crunch,Rabbit|Cupcake:Frosting,Small,Wrapper|Fried rice:Wok,Leftovers,Egg|Banana:Peel,Yellow,Bunch|Cheese:Holes,Melty,Mice|"+
"Toothbrush:Bristles,Twice,Minty|Sofa:Cushions,Nap,Coins|Fridge:Cold,Light,Hum|Pillow:Soft,Head,Fluffy|Washing machine:Spin,Socks,Suds|Lamp:Shade,Glow,Switch|Bathtub:Bubbles,Soak,Ring|Remote control:Lost,Buttons,Batteries|Mirror:Reflection,Glass,Fog|Backpack:Zipper,Straps,Books|Umbrella:Rain,Fold,Inside-out|Blanket:Warm,Cozy,Steal|Doorbell:Ding,Visitors,Dog|Microwave:Beep,Spin,Fast|Broom:Sweep,Dust,Corner|Stairs:Up,Steps,Tired|"+
"Beach:Sand,Waves,Towel|Zoo:Cages,Map,Animals|Library:Quiet,Shelves,Borrow|Airport:Lines,Gates,Suitcase|Supermarket:Cart,Aisles,List|Hospital:Beds,Nurses,Clean|Playground:Slide,Swings,Recess|Movie theater:Dark,Popcorn,Trailers|Farm:Barn,Tractor,Early|Swimming pool:Chlorine,Splash,Lifeguard|Museum:Quiet,Art,Tour|Train station:Tracks,Platform,Waiting|Camping tent:Zip,Bugs,Poles|Bakery:Smell,Bread,Early|Space station:Floating,Orbit,Lonely|Castle:Towers,Moat,Stone|"+
"Basketball:Hoop,Bounce,Squeak|Soccer:Goal,Kick,Worldwide|Swimming:Laps,Goggles,Wet|Tennis:Racket,Love,Net|Hide and seek:Count,Closet,Shh|Skateboard:Wheels,Tricks,Ramp|Chess:King,Quiet,Board|Bowling:Pins,Shoes,Strike|Karate:Belt,Kick,Bow|Badminton:Feather,Net,Light|Tag:Run,It,Base|Jump rope:Skip,Rhythm,Double|Baseball:Bat,Diamond,Innings|Volleyball:Spike,Net,Serve|Surfing:Board,Balance,Wipeout|Hopscotch:Chalk,Squares,Hop|"+
"Teacher:Board,Patient,Grades|Firefighter:Hose,Brave,Boots|Chef:Hat,Knife,Taste|Doctor:Checkup,Coat,Wait|Pilot:Wings,Captain,Clouds|Farmer:Early,Fields,Hat|Astronaut:Helmet,Float,Launch|Dentist:Teeth,Chair,Drill|Police officer:Badge,Siren,Patrol|Artist:Paint,Canvas,Messy|Mail carrier:Letters,Walk,Dogs|Vet:Animals,Shots,Gentle|Builder:Hammer,Hard-hat,Plans|Scientist:Lab,Goggles,Test|Librarian:Shh,Shelves,Stamps|Lifeguard:Whistle,Chair,Watch|"+
"Pencil:Eraser,Sharp,Yellow|Whiteboard:Marker,Squeak,Wipe|Lunchbox:Snacks,Handle,Noon|Recess:Bell,Outside,Run|Homework:Night,Dog,Due|Calculator:Buttons,Numbers,Cheating|Globe:Round,Spin,Countries|Scissors:Cut,Sharp,Paper|School bus:Yellow,Loud,Stops|Glue stick:Sticky,Twist,Cap|Field trip:Bus,Permission,Partner|Spelling test:Letters,Friday,Study|Gym class:Sneakers,Sweat,Teams|Ruler:Inches,Straight,Twelve|Library card:Borrow,Name,Plastic|"+
"Rainbow:Colors,Arch,After|Thunder:Rumble,Loud,Dog|Volcano:Lava,Erupt,Island|Snowman:Carrot,Melt,Scarf|Waterfall:Mist,Drop,Roar|Tornado:Spin,Siren,Funnel|Sunset:Orange,Evening,Photo|Mountain:Climb,Peak,Snowy|Puddle:Splash,Boots,Muddy|Desert:Dry,Camel,Hot|Rainforest:Green,Humid,Loud|Moon:Night,Round,Tides|Ocean:Deep,Salty,Blue|Lightning:Flash,Zap,Strike|Cave:Dark,Echo,Bats|Island:Water,Around,Stranded")
.split("|").forEach(x=>{const i=x.indexOf(":");CLUES[x.slice(0,i)]=x.slice(i+1).split(",")});
window.GN_CLUES=CLUES;
const F=(id,name,say,place,set)=>L(id,name,say,place,set,{pack:id});
LV.flaugin=[
  F("animals","Wild Talk","The secret has a heartbeat.","jungle"),F("food","Snack Attack","The secret is edible.","market"),
  F("house","Look Around","The secret is probably in this room.","bluff"),F("places","Where You At?","The secret is somewhere you can go.","harbor"),
  F("sports","Game Face","The secret is a game.","stadium"),F("jobs","What Do You Do?","The secret pays the bills.","academy"),
  F("school","Hall Pass","The secret smells like pencils.","library"),F("weather","Look Outside","The secret is out the window.","storm"),
  F("space","No Signal","The secret is a long way from home.","yard"),F("soul","Save Me a Plate","The secret comes with sides.","beale"),
  F("island","Island Time","The secret has sand on it.","reef"),F("music","Turn It Up","The secret makes noise.","beale"),
  F("tech","Plugged In","The secret needs charging.","circuit"),F("style","Fresh Fit","The secret goes with that outfit.","carnival"),
  F("rides","Get In","The secret moves.","snowtrain"),F("story","Once Upon a Lie","The secret starts with once upon a time.","temple"),
  F("holiday","Day Off","The secret is a celebration.","snow"),F("culture","For the Culture","If you know, you know.","bluff"),
  F("learn","Smart Folks","The secret went to school.","academy"),F("spooky","Lights Off","The secret is behind you.","haunt",{timer:60}),
  F("invent","Bright Ideas","Somebody had to think of it.","crystal"),F("world","Passport Stamps","The secret is on a postcard.","dunes")
];

/* ================= PARROT: prompt / crowd's mission / parrot's mission / two lines the crowd might say / two the parrot might ================= */
const CC=(lv,rows)=>rows.trim().split("\n").forEach(r=>{const [prompt,crowd,copy,a,b]=r.split(" / ");C.copycat.push({prompt,crowd,copy,a:a.split(" + "),b:b.split(" + "),lv})});
CC("food",`
What goes on the perfect plate? / Argue for something fried. / Argue for something baked. / Crispy or it doesn't count. + If the grease isn't popping, I'm not stopping. / Slow in the oven, that's love. + Golden brown on top, that's all I'm saying.
What's the best thing to drink? / Say it has to be cold. / Say it has to be fizzy. / Ice. Lots of ice. + I want to hear it clink. / I need it to tickle a little. + Bubbles make it a party.
Open a family restaurant. / Name it after a person. / Name it after a place. / Big Mama's. Done. Next question. + You have to know who cooked it. / Call it The Corner. + People need to know where they're eating.
What's the best midnight snack? / Pick something you have to heat up. / Pick something straight out of the bag. / Thirty seconds in the microwave, then freedom. + Warm food at midnight just hits. / Nobody hears a bag if you open it slow. + No dishes. Think about it.
`);
CC("school",`
What should every kid learn? / Say it should be about money. / Say it should be about cooking. / Nobody taught me taxes and I'm still upset. + Start them saving at six. / A person has to be able to feed themselves. + One good recipe will get you through life.
What's the best way to learn something? / Say you have to try it and mess up. / Say you have to watch somebody first. / Break it once, then you know it. + My first one is always ugly. / Show me one time. Just one time. + I like to see somebody else mess it up first.
Design the best classroom ever. / Get rid of the desks. / Get rid of the walls. / Let people sit on the floor. + Beanbags. Couches. Anything else. / Fresh air makes you smarter. + Let me see a tree while I learn.
What makes a great teacher? / Say they're funny. / Say they're patient. / If I'm laughing, I'm listening. + One good joke and I remember the whole lesson. / They'll explain it nine times and never sigh. + They wait for you to get there.
`);
CC("space",`
We found a new planet. What do we do first? / Say we should build something. / Say we should look for somebody. / Put up a porch first. + Four walls and then we'll talk. / Somebody lives here. I can feel it. + Knock before you land.
Who gets to fly the ship? / Say the youngest should. / Say the calmest should. / Kids have the best reflexes. + Give the baby the wheel. / I want somebody who doesn't yell. + Low heart rate, steady hands.
What do we pack for ten years in space? / Bring something that reminds you of home. / Bring something you can play with. / A blanket that smells like the house. + Pictures. Printed ones. / Cards. You can play cards anywhere. + Ten years is a lot of game nights.
An alien asks what Earth is like. What do you say? / Talk about the sounds. / Talk about the food. / Rain on a roof. That's it. That's Earth. + It's loud, but it's a good loud. / We put cheese on things and it helps. + You haven't lived until you've had a hot biscuit.
`);
CC("travel",`
Where should the family go next? / Pick somewhere really old. / Pick somewhere really high up. / I want to touch a wall that's a thousand years old. + Give me ruins. Give me columns. / I want to look down at the clouds. + If my ears don't pop, we didn't go.
What's the best part of a trip? / Say it's the first day. / Say it's coming home. / Dropping the bags and running outside. + Day one, everything smells new. / My own bed. My own pillow. + You don't know your house is great until you leave it.
How should we get there? / Say by water. / Say by train. / Slow boat, big hat. + You can't be stressed on a boat. / I want a window and a snack cart. + Let somebody else drive.
What do you bring back? / Bring back something to eat. / Bring back something to wear. / The suitcase is mostly snacks. + Hot sauce from everywhere. / A hat from every stop. + If I didn't wear it, was I even there?
`);
CC("sneaky",`
Describe your morning. / Say a number at some point. / Say a color at some point. / I hit snooze four times. + Two socks, one shoe. / The sky was still gray. + I had something brown on toast.
Tell us about your best friend. / Count something on your fingers. / Point at somebody in the room. / Funny, loyal, loud. That's three. + One, they always show up. / They're like you, but quieter. + You two would get along.
Sell us this couch. / Ask a question. / Say thank you. / When's the last time you really sat down? + Can you put a price on comfort? / Thank you for looking at this fine couch. + I appreciate your time and your behind.
What did you dream last night? / Whisper one word. / Say one word twice. / There was a door, and behind it… a goat. + It was all so… quiet. / It was very, very tall. + I ran and ran.
`);
CC("music",`
What song starts the party? / Say it needs a dance everybody knows. / Say it needs a beat you can feel. / If grandma can't do it, skip it. + Everybody slides at the same time. / I need my chest to rattle. + Bass first, words later.
Who should sing at the big game? / Pick somebody with a huge voice. / Pick somebody who can dance. / I want the glass to crack. + One note. Ten seconds. Tears. / Give me choreography. + I want footwork at midfield.
Make a family theme song. / Put clapping in it. / Put a chant in it. / Clap on two and four, please. + If your hands aren't sore, do it again. / Say our name, then say it louder. + Call it out and we'll yell it back.
What's the best instrument? / Pick something you hit. / Pick something you blow into. / Hit it hard, that's the whole lesson. + It's the heartbeat of the song. / It sounds like it's talking to you. + You need good lungs and no shame.
`);
CC("future",`
It's 2147. What do cars look like? / Say they fly. / Say they talk. / Why are we still on the ground? + No more potholes. Ever. / Mine tells jokes in traffic. + It knows my name and my business.
What will robots never do as well as people? / Say it's cooking. / Say it's hugging. / You can't measure a pinch. + It has to be a little burnt on one side. / Too cold. Too much metal. + You need arms that mean it.
What's school like in a hundred years? / Say it's shorter. / Say it's floating. / Two hours, then go outside. + Learn it fast and get out. / The view from math class is amazing. + Don't drop your pencil. It's gone.
What's the first law on Mars? / Make it about sharing. / Make it about being quiet. / Everybody gets some of the air. + Nobody eats alone out there. / Sound carries in a dome. + No yelling after nine.
`);
CC("brag",`
What are you the best in the family at? / Brag about something tiny. / Brag about something silly. / I can fold a fitted sheet. + I've never lost a sock. / I can burp the alphabet up to Q. + Nobody makes a worse face than me.
Why should you be captain? / Say you never give up. / Say you never get lost. / I'll still be here at midnight. + Knock me down, I'll finish from the floor. / I know where north is right now. + I don't need the map. I am the map.
Tell us about your biggest win. / Mention who helped you. / Mention who you beat. / My cousin carried me that day. + I had somebody in my corner. / They still don't talk to me about it. + I saw their face. That was the trophy.
What's your superhero name? / Put a kind of weather in it. / Put a kind of animal in it. / Captain Thunder. No notes. + The Quiet Storm. / Night Owl. I'm up anyway. + Call me Iron Turtle.
`);
CC("home",`
What's the most important room in the house? / Argue for the kitchen. / Argue for the living room. / Everybody ends up there anyway. + That's where the news gets told. / That's where the good couch is. + You can fit the whole family and a fight.
What rule should every house have? / Make it about shoes. / Make it about phones. / Leave them at the door. I'm not asking. + You don't know where those have been. / Not at the table. Not even face down. + Look at a person for one hour.
What does a perfect Sunday look like? / Mention sleep. / Mention food. / Nobody knock before ten. + A nap, then another nap. / Something's been in the oven since eight. + I want leftovers of leftovers.
We have to give the house a name. / Make it funny. / Make it fancy. / The Loud House, because we are. + Something that makes the mailman laugh. / Something with Manor in it. + I want a gate to go with it.
`);
CC("court",`
Overtime. Who takes the last shot? / Say yourself. / Say somebody in this room. / Give me the ball and move. + I've done it in the driveway a thousand times. / I've seen you when it matters. + I trust you more than me on this one.
What does every team need? / Say a loud one. / Say a calm one. / Somebody's got to talk on defense. + I want them to hear us in the parking lot. / Somebody has to breathe for everybody. + One person who never looks worried.
Invent a new sport. / It has to use a ball. / It has to use water. / Round thing goes in the hole. Classic. + You kick it, you throw it, you regret it. / Everybody's soaked by halftime. + Bring a towel and a helmet.
What do you say at halftime when you're losing? / Say something nice. / Say something true. / I'm still proud of us. Now drink some water. + You all look great out there, by the way. / We're not boxing out. That's all it is. + They're not better. They're just awake.
`);
/* what a computer player says in the first 26 rounds, the crowd's lines and the parrot's, in order */
const FIRST=`Fluffy. Round. Stacked. + Syrup soaks in better, that's science. / It's the little squares for me. + Crispy edges win.
First we eat, then we nap, then we eat. + Brunch. Then second brunch. / We go see some ducks. + A dog has to be involved. Maybe two.
No traffic up there. + I'm never waiting for a bus again. / I'd hear everything people say about me. + Free movies. Forever.
There's a bookcase, and it opens. + Nobody finds my snacks. / I'm never using stairs again. + Bedroom to kitchen in three seconds.
Long days, no coats. + Pools exist. I rest my case. / Hot chocolate, and the sound on the roof. + A gray day is a good day.
Who's bringing the popcorn? + Are we allowed to talk during it? / Yeah, what they said. + I agree with that completely.
They're happy to see you every single time. + Walks are good for you. / They don't need you, and I respect that. + Quiet, clean, a little rude. Perfect.
You graduate when it tastes right. + Final exam is dinner. / Homework is getting to level ten. + You get a grade and a high score.
I need salt water and a chair. + I packed one towel and that's it. / I want to see my breath. + Bring mittens.
Everybody hides and nobody can keep quiet. + They really thought we forgot. / I came as a pickle. + Nobody recognized anybody.
Get cozy and stay there. + Blanket, socks, cozy corner. / Sounds like an adventure to me. + Indoor adventure. Maps and everything.
It's not done until something's melting. + Two kinds. Don't argue. / A little honey changes everything. + Trust me on the jam.
It's over in four seconds. + Those legs were built for the block. / It'll still be going when everybody's tired. + Ask who pulled the wagons.
Somebody has to keep my lap warm. + It gets its own little helmet. / A long trip needs a tune. + I'm bringing a kazoo. You're welcome.
It never ends. You eat, and there's more. + Greasy water. That's all I'll say. / There's always one sock left. + I'm a grown person living out of a basket.
You have to do something for a neighbor. + Everybody gets one good word from you. / Bags. Doors. Sugar. + The dentist gets the next day off.
The Loud Lions. + Four Goats and a Cat. / Midnight Purple. + The Gold Standard.
The clock's always running out. + Somebody always breaks an ankle. / One goal and the whole world yells. + Ninety minutes of stress. I love it.
I need noise and food at two in the morning. + Tall buildings, small apartment. / Crickets. That's my neighbor. + I want to see stars at night.
I've been meaning to say, great shirt. + This one right here makes us laugh. / This side of me? Best side. + Whoever's next to me is holding us together.
Mango with a little lime. + Taste like summer on a stick. / Dark and dangerous. + Fudge on top of fudge.
Two pages by Monday. No, three. + You'll thank me later. / Class dismissed. + My lesson is called go home.
Bury somebody up to the neck. + Just lay there like a towel. / Look for shells. + Eat something with sand in it by accident.
Noodles, lime, peanuts. Next. + It's the squeeze of lime for me. / Sweet and salty is a personality. + Dessert counts as a dish.
Windows down, something old playing. + Everybody has to sing the chorus. / Somebody better have chips. + The snack bag rides up front.
I haven't seen my floor since June. + Start with under the bed. Bring a light. / It can have my fractions. + I'd pay it in batteries.`.split("\n");
C.copycat.filter(r=>!r.lv).forEach((r,i)=>{r.lv="mix";if(FIRST[i]){const [a,b]=FIRST[i].split(" / ");r.a=a.split(" + ");r.b=b.split(" + ")}});
const T=(id,name,say,place,set,more)=>L(id,name,say,place,set,Object.assign({tag:id},more));
LV.copycat=[
  T("mix","The First Flock","A little of everything. One of you is repeating somebody else's plan.","shrooms"),
  T("food","Hungry Birds","It's all about food, and somebody is off the recipe.","market"),
  T("school","Class Is In","Big opinions about school. One of them is borrowed.","academy"),
  T("space","Bird in Orbit","Ten years in a ship with a parrot.","yard"),
  T("travel","Frequent Flyers","Where to next? Listen for the odd one out.","harbor"),
  T("sneaky","Watch Closely","It's not what they say. It's how they say it.","haunt"),
  T("music","Repeat the Chorus","Turn it up and listen for a sour note.","beale"),
  T("future","The Year 2147","Tell us how it's going to be.","bluff"),
  T("brag","Big Talk","Everybody's bragging. One bird is faking it.","stadium"),
  T("home","House Rules","Home things. Home fights. One stranger.","snow"),
  T("court","Final Seconds","Overtime talk only.","dome"),
  L("fast","Quick Beaks","Any topic, half the time to argue about it.","storm",{timer:30,turn:15}),
  L("two","Two in the Nest","Two parrots tonight, if there's room.","jungle",{count:2},{min:6})
];

/* ================= TWEAKIN: title / scene / label;true;glitched ×5 ================= */
const GL=(lv,rows)=>rows.trim().split("\n").forEach(r=>{const [title,scene,...f]=r.split(" / ");C.glitch.push({title,scene,lv,facts:f.map(x=>x.split(";"))})});
GL("ship",`
The Empty Escape Pod / An escape pod left the Banneker with nobody in it. / Launched from;Deck three, by the kitchen;Deck five, by the engine / Time;Just after midnight;Just before breakfast / On the seat;A half-eaten biscuit;A pair of gloves / Last seen near it;The cleaning robot;The night cook / The alarm;Never made a sound;Rang for ten seconds
The Wrong Gravity / For one minute, everything on the Banneker fell up. / It started in;The cargo hold;The music room / What hit the ceiling first;A crate of oranges;A drum set / Who was asleep;The navigator;The doctor / The switch;Was taped down;Was missing / Found on the floor;A purple feather;A silver button
Who Changed the Course? / The ship woke up a million miles off its path. / New heading;Toward a red star;Toward a blue moon / Changed by;Voice command;The old paper map / The chair was;Still warm;Turned around / On the desk;Two cups of tea;One cold coffee / Heard in the hall;Humming;Running
`);
GL("reef",`
The Silent Reef / Every speaker in Coral City went quiet at the same time. / It happened during;The evening concert;The morning news / First to notice;A dolphin trainer;The mayor / Sound that came after;One long whistle;Three knocks / Found in the pipe;A knot of seaweed;A child's shoe / The lights;Turned green;Went out
The Missing Conch / The big conch that opens the parade is gone. / Kept in;A glass case by the dock;A box under the stage / Color inside;Bright pink;Deep orange / Last to hold it;The drum captain;The costume maker / Clue;Wet footprints going up;Glitter going down / Weather that night;Heavy fog;A full moon
The Submarine Nobody Rented / A little yellow sub came back to the dock by itself. / Rented under the name;Mr. Nobody;Captain Blue / Fuel left;Almost empty;Completely full / In the back;Forty jars of sand;A rolled-up rug / The window had;A handprint;A long scratch / The radio was set to;Old love songs;A weather report
`);
GL("museum",`
The Portrait That Blinked / A painting in the east hall is not the same as yesterday. / Who's in it;A woman with a green hat;A man with a gray cat / What changed;The eyes are closed;The hands are gone / Night guard was;On a break;On the roof / The camera saw;A white glove;A long shadow / Smell in the room;Fresh paint;Burnt toast
The Clock That Ran Backwards / The oldest clock in the city started going the wrong way. / It started at;Nine at night;Six in the morning / It stopped at;The year on the wall;The minute it was built / The key was;Snapped in half;In the wrong lock / Who winds it;The twins next door;A retired teacher / Inside the case;A folded note;A dead battery
Nine Empty Chairs / Nine tall chairs showed up in the locked hall overnight. / They faced;A blank wall;The front door / The middle one;Was turned around;Was taller than the rest / Left on a seat;A white cat hair;A gold ring / The floor;Had no footprints at all;Had been waxed / The guard heard;Somebody counting;Slow clapping
`);
GL("snow",`
The Snowman That Moved / The town snowman is on the other side of the square. / He was wearing;A red scarf;A blue hat / Now he's facing;The bakery;The school / Tracks nearby;A sled;Two small boots / Missing from him;One button;His whole nose / Who found him;The baker;The paper carrier
The Stolen Sleigh Bells / The bells on the big sleigh are quiet because they're gone. / How many;Twelve;Seven / Last rang at;The tree lighting;The pie contest / Found in the snow;A torn mitten;A candy wrapper / The horse;Won't leave the barn;Has a ribbon in its mane / The barn door;Was locked from inside;Was wide open
The Night Train's Extra Car / The train left with nine cars and got here with ten. / The extra car is;Painted green;Painted black / Its curtains are;Pulled shut;Tied with string / On the door;The number 13;No number at all / It smells like;Peppermint;Wet dog / The conductor says;He counted twice;He was asleep
`);
GL("road",`
The Organ in the Sea / By the water in Zadar, the steps that play music stopped singing. / They went quiet at;Sunset;High tide / Stuck in a pipe;A paper boat;A tennis ball / Who came running;A man with an accordion;Two kids with ice cream / The last note was;Very low;Very high / Chalked on the step;An arrow;A closed eye
The Lantern on the Bridge / One lantern on the old stone bridge in Prague won't go out. / Which one;The fourth on the left;The last on the right / It burns;Blue;Green / Below it;A boat tied up;A hat floating / The street painter;Drew it a week ago;Refuses to look at it / It smells like;Oranges;Matches
The Temple Shadow / At Angkor, one tower's shadow is pointing the wrong way. / First seen by;A monk;A bus driver / Time of day;Sunrise;Noon / Where it points;The dry pond;The big fig tree / Something under a stone;A brass key;A roll of film / The birds;Won't land there;Won't leave
The Giant Hand / Near Da Nang, a bridge is held up by two giant hands. One of them moved. / Which hand;The left one;The right one / What moved;The thumb;The little finger / The fog came;From below;All at once / Someone left;A yellow raincoat;A folding chair / The cable car;Stopped halfway;Ran empty all night
`);
GL("future",`
The Robot That Said No / A delivery robot sat down in the street and won't move. / It was carrying;A birthday cake;A box of batteries / It said;Not today;Ask my sister / Its eyes are;Yellow;Purple / It's sitting;In a flower bed;On a manhole / On its back;A sticker of a cat;A phone number
The Day With 25 Hours / Neo Memphis had one extra hour today and nobody knows whose it is. / It showed up after;Lunch;Midnight / During it;Every dog slept;All the trains stopped / The mayor;Was on a boat;Was getting a haircut / Found on the clock tower;A ladder;A picnic / What people remember;A bell;A song
The Sold-Out Moon / Somebody sold tickets to a show on the Moon. There is no show. / Tickets cost;Two dollars;One secret / Printed on;Old newspaper;Silver foil / The stage is;A parking lot;A crater with chairs / Star of the show;The Great Nobody;A singing cat / People were told to bring;A spoon;A blanket
`);
GL("school",`
The Answer Key / Every locker had the same envelope in it this morning. / Inside;A blank page;A map of the school / Sealed with;Green wax;Chewing gum / The janitor saw;A light in the gym;A cart rolling by itself / First one opened by;The new kid;The art teacher / The handwriting is;Backwards;Tiny
The Class Pet Strike / The class turtle won't come out until somebody apologizes. / Its name;Professor;Biscuit / It's hiding;Under the piano;Behind the books / It's upset about;The new tank;Friday's spelling test / Left in the tank;Half a strawberry;A tiny sign / Who sat by it last;The twins;The substitute
`);
GL("haunt",`
The House at the End / A light came on in a house nobody has lived in for years. / Which window;The attic;The kitchen / The mailbox had;One fresh letter;Forty flyers / On the porch;A rocking chair, rocking;A bowl of candy, full / Music;A slow piano;A radio between stations / The gate;Was painted this week;Fell off its hinge
The Whistle in the Woods / Somebody in the woods whistles back. / It answers;Only at dusk;Only when it rains / It gets;One note wrong;Everything right / By the creek;A tent with no poles;A ring of stones / The dogs;Lie down and listen;Run home / Carved on a tree;Three initials;A little door
`);
const OLD={party:[0,3,9,12,13],city:[1,2,4,5,7,10],kids:[6,8,11]};
const cases=C.glitch.filter(c=>!c.lv);Object.entries(OLD).forEach(([k,l])=>l.forEach(i=>{if(cases[i])cases[i].lv=k}));
LV.glitch=[
  T("party","Party Foul","Something went wrong at a perfectly good party.","carnival"),
  T("city","City Desk","Small crimes, big opinions.","bluff"),
  T("kids","Case of the Missing Everything","Whoever did it is probably under four feet tall.","academy"),
  T("ship","Trouble on the Banneker","It's one of us. It's a sealed ship.","yard"),
  T("reef","Under Pressure","Coral City has a leak, and it isn't water.","reef"),
  T("museum","After Closing","The museum is locked. Something isn't.","library"),
  T("snow","Cold Case","Follow the tracks before they melt.","snow"),
  T("road","Postcards From Trouble","Real places. Strange nights.","temple"),
  T("future","Tomorrow's News","It's 2147 and nobody can explain it.","bluff"),
  T("school","Detention","The bell rang. Nobody's leaving.","academy"),
  T("haunt","Don't Go In There","You're going in there.","haunt"),
  L("fast","Breaking News","Any case, half the time to talk.","storm",{timer:30,ask:10}),
  L("two","Two Bad Files","Two people have the wrong story, if there are enough of you.","circuit",{count:2},{min:6})
];

/* ================= SECRET AGENDA: title / question / four options ================= */
const AG=(lv,rows)=>rows.trim().split("\n").forEach(r=>{const [title,question,...options]=r.split(" / ");C.agenda.push({title,question,options,lv})});
C.agenda.forEach(a=>{if(!a.lv)a.lv="home"});
AG("ship",`
Name the new ship / What do we call it? / The Moonwalker / Big Mama II / Sahab's Chariot / The Late Again
First stop / Where do we land first? / The planet with rings / The one with music / The one that smells like bread / The dark one
Empty room on deck three / What do we turn it into? / Skating rink / Studio / Library / Snack vault
New crew member / Who do we hire? / A pirate / A chef / A robot / A poet
`);
AG("money",`
A thousand dollars / What do we do with it? / Save it / Throw a party / Fix the car / Give it away
Family business / What are we selling? / Hot sauce / T-shirts / Lawn care / Bedtime stories
Yard sale / What goes first? / The old couch / The drum set / Forty mugs / The treadmill
`);
AG("town",`
You run the town now / What gets built? / A giant slide / A free diner / A night park / A music school
New town law / What's the law? / Naps at two / No small talk / Dance on Fridays / Everybody waves
Statue in the square / Who gets the statue? / The lunch ladies / A very good dog / The bus driver / Your grandmother
`);
AG("school",`
Principal for a day / What changes? / Longer recess / Better lunch / No homework / Later start
New class / What do we add? / Money / Cooking / Robots / Arguing politely
End of year trip / Where does the class go? / Water park / Space center / Farm / Overnight at the museum
`);
AG("show",`
Family TV show / What kind of show? / Cooking contest / Mystery / Talent show / Nature show about us
Halftime show / What's the opening? / Marching band / Fire / Flying / One person and a piano
Movie about this family / Who's the villain? / The alarm clock / The neighbor's rooster / Traffic / Whoever ate the leftovers
`);
AG("world",`
One plane ticket / Where to? / Croatia / Cambodia / South Africa / Ireland
Famous place to spend the night / Where do we sleep? / A castle / A lighthouse / A temple garden / A train
Food for a whole week / What are we eating? / Pasta in Rome / Noodles in Vietnam / Conch in Nassau / Waffles in Bruges
`);
AG("future",`
It's 2147 / What do we get rid of? / Keys / Traffic / Mondays / Shoes
House robot / What's its main job? / Dishes / Jokes / Hair / Homework help
Time machine, one trip / When are we going? / Ancient Egypt / The 1970s / The first game night ever / A thousand years ahead
`);
AG("island",`
Stuck on an island / What do we keep from the boat? / The rope / The speaker / The pot / The cards
Who's in charge out here? / Pick a leader. / The oldest / The youngest / The best swimmer / The cat
Somebody's coming / A boat shows up. What do we do? / Wave / Hide / Trade with them / Challenge them to spades
`);
AG("hard",`
The last slice / Who gets it? / Youngest / Oldest / Whoever cooked / Nobody, frame it
The big secret / We found out a surprise early. What do we do? / Tell everybody / Tell one person / Act surprised / Change the surprise
A door that says DO NOT OPEN / What do we do? / Open it / Knock / Walk away / Lean on it by accident
`);
AG("silly",`
New family mascot / Pick one. / A goose / A sock / A very small horse / A sandwich
Team handshake / What's in it? / A spin / A sneeze / Jazz hands / Silence
Family holiday outfit / We're all wearing it. / Matching capes / Pajamas / Gold suits / Vegetables
`);
LV.agenda=[
  T("home","Family Meeting","Everyday choices. Secret reasons.","snow"),
  T("ship","Captain's Table","One ship, a lot of captains.","yard"),
  T("money","Money Talks","It's not about the money. It's never about the money.","market"),
  T("town","Town Hall","You run the place now.","bluff"),
  T("school","Staff Meeting","Fix the school. Fight about it first.","academy"),
  T("show","The Writers' Room","Somebody's pitching for themselves.","beale"),
  T("world","Passport Office","One trip, too many opinions.","harbor"),
  T("future","Tomorrow's Vote","It's 2147. Decide something.","circuit"),
  T("island","Castaways","Nobody's coming until you agree.","reef"),
  T("hard","No Good Answer","Every choice makes somebody mad.","volcano"),
  T("silly","Absolutely Not","These are real votes. We're sorry.","carnival"),
  L("fast","Snap Vote","Any question, half the talking.","storm",{timer:30,turn:12}),
  L("back","The Back Room","Any question, and all the time you need to scheme.","temple",{timer:120})
];

/* ================= RULEBREAKERS ================= */
const w=(id,text,test,yes,no)=>C.rules.word.push({id,text,test,yes,no}),n=(id,text,test,yes,no)=>C.rules.number.push({id,text,test,yes,no});
const vow=s=>(s.match(/[aeiou]/g)||[]).length,dig=x=>String(x).split("").map(Number),prime=x=>{if(x<2)return false;for(let i=2;i*i<=x;i++)if(x%i===0)return false;return true};
w("three","The word has exactly 3 letters",x=>x.length===3,"dog","fish");
w("endS","The word ends in S",x=>/s$/.test(x),"bus","car");
w("endVowel","The word ends in a vowel (A, E, I, O, U)",x=>/[aeiou]$/.test(x),"piano","drum");
w("hasO","The word has the letter O in it",x=>/o/.test(x),"robot","tiger");
w("hasTh","The word has TH in it",x=>/th/.test(x),"mother","sister");
w("oneVowel","The word has exactly 1 vowel",x=>vow(x)===1,"jump","apple");
w("threeVowel","The word has 3 or more vowels",x=>vow(x)>=3,"banana","truck");
w("noS","The word has no letter S",x=>!/s/.test(x),"dog","sun");
w("secondVowel","The second letter is a vowel (A, E, I, O, U)",x=>/^.[aeiou]/.test(x),"cat","frog");
w("startB","The word starts with B, C or D",x=>/^[bcd]/.test(x),"cake","sun");
w("doubleO","The word has a double O or a double E",x=>/oo|ee/.test(x),"moon","rabbit");
w("noRepeat","No letter shows up twice",x=>!/(.).*\1/.test(x),"train","banana");
n("under20","The number is smaller than 20",x=>x<20,"12","40");
n("odd","The number is odd",x=>x%2===1,"7","8");
n("div4","The number can be divided by 4",x=>x%4===0,"12","10");
n("square","The number is a square (like 3 × 3 = 9)",x=>Number.isInteger(Math.sqrt(x)),"25","20");
n("prime","The number is prime",prime,"13","15");
n("has0","The number has a 0 in it",x=>/0/.test(String(x)),"40","41");
n("up","The digits go up (like 1, 3, 8)",x=>{const d=dig(x);return d.length>1&&d.every((v,i)=>!i||v>d[i-1])},"138","83");
n("sumEven","The digits add up to an even number",x=>dig(x).reduce((a,b)=>a+b,0)%2===0,"24","23");
n("firstBig","The first digit is 5 or more",x=>dig(x)[0]>=5,"61","16");
n("pal","It reads the same backwards",x=>String(x)===String(x).split("").reverse().join(""),"121","123");
n("div6","The number can be divided by 6",x=>x%6===0,"18","20");
n("three","The number has exactly three digits",x=>x>=100&&x<=999,"250","25");
const R=(id,name,say,place,set,rules)=>L(id,name,say,place,set,rules?{rules:rules.split(" ")}:null);
LV.rules=[
  R("first","First Sign","Easy word rules, to get your eyes working.","dunes",{kind:"word"},"len5 vowel1 endY long hasA three endS hasO"),
  R("count","Count the Letters","Every rule is about how long the word is, or how many of something.","library",{kind:"word"},"len5 long evenL three twoVowels oneVowel threeVowel"),
  R("edges","Watch the Edges","Look at how the words start and end.","crystal",{kind:"word"},"vowel1 endY firstHalf sameEnds endS endVowel secondVowel startB"),
  R("inside","What's Inside","Something is in there. Or something isn't.","jungle",{kind:"word"},"noE hasA hasO hasTh noS doubleO double"),
  R("twins","Seeing Double","Twins, echoes and repeats.","shrooms",{kind:"word"},"double repeatAny sameEnds doubleO noRepeat twoVowels evenL"),
  R("num","Number Sands","Easy number rules.","dome",{kind:"number"},"even odd over50 twoDig endsIn5or0 under20 three"),
  R("times","Times Tables","It's division. It was always going to be division.","academy",{kind:"number"},"div3 div4 div6 even endsIn5or0 square prime"),
  R("digits","Digit Detective","Never mind the number. Look at the digits.","circuit",{kind:"number"},"has7 has0 sum10 sameDigits up sumEven firstBig pal"),
  R("wordall","Every Word Counts","Any word rule we have.","temple",{kind:"word"}),
  R("numall","Any Number","Any number rule we have.","yard",{kind:"number"}),
  R("rush","Sandstorm","Ninety seconds. Think out loud.","storm",{kind:"mix",timer:90}),
  R("one","One Shot","One guess each. Be sure.","europa",{kind:"mix",guesses:1}),
  R("deep","The Old Rules","Tricky ones only. Take your time.","trench",{kind:"mix",timer:300},"repeatAny twoVowels sameEnds secondVowel noRepeat threeVowel oneVowel prime square up sumEven pal sum10 div6")
];

/* ================= TALMBOUT: decks ================= */
const D={taboo:{},wave:{}};window.GN_DECKS=D;
const TB=(tag,s)=>{D.taboo[tag]=s.trim().split("|").map(x=>{const [a,b]=x.split(":");return [a.trim(),b.split(",")]})};
TB("space","Asteroid:Rock,Space,Belt,Hit|Black hole:Dark,Gravity,Space,Suck|Saturn:Rings,Planet,Gas,Jupiter|Space suit:Astronaut,Helmet,Air,Wear|Countdown:Ten,Launch,Three,Clock|Satellite:Orbit,Signal,TV,Space|Alien:Space,Green,Planet,UFO|Eclipse:Sun,Moon,Dark,Glasses|Milky Way:Galaxy,Stars,Candy,Space|Shooting star:Wish,Sky,Night,Fall|Mars:Red,Planet,Rover,Bruno|Zero gravity:Float,Space,Weight,Fall|Mission control:Houston,Rocket,NASA,Talk|Comet:Tail,Ice,Halley,Space");
TB("food","Cornbread:Yellow,Skillet,Bread,Butter|Gumbo:Louisiana,Okra,Soup,Shrimp|Pad thai:Noodles,Thailand,Peanuts,Street|Conch fritters:Bahamas,Fried,Shell,Snack|Seconds:More,Plate,Again,Food|Food truck:Street,Wheels,Order,Window|Potluck:Bring,Dish,Everybody,Share|Hot wings:Chicken,Spicy,Ranch,Buffalo|Leftovers:Fridge,Yesterday,Microwave,Food|Grits:Breakfast,Corn,Southern,Butter|Chef:Cook,Kitchen,Hat,Restaurant|Brain freeze:Cold,Slush,Head,Ice cream|Recipe:Cook,Book,Steps,Ingredients|Sweet tea:Drink,Sugar,Ice,Southern|Taste test:Try,Tongue,Compare,Blind|Sushi:Rice,Fish,Japan,Roll");
TB("music","Jazz:Music,Trumpet,New Orleans,Improvise|Karaoke:Sing,Lyrics,Microphone,Screen|Choir:Sing,Church,Robes,Group|DJ:Music,Party,Records,Mix|Beatbox:Mouth,Rhythm,Drum,Sound|Encore:More,Again,Concert,Song|Drum line:Marching,Band,Sticks,Beat|Lullaby:Sleep,Baby,Sing,Song|Saxophone:Jazz,Blow,Brass,Horn|Bass:Low,Guitar,Drop,Boom|One-hit wonder:Song,Famous,Once,Artist|Headphones:Ears,Listen,Music,Wear|Air guitar:Pretend,Play,Rock,Strings|Soul Train:Dance,Line,TV,Seventies|Remix:Song,New,Version,Again|Moonwalk:Michael,Dance,Backwards,Jackson");
TB("school","Pop quiz:Test,Surprise,Teacher,Study|Field trip:Bus,School,Permission,Museum|Valedictorian:Speech,Graduate,Smart,Grades|Lunch lady:Cafeteria,Food,School,Tray|Substitute:Teacher,Sick,Day,Class|Group project:Team,Work,School,Alone|Snow day:School,Closed,Cold,Home|Report card:Grades,Parents,Letters,School|Hall pass:Bathroom,Permission,Class,Walk|Kindergarten:Five,School,First,Little|Science fair:Volcano,Project,Board,Win|Essay:Write,Paper,Paragraph,School|Detention:Trouble,After,School,Stay|Multiplication:Times,Math,Tables,Numbers|Show and tell:Bring,Class,Toy,Talk|Yearbook:Pictures,Sign,School,Photos");
TB("animals","Peacock:Feathers,Colorful,Bird,Tail|Chameleon:Color,Change,Lizard,Hide|Raccoon:Trash,Mask,Night,Bandit|Platypus:Duck,Bill,Australia,Weird|Goldfish:Bowl,Orange,Pet,Cracker|Rooster:Morning,Chicken,Crow,Farm|Porcupine:Quills,Sharp,Spikes,Poke|Seahorse:Ocean,Tiny,Dad,Horse|Skunk:Smell,Stink,Stripe,Spray|Camel:Hump,Desert,Water,Ride|Gorilla:Ape,Big,Chest,King Kong|Parrot:Talk,Bird,Pirate,Repeat|Beaver:Dam,Teeth,Wood,Tail|Wolf:Howl,Moon,Pack,Dog|Stingray:Ocean,Flat,Tail,Barb|Mosquito:Bite,Blood,Itch,Summer");
TB("places","Lighthouse keeper:Lamp,Sea,Tower,Job|Venice:Italy,Canals,Boats,Water|London:England,Queen,Big Ben,Rain|South Africa:Mandela,Johannesburg,Continent,Lions|Nassau:Bahamas,Island,Capital,Beach|Airport:Plane,Fly,Bags,Security|Castle:King,Queen,Moat,Tower|Museum:Art,Old,Paintings,Tour|Elevator:Up,Down,Buttons,Stairs|Desert:Sand,Hot,Dry,Camel|Greece:Athens,Olympics,Gods,Yogurt|Croatia:Dubrovnik,Europe,Coast,Zagreb|Subway:Train,Underground,Sandwich,City|Jungle:Trees,Tarzan,Animals,Rain|Barbershop:Hair,Cut,Clippers,Chair|Drive-thru:Food,Car,Window,Order");
TB("holiday","New Year's Eve:Midnight,Ball,Countdown,January|Kwanzaa:Seven,Candles,December,Principles|Halloween:Candy,Costume,October,Trick|Mother's Day:Mom,May,Flowers,Card|Family reunion:Cousins,T-shirts,Food,Relatives|Juneteenth:June,Freedom,Texas,Holiday|Gift card:Money,Store,Present,Plastic|Mistletoe:Kiss,Christmas,Hang,Plant|Egg hunt:Easter,Find,Basket,Hide|Junkanoo:Parade,Bahamas,Drums,Costume|Snow globe:Shake,Glass,Tiny,Winter|Re-gift:Present,Again,Give,Wrap|Labor Day:September,Work,White,Monday|Valentine:Heart,Love,February,Card");
TB("sayings","Bless your heart:Southern,Nice,Mean,Sweet|On fleek:Eyebrows,Perfect,Good,Trend|No cap:Lie,Truth,Hat,For real|Main character:Movie,Star,You,Story|Side eye:Look,Judge,Glance,Shade|Glow up:Better,Change,Before,Pretty|Butterflies:Stomach,Nervous,Wings,Insect|Piece of cake:Easy,Slice,Simple,Birthday|Break a leg:Luck,Stage,Theater,Bone|Couch potato:Lazy,TV,Sit,Watch|Copycat:Same,Repeat,Imitate,Parrot|Third wheel:Couple,Date,Extra,Alone|Beauty sleep:Rest,Pretty,Night,Bed|Cold feet:Nervous,Wedding,Socks,Scared|Spill the tea:Gossip,Tell,Drink,Secret|Under the weather:Sick,Rain,Ill,Feel");
TB("tech","Autocorrect:Text,Phone,Spelling,Wrong|Password:Secret,Login,Forget,Type|Screenshot:Picture,Phone,Save,Screen|Drone:Fly,Camera,Remote,Propeller|Hashtag:Number,Pound,Post,Symbol|Low battery:Charge,Phone,Dead,Percent|Podcast:Listen,Talk,Episode,Show|Emoji:Face,Text,Smile,Yellow|Robot vacuum:Clean,Floor,Roomba,Automatic|Video call:Face,Zoom,Phone,Screen|Loading:Wait,Circle,Slow,Bar|Airplane mode:Phone,Fly,Off,Signal|Influencer:Followers,Famous,Post,Brand|Self-driving car:Tesla,Steering,Automatic,Road");
const tb=(id,name,say,place,set)=>L(id,name,say,place,set,{deck:id});
LV.taboo=[
  L("classic","The Front Stoop","The first deck. A little of everything.","bluff"),
  tb("space","Mission Control","Space words. Do not say space.","yard"),tb("food","Kitchen Talk","Every card makes you hungry.","market"),
  tb("music","Mic Check","Music words, and no humming.","beale"),tb("school","Pop Quiz","School words. Raise your hand anyway.","academy"),
  tb("animals","Wild Words","Animal words. No noises.","jungle"),tb("places","Give Me Directions","Places you've been, or should go.","harbor"),
  tb("holiday","Holiday Special","Every day is somebody's holiday.","snow"),tb("sayings","What Had Happened Was","Sayings and slang. The hard ones.","carnival"),
  tb("tech","Tech Support","Have you tried not saying it?","circuit"),
  L("speed","Forty Seconds","Same cards, less air.","storm",{turn:40}),
  L("strict","Zip It","Every slip costs two.","europa",{buzz:2}),
  L("long","Long-Winded","Ninety seconds a turn. Skips cost one.","cloud",{turn:90,skip:1})
];

/* ================= VIBE CHECK: scales ================= */
const WV=(tag,s)=>{D.wave[tag]=s.split("|").map(x=>x.split(":"))};
WV("food","Needs salt:Way too salty|Breakfast:Dessert|Eat with a fork:Eat with your hands|Better cold:Better hot|Plain:Fancy|Baby food:Grown-up food|Snack:Whole meal|Fine leftover:Awful leftover|Never on a pizza:Always on a pizza|Crunchy:Mushy");
WV("music","Slow jam:Party song|Whisper:Scream|Bad karaoke song:Perfect karaoke song|Sing it at a funeral:Sing it at a wedding|One instrument:A whole band|Nobody knows the words:Everybody knows the words|Morning music:Midnight music|Bad dance move:Great dance move");
WV("space","Close to Earth:Very far away|Good place to live:Terrible place to live|Friendly alien:Scary alien|Science fact:Science fiction|Heavy:Floats away|Bring it to space:Leave it on Earth|Boring planet:Party planet|Needs a helmet:Needs a hat");
WV("people","Follower:Leader|Early:Late|Bad babysitter:Great babysitter|Shy:Shows out|Bad liar:Great liar|Saves money:Spends it all|Bad teacher:Great teacher|Needs a nap:Never sleeps|Would survive a zombie movie last:Out in the first minute|Whole face shows it:Poker face");
WV("school","Easy A:Nobody passes|Recess:Detention|Never use it again:Use it every day|Learned at home:Learned at school|Bad excuse:Great excuse|Fun homework:Cruel homework|Class clown:Teacher's pet|Memorize it:Figure it out");
WV("home","Kitchen thing:Bedroom thing|Keep forever:Throw it out|Everybody has one:Nobody has one|Easy to lose:Impossible to lose|Bad roommate:Great roommate|Clean it daily:Clean it never|Cheap to fix:Buy a new one|Would save from a flood:Let it float");
WV("travel","Stay home:Pack a bag|Tourist trap:Hidden gem|Walk there:Fly there|One hour is enough:Stay a month|Too hot:Too cold|Bring grandma:Leave grandma|Bad souvenir:Great souvenir|City:Wilderness|Ancient:Built yesterday");
WV("hero","Villain:Hero|Weak power:Unstoppable power|Good sidekick:Bad sidekick|Funny costume:Cool costume|Works alone:Needs a team|Real animal:Made-up animal|Easy to beat:Final boss|Scares kids:Scares grown-ups");
WV("hot","Overhyped:Underhyped|Going out of style:Never out of style|Trend:Tradition|Everybody agrees:Family argument|Say it to their face:Take it to the grave|Not a big deal:The biggest deal|Petty:Reasonable|Normal to eat in public:Very wrong to eat in public|Bad advice:Great advice");
WV("time","Past:Future|Takes a second:Takes a year|Kids today:Back in my day|Happens every day:Once in a lifetime|Before breakfast:After midnight|Too soon:Too late|Lasts forever:Gone in a minute|Worth waking up for:Sleep through it");
const wv=(id,name,say,place,set)=>L(id,name,say,place,set,{deck:id});
LV.wave=[
  L("classic","First Wave","Every kind of scale, to warm up your antenna.","shrooms"),
  wv("food","Taste Buds","Every scale is about food.","market"),wv("music","Sound Waves","Feel it in your chest, then guess.","beale"),
  wv("space","Deep Frequency","The scales are out of this world. Sorry.","yard"),wv("people","Read the Room","It's about people. Maybe about you.","carnival"),
  wv("school","Class Average","School scales.","academy"),wv("home","House Vibes","Things around the house.","snow"),
  wv("travel","Wish You Were Here","Pack light, think hard.","harbor"),wv("hero","Origin Story","Heroes, villains and in between.","storm"),
  wv("hot","Hot Takes","Somebody is going to be mad.","volcano"),wv("time","Time Warp","Now, then and way later.","dunes"),
  L("loud","Say It Loud","The clue is spoken, not typed. No faces.","reef",{clue:"say"}),
  L("twice","Double Dip","Everybody's the Psychic twice.","crystal",{laps:2})
];
})();
