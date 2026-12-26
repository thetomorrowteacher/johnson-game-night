/* Rent's Due, the boards: twelve worlds, each with its own streets, its own look and one house rule. No rules live here (see rent-sim.js).
   Every board is a ring of 28 spaces, 9 across and 7 deep. A deed is a number from 0 to 20: 0 to 17 are six neighborhoods of three,
   18 to 20 are the ship's docks. LAY says which space each deed starts on.
     {id, name, say, where, tone, rule, hood:[6 neighborhood names], lots:[18 names], docks:[3], sky, ground, glow, build}
   build picks the shape of the buildings: town, tower, dome, tent, stone. */
window.GN_RENT=(function(){
"use strict";
const G=["teal","pink","orange","red","gold","blue"];
/* a color and a shape for each neighborhood, so nobody has to tell them apart by color alone */
const COLOR=["#19b5a5","#f06aa8","#ff8c2e","#e23b3b","#f2c12e","#4a7dff"],MARK=["●","▲","■","◆","★","⬢"];
const PRICE=[100,140,180,220,260,320],RENT=[14,20,28,36,46,62],BUILD=[50,70,90,110,130,160],DOCK=150,DOCKRENT=[40,90,170];
/* what a place is worth in rent: nothing built, then four floors */
const UP=[1,4,8,13,18],FLOOR=["Empty lot","Food truck","Corner shop","High-rise","Landmark"];
/* c: corner, k: a card, else a deed */
const LAY=["porch",0,1,"card",2,18,3,4,"sit",5,6,"card",7,8,"cookout",9,10,19,11,"card",12,13,"mama",14,20,15,16,17];
const hood=d=>d<18?Math.floor(d/3):-1,mates=d=>d<18?[0,1,2].map(i=>hood(d)*3+i):[18,19,20];
const price=d=>d<18?PRICE[hood(d)]+(d%3===2?20:0):DOCK;
const CORNER={porch:{name:"The Porch",say:"Pass by, get paid"},sit:{name:"Sit Down Somewhere",say:"Just visiting"},cookout:{name:"The Cookout",say:"Whoever lands here takes the plate money"},mama:{name:"Big Mama Called You",say:"All three names"}};

const B=[
{id:"loop",name:"The Long Loop",say:"The ring road around the ship. Buy the block before somebody else does.",where:["The Banneker","The ring deck"],tone:"night",sky:["#1a1140","#5b2a86"],ground:"#2b2350",glow:"#ffcf4a",build:"town",
 rule:{id:"",name:"The house rules",say:"Nothing extra. Learn the road."},
 hood:["Engine Row","The Garden Deck","Galley Street","Boiler Heights","Observatory Hill","Captain's Walk"],
 lots:["Spare Parts Alley","Sock Drawer Lane","Warp Coil Court","Tomato Terrace","Fern Gully Way","Bumblebee Bend","Hot Sauce Row","Second Plate Place","Cornbread Corner","Steam Street","Rattlepipe Road","The Loud Room","Comet Watch","Star Porch","Telescope Top","Navigator's Nook","Compass Court","The Captain's Chair"],docks:["Dock One","Dock Two","Dock Three"]},
{id:"memphis",name:"Neo Memphis",say:"It's 2147 and the river's got opinions about real estate.",where:["Neo Memphis","2147"],tone:"danger",sky:["#0b1a3a","#c2456b"],ground:"#1a2036",glow:"#ff5fa2",build:"tower",
 rule:{id:"flood",name:"High water",say:"Every round the river takes one neighborhood. No rent there till it goes down."},
 hood:["Riverside","Orange Mound","Whitehaven","Cooper-Young","Midtown","Beale"],
 lots:["Mud Island Loop","The Levee","Tugboat Landing","Carnes Avenue","Park Avenue","Marching Band Way","Hovertrain Yard","Elvis Presley Boulevard","Skyway Seven","Trolley Turn","The Gazebo","Mural Mile","Overton Bend","Crosstown Tower","Record Row","Hot Wing Plaza","Blue Note Bridge","Beale Street Sky"],docks:["The Pyramid Pad","South Main Pad","Airport Pad"]},
{id:"nassau",name:"Neo Nassau",say:"Junkanoo's coming down Bay Street, and everybody's getting paid.",where:["Neo Nassau","Before sunrise"],tone:"day",sky:["#ff9a5a","#29b6d8"],ground:"#0c5f73",glow:"#ffe04a",build:"town",
 rule:{id:"parade",name:"Junkanoo money",say:"When anybody passes the Porch, everybody gets $40."},
 hood:["Fish Fry","Over-the-Hill","Cable Beach","The Market","Paradise Island","Bay Street"],
 lots:["Conch Stand","Sky Juice Shack","Fire Engine Diner","Grant's Town","Bain Town","Cowbell Corner","Sea Grape Way","Goombay Point","The Big Wave","Straw Market","Guava Duff Lane","Johnny Cake Row","Lighthouse View","Dolphin Deck","The Long Bridge","Goatskin Drum Hall","Parliament Pink","Rawson Square"],docks:["Mailboat Dock","Potter's Cay","Prince George Wharf"]},
{id:"moon",name:"Low Gravity Heights",say:"Moon real estate. It's quiet, it's dusty, and the bounce is ridiculous.",where:["The Moon","Lights on, engines off"],tone:"night",sky:["#05060f","#2c3a66"],ground:"#5a6078",glow:"#8ff4ff",build:"dome",
 rule:{id:"bounce",name:"Low gravity",say:"Shortcuts never run out. After any roll, go with one die if you want."},
 hood:["The Dust Bowl","Crater Lake Shore","The Far Side","Tranquility","Earthrise Hill","The Peak"],
 lots:["Gray Road","Grayer Road","Bootprint Lane","No Swimming Cove","Dry Dock","Shiny Rock Shore","Quiet Street","Quieter Street","Who Said That Way","First Step Plaza","Flagpole Park","Eagle Landing","Blue Marble View","Window Seat Row","Homesick Hill","Sunrise Forever","Thin Air Terrace","Top of the Moon"],docks:["Lander Pad A","Lander Pad B","Space Elevator"]},
{id:"express",name:"Old World Express",say:"Every city on this line has a castle, a cake and a landlord.",where:["The night train","Somewhere after dinner"],tone:"dusk",sky:["#2a1836","#d98a4a"],ground:"#3a2a30",glow:"#ffd08a",build:"stone",
 rule:{id:"ride",name:"All aboard",say:"Land on a station and you can ride free to the next one."},
 hood:["Prague","Budapest","Vienna","Venice","Rome","Paris"],
 lots:["Old Clock Square","Charles Bridge","Castle Lane","Thermal Bath Row","Chain Bridge","Fisherman's Bastion","Cake Street","Waltz Hall","The Ringstrasse","Gondola Garage","Rialto","Wet Sock Square","Gelato Corner","Trevi","The Colosseum","Montmartre","Croissant Quai","The Tower"],docks:["East Station","Middle Station","West Station"]},
{id:"market",name:"Monsoon Market",say:"Nothing here has a price tag. If you want it, holler.",where:["The night market","Right after the rain"],tone:"night",sky:["#10203a","#1fa38a"],ground:"#16343a",glow:"#ff8a3d",build:"tent",
 rule:{id:"bidall",name:"Everything's an auction",say:"No set prices. Every open place goes to the highest secret bid."},
 hood:["Chiang Mai","Hanoi","Siem Reap","Kuala Lumpur","Singapore","Hong Kong"],
 lots:["Lantern Lane","Umbrella Row","Mango Rice Corner","Train Street","Egg Coffee Alley","Old Quarter","Tuk-Tuk Turn","Lotus Pond","Stone Face Gate","Durian Dare","Satay Street","Twin Tower Walk","Hawker Hall","Garden Domes","Merlion Steps","Neon Noodle","Star Ferry Row","Peak Tram Top"],docks:["Longtail Pier","River Taxi","Cable Car"]},
{id:"savanna",name:"The Big Savanna",say:"You can own the land. The elephants didn't get that memo.",where:["The crater rim","First light"],tone:"dusk",sky:["#ff8a3d","#ffd98a"],ground:"#a8763a",glow:"#fff0b0",build:"tent",
 rule:{id:"herd",name:"The herd",say:"Every round the herd camps in one neighborhood. Crowds come, and rent there is tripled."},
 hood:["Hippo Pool","Acacia Flats","Termite Towers","Stone Town","Crater Floor","Lion Rock"],
 lots:["Mud Spa","Snort Street","Do Not Pet Lane","Giraffe Lunch Spot","Weaver Bird Way","Thorn Tree Turn","Ant Condos","Mound View","Dung Beetle Drive","Carved Door Row","Spice Alley","Dhow Harbor","Flamingo Lake","Rhino Crossing","Salt Lick Square","Nap Ledge","Mane Street","Top of the Rock"],docks:["Bush Airstrip","Balloon Field","Jeep Stop"]},
{id:"desert",name:"Desert Gold",say:"Tall towers, tall prices. Bring your good shoes and your checkbook.",where:["The Gulf","Golden hour"],tone:"day",sky:["#ffb45a","#7ec8e3"],ground:"#d8a860",glow:"#fff3c0",build:"tower",
 rule:{id:"rich",name:"High stakes",say:"Rent is up by half, and passing the Porch pays $300."},
 hood:["The Dunes","Old Souk","Muttrah","The Marina","The Palm","Downtown Up"],
 lots:["Camel Parking","Sandbox Street","Shade Tree, One","Spice Counter","Gold Counter","The Haggle","Fish Market Bend","Corniche Walk","Fort Steps","Yacht You Can't Afford","Glass Tower Two","Brunch Pier","Frond One","Frond Nine","The Big Aquarium","Fountain Show","Cloud Lobby","Floor 163"],docks:["Metro Gold","Abra Boat","Helipad"]},
{id:"dragon",name:"Dragon Pass",say:"Beautiful views, stone houses, one dragon. He's lived here longer than you.",where:["The high mountains","Snow coming"],tone:"dusk",sky:["#24324f","#9fb8d8"],ground:"#4b5a50",glow:"#ff7a3a",build:"stone",
 rule:{id:"dragon",name:"The dragon",say:"He moves every round and stomps one floor off where he lands. Land beside him and pay a $60 toll."},
 hood:["The Valley","Grape Hills","Old Bridges","Monastery Road","Watchtower","The Peaks"],
 lots:["Sheep Traffic","Muddy Boot Lane","Dumpling House","Clay Jar Row","Vineyard Steps","Toast Forever Hall","Stone Arch","Trout Stream","Rope Bridge, Good Luck","Candle Path","Bell Corner","Quiet Please","First Tower","Second Tower","Lookout","Snowline","Eagle Shelf","Dragon's Doorstep"],docks:["Cable Car Low","Cable Car Mid","Cable Car High"]},
{id:"harlem",name:"Harlem, 1927",say:"Rent's due Saturday. So Saturday, we dance.",where:["Harlem","1927, a Saturday"],tone:"danger",sky:["#1a0f22","#7a2f3a"],ground:"#2f2024",glow:"#ffb84a",build:"town",
 rule:{id:"party",name:"Rent party",say:"Can't pay? Once a game, throw a rent party, and everybody chips in $60."},
 hood:["Lenox Avenue","125th Street","135th Street","Seventh Avenue","Strivers' Row","Sugar Hill"],
 lots:["Fish Sandwich Stand","The Barber Pole","Smalls Paradise","Hat Shop","The Lafayette","Streetcar Stop","The Library","Poets' Corner","Newspaper Office","The Boulevard","The Savoy","Stride Piano Upstairs","Brownstone One","Brownstone Two","The Back Alley, Fancy","Bluff View","The Good Parlor","The Penthouse"],docks:["The A Side Station","The B Side Station","The Ferry"]},
{id:"glitch",name:"The Glitch Grid",say:"The Static touched the map. Hold on to your street. It might leave.",where:["The Glitch Grid","No such time"],tone:"glitch",sky:["#02140f","#0a5a44"],ground:"#062a22",glow:"#49ffb0",build:"tower",
 rule:{id:"swap",name:"The map moves",say:"Every round, two places trade spots. Your deed goes with your street."},
 hood:["Null Island","Loading Lane","Pixel Park","Cache Heights","Firewall Row","Root Street"],
 lots:["404 Not Found Way","Undefined Ave","Missing Street","Please Wait Place","Ninety-Nine Percent","Spinning Wheel Way","Eight Bit Court","Jaggy Hill","Low Res Lane","Cookie Corner","Clear It Court","Refresh Road","Blocked Street","Password Place","Try Again Terrace","Admin Alley","Sudo Street","The Big Switch"],docks:["Port 80","Port 443","Port Unknown"]},
{id:"partners",name:"Partners",say:"Two to a wallet. Pick somebody you trust with money.",where:["The Long Loop","Couples' night"],tone:"day",sky:["#3a1a5a","#f06a8a"],ground:"#3a2350",glow:"#ffd1e6",build:"town",min:4,
 rule:{id:"team",name:"One wallet",say:"You play in pairs. Same money, same streets, take turns rolling."},
 hood:["Cousin Corner","Auntie Avenue","Uncle's Block","Play Cousin Place","Reunion Row","Family Name Hill"],
 lots:["Matching Shirts Way","Kid Table Court","Who's That Baby Lane","Pound Cake Place","Pinched Cheek Pass","Good Church Shoes","Grill Side","Lawn Chair Row","One More Story Street","Not Really Related Rd","Same School Square","Been Knew Him Boulevard","Potato Salad Plaza","Name Tag Terrace","Electric Slide Drive","Photo Wall","Good China Close","The Big House"],docks:["Road Trip Stop","Rest Stop","We're Lost Stop"]}
];
/* the first two boards are the easy ones to learn on; the rest come up in any order */
const BY={};B.forEach(b=>BY[b.id]=b);

/* ---------- What Had Happened Was... ----------
   cash: from the bank (minus: into the cookout pot), each: from (or to) every other player, go: a corner, dock: the next dock, step: walk this far,
   cut: shortcuts, fix: per floor you own, floor: one free floor, quiet: the Static takes one of your places offline for a round, last: whoever has the least gets it */
const CARDS=[
["Your cousin finally paid you back. All of it. You sat down.",{cash:120}],["You found a twenty in your winter coat. Then nine more.",{cash:200}],["Your potato salad won. Nobody asked who made it.",{cash:80}],
["You said \"I got it\" at the restaurant. There were eleven people.",{cash:-120}],["Somebody left the porch light on. For a year.",{cash:-70}],["Your phone fell in the gumbo.",{cash:-100}],
["It's your birthday. It's not, but nobody checked.",{each:30}],["You lost the bet about who sings that song.",{each:-25}],["You ran the spades table all night.",{each:40}],
["Somebody saved you a plate. Go get it.",{go:"cookout"}],["You forgot your keys. Go back to the Porch.",{go:"porch"}],["Big Mama called all three of your names.",{go:"mama"}],
["A bus came right on time. You'll tell people about it.",{dock:1}],["You knew a back way.",{cut:1}],["Uncle knows a shortcut. It's not shorter, but it's pretty.",{cut:2}],
["The wind caught your church hat. Go get it.",{step:3}],["You walked past somebody who talks too long. Back up.",{step:-3}],
["Every roof you own needs a little something.",{fix:-25}],["The neighbors chipped in on a new sign. One place moves up a floor.",{floor:1}],["Your nephew \"does construction.\" It came out great.",{floor:1}],
["The Static got into the wires. One of your places goes quiet.",{quiet:1}],["The Static sent everybody the wrong bill. Yours was the biggest.",{cash:-90}],
["Whoever has the least money: this one's for you. We look out for each other.",{last:150}],["You returned the shopping cart. The universe saw it.",{cash:100}]
];
/* ---------- City News, at the top of a round ---------- */
const NEWS=[
["hot","Block party on %! Rent there is doubled this round."],["sale","Everything open is a quarter off this round. Go get it."],["docks","The ship's docking all day. Docks charge double."],
["build","The builders owe somebody a favor. Building is half price this round."],["check","Checks came in the mail. Everybody gets $60."],["quiet","The Static's sitting on %. No rent there this round."],
["cut","Somebody opened the alley gates. Everybody gets a shortcut."],["pot","The cookout's collecting early. $100 goes on the plate."]
];
return {G,COLOR,MARK,PRICE,RENT,BUILD,DOCK,DOCKRENT,UP,FLOOR,LAY,CORNER,B,BY,CARDS,NEWS,hood,mates,price};
})();
