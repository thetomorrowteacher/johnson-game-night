/* The floors of The Smallest Heist (games/heist.js). Every room is made fresh from a seed and checked before anybody walks in it, so there is always a
   way through: to the key, through the door and out, past the guards, without stepping in anything sticky.
     GN_HEIST.places        the ten places, with what everything is called there and the trick
     GN_HEIST.room(seed, k, place)   one room: {w,h,walls,door,keys,exit,start,traps,crumbs,guards:[{path}]}. Cells are numbers, y*w+x. */
window.GN_HEIST=(function(){
"use strict";
const W=9,H=6,N=W*H;
const places=[
  {id:"kitchen",name:"The Kitchen Floor",say:"The last biscuit is on the counter. The roach patrol is on the floor.",prize:"the last biscuit",guard:"Roach patrol",ge:"🪳",trap:"Syrup",te:"🍯",key:"Fridge magnet",crumb:"Crumbs",giant:"Somebody's coming for a glass of water",twist:""},
  {id:"desk",name:"The Homework Desk",say:"Pencils like tree trunks. The wind-up toys never get tired.",prize:"the answer sheet",guard:"Wind-up toy",ge:"🤖",trap:"Wet glue",te:"💧",key:"Paper clip",crumb:"Eraser bits",giant:"The bell's about to ring",twist:"fast",tip:"These guards walk faster."},
  {id:"fridge",name:"Inside the Fridge",say:"It's cold, it's bright, and the light goes off when the door shuts.",prize:"the plate with a name on it",guard:"Rolling grape",ge:"🍇",trap:"Spilled juice",te:"🧃",key:"Egg carton tab",crumb:"Cheese",giant:"The door's about to swing open",twist:"cold",tip:"It's freezing. The clock runs faster in here."},
  {id:"garden",name:"The Night Garden",say:"The grass is taller than we are, and it closes up behind us.",prize:"the biggest strawberry",guard:"Beetle",ge:"🪲",trap:"Spider web",te:"🕸️",key:"Snail's key",crumb:"Seeds",giant:"The porch light's coming on",twist:"fade",tip:"The grass grows back. The path you walked disappears."},
  {id:"dollhouse",name:"The Dollhouse",say:"Everything's the right size for once. That's what makes it creepy.",prize:"the tiny piano",guard:"Porcelain doll",ge:"🪆",trap:"Loose thread",te:"🧵",key:"Hairpin",crumb:"Buttons",giant:"Bedtime story is nearly over",twist:"swap",tip:"The maps change phones every 25 seconds."},
  {id:"aquarium",name:"The Fish Tank",say:"There's a castle, a treasure chest, and a pump that never quits.",prize:"the treasure chest, it opens and closes",guard:"Snail",ge:"🐌",trap:"Bubbles",te:"🫧",key:"Seashell",crumb:"Fish flakes",giant:"Feeding time",twist:"drift",tip:"The current pushes everybody one step to the right now and then."},
  {id:"piano",name:"Inside the Piano",say:"One wrong step and the whole house hears it.",prize:"the missing note",guard:"Felt hammer",ge:"🔨",trap:"Loose string",te:"🎻",key:"Tuning pin",crumb:"Dust, but pretty",giant:"Piano practice starts",twist:"hush",tip:"The guards only move when you move."},
  {id:"cake",name:"The Birthday Cake",say:"Three layers. Every layer's a floor. The candles are lit.",prize:"the corner piece",guard:"Candle",ge:"🕯️",trap:"Frosting",te:"🧁",key:"Sprinkle",crumb:"More cake",giant:"They're about to sing",twist:"two",tip:"Every door needs two keys."},
  {id:"toolbox",name:"The Toolbox",say:"It's dark, it's greasy, and everything in here has teeth.",prize:"the good tape measure",guard:"Loose saw",ge:"🪚",trap:"Oil",te:"🛢️",key:"Hex key",crumb:"Washers",giant:"Somebody needs a screwdriver",twist:"hands",tip:"The arrows change hands every 20 seconds."},
  {id:"vault",name:"The Vault, Vent Side",say:"The ship's own vault, from the inside of the wall. The fans never stop.",prize:"the page the Static wants",guard:"Cleaning drone",ge:"🛸",trap:"Static",te:"⚡",key:"Fuse",crumb:"Old photos",giant:"The Static's agents are in the hall",twist:"hands fast",tip:"Fast guards, and the arrows change hands."}
];
const near=(c,d)=>{const x=c%W,y=Math.floor(c/W);if(d==="u")return y?c-W:-1;if(d==="d")return y<H-1?c+W:-1;if(d==="l")return x?c-1:-1;return x<W-1?c+1:-1};
const DIR=["u","d","l","r"];
const at=(g,t)=>g.path[((t%g.path.length)+g.path.length)%g.path.length];
/* Is there a way? One step for every step the guards take, which is slower than people really are.
   still = the guards wait when the crew waits (the piano), so standing still is no way past them. */
function solve(m,still){
  const P=12,wall=new Set(m.walls.concat(m.traps)),all=(1<<m.keys.length)-1,seen=new Set(),q=[[m.start,0,0]];
  const bad=(c,t)=>m.guards.some(g=>at(g,t)===c);
  for(let i=0;i<q.length;i++){
    const [c,t,k]=q[i];if(c===m.exit)return true;
    for(const d of still?DIR:[...DIR,"w"]){
      const n=d==="w"?c:near(c,d);if(n<0||wall.has(n)||n===m.door&&k!==all||bad(n,t+1)||bad(n,t))continue;
      const ki=m.keys.indexOf(n),nk=ki>=0?k|1<<ki:k,id=n+"|"+(t+1)%P+"|"+nk;if(seen.has(id))continue;seen.add(id);q.push([n,(t+1)%P,nk]);
    }
  }
  return false;
}
function flood(m,from,open){const wall=new Set(m.walls),s=new Set([from]),q=[from];while(q.length){const c=q.pop();DIR.forEach(d=>{const n=near(c,d);if(n>=0&&!s.has(n)&&!wall.has(n)&&(open||n!==m.door)){s.add(n);q.push(n)}})}return s}
function room(seed,k,place){
  const two=/two/.test(place.twist||"");
  for(let tr=0;tr<400;tr++){
    const R=GN_KIT.rng(seed*977+k*131+tr*7919),ri=n=>Math.floor(R()*n),take=a=>a.splice(ri(a.length),1)[0];
    const col=4+ri(2),gap=ri(H),m={w:W,h:H,walls:[],door:gap*W+col,keys:[],start:ri(H)*W,exit:ri(H)*W+W-1,traps:[],crumbs:[],guards:[]};
    for(let y=0;y<H;y++)if(y!==gap)m.walls.push(y*W+col);
    for(let c=0;c<N;c++){const x=c%W;if(x!==col&&c!==m.start&&c!==m.exit&&Math.abs(x-col)>0&&!(c===m.door-1||c===m.door+1)&&R()<.16+k*.03)m.walls.push(c)}
    const left=flood(m,m.start,false),all=flood(m,m.start,true);if(!all.has(m.exit)||left.size<12||all.size-left.size<8)continue;
    const far=(a,b)=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W));
    let free=[...left].filter(c=>far(c,m.start)>3&&c!==m.door-1);if(free.length<4)continue;
    m.keys.push(take(free));if(two){free=free.filter(c=>far(c,m.keys[0])>2);if(!free.length)continue;m.keys.push(take(free))}
    const open=c=>all.has(c)&&c!==m.door;
    const runs=[];for(let c=0;c<N;c++)["r","d"].forEach(d=>{[3,4].forEach(L=>{const p=[c];while(p.length<L){const n=near(p[p.length-1],d);if(n<0||!open(n))break;p.push(n)}if(p.length===L&&open(c)&&p.every(q=>far(q,m.start)>2&&far(q,m.exit)>0))runs.push(p)})});
    const g=Math.min(1+k,3);for(let i=0;i<g&&runs.length;i++){const p=take(runs);if(m.guards.some(o=>o.path.some(c=>p.includes(c)))){i--;continue}m.guards.push({path:p.concat(p.slice(1,-1).reverse())})}
    if(!m.guards.length)continue;
    const spots=[...all].filter(c=>c!==m.start&&c!==m.exit&&c!==m.door&&!m.keys.includes(c)&&far(c,m.start)>1&&!m.guards.some(o=>o.path.includes(c)));
    for(let i=0;i<2+k&&spots.length>5;i++)m.traps.push(take(spots));
    for(let i=0;i<3&&spots.length;i++)m.crumbs.push(take(spots));
    if(solve(m,/hush/.test(place.twist||"")))return m;
  }
  return null;
}
return {W,H,places,near,at,room,solve,DIR};
})();
