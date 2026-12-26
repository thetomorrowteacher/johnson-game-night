/* Stack (id "uno"): Uno-style card game. The projector shows the draw pile, the play pile, whose turn it is
   and the direction; each phone holds only that player's hand.
   House rules: stack +2s and +4s on each other (the next player has to stack or take them all), and play
   doubles, triples and more: any cards with the same number or symbol go down together.
   Hands change every turn and draws are secret, so the TV pushes each changed hand to the server (setCards)
   and phones refetch when their hand version goes up.

   A level can switch on more (the settings are in `defaults`, the levels in levels.js):
     brutal  bigger draws, Dump It All, Skip Everybody, Color Hunt      mercy   that many cards in hand and you're out
     tricks  swap hands, shuffle all hands, pick somebody for +2        all     every card is wild
     flip    every card has a dark side, and a Flip turns them all over  dares   a Dare card: do it or draw 3
     zero    a 0 passes every hand along                                swap7   a 7 trades hands with somebody
     seven   a 7 makes everybody else draw                              jump    the exact same card plays out of turn
     blast   drawing fires the cannon: nothing, or up to five cards     teams   partners, and both have to get out
     runs    three or more in a row of one color go down together       up      one number higher fits on any color
     sum     two numbers that add up to the top card go down together
     party   Point Taken (everybody points, a card per finger), Pile Up (a side pile goes around until somebody can't
             match its color) and Drawn Together (two people are linked: when one draws, so does the other)
   mode "phase" (stack-phase.js) and mode "count" (stack-count.js) are two whole games of their own with the same cards. */
(function(){
"use strict";
const ID="uno";
const COLORS={R:{name:"Red",hex:"#c8211a"},Y:{name:"Gold",hex:"#e0a800"},G:{name:"Green",hex:"#2f9a2b"},B:{name:"Blue",hex:"#2f6fd0"},
  P:{name:"Pink",hex:"#d42a78"},T:{name:"Teal",hex:"#0c8585"},O:{name:"Orange",hex:"#d9590f"},U:{name:"Purple",hex:"#6d3cc4"}};
const LIGHT=["R","Y","G","B"],DARK=["P","T","O","U"];
const hues=x=>x.dark?DARK:LIGHT;
const SYMS={S:"⊘",V:"⇄",D1:"+1",D2:"+2",D5:"+5",W:"★",W4:"+4",R4:"⇄+4",W6:"+6",W10:"+10",SE:"⊘ALL",DA:"DUMP",WC:"HUNT",SW:"SWAP",SH:"MIX",T2:"YOU+2",FL:"FLIP",DR:"DARE",PT:"POINT",PU:"PILE",DT:"LINK"};
const NAMES={S:"Skip",V:"Reverse",D1:"+1",D2:"+2",D5:"+5",W4:"+4",R4:"Reverse +4",W6:"+6",W10:"+10",SE:"Skip Everybody",DA:"Dump It All",WC:"Color Hunt",SW:"Swap",SH:"Shuffle",T2:"You Take 2",FL:"Flip",DR:"Dare",PT:"Point Taken",PU:"Pile Up",DT:"Drawn Together"};
const DRAWS={D1:1,D2:2,D5:5,W4:4,R4:4,W6:6,W10:10};
const DARES=["Talk like a robot until your next turn.","Sing your next sentence like it's the last song at a concert.","Give the person on your left a real compliment.","Do your best Sahab walking away from a mess.","Say the alphabet backwards from G.","Hold one foot up until your next turn.","Make the face you make when the Wi-Fi goes out.","Tell everybody the last thing that made you laugh.","Do a news report about this card game.","Name five things in this room that are blue. Quick.","Do the slowest wave you can to everybody here.","Say something nice about whoever gave you this card.","Do your best impression of somebody in this room. Be kind.","Talk without closing your lips until your next turn.","Give us eight counts of a dance.","Beatbox for five seconds.","Tell a joke. A bad one is fine.","Balance something small on your head until your next turn.","Speak only in questions until your next turn.","Do a dramatic movie trailer voice for tonight's snack.","Clap a rhythm and have everybody clap it back.","Make up a handshake with the person on your right.","Say \"unique New York\" five times fast.","Pretend the floor is the Moon and stand up in slow motion."];
let K=null;
const BOX=window.GN_STACK=window.GN_STACK||{modes:{}},made={};
/* the rules of a whole other game, or null for the usual one */
const M=x=>x&&x.mode&&BOX.modes[x.mode]?made[x.mode]||(made[x.mode]=BOX.modes[x.mode](S)):null;
const X=()=>K.H&&K.H.ext;
const col=c=>c[0];
const val=c=>c.slice(1,c.indexOf("#"));
const num=c=>/^\d+$/.test(val(c))?Number(val(c)):null;
const isWild=c=>col(c)==="W";
const dv=c=>DRAWS[val(c)]||0;
const nice=c=>{const v=val(c),n=NAMES[v]||v;return isWild(c)?(v==="W"?"Wild":"Wild "+n):COLORS[col(c)].name+" "+n};
/* Returns {cards, twin}. twin: for the flip deck, both sides of each card by its number. k: the first card number. */
function deck(o,k){
  o=o||{};k=k||0;const d=[],twin={},add=(c,v,n)=>{for(let i=0;i<n;i++)d.push(c+v+"#"+(k++))};
  if(o.all){[["W",14],["S",14],["SE",4],["V",14],["D2",16],["W4",14],["T2",12],["SW",8]].forEach(([v,n])=>add("W",v,n));return {cards:d,twin}}
  if(o.flip){
    const face=(cs,colored,wilds)=>{const f=[];cs.forEach(c=>["1","2","3","4","5","6","7","8","9"].concat(colored).forEach(v=>f.push(c+v,c+v)));wilds.forEach(v=>{for(let i=0;i<4;i++)f.push("W"+v)});return f};
    const a=face(LIGHT,["D1","S","V","FL"],["W","D2"]),b=K.shuffle(face(DARK,["D5","SE","V","FL"],["W","WC"]));
    a.forEach((c,i)=>{twin[k]=[c+"#"+k,b[i]+"#"+k];d.push(twin[k][0]);k++});return {cards:d,twin};
  }
  LIGHT.forEach(c=>{
    add(c,"0",1);
    ["1","2","3","4","5","6","7","8","9","S","V","D2"].forEach(v=>add(c,v,2));
    /* acts: more skips, reverses and +2s */
    if(o.acts)["S","V","D2"].forEach(v=>add(c,v,o.acts));
    if(o.brutal){add(c,"DA",2);add(c,"SE",1)}
    if(o.dares)add(c,"DR",3);
    if(o.party)add(c,"PT",o.many?1:2); /* with a lot of people, everybody drawing too often never ends */
  });
  add("W","W",4+(o.wilds||0));add("W","W4",4+Math.floor((o.wilds||0)/2));
  if(o.brutal){add("W","R4",4);add("W","W6",3);add("W","W10",2);add("W","WC",3)}
  if(o.tricks){add("W","SW",3);add("W","SH",2);add("W","T2",4)}
  if(o.party){add("W","PU",5);add("W","DT",5)}
  /* plain: numbers and wilds only */
  return {cards:o.plain?d.filter(c=>num(c)!=null||val(c)==="W"):d,twin};
}
/* q: what is on the table, {top, color, pending, rules, drew} */
function canPlay(c,q){
  if(q.pending>0){
    const n=dv(c);if(!n||dv(q.top)>4&&n<dv(q.top))return false;
    return isWild(c)||col(c)===q.color||val(c)===val(q.top);
  }
  if(isWild(c)||col(c)===q.color||val(c)===val(q.top))return true;
  return !!q.rules.up&&num(c)!=null&&num(q.top)!=null&&num(c)===(num(q.top)+1)%10;
}
const TOP=12;
/* May these cards go down together? */
function legal(cards,q){
  const r=q.rules;if(!cards.length||q.pending>0&&!r.stack)return false;
  /* when every card is a wild, a stack could grow forever and bury somebody in hundreds of cards */
  if(r.all&&dv(cards[0])&&q.pending+cards.reduce((n,c)=>n+dv(c),0)>TOP)return false;
  if(q.drew&&r.drawMode==="one"&&!cards.includes(q.drew))return false;
  if(cards.length===1)return canPlay(cards[0],q);
  if(cards.every(c=>val(c)===val(cards[0])&&isWild(c)===isWild(cards[0])))return !!r.multi&&cards.some(c=>canPlay(c,q));
  if(q.pending>0||cards.some(c=>num(c)==null))return false;
  if(r.sum&&cards.length===2&&num(q.top)!=null&&num(cards[0])+num(cards[1])===num(q.top))return true;
  if(!r.runs||cards.length<3||cards.some(c=>col(c)!==col(cards[0])))return false;
  const n=cards.map(num).sort((a,b)=>a-b);return n.every((v,i)=>!i||v===n[i-1]+1)&&cards.some(c=>canPlay(c,q));
}
/* Every group of cards in a hand that may go down together, the biggest of each kind. */
function groups(hand,q){
  const out=[],put=g=>{if(legal(g,q))out.push(g)};
  hand.forEach(c=>{put([c]);const same=hand.filter(d=>d!==c&&val(d)===val(c)&&isWild(d)===isWild(c));if(same.length)put([c].concat(same))});
  if(q.rules.sum)hand.forEach((c,i)=>hand.slice(i+1).forEach(d=>{put([c,d])}));
  if(q.rules.runs)Object.keys(COLORS).forEach(k=>{const by={};hand.forEach(c=>{if(col(c)===k&&num(c)!=null)by[num(c)]=by[num(c)]===q.drew&&q.drew?q.drew:c});
    let run=[];for(let i=0;i<=10;i++){if(by[i])run.push(by[i]);else{if(run.length>2)put(run);run=[]}}});
  return out;
}
/* On the phone: can this card still join the ones already picked? */
function joins(c,sel,hand,q){
  const all=sel.concat(c);if(legal(all,q))return true;
  if(q.rules.multi&&all.every(d=>val(d)===val(c)&&isWild(d)===isWild(c))&&legal(all.concat(hand.filter(d=>!all.includes(d)&&val(d)===val(c)&&isWild(d)===isWild(c))),q))return true;
  if(q.pending>0||all.some(d=>num(d)==null))return false;
  if(q.rules.sum&&!sel.length&&hand.some(d=>d!==c&&legal([c,d],q)))return true;
  if(!q.rules.runs||all.some(d=>col(d)!==col(c))||new Set(all.map(num)).size<all.length)return false;
  const have=new Map();hand.forEach(d=>{if(col(d)===col(c)&&num(d)!=null&&!have.has(num(d)))have.set(num(d),d)});all.forEach(d=>have.set(num(d),d));
  let lo=num(c),hi=lo;while(have.has(lo-1))lo--;while(have.has(hi+1))hi++;
  if(!all.every(d=>num(d)>=lo&&num(d)<=hi))return false;const run=[];for(let i=lo;i<=hi;i++)run.push(have.get(i));return legal(run,q);
}
const ORD=["S","SE","V","D1","D2","D5","DA","FL","DR","W","W4","R4","W6","W10","WC","T2","SW","SH","PT","PU","DT"];
function sortHand(h){const o=c=>"RYGBPTOUW".indexOf(col(c)),vo=c=>num(c)!=null?num(c):20+ORD.indexOf(val(c));return h.slice().sort((a,b)=>o(a)-o(b)||vo(a)-vo(b))}
/* The rules this level adds, one line each, for the phones and the TV. */
function tips(x){
  const m=M(x),r=x.rules||{};if(m)return m.tips(x);
  return [r.all&&"Every card is wild, so anything goes on anything. A stack stops at +"+TOP+".",
    r.flip&&"A Flip card turns every card over. The dark side has +5s and Color Hunts.",
    r.brutal&&"Dump It All throws down your whole color. Color Hunt: the next player draws until that color shows up.",
    r.brutal&&r.stack&&"A +6 or a +10 only stacks with one as big or bigger.",
    r.mercy&&r.mercy+" cards in your hand and you're out.",
    r.tricks&&"Swap trades hands, Shuffle mixes everybody's, and You Take 2 hits whoever you pick.",
    r.dares&&"Got a Dare? Do it, or draw 3.",
    r.party&&"Point Taken: everybody points at somebody. One card for every finger on you, up to 5.",
    r.party&&"Pile Up: add a card of the pile's color, or take the whole pile.",
    r.party&&"Drawn Together links two people. When one draws, so does the other. A Point Taken breaks every link.",
    r.zero&&"A 0 passes every hand along.",r.swap7&&"A 7 trades hands with somebody.",r.seven&&"A 7 makes everybody else draw.",
    r.jump&&"Holding the exact same card? Jump in, even when it isn't your turn.",
    r.blast&&"Drawing fires the cannon. It might shoot nothing. It might shoot five.",
    r.up&&"One number higher fits on any color.",r.runs&&"Three or more in a row of one color go down together.",
    r.sum&&"Two numbers that add up to the top card go down together.",
    x.team&&"Partners. Both of you have to get out to win."].filter(Boolean);
}

function cfgRows(box,c,set,segRow){
  GN_LIVES.row(box,c,set,segRow,"Three each. When a hand ends, the half of the table that was furthest from winning loses one.");
  const flag=(k,t,note)=>box.append(segRow(t,[[true,"On"],[false,"Off"]],!!c[k],set(k),note));
  box.append(segRow("Cards to start",[[5,"5"],[7,"7"],[10,"10"]],c.start,set("start")));
  flag("stack","Stacking","Stack +2s and +4s on each other. The next player stacks or takes them all.");
  flag("multi","Doubles, triples…","Play every card with the same number or symbol at once.");
  box.append(segRow("Drawing",[["one","Draw 1"],["till","Draw till you can play"]],c.drawMode,set("drawMode")));
  flag("brutal","No mercy cards","+6, +10, Dump It All, Skip Everybody and Color Hunt.");
  flag("tricks","Trick cards","Swap hands, shuffle all the hands, or pick somebody to take 2.");
  flag("party","Party cards","Point at each other, pass a growing pile, and link two people up.");
  flag("jump","Jump in","Play the exact same card out of turn.");
  flag("runs","Runs","Three or more in a row of one color go down together.");
  flag("up","Count up","One number higher fits on any color.");
  box.append(segRow("Phases to finish",[["2","2"],["3","3"],["5","5"],["10","All 10"]],c.phases,set("phases"),"For the phase levels."),
    segRow("Stash to empty",[[6,"6"],[8,"8"],[12,"12"],[20,"20"]],c.stash,set("stash"),"For the levels where you count to 12."));
}

/* ---------- TV ---------- */
let queue=Promise.resolve();
/* Saves changed hands on the server, then tells the phones (hv) so they never fetch a stale hand. */
let ver=0;
function push(pids){
  const x=X();const cards={};const v=++ver;if(x.moved){pids=[...new Set(pids.concat(x.moved))];x.moved=null}pids.forEach(pid=>{cards[pid]={hand:x.hands[pid].slice(),v}});
  queue=queue.then(()=>K.setCards(cards)).then(()=>{const y=X();if(y!==x)return;pids.forEach(pid=>{x.hv[pid]=Math.max(x.hv[pid]||0,v)});K.H.err="";K.broadcast()})
    .catch(e=>{K.H.err=e.message;K.renderHost()});
  return queue;
}
const RULES=["stack","multi","zero","seven","swap7","brutal","tricks","all","flip","dares","jump","blast","runs","up","sum","party"];
async function deal(ids){
  const c=K.cfg(ID),order=K.shuffle(ids).slice(0,10),mode=BOX.modes[c.mode]?c.mode:"",rules={drawMode:c.drawMode||"one",mercy:Number(c.mercy)||0,wilds:c.wilds||0,acts:c.acts||0,plain:!!c.plain,many:order.length>6};
  RULES.forEach(k=>rules[k]=k==="stack"||k==="multi"?c[k]!==false:!!c[k]);
  const x={order,dir:1,turn:0,hands:{},draw:[],discard:[],color:"R",pending:0,hv:{},drew:null,called:{},catchable:null,last:"",lastAt:0,winner:null,rules,mode,out:{},k:0,twin:{},dark:false,ask:null,team:null,links:[],pile:null,fingers:null};
  if(mode)M(x).deal(x,c);
  else{
    refill(x);const n=c.start||7;order.forEach(pid=>x.hands[pid]=x.draw.splice(0,n));
    if(rules.all)x.discard=[x.draw.splice(x.draw.findIndex(q=>val(q)==="W"),1)[0]];
    else{const i=x.draw.findIndex(q=>num(q)!=null);x.discard=x.draw.splice(i,1);x.color=col(x.discard[0])}
    if(c.teams&&order.length>3&&order.length%2===0){x.team={};order.forEach((p,i)=>x.team[p]=i%(order.length/2))}
  }
  const cards={};K.H.roster.forEach(r=>{cards[r.pid]=x.hands[r.pid]?{hand:x.hands[r.pid].slice(),v:0}:{watch:true}});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;queue=Promise.resolve();K.H.ext=x;
}
const cur=x=>x.order[x.turn];
const gone=(x,pid)=>!!(x.out&&x.out[pid]);
const live=x=>x.order.filter(p=>!gone(x,p));
/* n players on, past anybody who is out */
function step(x,n){const L=x.order.length;for(let i=0;i<n;i++){let g=0;do{x.turn=((x.turn+x.dir)%L+L)%L}while(gone(x,cur(x))&&++g<L)}}
/* another deck, for the start and for a table that has every card in somebody's hand */
function refill(x){const m=M(x),d=m?m.deck(x,x.k||0):deck(x.rules,x.k||0);x.k=(x.k||0)+d.cards.length+1;x.twin=Object.assign(x.twin||{},d.twin);x.draw=K.shuffle(d.cards.map(c=>x.dark&&d.twin[idOf(c)]?d.twin[idOf(c)][1]:c))}
const idOf=c=>c.slice(c.indexOf("#")+1);
function drawOne(x){
  if(!x.draw.length){const top=x.discard.pop();x.draw=K.shuffle(x.discard);x.discard=top?[top]:[];if(!x.draw.length)refill(x);K.FX.play("whoosh")}
  return x.draw.shift();
}
/* Drawn Together: whoever this player is linked to */
const mate=(x,pid)=>{const l=(x.links||[]).find(p=>p.includes(pid)),m=l&&l.find(p=>p!==pid);return m&&!gone(x,m)?m:null};
const unlinked=x=>live(x).filter(p=>!mate(x,p));
/* A linked player draws along. say() tells the table and push() sends the hand. */
function along(x,pid,n){
  const m=n&&mate(x,pid);if(!m)return;for(let i=0;i<n;i++)x.hands[m].push(drawOne(x));
  x.also=x.also||{};x.also[m]=(x.also[m]||0)+n;if(x.catchable&&x.catchable.pid===m)x.catchable=null;
}
const give=(x,pid,n)=>{for(let i=0;i<n;i++)x.hands[pid].push(drawOne(x));along(x,pid,n)};
function say(x,t){
  if(x.also){const a=x.also;x.also=null;x.moved=(x.moved||[]).concat(Object.keys(a));t+=(/[.!?😩]$/u.test(t)?" ":". ")+Object.keys(a).map(p=>K.nameOf(p)+" is linked and draws "+a[p]+" too").join(". ")+"."}
  x.last=t;x.lastAt=Date.now();x.n=(x.n||0)+1}
const show=()=>{K.broadcast();K.renderHost()};
const table_=x=>({top:x.discard[x.discard.length-1],color:x.color,pending:x.pending,rules:x.rules,drew:x.drew});
/* Too many cards in one hand and that player is out. True when it ends the game. */
function mercy(x){
  const m=x.rules.mercy;if(!m)return false;const all=live(x);let hit=all.filter(p=>x.hands[p].length>=m);if(!hit.length)return false;
  if(hit.length===all.length){const least=hit.slice().sort((a,b)=>x.hands[a].length-x.hands[b].length)[0];hit=hit.filter(p=>p!==least)}
  hit.forEach(p=>{x.out[p]="mercy";x.draw=K.shuffle(x.draw.concat(x.hands[p]));x.hands[p]=[];if(x.catchable&&x.catchable.pid===p)x.catchable=null});
  say(x,x.last+" "+hit.map(K.nameOf).join(" and ")+(hit.length>1?" are":" is")+" out. Too many cards!");K.FX.play("buzzer");push(hit);
  const l=live(x);if(l.length===1){finish(l[0]);return true}
  if(gone(x,cur(x))){x.drew=null;step(x,1)}return false;
}
/* everybody's cards turn over: hands, both piles, the color */
function flip(x){
  x.dark=!x.dark;const t=c=>{const w=x.twin[idOf(c)];return w?w[x.dark?1:0]:c};
  x.order.forEach(p=>{x.hands[p]=x.hands[p].map(t)});x.draw=x.draw.map(t);x.discard=x.discard.map(t);
  const top=x.discard[x.discard.length-1];x.color=isWild(top)?hues(x)[K.rnd(4)]:col(top);
}
/* Point Taken: time's up or everybody has pointed. A card for every finger, up to five. */
function pointed(x){
  const a=x.ask,by={};x.ask=null;live(x).forEach(p=>{const t=a.picks[p];if(t&&!gone(x,t))(by[t]=by[t]||[]).push(p)});
  const hit=live(x).filter(p=>by[p]),n=p=>Math.min(5,by[p].length*a.each);
  hit.forEach(p=>give(x,p,n(p)));x.fingers={at:Date.now(),list:hit.map(p=>({pid:p,n:n(p),by:by[p]}))};
  say(x,hit.length?"Point taken! Fingers down, cards up.":"Nobody pointed. Everybody's safe.");
  if(x.catchable&&by[x.catchable.pid])x.catchable=null;
  K.cue("danger","swoosh");push(hit);if(!mercy(x))show();
}
/* Pile Up: one card of the pile's color, or the whole pile goes in your hand. */
const fits=(x,c)=>!isWild(c)&&col(c)===x.pile.color;
function onPile(x,p){
  const pid=p.pid,hand=x.hands[pid],name=K.nameOf(pid),pile=x.pile;if(pid!==cur(x))return;
  if(p.type==="draw"){
    if(hand.some(c=>fits(x,c)))return;const n=pile.cards.length;hand.push(...pile.cards);x.pile=null;x.color=pile.color;
    say(x,name+" can't match it and takes the whole pile. "+n+(n===1?" card!":" cards!"));K.FX.play("lose");push([pid]);step(x,1);if(!mercy(x))show();return;
  }
  const c=p.type==="play"&&Array.isArray(p.cards)&&p.cards.length===1?String(p.cards[0]):"";if(!hand.includes(c)||!fits(x,c))return;
  hand.splice(hand.indexOf(c),1);pile.cards.push(c);let msg=name+" adds "+nice(c)+". "+pile.cards.length+" cards in the pile!";
  if(!hand.length){msg+=home(x,pid);if(x.winner){say(x,msg);return finish(pid)}}
  if(hand.length===1&&!x.called[pid])x.catchable={pid,until:Date.now()+5000};
  K.FX.play("flip");say(x,msg);push([pid]);step(x,1);show();
}
const aims=(v,x)=>v==="SW"||v==="T2"||v==="7"&&!!x.rules.swap7;
function onAct(p){
  const x=X();if(!x||K.H.phase!=="play"||x.busy)return;const pid=p.pid,name=K.nameOf(pid);
  if(!x.order.includes(pid)||gone(x,pid))return;
  if(M(x))return M(x).onAct(x,p);
  if(p.type==="catch"&&x.catchable&&x.catchable.pid!==pid&&Date.now()<x.catchable.until){
    const t=x.catchable.pid;x.catchable=null;give(x,t,2);
    say(x,name+" caught "+K.nameOf(t)+"! +2 cards");K.FX.play("buzzer");push([t]);if(!mercy(x))show();return;
  }
  if(p.type==="call"&&x.hands[pid].length<=2){x.called[pid]=true;if(x.catchable&&x.catchable.pid===pid)x.catchable=null;say(x,name+" called LAST CARD!");K.FX.play("accept");show();return}
  if(x.ask&&x.ask.point){
    const t=String(p.target||"");if(p.type!=="point"||t===pid||!live(x).includes(t)||x.ask.picks[pid])return;
    x.ask.picks[pid]=t;K.FX.play("tap");if(live(x).every(o=>x.ask.picks[o]))pointed(x);else show();return;
  }
  if(x.ask){ /* a dare: nothing else moves until it's done */
    if(p.type!=="dared"||pid!==x.ask.pid)return;x.ask=null;
    if(p.ok){say(x,name+" did the dare! 👏");K.FX.play("accept")}else{give(x,pid,3);say(x,name+" would rather draw 3.");K.FX.play("deal");push([pid])}
    if(!mercy(x))show();return;
  }
  if(x.pile)return onPile(x,p);
  const hand=x.hands[pid],q=table_(x),top=q.top;
  if(pid!==cur(x)){ /* jumping in: only with the very same card */
    const c=p.type==="play"&&x.rules.jump&&!x.pending&&Array.isArray(p.cards)&&p.cards.length===1?String(p.cards[0]):"";
    if(!c||!hand.includes(c)||isWild(c)||col(c)!==col(top)||val(c)!==val(top))return;
    x.turn=x.order.indexOf(pid);x.drew=q.drew=null;p.jump=true;
  }
  if(p.type==="draw"){
    if(x.pending>0){
      const n=x.pending;give(x,pid,n);x.pending=0;
      say(x,name+" takes +"+n+"! 😩");K.FX.play("lose");push([pid]);x.drew=null;step(x,1);if(!mercy(x))show();return;
    }
    if(x.drew)return;
    if(x.rules.blast){
      const n=[0,0,0,0,1,1,2,2,3,4,5][K.rnd(11)];give(x,pid,n);say(x,name+" fires the cannon. "+(n?n+(n===1?" card!":" cards!"):"Nothing! Lucky."));
      K.cue(n>2?"danger":"tap",n?"whoosh":"pop");if(n)push([pid]);step(x,1);if(!mercy(x))show();return;
    }
    let got=[];
    if(x.rules.drawMode==="till"){let c;let guard=0;do{c=drawOne(x);got.push(c);guard++}while(!canPlay(c,q)&&guard<30)}
    else got.push(drawOne(x));
    hand.push(...got);along(x,pid,got.length);x.drew=got[got.length-1];
    say(x,name+" drew "+(got.length===1?"a card":got.length+" cards"));K.FX.play("deal");push([pid]);if(!mercy(x))show();return;
  }
  if(p.type==="pass"){if(!x.drew)return;x.drew=null;say(x,name+" passed");step(x,1);show();return}
  if(p.type==="play")play(x,p,hand,q);
}
function play(x,p,hand,q){
  const pid=p.pid,cards=Array.isArray(p.cards)?p.cards.map(String):[];
  if(!cards.length||cards.some(c=>!hand.includes(c))||new Set(cards).size!==cards.length||!legal(cards,q))return;
  const seq=cards.length>1&&val(cards[0])!==val(cards[1]);
  if(seq&&num(cards[0])+num(cards[1])!==num(q.top))cards.sort((a,b)=>num(a)-num(b));
  const n=cards.length,lastC=cards[n-1],v=seq?"":val(lastC),wild=isWild(lastC),left=hand.length-n;
  let color=x.rules.all||v==="PU"?x.color:wild?String(p.color||""):col(lastC);if(!hues(x).includes(color))return;
  const target=String(p.target||"");if(aims(v,x)&&left&&(target===pid||!live(x).includes(target)))return;
  const free=v==="DT"&&left?unlinked(x):[],pair=free.length===2?free:free.length?[target,String(p.target2||"")]:[];
  if(pair.length&&(pair[0]===pair[1]||pair.some(o=>!free.includes(o)))&&free.length>1)return;
  cards.forEach(c=>{hand.splice(hand.indexOf(c),1)});
  const dump=v==="DA"?hand.filter(c=>col(c)===color):[];dump.forEach(c=>{hand.splice(hand.indexOf(c),1)});
  x.discard.push(...dump,...cards);x.color=color;x.drew=null;x.fingers=null;
  let skip=1,point=false,dare=false,hunt=false,moved=[];const empty=!hand.length,others=live(x).filter(o=>o!==pid);
  let msg=K.nameOf(pid)+(p.jump?" jumped in with ":" played ")+(seq?cards.map(num).join(", "):(n>1?n+"× ":"")+nice(cards[0]))+(wild&&v!=="PU"&&!x.rules.all?" → "+COLORS[color].name:"");
  const allHands=f=>{f();x.called={};x.catchable=null;moved=live(x)};
  if(v==="S"){skip=1+n;msg+=" (skip!)";K.FX.play("reject")}
  else if(v==="SE"){skip=0;msg+=". Everybody's skipped!";K.FX.play("reject")}
  else if(v==="V"){if(n%2){x.dir*=-1}if(others.length===1&&n%2)skip=2;msg+=" (reverse!)";K.FX.play("swoosh")}
  else if(DRAWS[v]){const a=DRAWS[v]*n;if(v==="R4"&&n%2)x.dir*=-1;x.pending+=a;msg+=x.pending>a?" · STACK +"+x.pending+"!":"";K.FX.play("vote");K.ANN.say(x.pending>=8?"power_up":"wrong")}
  else if(v==="DA"){msg+=dump.length?" and "+dump.length+" more "+COLORS[color].name:"";K.FX.play("solve")}
  else if(v==="WC"){hunt=true;K.FX.play("vote")}
  else if(v==="T2"&&others.includes(target)){give(x,target,2*n);moved=[target];msg+=". "+K.nameOf(target)+" takes "+2*n;K.FX.play("vote")}
  else if(v==="FL"){if(n%2)allHands(()=>flip(x));msg+=n%2?(x.dark?". Welcome to the dark side!":". Back in the light!"):"";K.cue("danger","swoosh")}
  else if(v==="PT"){point=true;x.links=[];K.FX.play("vote")}
  else if(v==="PU"&&!empty){ /* the side pile starts with the top card of the deck, and keeps going past wilds */
    const cs=[];let c;do{c=drawOne(x);cs.push(c)}while((cs.length<n||isWild(c))&&cs.length<30);
    x.pile={color:isWild(c)?x.color:col(c),cards:cs};msg+=". The pile starts with "+nice(c);K.cue("danger","whoosh")}
  else if(v==="DT"){if(free.length>1){x.links=(x.links||[]).concat([pair]);msg+=". "+pair.map(K.nameOf).join(" and ")+" are drawn together!"}K.cue("danger","vote")}
  else if(v==="DR"){dare=true;K.FX.play("vote")}
  else if(aims(v,x)&&!empty){allHands(()=>{const t=x.hands[target];x.hands[target]=x.hands[pid];x.hands[pid]=t});msg+=". Trades hands with "+K.nameOf(target)+"!";K.cue("danger","swoosh")}
  else if(v==="SH"&&!empty){allHands(()=>{const l=live(x),d=K.shuffle([].concat(...l.map(o=>x.hands[o]))),first=(l.indexOf(pid)+1)%l.length;l.forEach(o=>x.hands[o]=[]);d.forEach((c,i)=>x.hands[l[(first+i)%l.length]].push(c))});msg+=". Every hand gets mixed up!";K.cue("danger","swoosh")}
  else if(v==="0"&&x.rules.zero&&!empty){ /* a zero passes every hand along, the way the game is moving */
    allHands(()=>{const L=live(x),old=L.map(o=>x.hands[o]);L.forEach((o,i)=>{x.hands[L[((i+x.dir)%L.length+L.length)%L.length]]=old[i]})});msg+=". Everybody pass your hand!";K.cue("danger","swoosh");
  }
  else if(v==="7"&&x.rules.seven&&!empty){ /* nobody with 9 cards or more draws again, or a big table never finishes */
    moved=others.filter(o=>x.hands[o].length<9);moved.forEach(o=>give(x,o,n));msg+=". Lucky seven! Everybody else draws "+n;K.FX.play("vote")}
  else K.FX.play(n>1?"solve":"flip");
  if(empty){msg+=home(x,pid);if(x.winner)say(x,msg)}
  if(x.winner)return finish(pid);
  if(!empty&&x.hands[pid].length===1&&!x.called[pid]&&!moved.includes(pid))x.catchable={pid,until:Date.now()+5000};
  if(x.hands[pid].length>2)x.called[pid]=false;
  if(!x.rules.stack&&x.pending>0){ /* classic: the next player just takes them and loses the turn */
    step(x,1);const vic=cur(x);const k=x.pending;give(x,vic,k);x.pending=0;msg+=". "+K.nameOf(vic)+" takes +"+k;moved.push(vic);
  }
  if(hunt){step(x,1);const vic=cur(x);let k=0,c;do{c=drawOne(x);x.hands[vic].push(c);k++}while(col(c)!==color&&k<30);along(x,vic,k);msg+=". "+K.nameOf(vic)+" hunts for "+COLORS[color].name+" and picks up "+k;moved.push(vic)}
  say(x,msg);step(x,empty?Math.max(1,skip):skip);
  if(dare&&live(x).length>1){x.ask={pid:cur(x),by:pid,text:DARES[K.rnd(DARES.length)]};say(x,x.last+". "+K.nameOf(cur(x))+", it's on you!")}
  if(point&&live(x).length>1){x.ask={point:true,by:pid,each:n,picks:{},until:Date.now()+15000};x.fingers=null;say(x,msg+". Everybody point!")}
  push([...new Set([pid].concat(moved))]);if(!mercy(x))show();
}
/* An empty hand wins, unless a partner still has cards. */
function home(x,pid){
  if(!x.team){x.winner=pid;return ""}
  x.out[pid]="home";const mate=x.order.filter(o=>x.team[o]===x.team[pid]&&!gone(x,o));if(!mate.length){x.winner=pid;return ""}
  return ". "+K.nameOf(pid)+" is out! Now "+mate.map(K.nameOf).join(" and ")+" has to finish it.";
}
/* A computer player: plays all it can, saves wilds, sometimes forgets to call its last card, and will catch you. */
function cpu(pid){
  const x=X();if(!x||K.H.phase!=="play"||x.busy||!x.hands[pid]||gone(x,pid))return null;if(M(x))return M(x).cpu(x,pid);
  const c=x.catchable,h=x.hands[pid];
  if(c&&c.pid!==pid&&K.cpu.soon(pid,"catch"+c.until,2.4,7))return {type:"catch"};
  if(c&&c.pid===pid&&K.cpu.soon(pid,"call"+c.until,.5,6))return {type:"call"};
  if(x.ask&&x.ask.point){if(x.ask.picks[pid]||!K.cpu.soon(pid,"point"+x.ask.until,1,3.5))return null;
    const t=live(x).filter(o=>o!==pid&&!(x.team&&x.team[o]===x.team[pid]));t.sort((a,b)=>x.hands[a].length-x.hands[b].length);return {type:"point",target:Math.random()<.5?t[0]:t[K.rnd(t.length)]}}
  if(x.ask)return x.ask.pid===pid&&K.cpu.soon(pid,"dare"+x.n,2,4)?{type:"dared",ok:false}:null;
  if(x.pile){if(pid!==cur(x)||!K.cpu.soon(pid,"t"+x.lastAt+x.last,1.3,3))return null;const ok=h.filter(d=>fits(x,d)).sort((a,b)=>(num(a)==null)-(num(b)==null));
    if(h.length===2&&ok.length&&Math.random()<.6)x.called[pid]=true;return ok.length?{type:"play",cards:[ok[0]]}:{type:"draw"}}
  const q=table_(x);
  if(pid!==cur(x)){if(!x.rules.jump||x.pending)return null;const same=h.find(d=>!isWild(d)&&col(d)===col(q.top)&&val(d)===val(q.top));return same&&K.cpu.soon(pid,"jump"+x.n,2,6)?{type:"play",cards:[same]}:null}
  if(!K.cpu.soon(pid,"t"+x.lastAt+x.last,1.3,3))return null;
  const can=groups(h,q);if(!can.length)return {type:x.drew?"pass":"draw"};
  const foes=live(x).filter(o=>o!==pid&&!(x.team&&x.team[o]===x.team[pid])).sort((a,b)=>x.hands[a].length-x.hands[b].length),min=foes.length?x.hands[foes[0]].length:9;
  const worth=g=>g.length*2-(isWild(g[0])&&!x.rules.all?5:0)-(aims(val(g[0]),x)&&val(g[0])!=="T2"&&min>=h.length-g.length?6:0)+(val(g[0])==="DA"?h.filter(d=>col(d)===col(g[0])).length:0);
  const cards=can.sort((a,b)=>worth(b)-worth(a))[0].slice();if(isWild(cards[0])&&!x.rules.all)cards.length=1;
  const n={};h.forEach(d=>{if(!isWild(d))n[col(d)]=(n[col(d)]||0)+1});const color=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||hues(x)[K.rnd(4)];
  if(h.length-cards.length===1&&Math.random()<.6)x.called[pid]=true;
  if(val(cards[0])==="DT"){const f=unlinked(x),t=foes.filter(o=>f.includes(o)).concat(f.filter(o=>!foes.includes(o)&&o!==pid),f.includes(pid)?[pid]:[]);return {type:"play",cards,color,target:t[0],target2:t[1]}}
  return {type:"play",cards,color,target:foes[0]||live(x).find(o=>o!==pid)};
}
/* How far somebody still was: {n, text}. Smaller is better. */
function left(x,pid){
  const m=M(x);if(m)return m.left(x,pid);if(x.out&&x.out[pid]==="mercy")return {n:999,text:"Too many cards"};
  const c=x.hands[pid].length;return {n:c,text:c?c+(c===1?" card left":" cards left"):"Out"};
}
const winners=x=>x.team&&x.winner?x.order.filter(p=>x.team[p]===x.team[x.winner]):x.winner?[x.winner]:[];
function finish(pid){
  const x=X();x.winner=pid;x.ask=null;const rp={},w=winners(x);w.forEach(p=>rp[p]=3);
  const rest=x.order.filter(id=>!w.includes(id)).sort((a,b)=>left(x,a).n-left(x,b).n);
  if(rest[0])rp[rest[0]]=1;
  K.addScores(rp);K.H.reveal={rp};K.setPhase("result");
}
function pub(){
  const x=X();if(!x)return null;
  return {order:x.order,dir:x.dir,turn:x.turn,top:x.discard.slice(-4),color:x.color,pending:x.pending,counts:x.order.map(id=>x.hands[id].length),
    drawLeft:x.draw.length,hv:x.hv,drew:!!x.drew,drewId:x.drew,last:x.last,lastAt:x.lastAt,catchable:x.catchable&&Date.now()<x.catchable.until?x.catchable:null,
    called:x.called,winner:x.winner,rules:x.rules,mode:x.mode||"",out:x.out||{},dark:!!x.dark,links:x.links||[],pile:x.pile||null,fingers:x.fingers&&Date.now()-x.fingers.at<12000?x.fingers.list:null,
    /* who pointed at who stays secret until everybody has */
    ask:x.ask&&x.ask.point?{point:true,by:x.ask.by,until:x.ask.until,done:Object.keys(x.ask.picks)}:x.ask||null,team:x.team||null,n:x.n||0,extra:M(x)?M(x).pub(x):null};
}

/* ---------- drawing ---------- */
function cardEl(c,o){
  o=o||{};const el=K.el;
  if(!c)return el("div",{class:"uc back"},el("span",{text:"STACK"}));
  const v=val(c),w=isWild(c);
  const e=el(o.button?"button":"div",{type:o.button?"button":null,class:"uc"+(w?" wild":"")+(o.dim?" dim":"")+(o.sel?" sel":"")+(o.cls?" "+o.cls:""),
    style:w?(o.tint?"--cc:"+COLORS[o.tint].hex:""):"--cc:"+COLORS[col(c)].hex,"aria-label":nice(c),onclick:o.onclick||null});
  const sym=SYMS[v]||v;if(sym.length>3)e.classList.add("word");
  if(o.badge)e.append(el("i",{class:"uc-as",text:"= "+o.badge}));
  e.append(el("span",{class:"uc-corner",text:sym}),el("span",{class:"uc-oval"},el("b",{text:sym})),el("span",{class:"uc-corner br",text:sym}));
  return e;
}
const PAIRS=["Aces","Bolts","Comets","Dragons","Eagles"];
function players(x,nameFn,me){
  const el=K.el;const ul=el("div",{class:"uno-players"});
  x.order.forEach((pid,i)=>{
    const n=x.counts[i];
    ul.append(el("div",{class:"uno-p"+(i===x.turn?" turn":"")+(pid===me?" me":"")+(n===1&&!x.mode?" one":"")+(gone(x,pid)?" gone":"")},
      el("b",{text:nameFn(pid)+(x.team?" · "+PAIRS[x.team[pid]]:"")+(x.links&&mate(x,pid)?" 🔗 "+nameFn(mate(x,pid)):"")}),el("span",{class:"uno-count"},...(x.mode?[document.createTextNode(M(x).tag(x,pid))]:gone(x,pid)?[document.createTextNode(x.out[pid]==="home"?"Finished!":"Out")]:[el("i",{text:"🂠"}),document.createTextNode(" "+n)])),
      n===1&&!x.mode?el("small",{text:x.called[pid]?"LAST CARD!":"1 card"}):null));
  });
  return ul;
}
function table(x,nameFn,big){
  if(x.mode&&M(x).table)return M(x).table(x,nameFn,big);
  const el=K.el;const top=x.top[x.top.length-1];
  const draw=el("div",{class:"uno-draw"});for(let i=0;i<Math.min(5,Math.ceil(x.drawLeft/20)+1);i++)draw.append(el("div",{class:"uc back",style:`transform:translate(${-i*2}px,${-i*2}px)`},el("span",{text:"STACK"})));
  draw.append(el("small",{text:x.drawLeft+" left"}));
  const pile=el("div",{class:"uno-pile"});
  x.top.forEach((c,i)=>{const last=i===x.top.length-1;pile.append(cardEl(c,{tint:last&&isWild(c)?x.color:null,cls:"p"+(x.top.length-1-i)+(last?" lastc":"")}))});
  const ring=el("div",{class:"uno-color",style:"--cc:"+COLORS[x.color].hex},el("span",{text:COLORS[x.color].name}));
  const dir=el("div",{class:"uno-dir"+(x.dir<0?" ccw":"")},el("span",{text:x.dir>0?"↻":"↺"}));
  const t=el("div",{class:"uno-table"+(big?" big":"")+(x.dark?" dark":"")},draw,pile,el("div",{class:"uno-side"},x.mode||x.rules.all?null:ring,x.mode?null:dir));
  if(x.pending)t.append(el("div",{class:"uno-pending"},el("b",{text:"+"+x.pending}),el("small",{text:"stacked!"})));
  return t;
}

/* Party cards: the side pile, or who got pointed at. Null when there is neither. */
function side_(x,nameFn){
  const el=K.el,g=(t,...kids)=>el("div",{class:"uno-group"},el("small",{text:t}),...kids);
  if(x.pile){const n=x.pile.cards.length;return el("div",{class:"uno-laid party"},g("Pile Up · "+COLORS[x.pile.color].name+" · "+n+(n===1?" card":" cards"),el("div",{class:"uno-mini"},...x.pile.cards.slice(-9).map(c=>cardEl(c)))))}
  if(x.fingers&&x.fingers.length&&!x.ask)return el("div",{class:"uno-laid party"},...x.fingers.map(f=>g(nameFn(f.pid)+" draws "+f.n,el("span",{text:"👉 from "+f.by.map(nameFn).join(", ")}))));
  return null;
}

/* ---------- TV screens ---------- */
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el,n=K.nameOf;if(!x)return;const p=pub();
  if(h.phase==="play"){
    main.append(el("p",{class:"eyebrow",text:"Stack · "+(x.mode?M(x).title(x):(x.dir>0?"clockwise":"counterclockwise")+(x.dark?" · the dark side":"")+(x.links||[]).map(l=>" · 🔗 "+l.map(n).join(" + ")).join(""))}),
      el("p",{class:"big-msg",text:x.ask&&x.ask.point?"Point at somebody on your phone! "+p.ask.done.length+" of "+live(x).length+" in":x.pile?n(cur(x))+": add a "+COLORS[x.pile.color].name+" card or take the pile!":x.ask?"Dare for "+n(x.ask.pid)+": "+x.ask.text:x.pending?n(cur(x))+": stack it or take +"+x.pending+"!":n(cur(x))+"'s turn"}),table(p,n,true));
    if(x.last&&Date.now()-x.lastAt<15000)main.append(el("p",{class:"uno-last",text:x.last}));
    const sp=side_(p,n);if(sp)main.append(sp);
    if(x.mode&&M(x).tv)M(x).tv(main,p,n);
    if(p.catchable)main.append(el("p",{class:"uno-catch",text:n(p.catchable.pid)+" has 1 card and didn't call it! Catch them on your phone!"}));
    side.append(el("div",{class:"panel"},el("h3",{text:"Players"}),players(p,n,null)),K.errLine());
    return;
  }
  if(h.phase==="result"){
    const w=winners(x);main.append(el("p",{class:"verdict win",text:w.map(n).join(" and ")+(x.mode?M(x).won:" went out! 🏆")}),table(p,n,false));
    const ul=el("ul",{class:"turn-log"});x.order.map(id=>[id,w.includes(id)?{n:-1,text:"Winner!"}:left(x,id)]).sort((a,b)=>a[1].n-b[1].n).forEach(([id,c])=>ul.append(el("li",{class:c.n>0?"k-skip":"k-got"},el("span",{text:n(id)}),el("b",{text:c.text}))));
    main.append(el("div",{class:"panel"},el("h3",{text:"How it ended"}),ul));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.mode?"Winning: +3. Closest after that: +1.":"Going out first: +3. Fewest cards left after that: +1."}));main.append(sb);K.resultFooter(main);
  }
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="play"||K.mode!=="host")return;const x=h.ext;
  if(x&&x.catchable&&Date.now()>=x.catchable.until){x.catchable=null;K.broadcast();K.renderHost()}
  if(x&&x.ask&&x.ask.point&&Date.now()>=x.ask.until)pointed(x);
}

/* ---------- phones ---------- */
let sel=[],pendingOut=[],wildPick=null,lastRound=null,dealtRound=null,lastFetch=0,sentAt=0,sentAtV=0,rulesOpen=false,finger=null,linkA=null;
function renderPlayer(v,s){
  const x=s.ext,el=K.el,P=K.P;if(!x)return;const rn=pid=>K.rosterName(s,pid);x.rules=x.rules||{};
  const card=K.card();
  if(!card){if(K.cardErr())v.append(el("div",{class:"panel"},el("p",{class:"status err",text:K.cardErr()}),el("button",{class:"btn-felt",text:"Try again",onclick:K.retryCard})));else v.append(el("p",{class:"status on-felt",text:"Dealing…"}));return}
  if(lastRound!==s.round){lastRound=s.round;sel=[];pendingOut=[];wildPick=null;rulesOpen=false;finger=linkA=null}
  const me=P.pid;const mine=x.order.indexOf(me);
  if(card.watch||mine<0){v.append(table(x,rn,false),players(x,rn,null),el("p",{class:"sub",text:"You're watching this game."}));return}
  const want=(x.hv||{})[me]||0;
  if((card.v||0)<want&&!P.fetching&&Date.now()-lastFetch>600){lastFetch=Date.now();K.retryCard()}
  if(pendingOut.length&&((card.v||0)>sentAtV||Date.now()-sentAt>5000))pendingOut=[];
  const hand=sortHand(card.hand.filter(c=>!pendingOut.includes(c)));
  if(s.phase==="result"){
    const w=winners(x),won=w.includes(me),end=x.mode?M(x).won:" went out!";
    v.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?(x.mode?"You won! 🏆":"You went out! 🏆"):w.map(rn).join(" and ")+end}),K.myScore(s));return;
  }
  const more=tips(x);
  const how=more.length?el("details",{class:"uno-how",open:rulesOpen?"":null},el("summary",{text:"This level's rules"}),el("ul",null,...more.map(t=>el("li",{text:t})))):null;
  if(how)how.addEventListener("toggle",()=>{rulesOpen=how.open});
  if(x.mode){M(x).phone(v,x,hand,{me,rn,fresh:(card.v||0)>=want,round:s.round});v.append(players(x,rn,me),how||"");return}
  const top=x.top[x.top.length-1],q={top,color:x.color,pending:x.pending,rules:x.rules,drew:x.drewId},out=gone(x,me);
  const myTurn=x.turn===mine&&!x.ask&&!out,pile=x.pile,jump=!myTurn&&!out&&!x.ask&&!x.pile&&x.rules.jump&&!x.pending?hand.find(c=>!isWild(c)&&col(c)===col(top)&&val(c)===val(top)):null;
  v.append(table(x,rn,false));const sp=x.pile||!myTurn?side_(x,rn):null;if(sp)v.append(sp);
  if(!x.ask)finger=null;
  if(out){v.append(el("p",{class:"status on-felt",text:x.out[me]==="home"?"You're out! Your partner has to finish it.":"Too many cards. You're out of this one."}),players(x,rn,me),how||"");return}
  if(x.ask&&x.ask.point){const done=finger||x.ask.done.includes(me);
    v.append(el("div",{class:"panel uno-dare"},el("p",{class:"eyebrow",text:"Point Taken"}),el("p",{class:"big-msg",text:done?(finger?"You're pointing at "+rn(finger)+".":"Your finger is in."):"Point at somebody!"}),
      el("p",{text:done?"Waiting for everybody else…":"They draw a card for every finger on them."}),done?"":whoRow(x,rn,me,t=>{finger=t;K.act("point",{target:t});K.FX.vibrate(20);K.renderPlayer()})))}
  else if(x.ask){const mineToo=x.ask.pid===me;
    v.append(el("div",{class:"panel uno-dare"},el("p",{class:"eyebrow",text:mineToo?"You've been dared":"Dare for "+rn(x.ask.pid)}),el("p",{class:"big-msg",text:x.ask.text}),
      ...(mineToo?[el("button",{class:"btn-big got-btn",text:"I did it!",onclick:()=>K.act("dared",{ok:true})}),el("button",{class:"btn-felt",text:"Draw 3 instead",onclick:()=>K.act("dared",{ok:false})})]:[])))}
  if(x.catchable&&x.catchable.pid!==me)v.append(el("button",{class:"btn-big buzz-btn",text:"Catch "+rn(x.catchable.pid)+"!",onclick:()=>{K.act("catch",{});K.FX.vibrate([50,30,50])}}));
  if(jump)v.append(el("button",{class:"btn-big buzz-btn",text:"Jump in with "+nice(jump)+"!",onclick:()=>{pendingOut=[jump];sentAt=Date.now();sentAtV=card.v||0;K.act("play",{cards:[jump]});K.FX.vibrate([30,20,30]);K.renderPlayer()}}));
  if(!x.ask)v.append(el("p",{class:"status on-felt"+(myTurn?" your-turn":""),text:myTurn?(pile?(hand.some(c=>fits(x,c))?"Your turn! Add a "+COLORS[pile.color].name+" card to the pile.":"Your turn! No "+COLORS[pile.color].name+", so the pile is yours."):x.pending?(x.rules.stack?"Stack a draw card or take +":"Take +")+x.pending+".":x.drew?"Play a card or pass.":"Your turn! Tap cards to pick, then Play."):rn(x.order[x.turn])+"'s turn."}));
  /* a card can be picked when it can still go down with the ones already picked */
  sel=sel.filter(c=>hand.includes(c));
  const playable=c=>{if(!myTurn)return false;if(pile)return !sel.length&&fits(x,c);const need=x.drew&&x.rules.drawMode==="one"?x.drewId:null;return need&&c!==need&&!sel.includes(need)?joins(need,sel.concat(c),hand,q):joins(c,sel,hand,q)};
  const row=el("div",{class:"hand uno-hand"+(dealtRound!==s.round?" deal-in":"")});if(dealtRound!==s.round)dealtRound=s.round;
  hand.forEach(c=>{const on=sel.includes(c);const ok=on||playable(c);
    row.append(cardEl(c,{button:true,dim:myTurn&&!ok,sel:on,onclick:()=>{
      wildPick=linkA=null;if(on){sel=sel.filter(z=>z!==c)}else if(ok){sel.push(c);K.FX.play("tap")}else{K.FX.play("reject");return}
      K.renderPlayer();
    }}))});
  v.append(row);
  const acts=el("div",{class:"uno-acts"});
  if(myTurn&&sel.length){
    const lastC=sel[sel.length-1],wild=isWild(lastC)&&!x.rules.all&&val(lastC)!=="PU",free=val(lastC)==="DT"&&hand.length>sel.length?unlinked(x):[],same=sel.every(c=>val(c)===val(lastC)),aim=same&&aims(val(lastC),x)&&hand.length>sel.length;
    if(pile)acts.append(el("button",{class:"btn-big got-btn",text:"Add "+nice(sel[0]),onclick:()=>send()}));
    else if(!legal(sel,q))acts.append(el("p",{class:"sub",text:"Keep picking. Those cards need one more."}));
    else if(wild&&!wildPick){
      const pick=el("div",{class:"uno-wild"});hues(x).forEach(k=>pick.append(el("button",{type:"button",style:"--cc:"+COLORS[k].hex,text:COLORS[k].name,onclick:()=>{wildPick=k;aim||free.length>2?K.renderPlayer():send()}})));
      acts.append(el("p",{class:"sub",text:val(lastC)==="WC"?"Pick the color they have to find:":"Pick the new color:"}),pick);
    }else if(free.length>2){
      const pick=el("div",{class:"uno-who"});free.filter(p=>p!==linkA).forEach(p=>pick.append(el("button",{class:"btn-felt",type:"button",text:(p===me?"You":rn(p))+" · "+x.counts[x.order.indexOf(p)],onclick:()=>{if(linkA)send(linkA,p);else{linkA=p;K.renderPlayer()}}})));
      acts.append(el("p",{class:"sub",text:linkA?"Link "+(linkA===me?"yourself":rn(linkA))+" with who?":"Link who? Pick two."}),pick);
    }else if(aim)acts.append(el("p",{class:"sub",text:val(lastC)==="T2"?"Who takes "+2*sel.length+"?":"Trade hands with who?"}),whoRow(x,rn,me,send));
    else acts.append(el("button",{class:"btn-big got-btn",text:"Play "+(sel.length>1?sel.length+" cards":nice(sel[0])),onclick:()=>send()}));
  }
  function send(target,target2){K.act("play",{cards:sel.slice(),color:wildPick,target:target||null,target2:target2||null});linkA=null;pendingOut=pendingOut.concat(sel);sentAt=Date.now();sentAtV=card.v||0;sel=[];wildPick=null;K.FX.vibrate(15);K.renderPlayer()}
  if(myTurn&&!sel.length){
    if(pile){if(!hand.some(c=>fits(x,c)))acts.append(el("button",{class:"btn-big buzz-btn",text:"Take the pile · "+pile.cards.length+(pile.cards.length===1?" card":" cards"),onclick:()=>{K.act("draw",{});K.FX.play("lose")}}))}
    else if(x.pending)acts.append(el("button",{class:"btn-big buzz-btn",text:"Take +"+x.pending,onclick:()=>{K.act("draw",{});K.FX.play("lose")}}));
    else if(!x.drew)acts.append(el("button",{class:"btn-felt",text:x.rules.blast?"Fire the cannon":"Draw",onclick:()=>{K.act("draw",{});K.FX.play("deal")}}));
    else acts.append(el("button",{class:"btn-chalk",text:"Pass",onclick:()=>{K.act("pass",{})}}));
  }
  if(hand.length<=2&&!(x.called||{})[me])acts.append(el("button",{class:"btn-felt last-call",text:"Call LAST CARD!",onclick:()=>{K.act("call",{});K.FX.play("accept")}}));
  v.append(acts,players(x,rn,me),how||"");
}
/* a button for everybody else still in the game */
function whoRow(x,rn,me,go){const r=K.el("div",{class:"uno-who"});x.order.forEach((p,i)=>{if(p!==me&&!gone(x,p))r.append(K.el("button",{class:"btn-felt",type:"button",text:rn(p)+(x.mode?"":" · "+x.counts[i]),onclick:()=>go(p)}))});return r}

/* what the modes in stack-phase.js and stack-count.js work with */
const S={get K(){return K},COLORS,LIGHT,val,num,col,isWild,nice,cardEl,sortHand,table,push,drawOne,give,say,show,cur,step,finish,whoRow,refill};

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Stack",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV shows the piles; your hand stays on your phone. 2 to 10 players."},
    rules:["Match the top card by color or by number/symbol. Wilds go on anything and you pick the color.","Stack it: play a +2 or +4 on a +2 or +4, and the next player has to stack again or take them all.","Doubles, triples and more: play every card with the same number or symbol at once.","Skip skips the next player, Reverse flips the direction.","Levels add their own rules: special cards, a dark side, dares, partners, phases to finish, or a race to 12. Your phone lists them.","Down to one card? Hit Call LAST CARD! on your phone, or anyone can catch you for +2. First to empty their hand wins."]},
  defaults:{start:7,stack:true,multi:true,drawMode:"one",zero:false,seven:false,wilds:0,acts:0,plain:false,
    swap7:false,brutal:false,mercy:0,tricks:false,all:false,flip:false,dares:false,jump:false,blast:false,runs:false,up:false,sum:false,party:false,teams:false,mode:"",phases:"3",stash:8},
  thaw(x,cards){if(x.ask&&x.ask.point)x.ask.until=Date.now()+25000;ver=Math.max(ver,0,...Object.values(x.hv))+1;x.order.forEach(pid=>{cards[pid]={hand:x.hands[pid].slice(),v:ver};x.hv[pid]=ver});queue=Promise.resolve()},
  startPhase:"play",cardPhases:["play","result"],
  /* who loses a chance when a hand ends: the half of the table furthest from winning */
  handLosers(){const x=X(),w=winners(x),s={};x.order.forEach(p=>s[p]=w.includes(p)?1:-left(x,p).n);return GN_LIVES.half(s)},
  init(core){K=core;setInterval(tick,500)},
  cpu,cfgRows,deal,
  /* under a player on the TV's stage: how they're doing */
  tag(id){const x=X();if(!x)return "";if(x.mode)return M(x).tag(pub(),id);if(gone(x,id))return x.out[id]==="home"?"Finished!":"Out";const n=x.hands[id]?x.hands[id].length:0;return (x.team?PAIRS[x.team[id]]+" · ":"")+n+(n===1?" card!":" cards")+(mate(x,id)?" 🔗":"")},
  pub,onAct,renderHost,renderPlayer,
  scene(phase){if(phase==="play")return ["Stack","Cards are dealt"];if(phase==="result")return ["Out!","Stack"];return null},
  music(ph){return ph==="result"?["party",0.33]:["lobby",0.18]}
};
})();
