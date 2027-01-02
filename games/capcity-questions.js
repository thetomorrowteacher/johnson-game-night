/* The questions for Cap City (games/capcity.js). One a line:
     question | the right answer / a wrong one / another wrong one | why it's true
   All of them are true facts that sound made up, so a right answer is as hard to believe as a wrong one. The game shuffles the three answers.
   Keep an answer under 36 letters and the why under 150. tools/capcity-check.js reads every line and complains. */
window.GN_CAP={
packs:[
{id:"critter",name:"Critter Heights",say:"Everybody on this block has fur, feathers or an attitude.",q:`
What shape is a wombat's poop? | Cubes / Stars / Little rings | Wombats stack it up to mark their spot, and cubes don't roll away.
What do you call a group of flamingos? | A flamboyance / A blush / A parade | Flamingos in a group are really called a flamboyance.
How many hearts does an octopus have? | Three / One / Nine | Two push blood through the gills, and one takes care of everything else.
What is a baby porcupine called? | A porcupette / A quillet / A prickle | And it's born with soft quills that get hard within days.
What color is a polar bear's skin, under the fur? | Black / Pink / White | The fur only looks white. Every hair is see-through, and the skin is black.
What does a butterfly taste with? | Its feet / Its wings / Its belly | It stands on a leaf to find out if the leaf is good to eat.
Whose fingerprints look a lot like a person's? | A koala's / A raccoon's / A sloth's | Koala prints look so close to ours that even experts have to look twice.
What do you call a group of owls? | A parliament / A midnight / A committee | A group of owls is a parliament. A committee is vultures.
What shape is the black part of a goat's eye? | A rectangle / A triangle / A star | It lets a goat see almost all the way around without turning its head.
About how long is a giraffe's tongue? | A foot and a half / Six inches / Four feet | Long enough for a giraffe to clean its own ears.`},
{id:"gravy",name:"Gravy Row",say:"Every building smells like somebody's kitchen.",q:`
Which one is a real berry, if you ask a plant scientist? | A banana / A strawberry / A raspberry | To a scientist a berry grows from one flower part with the seeds inside. Strawberries don't count.
What color were some of the first carrots farmers grew? | Purple / Blue / Bright pink | Early farmed carrots were purple and yellow. Orange ones came hundreds of years later.
Where does saffron, the priciest spice, come from? | Inside a flower / Under a tree's bark / A kind of seaweed | It's three tiny threads in a crocus flower, and people pick them by hand.
What family does a peanut belong to? | Beans and peas / Walnuts / Potatoes | Peanuts grow under the ground in pods. They're not nuts at all.
The red food coloring called carmine is made from what? | Bugs / Beets / Red clay | It comes from tiny insects that live on cactus. It's in some candy and yogurt.
Why does an apple float? | It's about a quarter air / Its skin is waxy / Its seeds are hollow | That's why bobbing for apples works. About 25 percent of an apple is air.
The Aztecs used cacao beans, what chocolate is made from, as what? | Money / Dice / Buttons | You could buy food at the market with them. Some people even made fake ones.
Jollof rice is named after what? | A people in West Africa / A king's cook / A kind of pot | The Jolof, or Wolof, people of Senegal. The name traveled with the rice.
Which country came up with Hawaiian pizza? | Canada / Italy / The United States | A cook in Ontario put canned pineapple on a pizza in 1962.
What makes popcorn pop? | Water turning to steam / Oil getting in / The sugar melting | There's a drop of water in every kernel. It gets hot, and boom.`},
{id:"rocket",name:"Rocket Row",say:"The elevators here don't stop at the roof.",q:`
On which planet is a day longer than a year? | Venus / Mars / Neptune | Venus turns so slowly that it goes around the Sun before it's done turning once.
What do astronauts say their suits smell like after a spacewalk? | Burnt steak and hot metal / Fresh rain / Bubble gum | Lots of them say it, and nobody is completely sure why.
Why do footprints on the Moon last so long? | There's no wind or rain / The ground is frozen mud / The dust is sticky | The ones from 1969 should still be there.
How long does sunlight take to get to Earth? | About 8 minutes / About one second / About a day | So you always see the Sun the way it was eight minutes ago.
Which planet rolls around the Sun on its side? | Uranus / Saturn / Mercury | Something huge may have knocked it over a very long time ago.
Who was the first Black woman in space? | Mae Jemison / Bessie Coleman / Katherine Johnson | She flew on the space shuttle Endeavour in 1992.
What color is a sunset on Mars? | Blue / Green / Purple | The fine dust in the air there lets the blue light through around the Sun.
What do astronauts eat instead of bread? | Tortillas / Crackers / Rice cakes | Bread makes crumbs, and crumbs float into everything.
Which planet is so light it could float in water? | Saturn / Jupiter / Mars | You'd need a really big bathtub. Saturn is mostly gas.
Where is the tallest volcano we know of in the solar system? | On Mars / On Venus / In Hawaii | Olympus Mons is about two and a half times as tall as Mount Everest.`},
{id:"funny",name:"Funny Bone Flats",say:"You've lived in this neighborhood your whole life.",q:`
Where is the smallest bone in your body? | In your ear / In your little toe / In your nose | It's called the stapes, and it's smaller than a grain of rice.
Who has the most bones? | A newborn baby / A grown-up / They have the same | Babies have close to 300. Some grow together, and a grown-up ends up with 206.
Which part of you gets its oxygen straight from the air? | The clear front of your eye / Your earlobes / Your fingertips | It has no blood in it, or you couldn't see through it.
What gives you goosebumps? | Tiny muscles pulling your hairs / Blood rushing in / Air under your skin | It would make you look bigger and keep you warm, if you had fur.
About how many times does your heart beat in a day? | 100,000 / 10,000 / 1 million | That's around 70 beats a minute, all day and all night.
About how long is a grown-up's small intestine? | 20 feet / 5 feet / 60 feet | It's folded up in there like a garden hose.
What is that growling in your stomach? | Air and juice moving around / Your stomach shrinking / Acid boiling | Your muscles are sweeping up. It's only louder when nothing is in the way.
What do identical twins NOT share? | Fingerprints / Blood type / The same birthday month | Fingerprints get their lines before birth, and no two people's turn out the same.
When are you the tallest? | In the morning / Right after lunch / Just before bed | Your back gets squeezed a little all day, and stretches out again while you sleep.
What is your funny bone? | A nerve / A bone / A muscle | It's a nerve that runs right past your elbow. That's why it buzzes.`},
{id:"conch",name:"Conch Harbor",say:"Salt air, wet socks and tall stories off the boat.",q:`
In a seahorse family, who carries the babies? | The dad / The mom / The oldest sister | The mom puts the eggs in a pouch on his belly, and he does the rest.
What do sea otters wrap up in so they don't drift off asleep? | Seaweed / Another otter's tail / Fishing net | They roll up in kelp like a blanket that's tied to the sea floor.
Which animal can grow a pink pearl? | The queen conch / The clownfish / The spiny lobster | Only about one conch in ten thousand has one, so they're very rare.
How is every clownfish born? | As a boy / As a girl / Without stripes | Later on, the boss of the group turns into a girl.
Where are a lobster's teeth? | In its stomach / In its claws / In its tail | It chews its food after swallowing it.
Where is the deepest spot in the ocean? | The Mariana Trench / Dean's Blue Hole / The Bermuda Triangle | It's almost seven miles down. Mount Everest would fit in it with room to spare.
What does a jellyfish not have? | A brain / A mouth / A way to sting | No brain, no heart, no bones. It's been doing fine for 500 million years.
How does a starfish eat a clam? | It pushes its stomach out / It drills with one arm / It hits it with a rock | The stomach comes out of its mouth, eats, and goes back in.
Sharks have been around longer than what? | Trees / The Moon / Seawater | Sharks go back more than 400 million years. The first real trees came after.
What color is an octopus's blood? | Blue / Green / Yellow | It has copper in it where ours has iron.`},
{id:"bass",name:"Bassline Avenue",say:"The sidewalk's got a beat, and the rent is due in rhythm.",q:`
The banjo goes back to instruments from where? | West Africa / Ireland / Spain | Enslaved people made the first ones here, from gourds, out of what they remembered.
Hip hop's birthday is a party in 1973. What was it for? | Back-to-school clothes / A wedding / A new record store | Cindy Campbell threw it in the Bronx, and her brother, DJ Kool Herc, played.
What is stretched over a Bahamian goombay drum? | Goatskin / Sailcloth / Sharkskin | Players warm it by a fire, so the skin gets tight and the drum gets bright.
What were some of the oldest flutes we've found made of? | Bone / Gold / Bamboo | Bird bone and mammoth ivory, about 40,000 years ago.
Stax Records in Memphis started out in an old what? | Movie theater / Church / Bus station | The floor sloped like a theater's, and it gave the records their sound.
How do you play a theremin? | Without touching it / By blowing in it / With your feet | You move your hands in the air near it. It makes that spooky movie sound.
What did B.B. King call his guitar? | Lucille / Georgia / Miss Beale | He ran into a burning building to save it, then named it after the woman two men were fighting over.
About how many strings does a grand piano have? | 230 / 88 / 1,000 | There are 88 keys, but most of them hit three strings at once.
Sister Rosetta Tharpe helped start rock and roll. What did she play? | Electric guitar / Drums / Saxophone | She was playing it loud in the 1930s and 40s, years before Elvis.
How many strings does a violin have? | Four / Six / Eight | Only four, and a bow usually made with horsehair.`},
{id:"buzzer",name:"Buzzer Beater Park",say:"Everybody here used to be really good. Ask them.",q:`
What were the first basketball hoops? | Peach baskets / Barrel rings / Fishing nets | The bottoms were still in, so somebody had to get the ball out after every score.
What is an Olympic gold medal mostly made of? | Silver / Gold / Brass | It only has about six grams of gold on the outside.
Which sport has been played on the Moon? | Golf / Baseball / Tennis | Alan Shepard hit two golf balls up there in 1971.
Which of these used to be in the Olympics? | Tug of war / Hide and seek / Arm wrestling | Teams pulled for medals from 1900 to 1920.
Why does a golf ball have dimples? | They make it fly farther / They make it easy to find / They keep it dry | A smooth one only goes about half as far.
Wilma Rudolph won three golds for running in 1960. What did she wear as a kid? | A leg brace / An eye patch / Hearing aids | Doctors said she might not walk. She became the fastest woman in the world.
In tennis, what does "love" mean? | Zero / A tie / One more point | Forty-love means the other player has nothing.
The Bahamas won Olympic relay gold in 2000. What is that team called? | The Golden Girls / The Conch Flyers / The Island Jets | They won the women's 4x100 in Sydney, and the whole country went wild.
How long is a marathon? | 26.2 miles / 20 miles / 31.4 miles | The extra bit came from the 1908 Olympics in London, which started by a castle.
What were early hockey pucks sometimes made of? | Frozen cow poop / Coal wrapped in leather / Old shoe heels | Kids used what they had. It slid just fine, as long as it stayed frozen.`},
{id:"patent",name:"Patent Plaza",say:"Somebody on every floor just had an idea.",q:`
What did Garrett Morgan patent in 1923? | A three-way traffic signal / An elevator brake / A bicycle bell | He added a stop for everybody in between, so people could cross.
Lonnie Johnson worked for NASA. Which toy did he invent? | The Super Soaker / The Frisbee / The yo-yo | He was testing a new kind of pump, and it shot water across the bathroom.
What was bubble wrap first made to be? | Wallpaper / A raincoat / A pool cover | Two men stuck shower curtains together in 1957. Nobody wanted it on a wall.
What was Play-Doh sold as first? | Wallpaper cleaner / Bread dough / Window putty | It took coal dust off the walls. Then a teacher gave it to her class.
The glue on sticky notes started out as what? | A glue that was too weak / Chewing gum / Tree sap | The inventor wanted a super strong glue and got the opposite.
How did Madam C.J. Walker make her fortune? | Hair care / Pies / Shoes | She started with almost nothing and became one of the richest Black women in America.
What gave somebody the idea for the microwave oven? | A candy bar melted / Milk boiled over / A light bulb popped | Percy Spencer stood near a radar machine, and the candy in his pocket went soft.
Marie Van Brittan Brown was a nurse in Queens. What did she invent? | A home security camera / A baby bottle / A dishwasher | She wanted to see who was at the door. Her patent came through in 1969.
Velcro was copied from what? | Burrs on a dog / A cat's tongue / A spider web | An engineer came back from a walk and looked at the burrs under a microscope.
What was the Slinky going to be before it was a toy? | A spring for ships / A hair curler / A phone cord | An engineer knocked one off a shelf, and it walked down by itself.`},
{id:"passport",name:"Passport Square",say:"Every window looks out on a different country.",q:`
What swims out to meet the boats in the Exumas, in the Bahamas? | Pigs / Goats / Monkeys | They live on Big Major Cay, and they know who has snacks.
About how many islands do the Bahamas have? | 700 / 70 / 7,000 | And more than 2,000 little cays. People live on about 30 of the islands.
What is the biggest desert on Earth? | Antarctica / The Sahara / The Gobi | A desert is a place where almost no rain or snow falls. It can be freezing.
Which country has more pyramids than Egypt? | Sudan / Mexico / Peru | The kings and queens of Kush built more than 200 of them.
What is Scotland's national animal? | The unicorn / The sheep / The dragon | It's been on the royal coat of arms for hundreds of years.
Which country has the most time zones? | France / Russia / The United States | It still has islands and lands all over the world, so it has 12.
Which city sits on two continents? | Istanbul / Cairo / Athens | You can take a ferry from Europe to Asia for lunch.
How many official languages does South Africa have? | 12 / 1 / 4 | Sign language became number twelve in 2023.
Who walks a red carpet to a hotel fountain in Memphis every day? | Ducks / Penguins / Poodles | The Peabody ducks live on the roof and come down in the elevator.
Which country has the most people in Africa? | Nigeria / Egypt / South Africa | More than 200 million, and Lagos is one of the biggest cities in the world.`},
{id:"wayback",name:"Way Back Way",say:"The oldest street in town. Nobody agrees what happened here.",q:`
Cleopatra lived closer in time to what? | The Moon landing / Building the Great Pyramid / The first cave paintings | The pyramid was already about 2,500 years old when she was queen.
What did King Mansa Musa of Mali have more of than almost anybody? | Gold / Ships / Elephants | He gave away so much on a trip through Cairo that gold lost its value there.
What did real Viking helmets not have? | Horns / Iron / A nose guard | The horns came from costumes in an opera, about 900 years later.
What did the Romans wash clothes with? | Old pee / Lemon soda / Sea sand | It has ammonia in it, and that gets stains out. They even put a tax on it.
Woolly mammoths were still alive when what happened? | Egypt built the pyramids / Rome fell / Columbus sailed | The last ones lived on an island near Siberia until about 4,000 years ago.
Which one is the oldest? | Oxford University / The Aztec Empire / Machu Picchu | People were teaching at Oxford by 1096. The Aztecs built their capital in 1325.
An old Greek writer said Egyptians shaved what when their cat died? | Their eyebrows / Their heads / Their arms | Herodotus wrote it down. The whole house did it, to show they were sad.
Where did Bessie Coleman learn to fly? | France / Canada / Mexico | No flight school in America would teach a Black woman, so she learned French and went.
Matthew Henson helped lead a famous trip in 1909. Where were they headed? | The North Pole / The South Pole / Mount Everest | He spoke the language, drove the dogs and built the sleds. People still argue about how close they got.
How did a "knocker-up" wake people before alarm clocks? | Tapping windows with a pole / Ringing a cowbell / Walking a rooster around | It was a real job in England. Some of them used a pea shooter.`}
],
/* how a story can start. On the phone of the person in the chair, the same ones whether the answer is right or wrong */
starts:["I learned this on a school trip, when…","My grandmother used to say…","I saw a whole video about it, and…","I lost a bet about this once, so…","There was a sign about it at the zoo…","My teacher told us, and nobody believed it…","I looked it up at two in the morning, because…","It was on the back of a cereal box…","I know somebody who works with that, and…","We had it on a quiz once…","I read it in a waiting room…","My cousin argued with me about this for a week…"],
/* what a computer player says from the chair. Nothing in a line says if the answer is right */
lines:["My auntie told me that at the cookout. Auntie does not miss.","I saw a whole video about it. I watched it twice.","We had that on a quiz in fifth grade. I was the only one who got it.","I lost ten dollars on that one. I'm never forgetting it.","There's a sign about it at the museum, right by the bathrooms.","I know it, because I said the other one once and got laughed at.","My neighbor does that for a living. They talk about it all day.","It was on a cereal box. I read the whole box.","I looked it up at two in the morning. Don't ask me why.","My teacher said it, and the whole class went “no way.”","I read it in a magazine at the barbershop.","I've known that since I was six. I had the book.","My cousin and I argued about it for a week. I won.","Think about it. It can't be either of the other two.","I heard it on the radio, and I had to pull over.","I did a whole report on this. I even made the poster."]
};
