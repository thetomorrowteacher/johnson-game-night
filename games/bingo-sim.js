/* The rules of Holler! (id "bingo"), with no screens in them, so tools/bingo-check.js can play it by itself.
   A card is never sent anywhere: the TV and a phone both work it out from the room's seed, the round and the player.
     value    0 to 5*per-1. Its column is floor(value/per): B I N G O.
     cell     0 to 24, row by row. 12 is the free square in the middle.
     marks    25 bits, one for each cell a player has tapped. The free square is always on.
     order    which column stands where. Only the Junkanoo storm changes it. Patterns are about where things stand, so marks go through seen(). */
(function(){
"use strict";
const L="BINGO",FREE=12,ONE=1<<FREE,rng=seed=>{let a=seed>>>0||1;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};

/* ---------- patterns ---------- */
const draw=s=>{let m=0;s.replace(/\s/g,"").split("").forEach((c,i)=>{if(c==="#")m|=1<<i});return m};
const rows=[0,1,2,3,4].map(r=>31<<r*5),cols=[0,1,2,3,4].map(c=>1<<c|1<<c+5|1<<c+10|1<<c+15|1<<c+20),diag=[draw("#.... .#... ..#.. ...#. ....#"),draw("....# ...#. ..#.. .#... #....")];
const lines=rows.concat(cols,diag);
const two=[];lines.forEach((a,i)=>lines.slice(i+1).forEach(b=>two.push(a|b)));
/* alt: every way to have it. One is enough. */
const PAT={
  line:{name:"Any line",say:"Five in a row. Across, down or corner to corner.",alt:lines},
  corners:{name:"Four corners",say:"Just the corners.",alt:[draw("#...# ..... ..... ..... #...#")]},
  stamp:{name:"Postage stamp",say:"Four squares together in any corner.",alt:[draw("##... ##..."),draw("...## ...##"),draw("..... ..... ..... ##... ##..."),draw("..... ..... ..... ...## ...##")]},
  plus:{name:"The plus sign",say:"The middle row and the middle column.",alt:[draw("..#.. ..#.. ##### ..#.. ..#..")]},
  ex:{name:"The big X",say:"Both corner to corner lines.",alt:[draw("#...# .#.#. ..#.. .#.#. #...#")]},
  jay:{name:"J for Johnson",say:"One big letter J.",alt:[draw("..### ...#. ...#. #..#. .##..")]},
  tee:{name:"The hammer",say:"The top row, and the handle under it.",alt:[draw("##### ..#.. ..#.. ..#.. ..#..")]},
  ring:{name:"The ring",say:"All eight squares around the middle.",alt:[draw("..... .###. .#.#. .###. .....")]},
  gem:{name:"The diamond",say:"A diamond, point to point.",alt:[draw("..#.. .#.#. #...# .#.#. ..#..")]},
  two:{name:"Two lines",say:"Any two lines. They can cross.",alt:two},
  heart:{name:"The heart",say:"A quilt heart.",alt:[draw(".#.#. ##### .#.#. ..#..  .....")]},
  house:{name:"The house",say:"A roof, two walls and a door.",alt:[draw("..#.. .#.#. #...# #...# #.#.#")]},
  kite:{name:"The kite",say:"A kite with its tail.",alt:[draw("..### ..### ..### .#... #....")]},
  bow:{name:"The bow",say:"Tied in the middle.",alt:[draw("#...# ##.## #.#.# ##.## #...#")]}
};
const bits=m=>{let n=0;for(;m;m&=m-1)n++;return n};
const togo=(m,p)=>Math.min(...PAT[p].alt.map(a=>bits(a&~m)));
/* the way that is closest, for the picture on the phone */
const near=(m,p)=>PAT[p].alt.reduce((b,a)=>{const n=bits(a&~m);return n<b[0]?[n,a]:b},[99,0])[1];

/* ---------- what is on the balls ---------- */
const FOOD=[["🍗","A drumstick"],["🍖","Ribs, falling off the bone"],["🍔","A burger"],["🌭","A hot dog"],["🍤","Fried shrimp"],["🦀","A crab with an attitude"],["🐟","Fish fry"],["🥓","Bacon"],
  ["🌽","Corn on the cob"],["🍟","Fries"],["🥔","Potato salad. Who made it?"],["🥬","A mess of greens"],["🍚","Peas and rice"],["🧀","Baked mac and cheese"],["🥒","A cold pickle"],["🌶️","Hot sauce"],
  ["🍉","Watermelon"],["🍑","A peach"],["🍋","Lemonade"],["🍓","Strawberries"],["🍍","Pineapple"],["🥭","A mango"],["🥥","A coconut"],["🍌","Banana pudding"],
  ["🥧","Sweet potato pie"],["🍰","Pound cake"],["🍪","A cookie"],["🍦","Ice cream, already melting"],["🍩","A donut"],["🧁","A cupcake"],["🍫","Chocolate"],["🍿","Popcorn"],
  ["🔥","The grill"],["🎶","Somebody's playlist"],["🃏","The spades table"],["🪑","A folding chair"],["🎈","A balloon"],["🐜","Ants. At the cookout."],["😎","Unc's shades"],["🥤","A cold drink"]];
/* clue, answer. The column says what kind of answer it is: people, space, animals, places, numbers. */
const FACT=[["Kept a bus seat in Montgomery in 1955","Parks"],["Led people to freedom on the Underground Railroad","Tubman"],["The first Black president of the United States","Obama"],["The first Black woman in space","Jemison"],["The Queen of Soul","Aretha"],["Broke baseball's color line in 1947","Robinson"],["Said “I have a dream” in 1963","Dr. King"],["Wrote almanacs in the 1790s. Our ship has the name","Banneker"],
  ["The planet with the biggest rings","Saturn"],["The red planet","Mars"],["The biggest planet","Jupiter"],["The planet closest to the Sun","Mercury"],["The hottest planet","Venus"],["The planet tipped on its side","Uranus"],["The star closest to Earth","The Sun"],["It pulls on the tides the most","The Moon"],
  ["The tallest animal","Giraffe"],["The fastest runner on land","Cheetah"],["The biggest animal ever known","Blue whale"],["The only mammal that really flies","Bat"],["Eight arms and three hearts","Octopus"],["The insect that makes our honey","Bee"],["This bird can't fly, but it can swim","Penguin"],["The biggest animal on land","Elephant"],
  ["The biggest ocean","Pacific"],["The capital of The Bahamas","Nassau"],["The state Memphis is in","Tennessee"],["The biggest hot desert","Sahara"],["The highest mountain above the sea","Everest"],["The country with the pyramids of Giza","Egypt"],["The biggest continent","Asia"],["The city with the Eiffel Tower","Paris"],
  ["Keys on a full piano","88"],["Sides on a hexagon","6"],["Players on the floor for one basketball team","5"],["Degrees in a right angle","90"],["Bones in most grown-up bodies","206"],["Minutes in two hours","120"],["Hours in a whole week","168"],["The only even prime number","2"]];
/* what the caller calls each number, 1 to 75 */
const NICK="Just the one plate|Me and you|Three chances|Four on the couch|High five|Half a dozen eggs|Seven come eleven|Garden gate|Cloud nine|Perfect ten|Legs eleven|A whole dozen|Baker's dozen|Two weeks off|Quarter past|Sweet sixteen|Dancing queen|Grown on paper|One more year|Good as twenty-twenty|Blackjack|Two little ducks|Jump, man|All day long|Quarter in the couch|Marathon miles|Cubed it|Four whole weeks|Leap day|Dirty thirty|Trick or treat|Cold as ice|Spin the record|Ask for more|Halfway to seventy|Three dozen wings|Fever's coming|Thirty-great|Holding at thirty-nine|Life begins|Time for fun|The answer to everything|Down on your knees|Double fours|Turn the record over|Up to tricks|Four and seven|Four dozen rolls|Panning for gold|Half a hundred|Almost to the shore|Weeks in a year|Stuck in the tree|Clean the floor|Speed limit|Was she worth it? She was|Heinz got nothing on her|Make them wait|Brighton Beach|One whole minute|Baker's bun|Turn the screw|Tickle me|Red raw ribs|Old age pension|Clickety click|Made in heaven|Saving grace|Your place or Grandma's|Three score and ten|Bang on the drum|Six dozen|Queen bee|Candy store|Diamond anniversary".split("|");

/* ---------- the halls ---------- */
/* per: how many values each column has. pats: the pattern for round 1, 2, 3... quick: the ball clock times this. */
const HALLS=[
  {id:"ring",name:"The Ring Hall",say:"The real thing. Seventy-five balls and one loud family.",where:"Saturn's rings",per:15,pats:["line","corners","ex","jay","two"],tip:"Tap it, then holler."},
  {id:"cookout",name:"Cookout Bingo",say:"No numbers. Sahab calls food, you find the picture.",where:"The floating market",place:"market",per:8,kind:"food",pats:["line","stamp","plus","ring","two"],tip:"Find the picture on your card."},
  {id:"school",name:"Ring School",say:"The ball is a math problem. Your card has the answer.",where:"The Academy",place:"academy",per:15,kind:"sum",quick:1.35,pats:["line","corners","tee","ex","two"],tip:"Work it out, then find the answer in that column."},
  {id:"stars",name:"Know Your Stars",say:"The ball is a clue. Your card has the answer.",where:"The long library",place:"library",per:8,kind:"fact",quick:1.5,pats:["line","stamp","corners","plus","two"],tip:"B is people, I is space, N is animals, G is places, O is numbers."},
  {id:"storm",name:"Junkanoo Storm",say:"Every few balls the wind picks up two columns and swaps them.",where:"Nassau harbor",place:"harbor",per:15,mod:"wind",pats:["line","ex","tee","gem","two"],tip:"The numbers move, and your marks move with them."},
  {id:"dark",name:"Lights Out",say:"Every ball goes dark after three seconds, and nobody keeps the list for you.",where:"Under Europa's ice",place:"europa",per:15,mod:"dark",pats:["line","corners","plus","jay","two"],tip:"Look fast and listen."},
  {id:"twins",name:"Double Drop",say:"The cage is stuck. Two balls every time.",where:"The crystal caves",place:"crystal",per:15,mod:"twins",quick:1.4,pats:["line","ex","jay","ring","two"],tip:"Two balls. Check for both."},
  {id:"wild",name:"Wild Tails",say:"Every fourth ball is wild: every number with the same last digit.",where:"Carnival pier",place:"carnival",per:15,mod:"wild",quick:1.1,pats:["line","plus","ex","ring","two"],tip:"On a wild ball, look all over your card."},
  {id:"static",name:"The Static's Table",say:"The Static grabs a square off whoever is closest. Tap it again to take it back.",where:"Inside the circuit",place:"circuit",per:15,mod:"grab",pats:["line","corners","tee","ex","two"],tip:"If you're winning, watch your card."},
  {id:"quilt",name:"The Family Quilt",say:"Fewer numbers, bigger pictures. Fill in the quilt block.",where:"Above the clouds",place:"cloud",per:9,pats:["heart","house","kite","gem","bow"],tip:"The TV shows which squares make the picture."}
];
const HALL={};HALLS.forEach(h=>HALL[h.id]=h);

/* ---------- cards and balls ---------- */
const colOf=(h,v)=>Math.floor(v/h.per),letter=(h,v)=>L[colOf(h,v)];
function card(h,seed,round,pid){
  const r=rng(hash(seed+"|"+round+"|"+pid)),c=Array(25).fill(-1);
  for(let k=0;k<5;k++){const pool=Array.from({length:h.per},(_,i)=>i);for(let row=0;row<5;row++){const v=pool.splice(Math.floor(r()*pool.length),1)[0];if(row*5+k!==FREE)c[row*5+k]=k*h.per+v}}
  return c;
}
/* what a square says */
const label=(h,v)=>h.kind==="food"?FOOD[v][0]:h.kind==="fact"?FACT[v][1]:String(v+1);
/* what the ball says: big, small, and the answer to show once its turn is over */
function call(h,v,seed){
  if(h.kind==="food")return {big:FOOD[v][0],say:FOOD[v][1],ans:FOOD[v][0]};
  if(h.kind==="fact")return {big:FACT[v][0],say:"",ans:FACT[v][1],long:1};
  if(h.kind==="sum"){const n=v+1,r=rng(hash(seed+"|s|"+v)),f=[];for(let a=2;a<=12;a++)if(n%a===0&&n/a>1&&n/a<=12)f.push([a,n/a]);const k=r();
    if(f.length&&k<.45){const q=f[Math.floor(r()*f.length)];return {big:q[0]+" × "+q[1],say:"",ans:String(n)}}
    if(k<.72&&n>3){const a=1+Math.floor(r()*(n-1));return {big:a+" + "+(n-a),say:"",ans:String(n)}}
    const b=2+Math.floor(r()*18);return {big:n+b+" − "+b,say:"",ans:String(n)}}
  return {big:String(v+1),say:NICK[v],ans:String(v+1)};
}
const seen=(m,o)=>{if(!o||o==="01234")return m;let q=0;for(let r=0;r<5;r++)for(let p=0;p<5;p++)if(m>>r*5+ +o[p]&1)q|=1<<r*5+p;return q};
/* The next ball. Every ball is on somebody's card. The cage looks at a few and takes the one that helps the most cards, never a chosen player,
   so a round ends while it is still fun. The longer the round, the harder it looks. */
function next(h,cards,marks,pat,out,order,R){
  const on={};Object.keys(cards).forEach(p=>{const a=near(seen(marks[p],order),pat);
    cards[p].forEach((v,i)=>{if(v<0||out.has(v))return;const col=order?order.indexOf(String(i%5)):i%5,at=Math.floor(i/5)*5+col;on[v]=(on[v]||0)+.01+(a>>at&1)})});
  const look=(pat==="line"||pat==="corners"||pat==="stamp"?3:7)+out.size/3,l=Object.keys(on).map(Number);if(!l.length)return -1;let best=-1,b=-1;
  for(let i=0;i<look;i++){const v=l[Math.floor(R()*l.length)];if(on[v]>b){b=on[v];best=v}}
  return best;
}
/* two columns trade places. The middle one stays, because the free square lives there. */
function gust(o,R){const p=[0,1,3,4],a=p.splice(Math.floor(R()*4),1)[0],b=p[Math.floor(R()*3)],q=o.split("");[q[a],q[b]]=[q[b],q[a]];return q.join("")}
const API={L,FREE,ONE,PAT,HALLS,HALL,FOOD,FACT,NICK,rng,hash,bits,togo,near,colOf,letter,card,label,call,seen,next,gust};
if(typeof window!=="undefined")window.GN_BINGOSIM=API;if(typeof module!=="undefined")module.exports=API;
})();
