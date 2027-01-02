/* Where every game happens, and the cut scene for each moment of it.
   kind "trip": The Banneker flies the crew there. "night": it starts on the ship and Morpheus builds the place around them.
   place: [where, when]. Games in games/*.js that bring their own cine(phase, before) use those scenes and take only the kind from here.
   GN_MISSION.cine(phase, before, h) returns [kind, options] for GN_CINE.play, or null. h is what app.js lends it: H, nameOf, cast, plug. */
window.GN_MISSION=(function(){
"use strict";
const M={
  buckets:{kind:"night"},front:{kind:"night"},aintme:{kind:"night"},think:{kind:"trip"},says:{kind:"night"},capcity:{kind:"night"},brawl:{kind:"night"},arcade:{kind:"night"},runback:{kind:"trip"},page:{kind:"trip"},racer:{kind:"trip"},ride:{kind:"trip"},sort:{kind:"trip"},court:{kind:"night"},heist:{kind:"night"},rent:{kind:"trip"},pot:{kind:"trip"},goods:{kind:"trip"},lawn:{kind:"trip"},rush:{kind:"trip"},chairs:{kind:"trip"},dnd:{kind:"trip"},escape:{kind:"trip"},chess:{kind:"night"},
  glitch:{kind:"trip",place:["Neo Memphis","2147. It never stops raining"],eyebrow:h=>"Case "+h.H.round+" · Johnson Detective Agency",title:h=>h.H.meta.title,sub:"Somebody in this room has the wrong story.",sahab:"think"},
  mafia:{kind:"trip",place:["Junkanoo Cay","An ocean world, after dark"],eyebrow:"Lights out on the island",title:"Somebody here is an Opp",sub:"Lock your door. Check your secret role. Trust nobody.",sahab:"shock"},
  rules:{kind:"trip",place:["The Gate of Kesh","A desert world with two suns"],eyebrow:h=>"The gate · Round "+h.H.round,title:"It only opens for the rule",sub:"Send it words. Watch what it lets through.",sahab:"think"},
  agenda:{kind:"night",eyebrow:h=>"Crew meeting · The Navigation Deck",title:h=>h.H.meta.title,sub:"Everybody in this room wants something. Sahab already knows what.",sahab:"idle"},
  flaugin:{kind:"night",eyebrow:"Red alert · The Legacy Vault",title:"Somebody aboard is flaugin’",sub:"Everybody got the word except one. Don't let them find out what it is.",sahab:"shock"},
  copycat:{kind:"night",place:["Planet Polly","A glowing jungle, run by parrots"],eyebrow:h=>"Round "+h.H.round,title:"One of us is a Parrot",sub:"Sneak in your secret mission. Listen for the one that's off.",sahab:"idle"},
  taboo:{kind:"night",place:["Say Less City","2199, where words trip the alarm"],eyebrow:"You're on the air",title:"What you talmbout?",sub:"Describe it, but don't say the banned words.",sahab:"point"},
  wave:{kind:"night",place:["Inside Morpheus’ dream","Somewhere past midnight"],eyebrow:"Close your eyes",title:"Get on the same wavelength",sub:"One clue. One dial. How close can you get?",sahab:"idle"},
  spades:{kind:"night",place:["The Moon","Earth's looking real pretty tonight"],eyebrow:"The cookout",title:"Shuffle up",sub:"Your partner's across the table. Bid what you can make.",sahab:"idle"},
  uno:{kind:"night",place:["Level 7","Inside the arcade game"],eyebrow:"Player 1, ready",title:"Stack it up",sub:"First one with no cards wins the level.",sahab:"point"},
  floor:{kind:"night",place:["Neo Nassau","2180, forty floors up"],eyebrow:"The rooftops",title:"Run the block",sub:"Win the battle, take their roof. Last one standing owns the city.",sahab:"win"},
  ladder:{kind:"night",place:["The Motherboard","Inside the console"],eyebrow:"Current's running",title:"Switch it",sub:"One letter at a time. Every step has to be a real word.",sahab:"think"}
};
const START={floor:"floor",ladder:"climb",mafia:"roles",spades:"bid",uno:"play",taboo:"ready",wave:"clue",rules:"play"};
const val=(x,h)=>typeof x==="function"?x(h):x;
const names=a=>a.length<3?a.join(" and "):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
/* everyone tied for the most points this round, or tonight when the round has none of its own */
function top(h){const H=h.H,rp=H.reveal&&H.reveal.rp;const s=rp&&Object.keys(rp).length?rp:H.scores||{},max=Math.max(0,...H.roster.map(r=>s[r.pid]||0));return max?H.roster.filter(r=>(s[r.pid]||0)===max).map(r=>r.pid):[]}
function caught(h,ids,ok,eyebrow,title,sub){return ["reveal",{eyebrow,title,sub,who:h.cast(ids),mood:ok?"hit":"win",cue:ok?"caught":"gotaway",tone:ok?"caught":"gotaway"}]}
function result(g,h){
  const H=h.H,rv=H.reveal||{},x=H.ext||{},all=h.cast(H.roster.map(r=>r.pid));
  if(g==="flaugin"){
    const fib=H.fib||[],who=names(fib.map(h.nameOf));
    if(H.outcome==="caught")return ["win",{eyebrow:who+" got caught",title:"The ship is safe",sub:"And the word stayed secret.",who:h.cast(H.roster.map(r=>r.pid).filter(p=>!fib.includes(p))),sahab:"win"}];
    if(H.outcome==="stole")return caught(h,[H.voted],false,"Caught, but…",h.nameOf(H.voted)+" knew the word","The point goes with them.");
    if(H.outcome==="clowned")return caught(h,[H.voted],false,"Trolled",h.nameOf(H.voted)+" wanted that","The Troll gets the points, and the Flauger walks.");
    return caught(h,fib,false,"The Flauger was…",who,"Still aboard. Still flaugin’.");
  }
  if(g==="copycat"||g==="glitch"){const odd=rv.odd||[];return caught(h,odd,rv.caught,g==="glitch"?"The one who was tweakin’…":"The Parrot was…",names(odd.map(h.nameOf)),rv.caught?"The family saw right through it.":g==="glitch"?"And nobody caught it!":"Flew right past everybody.")}
  if(g==="agenda")return ["reveal",{eyebrow:"The votes are in",title:rv.chosen!=null?rv.options[rv.chosen]:"Nobody agrees",sub:"Now, who made that happen?",who:h.cast(rv.rows.filter(r=>r.done).map(r=>r.pid)),mood:"think",cue:"caught"}];
  if(g==="rules")return rv.solved&&rv.solved.length?["win",{eyebrow:"The gate is open",title:names(rv.solved.map(s=>h.nameOf(s.pid||s)))+" cracked it",sub:rv.rule,who:h.cast(rv.solved.map(s=>s.pid||s)),sahab:"win"}]:["lose",{eyebrow:"The gate stays shut",title:"Nobody cracked it",sub:rv.rule,who:all}];
  if(g==="mafia"){const opps=Object.keys(x.roles||{}).filter(p=>x.roles[p]==="opp");
    return rv.win==="opp"?["lose",{eyebrow:"The island goes dark",title:"The Opps got everybody",sub:"It was "+names(opps.map(h.nameOf))+" the whole time.",who:h.cast(opps),mood:"win",cue:"gotaway",tone:"gotaway"}]
      :["win",{eyebrow:"The sun comes up",title:"Every Opp is gone",sub:"The island can sleep tonight.",who:h.cast(Object.keys(x.roles||{}).filter(p=>x.roles[p]!=="opp")),sahab:"win"}]}
  if((g==="taboo"||g==="spades")&&!top(h).length)return ["act",{title:"It's a tie",cue:"transition"}];
  const w=top(h);if(!w.length)return ["act",{title:"That's the game",cue:"transition"}];
  const team=(g==="taboo"||g==="spades")&&(rv.win==="A"||rv.win==="B")?(rv.win==="A"?"Team Red":"Team Green"):null;
  const t={floor:"runs the block",uno:"clears the level",wave:"is on the wavelength",ladder:"switched it"}[g]||"wins";
  return ["win",{eyebrow:{taboo:"Final score",spades:"Game!",floor:"King of the rooftops",uno:"Level complete",wave:"Final score",ladder:"Final score"}[g]||"Winner",title:team?team+" wins!":w.length===1?h.nameOf(w[0])+" "+t+"!":w.length<4?names(w.map(h.nameOf))+" tie it up!":"It's a tie!",who:h.cast(w),sahab:"win"}];
}
function cine(p,prev,h){
  const H=h.H,g=H.game,m=M[g];if(!m)return null;
  const x=H.ext||{},all=h.cast(H.roster.map(r=>r.pid));
  if(p==="result")return result(g,h);
  if(g==="ladder"&&p==="climb"){if(H.sceneIdx===H.round+"."+x.idx)return null;H.sceneIdx=H.round+"."+x.idx}
  if(p==="cards"||p===START[g]&&(!prev||prev==="lobby"||prev==="result")){
    const key=g+(m.place?m.place[0]:""),first=(H.beenTo||(H.beenTo={}))[key]===undefined;H.beenTo[key]=1;
    return ["intro",{eyebrow:val(m.eyebrow,h),title:val(m.title,h),sub:val(m.sub,h),who:all,sahab:m.sahab,where:first&&m.place||null,by:m.kind,ms:first?6800:5200}];
  }
  if(p==="guess"&&g==="flaugin")return caught(h,[H.voted],true,"The votes are in…",h.nameOf(H.voted),"Caught flaugin’! One guess at the word to steal it back.");
  if(p==="vote"||p==="final")return ["act",{title:prev===p?"Vote again":{glitch:"Who’s tweakin’?",flaugin:"Who's flaugin’?",copycat:"Who's the Parrot?",mafia:"Who's an Opp?",agenda:"Lock in your vote"}[g]||"Vote!",cue:"danger"}];
  if(g==="mafia"){
    if(p==="night")return ["act",{eyebrow:"Night "+x.night,title:"Everybody sleep",sub:"Eyes on your phone.",cue:"danger",ms:2400}];
    if(p==="dawn")return x.lastOut?["reveal",{eyebrow:"Last night…",title:h.nameOf(x.lastOut)+" is gone",sub:"Snatched. Bush crack, man gone.",who:h.cast([x.lastOut]),mood:"shock",cue:"gotaway",tone:"gotaway"}]:["act",{title:"Everybody made it",sub:x.lastSave?"Big Mama wasn't having it.":"A quiet night.",ms:2200}];
    if(p==="verdict"){if(!x.voted)return ["act",{title:"Nobody goes",ms:2600}];const opp=x.roles[x.voted]==="opp";return caught(h,[x.voted],opp,"The island votes out…",h.nameOf(x.voted),opp?"And that was an Opp!":"And that was NOT an Opp.")}
  }
  if(g==="floor"&&p==="duel"&&x.duel){const s=h.scene(p)||[];return ["act",{eyebrow:s[1],title:h.nameOf(x.duel.a)+" vs "+h.nameOf(x.duel.b),who:h.cast([x.duel.a,x.duel.b]),mood:"point",cue:"danger",ms:3800}]}
  if(g==="floor"&&p==="duelEnd"&&x.last)return ["reward",{title:h.nameOf(x.last.winner)+" takes the roof",who:h.cast([x.last.winner]),mood:"win",cue:"reward"}];
  if(p==="talk")return ["act",{title:{glitch:"Into the hot seat",agenda:"Work the room",flaugin:"Talk it out",copycat:"Debate!"}[g],ms:2400}];
  if(p==="clues")return ["act",{title:"One word each",ms:2400}];
  if(p===prev&&p!=="climb")return null;
  if(["floor","handEnd","turnEnd","day"].includes(p)&&g!=="mafia")return null;
  const s=h.scene(p);return s?["act",{eyebrow:s[1],title:String(s[0]).replace(/^\p{Extended_Pictographic}\s*/u,""),ms:2400}]:null;
}
return {cine,kind:id=>M[id]&&M[id].kind,data:M};
})();
