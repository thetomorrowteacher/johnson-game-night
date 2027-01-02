/* Frontin' (id "front"): everybody gets a made-up page and talks through it, and at the end the room guesses who was behind which one.
   Three questions. For each: everybody posts an answer as their page (post), everybody gives one heart (heart), the top page is named and picks the next question (top).
   Then every phone guesses who's who (who), and the TV opens the doors one at a time (unmask).
   Who is behind a page stays on the TV's own side until its door opens: pub() never says it, and neither may anything on the screen.
   A phone knows its own page because it is the only page on the table that was on its private card. Hearts become points at the very end for the same reason.
   The pages are in front-pages.js, the questions in front-questions.js, the rules without a screen in front-sim.js. */
(function(){
"use strict";
const ID="front",Q=window.GN_KIT,F=window.GN_FRONT,PG=F.pages;
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),has=(l,v)=>l.includes(v);
const room=x=>F.rooms.find(r=>r.id===x.room)||F.rooms[0];
const pageOf=(x,pid)=>{const g=Object.keys(x.own).find(k=>x.own[k]===pid);return g==null?null:Number(g)};
const people=x=>x.ids.concat(x.fans),here=(x,l)=>{const h=Q.here(),on=l.filter(id=>has(h,id));return on.length?on:l};
const push=()=>{K.broadcast();K.renderHost()};
const arm=(x,secs,wait)=>{x.tok++;x.startsAt=now()+(wait||0);x.endsAt=x.startsAt+secs*1000;x.lastSec=null;x.allAt=0;x.in={}};

function cfgRows(box,c,set,segRow){
  box.append(segRow("Questions",[[2,"2"],[3,"3"],[4,"4"]],c.count,set("count")));
  box.append(segRow("Time to answer",[[30,"30 s"],[45,"45 s"],[75,"75 s"]],c.secs,set("secs"),"It moves on as soon as everybody has posted."));
}

/* ---------- setting up ---------- */
async function deal(all){
  const c=K.cfg(ID),hum=K.cpu.humans(all),line=K.shuffle(hum).concat(K.shuffle(all.filter(p=>!has(hum,p)))),ids=K.shuffle(line.slice(0,F.MAX)),fans=line.slice(F.MAX);
  const deck=K.shuffle(PG.map((_,i)=>i)),opts={},muse={},rm=F.rooms.some(r=>r.id===c.room)?c.room:F.rooms[0].id;
  ids.forEach((id,i)=>{opts[id]=deck.slice(i*2,i*2+2);muse[id]=ids[(i+1)%ids.length]});
  const sounds=F.rooms.find(r=>r.id===rm).rule==="muse";
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(all.map(id=>[id,opts[id]?Object.assign({opts:opts[id]},sounds?{muse:muse[id]}:{}):{fan:1}]))});
  K.H.round=r.round;
  K.H.ext={room:rm,ids,fans,opts,own:{},ring:[],wall:deck.slice(-8),count:c.count||3,secs:c.secs||45,n:-1,tok:0,in:{},q:null,posts:[],likes:[],hearts:{},guess:{},i:0,st:"",done:{},startsAt:0,endsAt:0};
  arm(X(),20,3400);K.setPhase("page");
}
/* ---------- the night, step by step ---------- */
function fresh(x,n){const qs=room(x).q,seen=K.H.frontSeen=K.H.frontSeen||{},s=seen[x.room]=seen[x.room]||[],idx=qs.map((_,i)=>i).filter(i=>!x.posts.some(p=>p.q===i));
  const a=K.shuffle(idx.filter(i=>!has(s,i))),b=K.shuffle(idx.filter(i=>has(s,i)));return a.concat(b).slice(0,n)}
function seatPages(x){x.ids.forEach(id=>{if(pageOf(x,id)==null)x.own[x.opts[id][K.rnd(2)]]=id});x.ring=K.shuffle(Object.keys(x.own).map(Number));ask(x,fresh(x,1)[0],0)}
function ask(x,q,wait){
  x.n++;x.q=q;const s=K.H.frontSeen[x.room];if(s.length>=room(x).q.length-1)s.length=0;if(!has(s,q))s.push(q);
  x.posts.push({q,t:{}});x.likes.push({});arm(x,x.secs,wait==null?2200:2000);K.setPhase("post");
}
const cur=x=>x.posts[x.n];
/* somebody who didn't make it in time still gets a post, or the empty spot would say whose page it is */
function spare(x){const used=Object.values(cur(x).t),l=room(x).q[x.q].s,f=l.filter(t=>!has(used,t));return K.shuffle(f.length?f:l)[0]}
function toHeart(x){const t=cur(x).t;x.ring.forEach(g=>{if(!t[g])t[g]=spare(x)});x.order=K.shuffle(x.ring);arm(x,14+2*x.ring.length,600);K.FX.play("transition");K.setPhase("heart")}
const heartsOf=(x,n)=>{const c={};Object.values(x.likes[n]).forEach(g=>c[g]=(c[g]||0)+1);return c};
function toTop(x){
  const c=heartsOf(x,x.n),max=Math.max(0,...x.ring.map(g=>c[g]||0)),best=K.shuffle(x.ring.filter(g=>(c[g]||0)===max));
  x.ring.forEach(g=>{x.hearts[g]=(x.hearts[g]||0)+(c[g]||0)});x.top=best[0];x.order=x.order.slice().sort((a,b)=>(c[b]||0)-(c[a]||0)||(a===x.top?-1:b===x.top?1:0));
  x.last=x.n>=x.count-1;x.next=x.last?[]:fresh(x,3);x.taps={};arm(x,x.last?7:12);Q.rec("tada",{vol:.25,len:1.4},"accept");K.setPhase("top");
}
function afterTop(x){
  if(K.H.phase!=="top")return;
  if(x.last){const k=Math.min(F.GUESSES,x.ring.length-1);x.ring=K.shuffle(x.ring);arm(x,16+9*k,2400);return K.setPhase("who")}
  const want=x.taps[x.own[x.top]];ask(x,x.next[want==null?K.rnd(x.next.length):want]);
}
function toUnmask(x){
  x.i=0;x.order=x.ring.slice().sort((a,b)=>(x.hearts[a]||0)-(x.hearts[b]||0));x.st="ask";arm(x,pace(x),2200);K.setPhase("unmask");
}
const pace=x=>x.ring.length>7?3:4.2;
const tally=(x,g)=>{const c={};Object.values(x.guess).forEach(m=>{if(m[g])c[m[g]]=(c[m[g]]||0)+1});return Object.entries(c).sort((a,b)=>b[1]-a[1])};
const fooled=(x,g)=>tally(x,g).reduce((s,[id,n])=>s+(id===x.own[g]?0:n),0);
function step(x){
  if(K.H.phase!=="unmask")return;
  if(x.st==="ask"){x.st="open";const g=x.order[x.i];x.done[g]=x.own[g];arm(x,pace(x));if(fooled(x,g)){Q.rec("tada",{vol:.3,len:1.4},"accept");if(!tally(x,g).some(([id])=>id===x.own[g]))K.FX.confetti(30)}else K.FX.play("accept");return push()}
  x.i++;if(x.i>=x.order.length)return finish(x);x.st="ask";arm(x,pace(x));K.FX.play("transition");push();
}
function totals(x){
  const r={};people(x).forEach(id=>r[id]={h:0,f:0,ok:0});
  x.ring.forEach(g=>{const id=x.own[g];r[id].h=x.hearts[g]||0;r[id].f=fooled(x,g)});
  Object.entries(x.guess).forEach(([id,m])=>{if(r[id])r[id].ok=Object.entries(m).filter(([g,w])=>x.own[g]===w).length});
  Object.values(r).forEach(v=>v.sum=v.h+v.f+v.ok);return r;
}
function finish(x){
  const t=totals(x),rp={},max=Math.max(...Object.values(t).map(v=>v.sum));Object.entries(t).forEach(([id,v])=>{if(v.sum)rp[id]=v.sum});
  x.sum=t;x.win=Object.keys(t).filter(id=>t[id].sum===max);x.endsAt=0;K.addScores(rp);K.H.reveal={rp,win:x.win[0]};K.setPhase("result");
}

/* ---------- the clock ---------- */
const NEXT={page:seatPages,post:toHeart,heart:toTop,top:afterTop,who:toUnmask,unmask:step};
const ready=(x,ph,id)=>ph==="who"?Object.keys(x.guess[id]||{}).length>=listOf(x,id).length:!!x.in[id];
const listOf=(x,id)=>F.turn(x.ring,pageOf(x,id),x.fans.indexOf(id));
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host"||!NEXT[h.phase])return;
  const x=h.ext;if(!x||!x.endsAt||now()<x.startsAt)return;const ph=h.phase;
  const left=ph==="unmask"?(x.endsAt-now())/1000:Q.tvClock("frTimer",x,5);
  if(ph!=="unmask"){
    const l=here(x,ph==="page"||ph==="post"?x.ids:people(x)),all=l.every(id=>ready(x,ph,id))&&!(ph==="top"&&x.last);
    if(!all)x.allAt=0;else if(!x.allAt)x.allAt=now();else if(now()-x.allAt>1100)return NEXT[ph](x);
  }
  if(left<=0)NEXT[ph](x);
}

/* ---------- what the phones send ---------- */
function onAct(p){
  const x=X(),ph=K.H.phase,id=p.pid;if(!x||!has(people(x),id))return;const g=Number(p.g),had=x.in[id],ok=()=>{x.in[id]=1;if(!had)K.FX.play("vote");push()};
  if(ph==="page"&&p.type==="page"){if(!x.opts[id]||!has(x.opts[id],g))return;const o=pageOf(x,id);if(o!=null)delete x.own[o];x.own[g]=id;return ok()}
  if(p.tok!==x.tok)return;
  if(ph==="post"&&p.type==="post"){const mine=pageOf(x,id);if(mine==null)return;const f=F.fix(room(x).rule,p.t);if(f.no)return;cur(x).t[mine]=f.t;return ok()}
  if(ph==="heart"&&p.type==="heart"){if(!has(x.ring,g)||x.own[g]===id)return;x.likes[x.n][id]=g;return ok()}
  if(ph==="top"&&p.type==="next"){if(!x.next[g]&&x.next[g]!==0)return;x.taps[id]=g;x.in[id]=1;return push()}
  if(ph==="who"&&p.type==="who"){const l=listOf(x,id),m={},used=[id];l.forEach(q=>{const w=p.m&&p.m[q];if(w&&has(x.ids,w)&&!has(used,w)){m[q]=w;used.push(w)}});x.guess[id]=m;if(Object.keys(m).length>=l.length)return ok();delete x.in[id];return push()}
}

/* ---------- computer players ---------- */
function cpu(pid){
  const x=X();if(!x||!x.endsAt||now()<x.startsAt)return null;const ph=K.H.phase,mine=pageOf(x,pid),any=l=>l[K.rnd(l.length)],soon=(a,b)=>K.cpu.soon(pid,ph+x.tok,a,b);
  if(x.in[pid])return null;
  if(ph==="page")return x.opts[pid]&&soon(2,6)?{type:"page",g:any(x.opts[pid])}:null;
  if(ph==="post")return mine!=null&&soon(6,16)?{type:"post",tok:x.tok,t:spare(x)}:null;
  if(ph==="heart")return soon(4,11)?{type:"heart",tok:x.tok,g:any(x.ring.filter(g=>g!==mine))}:null;
  if(ph==="top")return !x.last&&soon(2,6)?{type:"next",tok:x.tok,g:K.rnd(x.next.length)}:null;
  if(ph==="who"&&soon(8,18)){const k=(K.cpu.skill==null?.6:K.cpu.skill)*.6,m={},l=listOf(x,pid),used=[pid];
    l.forEach(g=>{if(Math.random()<k){m[g]=x.own[g];used.push(x.own[g])}});l.forEach(g=>{if(!m[g]){m[g]=any(x.ids.filter(i=>!has(used,i)));used.push(m[g])}});return {type:"who",tok:x.tok,m}}
  return null;
}

/* what every phone may see. Nothing in here says who is behind a door that hasn't opened */
function pub(){
  const x=X();if(!x||!x.ids)return null;const ph=K.H.phase,r=room(x),p=cur(x),show=ph==="heart"||ph==="top",c=ph==="top"?heartsOf(x,x.n):null,g=x.order&&x.order[x.i];
  const o={room:r.id,name:r.name,rule:r.rule,ids:x.ids,fans:x.fans,n:x.n,count:x.count,tok:x.tok,in:ph==="top"?[]:Object.keys(x.in),startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),ring:ph==="page"?[]:x.ring};
  if(p&&ph!=="page"){o.q=r.q[x.q].q;if(ph==="post")o.s=r.q[x.q].s}
  if(show)o.posts=x.order.map(g=>({g,t:p.t[g],h:c?c[g]||0:0}));
  if(ph==="top"){o.top=x.top;o.last=x.last;o.next=x.next.map(i=>r.q[i].q)}
  if(ph==="who"||ph==="unmask")o.said=Object.fromEntries(x.ring.map(g=>[g,x.posts.map(p=>p.t[g])]));
  if(ph==="unmask"){o.i=x.i;o.at=g;o.st=x.st;o.done=x.done}
  if(ph==="result"){o.done=x.done;o.sum=x.sum;o.win=x.win}
  return o;
}

/* ---------- drawing, for both screens ---------- */
const el=(...a)=>K.el(...a),nm=id=>K.nameOf(id);
const face=(g,c)=>el("img",{class:"fr-pic"+(c?" "+c:""),src:PG[g].src+"?v=1",alt:"",width:"256",height:"256",decoding:"async"});
const cnt=(n,w)=>n+" "+w+(n===1?"":/s$/.test(w)?"es":"s");
const hearts=n=>el("span",{class:"fr-h"+(n?"":" none"),role:"img","aria-label":cnt(n,"heart")},el("i",{text:"♥"}),el("b",{text:String(n)}));

/* ---------- the TV ---------- */
const timer=x=>el("div",{class:"timer",id:"frTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(now(),x.startsAt))/1000))});
const head=(x,a,b,t)=>el("div",{class:"fr-head"},el("div",null,el("p",{class:"eyebrow",text:a}),el("p",{class:"big-msg",text:b})),t?timer(x):null);
const crew=(x,l,t)=>el("div",{class:"panel"},el("h3",{text:t}),K.chipsFor(K.H.roster.filter(r=>has(l,r.pid)),r=>ready(x,K.H.phase,r.pid)));
let drew="";
function renderHost(main,side){
  const h=K.H,x=X(),ph=h.phase;if(!x||!x.ids)return;const r=room(x),eye="Question "+(x.n+1)+" of "+x.count+" · "+r.name,key=h.round+ph+x.tok,pop=drew!==key?" pop":"";drew=key;
  if(ph==="page"){
    main.append(head(x,"Checking in","Pick a page on your phone",1),el("p",{class:"fr-line",text:"That's who you are tonight. Don't tell anybody which one is yours."}),
      el("div",{class:"fr-wall","aria-hidden":"true"},...x.wall.map(g=>el("div",{class:"fr-door"},face(g),el("b",{text:PG[g].n})))));
    side.append(crew(x,x.ids,"Checked in"));return;
  }
  if(ph==="post"){
    const n=x.ids.filter(id=>x.in[id]).length;
    main.append(head(x,eye,r.q[x.q].q,1),el("div",{class:"fr-typing",role:"img","aria-label":n+" of "+x.ids.length+" have posted"},...x.ids.map((_,i)=>el("span",{class:i<n?"on":""},i<n?"♥":el("i",null,el("u"),el("u"),el("u"))))),
      el("p",{class:"fr-line",text:{three:"Three words at most.",emoji:"Only emojis. No words.",muse:"Your phone says who to sound like."}[r.rule]||"Answer on your phone, and don't sound like you."}));
    side.append(crew(x,x.ids,"Posted"));return;
  }
  if(ph==="heart"||ph==="top"){
    const c=ph==="top"?heartsOf(x,x.n):null,n=x.order.length;
    main.append(ph==="heart"?head(x,r.q[x.q].q,"Give one heart to the answer you like best",1):head(x,r.q[x.q].q,PG[x.top].n+" is the top page!",!x.last),
      el("div",{class:"fr-feed"+pop+(n>9?" lots":n>6?" many":n<5?" few":""),style:"--n:"+n},...x.order.map((g,i)=>el("div",{class:"fr-post"+(c&&g===x.top?" top":""),style:"--i:"+i},face(g),el("div",null,el("b",{text:PG[g].n}),el("p",{class:r.rule==="emoji"?"emo":"",text:cur(x).t[g]})),c?hearts(c[g]||0):null))));
    if(ph==="heart")side.append(crew(x,people(x),"Gave a heart"));
    else side.append(el("div",{class:"panel fr-next"},el("h3",{text:x.last?"That was the last one":"What's next?"}),...(x.last?[el("p",{class:"sub",text:"Now guess who was behind every page."})]:[...x.next.map(i=>el("p",{text:r.q[i].q})),el("p",{class:"sub",text:"Everybody, tap the one you want. The top page's tap is the one that counts."})])),
      el("button",{class:"btn-big",text:x.last?"Guess who's who":"Next question",onclick:()=>afterTop(x)}));
    return;
  }
  if(ph==="who"){
    main.append(head(x,"Everybody was frontin'","Who's behind every page?",1),el("div",{class:"fr-wall all"+pop+(x.ring.length<7?" few":x.ring.length>8?" lots":""),style:"--n:"+x.ring.length},...x.ring.map(g=>el("div",{class:"fr-door"},face(g),el("b",{text:PG[g].n}),...x.posts.map(p=>el("p",{text:p.t[g]}))))));
    side.append(crew(x,people(x),"Done guessing"));return;
  }
  if(ph==="unmask"){
    const g=x.order[x.i],id=x.own[g],open=x.st==="open",t=tally(x,g),all=t.reduce((a,[,n])=>a+n,0),f=fooled(x,g),one=t.length===1&&t[0][0]!==id&&all>1;
    main.append(head(x,"Door "+(x.i+1)+" of "+x.order.length,open?"It was "+nm(id)+"!":"Who is "+PG[g].n+"?"),
      el("div",{class:"fr-open"+(open?" on":"")},el("div",{class:"fr-big"},face(g),el("b",{text:PG[g].n}),...x.posts.map(p=>el("p",{text:"“"+p.t[g]+"”"}))),
        el("div",{class:"fr-guesses"},open?Q.shot(id,f?"win":"shock","med",nm(id)):el("div",{class:"fr-shut",role:"img","aria-label":"A closed door"},el("i"),el("span",{text:"?"})))),
      el("p",{class:"fr-line",text:!open?all?"The room says: "+t.map(([w,n])=>nm(w)+(n>1?" ("+n+")":"")).join(", "):"Nobody had a guess.":one?"Every single guess was "+nm(t[0][0])+". Explain that.":f?"Fooled "+cnt(f,"guesser")+(f===all?". That's everybody!":"."):all?"Nobody was fooled. Not even a little.":"Nobody had a guess."}));
    side.append(el("div",{class:"panel fr-key"},el("h3",{text:"Doors open"}),...x.order.map((q,i)=>el("p",{class:x.done[q]?"":"shut"},face(q),el("span",{text:x.done[q]?nm(x.done[q]):"?"})))),el("button",{class:"btn-big",text:!open?"Open the door":x.i>=x.order.length-1?"Final score":"Next door",onclick:()=>step(x)}));return;
  }
  if(ph==="result"){
    const t=x.sum,best=k=>{const m=Math.max(0,...Object.values(t).map(v=>v[k]));return m?[Object.keys(t).filter(id=>t[id][k]===m).slice(0,2),m]:null},row=(k,a,b)=>{const q=best(k);return q?el("div",{class:"fr-award"},Q.shot(q[0][0],"win","close",q[0].map(nm).join(" and ")),el("b",{text:a}),el("span",{text:cnt(q[1],b)})):null};
    main.append(el("p",{class:"verdict win",text:Q.list(x.win.slice(0,3).map(nm))+(x.win.length>1?" win!":" wins!")}),el("p",{class:"reveal-line",text:cnt(t[x.win[0]].sum,"point")+". Checkout is at eleven."}),
      el("div",{class:"fr-awards"},row("f","Best at frontin'","wrong guess"),row("ok","Nobody fools them","right guess"),row("h","Most loved","heart")));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 for every heart, +1 for every right guess, +1 for every person you fooled."}));side.append(sb);
    const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
let key="",me={};   /* me: what this phone has tapped and typed so far, thrown away with every new step */
const keyOf=s=>[s.round,s.phase,s.ext.tok].join("|");
const act=(t,d)=>{K.act(t,Object.assign({tok:K.P.state.ext.tok},d||{}));K.FX.vibrate(15)};
const myPage=x=>{const c=K.card(),g=c&&c.opts&&c.opts.find(o=>has(x.ring,o));return g==null?null:g};
const again=()=>K.renderPlayer();
function live(v,s){
  const i=document.getElementById("frIn");if(!i||!v.contains(i)||key!==keyOf(s))return false;
  const c=v.querySelector(".so-top .timer");if(c)c.replaceWith(Q.clock(s.ext,5));return true;
}
const who=(g,t)=>el("div",{class:"fr-me"},face(g),el("div",null,el("small",{text:t||"You are"}),el("b",{text:PG[g].n}),el("span",{text:PG[g].b})));
function renderPlayer(v,s){
  const x=s.ext,ph=s.phase,pid=K.P.pid;if(!x||!x.ids)return;const nw=key!==keyOf(s);key=keyOf(s);if(nw)me={};
  const big=q=>el("p",{class:"big-msg",text:q}),sub=q=>el("p",{class:"sub",text:q}),clock=()=>el("div",{class:"so-top phone"},Q.clock(x,5)),hey=()=>{if(nw)K.FX.vibrate([80,60,80])},rn=id=>K.rosterName(s,id);
  const fan=has(x.fans,pid);if(!fan&&!has(x.ids,pid)){v.append(big("You're in on the next game."));return}
  const c=K.card();
  if(!c&&ph!=="result"){v.append(big(K.cardErr()?"Your page didn't load.":"Getting your key…"));if(K.cardErr())v.append(el("button",{class:"btn-big",text:"Try again",onclick:K.retryCard}));return}
  const g=fan?null:myPage(x);
  if(ph==="page"){
    if(fan){v.append(big("The hotel is full!"),sub("You don't have a page this time. You still give hearts, and you still guess who's who."));return}
    hey();v.append(clock(),big("Who do you want to be?"),el("div",{class:"fr-pick"},...c.opts.map(o=>el("button",{type:"button",class:"fr-card"+(me.g===o?" lit":""),"aria-pressed":String(me.g===o),onclick:()=>{me.g=o;K.act("page",{g:o});K.FX.play("vote");K.FX.vibrate(15);again()}},face(o),el("b",{text:PG[o].n}),el("span",{text:PG[o].b})))),
      sub(me.g!=null?"That's you now. Don't tell anybody.":has(x.in,pid)?"You already picked. Tap again only to change it.":"Tap one. Nobody else can see this."));return;
  }
  if(ph==="post"){
    if(fan){v.append(big(x.q),sub("Everybody is posting. Your turn comes next."));return}
    if(has(x.in,pid)&&!me.edit){v.append(who(g),big("Posted!"),sub("Act normal. Look at the TV."),el("button",{type:"button",class:"btn-chalk btn-small",text:"Change my answer",onclick:()=>{me.edit=1;again()}}));return}
    hey();
    const inp=el("input",{type:"text",id:"frIn",maxlength:x.rule==="emoji"?"40":"60",autocomplete:"off",autocorrect:"on",enterkeyhint:"send","aria-label":"Your answer",placeholder:{three:"Three words",emoji:"Only emojis"}[x.rule]||"Type your answer"});inp.value=me.t||"";inp.addEventListener("input",()=>{me.t=inp.value;err.textContent=""});
    const err=el("p",{class:"status on-felt err",role:"status"}),at=x.ring.indexOf(g),n=x.s.length,sug=[0,1,2].map(i=>x.s[(at+i*2+(at>=n?1:0))%n]).filter((t,i,a)=>a.indexOf(t)===i);
    v.append(el("div",{class:"so-top phone fr-top"},who(g),Q.clock(x,5)),el("p",{class:"fr-ask",text:x.q}));
    if(c.muse)v.append(el("p",{class:"fr-muse"},"Answer like ",el("b",{text:rn(c.muse)})," would. Keep that to yourself."));
    v.append(el("form",{class:"fr-form",onsubmit:e=>{e.preventDefault();const f=F.fix(x.rule,inp.value);if(f.no){err.textContent=f.no;K.FX.vibrate([50,40,50]);inp.focus();return}me.edit=0;me.t=f.t;act("post",{t:f.t});K.FX.play("vote");inp.blur();x.in=x.in.concat(pid);again()}},inp,el("button",{class:"btn-big",type:"submit",text:"Post it"})),err,
      el("div",{class:"fr-sug"},el("small",{text:"Stuck? Tap one, then post it."}),...sug.map(t=>el("button",{type:"button",class:"btn-chalk",text:t,onclick:()=>{inp.value=me.t=t;err.textContent="";K.FX.play("tap")}}))));
    return;
  }
  if(ph==="heart"){
    hey();v.append(clock(),big(me.h==null?has(x.in,pid)?"Your heart is in!":"Tap the one you like best":"Your heart is in!"),el("div",{class:"fr-list"},...x.posts.map(p=>{const mine=p.g===g,on=me.h===p.g,b=el("button",{type:"button",class:"fr-row"+(on?" lit":"")+(mine?" mine":""),"aria-pressed":String(on),onclick:()=>{me.h=p.g;act("heart",{g:p.g});K.FX.play("vote");again()}},face(p.g),el("span",null,el("small",{text:PG[p.g].n}),el("b",{class:x.rule==="emoji"?"emo":"",text:p.t})),el("i",{text:mine?"Yours":on?"♥":"♡"}));b.disabled=mine;return b})));return;
  }
  if(ph==="top"){
    const up=x.top===g;if(g!=null)v.append(who(g));if(x.last){v.append(big(PG[x.top].n+" is the top page!"),sub("Next: guess who was behind every page."));return}
    hey();v.append(big("What should we ask next?"),sub(up?"You're the top page! Your tap is the one that counts. Keep a straight face.":"The top page's tap is the one that counts."),
      el("div",{class:"fr-sug big"},...x.next.map((q,i)=>el("button",{type:"button",class:"btn-chalk"+(me.q===i?" lit":""),"aria-pressed":String(me.q===i),text:q,onclick:()=>{me.q=i;act("next",{g:i});K.FX.play("vote");again()}}))));return;
  }
  if(ph==="who"){
    const l=F.turn(x.ring,g,x.fans.indexOf(pid)),m=me.m=me.m||{},i=l.findIndex(q=>!m[q]),send=()=>{act("who",{m});again()};
    const back=()=>el("button",{type:"button",class:"btn-chalk btn-small",text:"Go back one",onclick:()=>{const d=l.filter(q=>m[q]);if(l.length-d.length===0&&me.auto&&d.length>1)delete m[d.pop()];delete m[d.pop()];me.auto=0;send()}});
    if(!Object.keys(m).length&&has(x.in,pid)&&!me.redo){v.append(big("Your guesses are in!"),el("button",{type:"button",class:"btn-chalk btn-small",text:"Start over",onclick:()=>{me.redo=1;again()}}));return}
    if(i<0){v.append(big("Your guesses are in!"),el("div",{class:"fr-list"},...l.map(q=>el("div",{class:"fr-row"},face(q),el("span",null,el("small",{text:PG[q].n}),el("b",{text:rn(m[q])}))))),back());return}
    hey();const q=l[i],left=x.ids.filter(id=>id!==pid&&!Object.values(m).includes(id));
    v.append(el("div",{class:"so-top phone"},el("p",{class:"eyebrow",text:(i+1)+" of "+l.length}),Q.clock(x,5)),el("div",{class:"fr-sus"},face(q),el("div",null,el("b",{text:"Who is "+PG[q].n+"?"}),...x.said[q].map(t=>el("p",{text:"“"+t+"”"})))),
      el("div",{class:"fr-names"},...left.map(id=>{const r=(s.roster||[]).find(r=>r.pid===id)||{};return el("button",{type:"button",class:"btn-chalk",onclick:()=>{m[q]=id;me.auto=0;const rest=l.filter(z=>!m[z]),names=left.filter(z=>z!==id);if(rest.length===1&&names.length===1){m[rest[0]]=names[0];me.auto=1}K.FX.play("vote");send()}},K.avEl(r.av,"idle","sm",""),el("span",{text:rn(id)}))})));
    if(i>0)v.append(back());return;
  }
  if(ph==="unmask"){
    const mine=x.at===g,o=x.done[x.at];v.append(face(x.at,"solo"),big(o?"It was "+(o===pid?"you":rn(o))+"!":mine?"This one's you. Don't smile.":"Who is "+PG[x.at].n+"?"),sub("Look at the TV."));return;
  }
  const t=x.sum&&x.sum[pid],w=has(x.win||[],pid);if(!t)return;
  v.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You win!":Q.list((x.win||[]).slice(0,3).map(rn))+((x.win||[]).length>1?" win!":" wins!")}),el("p",{class:"reveal-line",text:mySum(t)}),K.myScore(s));
}
const mySum=t=>"You got "+cnt(t.h,"heart")+", fooled "+cnt(t.f,"guesser")+" and guessed "+t.ok+" right.";

/* ---------- cut scenes ---------- */
function cine(p){
  const x=X();if(!x||!x.ids)return null;const c=ids=>K.cineCast(ids),every=c(K.H.roster.map(r=>r.pid));
  if(p==="page")return ["intro",{eyebrow:"The Do Not Disturb, a hotel on a comet",title:"Frontin'",sub:"Every door is shut. Nobody is who they say they are.",who:every,sahab:"think",ms:3200}];
  if(p==="post")return ["act",{eyebrow:"Question "+(x.n+1)+" of "+x.count,title:x.n?"Same page, new question":"Time to post",sub:room(x).say,who:[],cue:"transition",ms:1900}];
  if(p==="who")return ["act",{eyebrow:"No more questions",title:"Who's who?",sub:"Put a name on every door",who:every.slice(0,4),mood:"think",cue:"danger",ms:2200}];
  if(p==="unmask")return ["act",{eyebrow:"Housekeeping!",title:"Open the doors",sub:"Look at the TV",who:[],cue:"danger",ms:2000}];
  if(p==="result")return ["win",{eyebrow:"Check out",title:Q.list(x.win.slice(0,3).map(nm))+(x.win.length>1?" win":" wins"),sub:"We had no idea who we were talking to.",who:c(x.win).slice(0,4),sahab:"win"}];
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Frontin'",min:3,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everyone joins on their phone and gets a made-up page."},
    rules:["Everybody gets a made-up page. Nobody knows whose is whose.","Answer the question on your phone, and don't sound like you. Then give one heart to the answer you like best.","After three questions, guess who was behind every page. Every heart, every right guess and every person you fool is a point."]},
  defaults:{count:3,secs:45},
  levels:F.rooms.map(r=>({id:r.id,name:r.name,say:r.say,set:{room:r.id}})),
  hud:"own",tour:{set:{count:2},own:true},
  won(){return null},
  startPhase:"page",cardPhases:["page","post","heart","top","who","unmask"],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  auto(){return null},
  cfgRows,deal,pub,onAct,cpu,live,renderHost,renderPlayer,cine,
  scene(ph){return {page:["Checking in","Frontin'"],post:["Everybody's typing","Frontin'"],heart:["The feed","Frontin'"],top:["The top page","Frontin'"],who:["Who's who?","Frontin'"],unmask:["Open the doors","Frontin'"],result:["Check out","Frontin'"]}[ph]||null},
  music(ph){return ph==="who"||ph==="unmask"?["tense",.2]:ph==="result"?["party",.3]:["lobby",.14]}
};
})();
