/* Rent's Due (id "rent"): buy streets, build on them, collect rent, make deals. The town is 3D and seen from the street (games/rent3d.js): the TV through the mover's eyes, each phone through its own player's; every phone is also a
   wallet that can roll, bid, build and trade at any time, also when it is somebody else's turn, so nobody sits and waits.
   The rules are in games/rent-sim.js and the twelve boards in games/rent-boards.js. This file runs the table on the TV and draws both screens.
   Going broke costs one of three chances, and the bank fronts a fresh start. The richest player after the last round wins. */
(function(){
"use strict";
const ID="rent",R=window.GN_RENT,S=window.GN_RENTSIM,Q=window.GN_KIT;
/* eight token colors that stay apart from each other and from the neighborhoods' own colors, which always come with a shape */
const COLORS=["#c8211a","#1f6fd0","#1f8a3a","#8a35b8","#c25a00","#0c7f86","#b01f6c","#5a5148"];
let K=null,V=null,flat=false,asked=0,wrap=null,last=0,seen=0,seenKey="";
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),$=n=>"$"+n,PEOPLE=8;
const unitOf=(x,pid)=>x.u.findIndex(u=>u.pids.includes(pid));
const uname=(x,i,n)=>{const l=x.u[i].pids.map(n);return l.length>3?l[0]+"'s crew":l.join(" & ")};
const words=(x,l,n)=>(l.u==null?"":uname(x,l.u,n)+" ")+l.t.replace(/@(\d+)/,(m,i)=>uname(x,+i,n));
const board=x=>R.BY[x.b];

/* ---------- setting the table ---------- */
function cfgRows(box,c,set,segRow){
  box.append(segRow("How long",[["auto","Fits the crew"],[6,"Short"],[10,"Regular"],[14,"Long"]],c.rounds,set("rounds"),"Rounds. In a round everybody goes once."),
    segRow("Who shares a wallet",[["solo","Nobody"],["pairs","Partners"]],c.wallet,set("wallet"),"With more than eight players, some share one."));
  window.GN_LIVES.row(box,c,set,segRow,"Going broke costs one. The bank fronts you $"+S.FRESH+" to start over.");
}
async function deal(ids){
  const c=K.cfg(ID),L=K.level,b=R.BY[c.board]?c.board:L&&R.BY[L.id]?L.id:"loop",list=K.shuffle(ids.slice()),pairs=(c.wallet==="pairs"||b==="partners")&&list.length>3;
  /* people and computer players are spread out, so no wallet is left without somebody holding it while another has two */
  list.sort((p,q)=>K.cpu.is(p)-K.cpu.is(q));const n=pairs?Math.min(PEOPLE,Math.floor(list.length/2)):Math.min(PEOPLE,list.length),groups=Array.from({length:n},()=>[]);list.forEach((p,i)=>groups[i%n].push(p));
  const perk=(l,id)=>Math.max(0,...l.map(p=>Q.has(p,id))),units=K.shuffle(groups).map((l,i)=>({id:"u"+i,pids:l,perk:{cash:60*perk(l,"rent-credit"),fix:perk(l,"rent-handy"),cut:perk(l,"rent-alley")}}));
  const cards={};units.forEach((u,i)=>u.pids.forEach(p=>{cards[p]={u:i}}));
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const rounds=c.rounds==="auto"||!+c.rounds?(n<4?12:n<6?10:7):Math.min(+c.rounds,c.most||99);
  K.H.ext=S.make(b,units,{rounds},now());const x=X();
  if(window.GN_LIVES.on(c))x.ch=GN_LIVES.make(units.map((u,i)=>({id:u.id,name:uname(x,i,K.nameOf),pids:u.pids})),Q.full());
  seen=0;last=now();
}

/* ---------- running it ---------- */
const busy=()=>K.CINE.playing()||!!document.querySelector("dialog[open],.cine,.tut,.walk:not([hidden])");
const push=()=>{K.broadcast();K.renderHost()};
function shift(x,ms){if(x.step){x.step.until+=ms;x.step.at+=ms}x.offers.forEach(o=>{o.until+=ms})}
function tick(){
  const h=K&&K.H,x=h&&h.game===ID&&h.phase==="play"&&K.mode==="host"?h.ext:null,t=now();if(!x||!x.u){last=t;return}
  const gap=t-last;last=t;x.t=t;
  /* the clock stands still during a scene, and after the TV has been asleep */
  if(busy()||gap>4000){shift(x,gap);return}
  const on=new Set(Q.here()),away=i=>!x.u[i].pids.some(p=>on.has(p)&&!K.cpu.is(p));
  if(S.tick(x,t,away))changed(x);else count(x,t);
}
function changed(x){
  if(x.lost.length){const l=x.lost.splice(0).map(i=>x.u[i].id);if(x.ch){GN_LIVES.lose(x.ch,l);if(GN_LIVES.out(x.ch).length)S.close(x,now())}}
  if(x.done)return finish(x);push();K.saveHost();
}
function count(x,t){const e=document.getElementById("rdClock"),l=Math.max(0,x.step.until-t);if(e){e.style.setProperty("--k",Math.min(1,l/Math.max(1,x.step.until-x.step.at)).toFixed(3));const s=Math.ceil(l/1000);if(e.dataset.s!==String(s)){e.dataset.s=s;e.lastChild.textContent=s;if(s>0&&s<4&&["buy","bid","owe"].includes(x.step.k))K.FX.play("tick")}}}
function onAct(p){
  const x=X();if(!x||K.H.phase!=="play"||busy())return;const i=unitOf(x,p.pid);if(i<0)return;
  if(p.id!=null&&p.type!=="yes"&&p.type!=="no"&&p.id!==x.step.id)return;/* a tap meant for a moment that has passed */
  if(p.type==="roll"&&K.cpu.is(p.pid)&&now()-x.step.at<900)return;
  if(S.act(x,i,p,now()))changed(x);
}
function finish(x){
  const rk=S.rank(x),out=x.ch?GN_LIVES.out(x.ch):[],l=rk.filter(i=>!out.includes(x.u[i].id)),best=l.length?S.worth(x,l[0]):0,rp={};
  x.win=l.filter(i=>S.worth(x,i)===best);x.place=l.concat(rk.filter(i=>!l.includes(i)));
  const add=(i,n)=>x.u[i].pids.forEach(p=>{rp[p]=(rp[p]||0)+n});x.win.forEach(i=>add(i,3));if(x.u.length>3&&l.length>1)l.filter(i=>!x.win.includes(i)).slice(0,1).forEach(i=>add(i,2));
  /* the landlord: whoever collected the most rent */
  const top=Math.max(...x.u.map(u=>u.got));x.lord=top>0?x.u.findIndex(u=>u.got===top):-1;if(x.lord>=0)add(x.lord,1);
  K.addScores(rp);K.H.reveal={rp};K.setPhase("result");
}
function cpu(pid){
  const x=X();if(!x||K.H.phase!=="play")return null;const i=unitOf(x,pid);if(i<0)return null;const u=x.u[i],people=u.pids.some(p=>!K.cpu.is(p));
  if(people||u.pids.find(p=>K.cpu.is(p))!==pid)return null;const s=x.step,mine=s.u===i||s.k==="bid";
  const a=S.think(x,i);
  if(a){const k=a.type==="yes"||a.type==="no"?"of"+a.id:mine?"s"+s.id+"."+(s.k==="owe"?u.cash:0):"b"+a.type+a.d+"."+(x.lv[a.d]||0);if(!K.cpu.soon(pid,k,mine?1.3:3,mine?2.8:9))return null;if(a.type==="bid"&&a.n>200&&K.cpu.once(pid,"big"))K.cpu.say(pid,"I'm not leaving here without that one.");if(!["yes","no"].includes(a.type))delete a.id;return a}
  /* now and then it brings somebody a deal */
  if(x.round>1&&s.k!=="owe"&&K.cpu.soon(pid,"deal"+x.round,6,50)&&K.cpu.once(pid,"deal"+x.round)){const o=S.dream(x,i);if(o){K.cpu.say(pid,["Let's make a deal, "+uname(x,o.b,K.nameOf)+".","Check your phone, "+uname(x,o.b,K.nameOf)+". I've got an idea.","Hear me out. Both of us win."][x.round%3]);return o}}
  return null;
}
/* what every phone gets: the table without anybody's secret bid */
function pub(){
  const x=X();if(!x||!x.u)return null;const s=x.step,o=Object.assign({},x);["deck","t","lost","ch","lastNews"].forEach(k=>delete o[k]);o.fx=x.fx.slice(-8);
  o.log=x.log.slice(0,4);o.offers=x.offers.map(q=>Object.assign({},q,{until:0}));o.step=Object.assign({},s,{left:Math.max(0,s.until-now()),all:s.until-s.at});if(s.bids)o.step.bids=Object.fromEntries(Object.keys(s.bids).map(k=>[k,1]));
  return o;
}

/* ---------- small pieces both screens use ---------- */
function deed(x,d,name,o){
  o=o||{};const el=K.el,h=R.hood(d),w=x.own[d],e=el("div",{class:"rd-deed"+(o.big?" big":"")+(x.pawn[d]?" pawned":"")});e.style.setProperty("--h",h>=0?R.COLOR[h]:"#33405e");
  const n=[0,1,2,3,4].slice(0,h>=0?5:0);
  e.append(el("div",{class:"rd-band"},el("span",{text:h>=0?R.MARK[h]+" "+board(x).hood[h]:"🚀 Dock"}),h>=0&&(x.lv[d]||0)?el("b",{text:R.FLOOR[x.lv[d]]}):null),el("h3",{text:S.name(x,d)}));
  if(o.big){const f=k=>{const y=Object.assign({},x,{own:Object.assign({},x.own,{[d]:w==null?0:w}),lv:Object.assign({},x.lv,{[d]:k}),pawn:{},quiet:{},off:-1,flood:-1,hot:-1,herd:-1});if(w==null)R.mates(d).forEach(m=>{if(m!==d)delete y.own[m]});return S.rent(y,d)};
    e.append(h>=0?el("p",{class:"rd-rents"},el("span",null,"Rent ",el("b",{text:$(f(0))})),el("span",null,"Truck ",el("b",{text:$(f(1))})),el("span",null,"Landmark ",el("b",{text:$(f(4))}))):el("p",{class:"rd-rents"},...R.DOCKRENT.map((n,i)=>el("span",null,i+1+(i?" docks ":" dock "),el("b",{text:$(n)})))))}
  if(o.note)e.append(el("p",{class:"rd-note",text:o.note}));return e;
}
/* why this street matters to unit i */
function why(x,i,d){
  const m=R.mates(d).filter(q=>q!==d),n=m.filter(q=>x.own[q]===i).length;if(d>17)return n?"That makes "+(n+1)+" docks. The more docks, the more each one charges.":"Docks charge more when you own more of them.";
  return n===2?"This finishes your neighborhood! Triple rent, and you can build all the way up.":n===1?"You own one here already. Two is double rent, and you can start building.":"Get two in this neighborhood to double the rent and build.";
}
function mini(x,me,go){
  const el=K.el,g=el("div",{class:"rd-mini",role:go?"group":"img","aria-label":"The town from above"});
  for(let i=0;i<28;i++){const [c,r]=i<=8?[i,6]:i<=14?[8,14-i]:i<=22?[22-i,0]:[0,i-22],d=x.map[i],num=typeof d==="number",h=num?R.hood(d):-1,e=el("i",{class:num?"":"c",text:num?h>=0?R.MARK[h]:"🚀":{porch:"🏠",sit:"🪑",cookout:"🍖",mama:"📞",card:"?"}[d]});e.style.gridArea=(r+1)+"/"+(c+1);if(h>=0)e.style.setProperty("--h",R.COLOR[h]);
    if(num&&x.own[d]!=null)e.style.setProperty("--o",COLORS[x.own[d]]);if(num&&x.lv[d])e.append(el("em",{text:"▴".repeat(x.lv[d])}));
    const t=x.u.map((u,j)=>j).filter(j=>x.u[j].pos===i);if(t.length)e.append(el("span",null,...t.map(j=>{const q=el("b",{class:j===me?"me":""});q.style.background=COLORS[j];return q})));if(x.drag===i)e.append(el("u",{text:"🐉"}));if(go){e.setAttribute("role","button");e.tabIndex=0;e.setAttribute("aria-label","Go look at "+spaceName(x,d));e.onclick=()=>go(i);e.onkeydown=q=>{if(q.key==="Enter")go(i)}}g.append(e)}
  return g;
}

/* ---------- the TV ---------- */
function stage(x){
  if(!wrap)wrap=K.el("div",{class:"rpg-stage rd"});
  if(!V&&!flat&&!asked){asked=1;if(!window.GN_RENT3D)flat=true;else GN_RENT3D.load().then(v=>{V=v;flat=!v;if(V)V.on.step=()=>K.FX.play("tap");if(K.H&&K.H.game===ID)K.renderHost()})}
  return wrap;
}
/* the town as this screen sees it. me: whose eyes, or null on the TV */
function feed3d(x,me,key,avOf,nm){
  const first=seenKey!==key;if(first){seenKey=key;seen=x.fn}
  V.sync(x,{key,me,units:x.u.map((u,i)=>{const a=avOf(u.pids[x.step&&x.step.u===i&&x.step.who?Math.max(0,u.pids.indexOf(x.step.who)):0])||{};return {av:window.GN_AV.norm?GN_AV.norm(a.av,a.name):a.av,name:uname(x,i,nm),color:COLORS[i]}})},COLORS,S.rent,S.cost);
  x.fx.filter(f=>f.n>seen).forEach(f=>{V.play(f,x)});V.wake();
}
const SOUND={dice:"dribble",home:"record",pot:"solve",pay:"record",buy:"solve",build:"pop",broke:"lose",sit:"reject",auction:"swoosh",trade:"solve",stomp:"whoosh",party:"solve",card:"flip",swap:"zap",news:"swoosh",flood:"whoosh",herd:"swoosh",owe:"buzzer",parade:"solve"};
function noise(x){x.fx.filter(f=>f.n>seen&&SOUND[f.k]).slice(-3).forEach(f=>{const n=SOUND[f.k];K.FX.play(n)});seen=x.fn}
function middle(x){
  const el=K.el,s=x.step,n=K.nameOf,b=board(x),box=(...a)=>el("div",{class:"rd-mid k-"+s.k},...a),clock=()=>{const c=el("div",{class:"rd-clock",id:"rdClock"},el("i"),el("b",{text:Math.ceil(Math.max(0,s.until-now())/1000)}));c.style.setProperty("--k",Math.max(0,(s.until-now())/Math.max(1,s.until-s.at)).toFixed(3));return c};
  const face=(i,m)=>K.pic(x.u[i].pids[0],m||"idle","lg");
  switch(s.k){
    case "news":return box(el("p",{class:"rd-k",text:"Round "+x.round+" of "+x.rounds+" · City news"}),...x.head.map(t=>el("p",{class:"rd-news",text:t})));
    case "roll":return x.u[s.u].jail?box(face(s.u,"lose"),el("p",{class:"rd-say",text:uname(x,s.u,n)+" is sitting down. Doubles gets them up."}),clock()):x.round===1&&!x.log.length?box(el("p",{class:"rd-k",text:b.rule.name}),el("p",{class:"rd-news",text:b.rule.say}),clock()):null;
    case "pick":return box(el("p",{class:"rd-k",text:s.train?"All aboard?":"Which way?"}),el("div",{class:"rd-ways"},...s.ways.map(w=>{const d=x.map[w[2]];return el("span",null,el("b",{text:s.train?w[0]==="ride"?"Ride":"Stay":String(w[1])}),el("small",{text:spaceName(x,d)}))})),clock());
    case "buy":return box(deed(x,s.d,n,{big:1,note:$(s.n)}),el("p",{class:"rd-say",text:uname(x,s.u,n)+", you want it?"}),clock());
    case "bid":return box(el("p",{class:"rd-k",text:"Auction! One secret bid each, on your phone."}),deed(x,s.d,n),el("div",{class:"rd-bids"},...s.in.map(i=>el("span",{class:s.bids[i]!=null?"in":""},K.pic(x.u[i].pids[0],s.bids[i]!=null?"win":"think","sm"),el("b",{text:s.bids[i]!=null?"✓":"…"})))),clock());
    case "sold":return box(el("p",{class:"rd-k",text:S.name(x,s.d)}),s.none?el("p",{class:"rd-news",text:"Nobody wanted it. It stays open."}):el("div",{class:"rd-sold"},face(s.w,"win"),el("p",{class:"rd-news",text:"Sold to "+uname(x,s.w,n)+" for "+$(s.l[0][1])+"!"})),s.l.length>1?el("p",{class:"rd-note",text:"Next closest: "+uname(x,s.l[1][0],n)+", "+$(s.l[1][1])}):null);
    case "card":return box(el("p",{class:"rd-k",text:"What had happened was…"}),el("p",{class:"rd-news",text:R.CARDS[s.c][0]}));
    case "owe":return box(face(s.u,"shock"),el("p",{class:"rd-news",text:uname(x,s.u,n)+" owes "+$(s.n)+" and has "+$(x.u[s.u].cash)+"."}),el("p",{class:"rd-note",text:"Sell floors, pawn a street, or make a deal. Fast."}),clock());
  }
  return null;
}
const spaceName=(x,d)=>typeof d==="number"?S.name(x,d):d==="card"?"A card":R.CORNER[d].name;
function player(x,i,rk){
  const el=K.el,u=x.u[i],on=x.step.u===i&&!["news","sold"].includes(x.step.k),l=S.deeds(x,i),e=el("div",{class:"rd-p"+(on?" on":"")});e.style.setProperty("--c",COLORS[i]);
  const set=[0,1,2,3,4,5].map(h=>{const n=l.filter(d=>R.hood(d)===h).length;if(!n)return null;const q=el("i",{class:n>1?"set":"",text:R.MARK[h].repeat(n)});q.style.setProperty("--h",R.COLOR[h]);return q}),docks=l.filter(d=>d>17).length;
  const h=x.ch?GN_LIVES.left(x.ch,u.id):0;
  e.append(K.pic(u.pids[0],u.jail?"lose":"idle","sm"),el("div",{class:"rd-pt"},el("b",{text:uname(x,i,K.nameOf)}),el("div",{class:"rd-sets"},...set.filter(Boolean),docks?el("i",{class:"dock",text:"🚀".repeat(docks)}):null)),el("div",{class:"rd-money"},el("strong",{text:$(u.cash)}),el("small",{text:(rk[0]===i?"👑 ":"")+"worth "+$(S.worth(x,i))}),x.ch&&h<x.ch.max?Q.hearts(h,x.ch.max):null));return e;
}
function renderHost(main,side){
  const x=X(),el=K.el,ph=K.H.phase;if(!x||!x.u)return;if(ph==="result")return renderEnd(main,side,x);
  const w=stage(x),b=board(x),rk=S.rank(x),l=x.log[0],half=Math.ceil(x.u.length/2),s=x.step,rolling=s.k==="roll"||s.k==="toss"||s.k==="walk"||s.k==="next";
  const tag=x.flood>=0?"High water: "+b.hood[x.flood]:x.herd>=0?"The herd: "+b.hood[x.herd]:x.hot>=0?"Double rent: "+b.hood[x.hot]:x.off>=0?"Gone quiet: "+b.hood[x.off]:x.news==="sale"?"Everything open is a quarter off":x.news==="docks"?"Docks charge double":x.news==="build"?"Building is half price":"";
  const eyes=s.u!=null?s.u:null,top=el("div",{class:"rpg-top rd-top"},!flat&&eyes!=null?el("span",{class:"rd-eye",text:"👁 "+uname(x,eyes,K.nameOf)}):null,el("p",{class:"eyebrow",text:b.name+" · Round "+Math.min(x.round,x.rounds)+" of "+x.rounds}),tag?el("span",{class:"rd-tagline",text:tag}):null),
    left=el("div",{class:"rd-side l"},...x.u.map((u,i)=>i).slice(0,half).map(i=>player(x,i,rk))),right=el("div",{class:"rd-side r"},...x.u.map((u,i)=>i).slice(half).map(i=>player(x,i,rk))),
    say=s.k==="roll"?uname(x,s.u,K.nameOf)+"'s turn. Roll!"+(x.u[s.u].pids.length>1&&s.who?" ("+K.nameOf(s.who)+" has the dice)":""):l?words(x,l,K.nameOf)+(/[.!?]$/.test(l.t)?"":"."):b.say,
    low=el("div",{class:"rpg-low"},el("div",{class:"rpg-foot"},el("p",{class:"rpg-cap"},s.u!=null?K.pic(x.u[s.u].pids[0],l&&l.k==="bad"?"shock":l&&l.k==="good"&&!rolling?"win":"idle","sm"):null,el("span",{text:say})),el("span",{class:"rd-pot",text:"🍖 "+$(x.pot)}),el("button",{class:"btn-chalk btn-small",text:"End the game",onclick:()=>{const q=X();if(q&&!q.done){S.close(q,now());changed(q)}}})));
  const m=middle(x);
  if(flat)w.replaceChildren(top,el("div",{class:"rd-flat"},left,el("div",{class:"rd-fb"},mini(x),m),right),low);
  else{[...w.children].forEach(c=>{if(!V||c!==V.el)c.remove()});if(V&&V.el.parentNode!==w)w.prepend(V.el);if(!V)w.append(el("p",{class:"big-msg",text:"Building "+b.name+"…"}));w.append(top,left,right,m||"",el("div",{class:"rd-map"},mini(x)),low)}
  main.append(w);if(V&&!flat)feed3d(x,null,K.H.code+"|"+K.H.round+"|"+x.b,K.avOf,K.nameOf);noise(x);
}
function renderEnd(main,side,x){
  const el=K.el,n=K.nameOf,w=x.win||[],b=board(x),out=x.ch&&GN_LIVES.out(x.ch).length?GN_LIVES.said(x.ch)+" ":"";
  main.append(el("p",{class:"verdict win",text:w.length>1?"It's a tie!":uname(x,w[0]||0,n)+" runs "+b.name+"!"}),el("p",{class:"reveal-line",text:out+(x.lord>=0?uname(x,x.lord,n)+" collected the most rent: "+$(x.u[x.lord].got)+". ":"")+"Everybody else is getting a plate to go."}),
    el("div",{class:"bk-faces"},...w.slice(0,3).flatMap(i=>x.u[i].pids).slice(0,6).map(p=>K.pic(p,"win","xl full"))));
  main.append(el("div",{class:"panel"},el("h3",{text:"What everybody's worth"}),el("ul",{class:"turn-log"},...(x.place||S.rank(x)).map(i=>el("li",{class:w.includes(i)?"k-got":""},el("span",{class:"bk-row"},K.pic(x.u[i].pids[0],w.includes(i)?"win":"idle","sm"),uname(x,i,n)+" · "+S.deeds(x,i).length+" streets"),el("b",{text:$(S.worth(x,i))}))))));
  const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Richest: +3. Second, with four or more playing: +2. Most rent collected: +1."}));side.append(sb);const le=Q.lesson(ID);if(le)side.append(le);K.resultFooter(main);
}

/* ---------- phones ---------- */
/* the phone is this player's own eyes: the town is behind everything, and a drag looks around */
function inside(x,me,s){
  if(flat)return;if(!V){if(!asked){asked=1;if(!window.GN_RENT3D)flat=true;else GN_RENT3D.load(true).then(v=>{V=v;flat=!v;if(v&&document.querySelector(".rd-ph"))K.renderPlayer()})}return}
  if(!V.el.isConnected){document.getElementById("world").after(V.el);document.body.classList.add("rd-in")}
  const list=s.roster||[];feed3d(x,me,"p|"+s.round+"|"+x.b,p=>list.find(r=>r.pid===p),p=>K.rosterName(s,p));seen=x.fn;
}
const leave=()=>{if(V&&document.body.classList.contains("rd-in")&&!document.querySelector(".rd-ph")){V.el.remove();document.body.classList.remove("rd-in")}};
let drag=null;
document.addEventListener("pointerdown",e=>{if(V&&e.target.classList&&e.target.classList.contains("rd-look"))drag=[e.clientX,e.clientY]});
document.addEventListener("pointermove",e=>{if(!drag)return;const k=2.2/Math.min(innerWidth,innerHeight);V.turn((e.clientX-drag[0])*k,(e.clientY-drag[1])*k,true);drag=[e.clientX,e.clientY]});
["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,()=>{if(drag){drag=null;V.turn(0,0,false)}}));
/* standing in front of a place that isn't yours to be at: what it is, and what you can do about it */
function visitPage(b,x,me,rn,act,i){
  const el=K.el,d=x.map[i],num=typeof d==="number",o=num?x.own[d]:null,u=x.u[me];
  if(!num)b.append(el("p",{class:"big-msg",text:d==="card"?"What Had Happened Was…":spaceName(x,d)}),el("p",{class:"sub",text:d==="card"?"Land here and pick a card.":R.CORNER[d].say+"."}));
  else{const lv=x.lv[d]||0;b.append(deed(x,d,rn,{note:o==null?"For sale, "+$(S.cost(x,d))+". Land here to buy it.":(o===me?"Yours":uname(x,o,rn)+" has it")+(x.pawn[d]?". Pawned.":". Rent "+$(S.rent(x,d))+".")}));
    if(S.canBuild(x,me,d))b.append(el("button",{class:"btn-big",text:"Build a "+R.FLOOR[lv+1].toLowerCase()+", "+$(S.floorCost(x,me,d)),onclick:()=>act("build",{d,id:undefined},"pop")}));
    else if(o!=null&&o!==me&&S.free(x,d))b.append(el("button",{class:"btn-big",text:"Make an offer",onclick:()=>{tr={to:o,give:[],want:[d],cash:Math.min(u.cash,Math.round(R.price(d)*1.2/10)*10)};tab="deal";V.visit(null);K.FX.play("tap");K.renderPlayer()}}))}
  b.append(el("button",{class:"btn-chalk",text:"Back to me",onclick:()=>{V.visit(null);K.FX.play("tap");K.renderPlayer()}}));
}
let tab="play",bid=0,bidKey="",tr={to:null,give:[],want:[],cash:0},lastStep="",openD=null,felt="";
function renderPlayer(v,s){
  const x=s.ext,el=K.el,P=K.P;if(!x||!x.u)return;const rn=p=>K.rosterName(s,p),me=unitOf(x,P.pid);
  if(me<0){v.append(el("p",{class:"big-msg",text:"You're in next time"}),el("p",{class:"sub",text:"This game already started. Watch the town on the TV."}),mini(x,-1));return}
  const u=x.u[me],st=x.step,act=(t,d,snd)=>{K.act(t,Object.assign({id:st.id},d||{}));K.FX.play(snd||"tap");K.FX.vibrate(18)};
  if(s.phase==="result"){const w=(x.win||[]).includes(me),pl=(x.place||[]).indexOf(me);v.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You run this town!":"You came in "+["first","second","third","fourth","fifth","sixth","seventh","eighth"][pl]}),el("p",{class:"sub",text:"You ended up worth "+$(S.worth(x,me))+", with "+S.deeds(x,me).length+" streets."}),K.myScore(s));return}
  const mine=st.u===me,need=mine&&["roll","pick","buy","owe"].includes(st.k)||st.k==="bid"&&st.in.includes(me)&&!st.bids[me],key=st.id+st.k;
  /* the phone comes back to the action by itself when it's needed, and buzzes once */
  if(need&&felt!==key){felt=key;tab="play";if(V)V.visit(null);K.FX.vibrate([40,40,60])}
  if(lastStep!==x.b+s.round){lastStep=x.b+s.round;tab="play";tr={to:null,give:[],want:[],cash:0};openD=null}
  const rk=S.rank(x),root=el("div",{class:"rd-ph"});v.append(root);
  const head=el("div",{class:"rd-wallet"},el("div",null,el("small",{text:u.pids.length>1?"Shared with "+u.pids.filter(p=>p!==P.pid).map(rn).join(" & "):"Your wallet"}),el("strong",{text:$(u.cash)})),el("div",{class:"rd-wr"},el("b",{text:"Worth "+$(S.worth(x,me))}),el("small",{text:"#"+(rk.indexOf(me)+1)+" of "+x.u.length+" · Round "+Math.min(x.round,x.rounds)+" of "+x.rounds})));head.style.setProperty("--c",COLORS[me]);
  const canB=S.deeds(x,me).filter(d=>S.canBuild(x,me,d)).length,tabs=el("div",{class:"rd-tabs",role:"group","aria-label":"Pages"},...[["play","Now"],["mine","Streets"+(canB?" ▴":"")],["deal","Deal"],["map","Map"]].map(([k,t])=>el("button",{type:"button","aria-pressed":String(tab===k),text:t,onclick:()=>{tab=k;if(V)V.visit(null);K.FX.play("tap");K.renderPlayer()}})));
  const body=el("div",{class:"rd-body"});root.append(head,body,tabs);
  /* a deal somebody sent goes on top of everything */
  const of=x.offers.find(o=>o.b===me);if(of)body.append(offerCard(x,of,me,rn));
  if(tab==="play"){
    root.classList.add("see");root.classList.toggle("act",need&&!(V&&V.visiting()!=null));inside(x,me,s);const on=V?V.visiting():null,far=on!=null,look=n=>{K.FX.play("tap");V.visit((far?on:u.pos)+n);K.renderPlayer()};
    if(V)body.append(el("div",{class:"rd-look"},el("button",{type:"button",text:"‹","aria-label":"Look at the next place",onclick:()=>look(1)}),el("button",{type:"button",text:"›","aria-label":"Look at the place before",onclick:()=>look(-1)})));
    const dock=el("div",{class:"rd-dock"});body.append(dock);if(far)visitPage(dock,x,me,rn,act,on);else nowPage(dock,x,me,rn,act,of)}
  else{inside(x,me,s);(tab==="mine"?streets:tab==="deal"?dealPage:b=>b.append(mini(x,me,V?i=>{tab="play";V.visit(i);K.FX.play("tap");K.renderPlayer()}:null),el("p",{class:"sub",text:(V?"Tap a place to go look at it. ":"")+board(x).rule.name+": "+board(x).rule.say})))(body,x,me,rn,act,of)}
}
const bar=st=>{const b=K.el("i",{class:"rd-bar"},K.el("u"));b.firstChild.style.animationDuration=Math.max(200,st.all)+"ms";b.firstChild.style.animationDelay=-(st.all-st.left)+"ms";return b};
function offerCard(x,o,me,rn){
  const el=K.el,l=(d,c)=>[...d.map(q=>S.name(x,q)),...(c>0?[$(c)]:[])].join(", ")||"nothing";
  return el("div",{class:"panel rd-offer"},el("h3",{text:uname(x,o.a,rn)+" wants to deal"}),el("p",null,"You get ",el("b",{text:l(o.give,o.cash)})),el("p",null,"You give ",el("b",{text:l(o.want,-o.cash)})),el("div",{class:"row"},el("button",{text:"Shake on it",onclick:()=>{K.act("yes",{id:o.id});K.FX.play("solve")}}),el("button",{class:"btn-ghost",text:"No thanks",onclick:()=>{K.act("no",{id:o.id});K.FX.play("reject")}})));
}
function nowPage(b,x,me,rn,act,of){
  const el=K.el,st=x.step,u=x.u[me],mine=st.u===me,who=st.u!=null?uname(x,st.u,rn):"";
  if(mine&&st.k==="roll"){
    const turn=st.who&&u.pids.length>1?st.who===K.P.pid?"You've got the dice":rn(st.who)+" has the dice, but you can roll too":u.jail?"You're sitting down":"Your turn";
    b.append(el("p",{class:"big-msg",text:turn}),u.jail?el("p",{class:"sub",text:"Roll doubles to get up, or pay your way out. After three tries you're up either way."}):el("p",{class:"sub",text:u.cut>0&&board(x).rule.id!=="bounce"?"You have "+u.cut+(u.cut===1?" shortcut":" shortcuts")+": after you roll, you can go with just one die.":board(x).rule.say}),el("button",{class:"btn-big rd-roll",text:"🎲 Roll",onclick:e=>{e.currentTarget.disabled=true;act("roll",null,"dribble")}}));
    if(u.jail&&u.cash>=S.BAIL)b.append(el("button",{class:"btn-chalk",text:"Pay "+$(S.BAIL)+" and roll",onclick:()=>act("bail")}));b.append(bar(st));return}
  if(mine&&st.k==="pick"){
    b.append(el("p",{class:"big-msg",text:st.train?"Ride the line?":"Which way?"}),el("div",{class:"rd-picks"},...st.ways.map(w=>{const d=x.map[w[2]],num=typeof d==="number",o=num?x.own[d]:null,r=num&&o!=null&&o!==me?S.rent(x,d):0,h=num?R.hood(d):-1,q=el("button",{type:"button",onclick:()=>act("way",{w:w[0]})},el("i",{text:st.train?w[0]==="ride"?"🚀":"✋":String(w[1])}),el("span",null,el("b",{text:spaceName(x,d)}),el("small",{text:num?o==null?"Open, "+$(S.cost(x,d)):o===me?"Yours":r?"Rent "+$(r)+" to "+uname(x,o,rn):"No rent":d==="cookout"?"Plate money: "+$(x.pot):d==="mama"?"Go sit down":d==="card"?"Could be anything":R.CORNER[d].say})),w[0]==="a"||w[0]==="b"?el("em",{text:board(x).rule.id==="bounce"?"free":"shortcut"}):null);q.style.setProperty("--h",h>=0?R.COLOR[h]:"#6b5a78");return q})),bar(st));return}
  if(mine&&st.k==="buy"){const ok=u.cash>=st.n;b.append(deed(x,st.d,rn,{big:1,note:why(x,me,st.d)}),el("button",{class:"btn-big",text:ok?"Buy it for "+$(st.n):"You're "+$(st.n-u.cash)+" short",disabled:ok?null:"",onclick:()=>act("buy",null,"solve")}),el("button",{class:"btn-chalk",text:"Pass, let everybody bid",onclick:()=>act("pass")}),ok?"":el("p",{class:"sub",text:"Pawn a street on the Streets page to get the cash, or let it go."}),bar(st));return}
  if(st.k==="bid"&&st.in.includes(me)){
    if(st.bids[me]){b.append(el("p",{class:"big-msg",text:"Your bid is in"}),el("p",{class:"sub",text:"Keep a straight face."}),deed(x,st.d,rn));return}
    if(bidKey!==st.id){bidKey=st.id;bid=Math.min(u.cash,Math.round(R.price(st.d)/2/10)*10)}bid=Math.min(bid,u.cash);
    const amt=el("output",{class:"rd-amt",text:$(bid)}),go=el("button",{class:"btn-big",text:"Bid "+$(bid),onclick:()=>act("bid",{n:bid},"solve")}),add=n=>{bid=Math.max(0,Math.min(u.cash,bid+n));amt.textContent=$(bid);go.textContent="Bid "+$(bid);go.disabled=bid<10;K.FX.play("tap")};go.disabled=bid<10;
    b.append(el("p",{class:"rd-lead",text:"One secret bid. Highest gets it."}),deed(x,st.d,rn,{note:why(x,me,st.d)}),el("div",{class:"rd-step"},...[-50,-10].map(n=>el("button",{type:"button","aria-label":"Take off "+-n,text:"−"+-n,onclick:()=>add(n)})),amt,...[10,50].map(n=>el("button",{type:"button","aria-label":"Add "+n,text:"+"+n,onclick:()=>add(n)}))),go,el("button",{class:"btn-chalk",text:"I don't want it",onclick:()=>act("bid",{n:0})}),bar(st));return}
  if(mine&&st.k==="owe"){
    b.append(el("p",{class:"big-msg",text:"You owe "+$(st.n)}),el("p",{class:"sub",text:"You need "+$(Math.max(0,st.n-u.cash))+" more. Sell a floor or pawn a street. If time runs out, it's picked for you."}),bar(st));
    if(board(x).rule.id==="party"&&!u.party)b.append(el("button",{class:"btn-big",text:"Throw a rent party",onclick:()=>act("party",null,"solve")}));streets(b,x,me,rn,act);return}
  if(st.k==="news"){b.append(el("p",{class:"rd-lead",text:"City news"}),...x.head.map(t=>el("p",{class:"big-msg",text:t})));return}
  if(st.k==="card"){b.append(el("p",{class:"rd-lead",text:mine?"You drew a card":who+" drew a card"}),el("p",{class:"big-msg",text:R.CARDS[st.c][0]}));return}
  if(mine&&st.k!=="sold"){const d=x.map[u.pos];b.append(el("p",{class:"big-msg",text:st.k==="toss"?"Come on, dice…":spaceName(x,d)}),el("p",{class:"sub",text:x.log[0]?words(x,x.log[0],p=>rn(p)):""}));return}
  b.append(el("p",{class:"big-msg",text:st.k==="sold"?st.none?"No bids":st.w===me?"You got it!":uname(x,st.w,rn)+" got it for "+$(st.l[0][1]):who+(st.k==="owe"?" is short on cash":st.k==="buy"?" is thinking about "+S.name(x,st.d):"'s turn")}));
  if(x.log[0]&&st.k!=="sold")b.append(el("p",{class:"sub",text:words(x,x.log[0],rn)+"."}));
  /* something to do while it's somebody else's turn */
  const l=S.deeds(x,me).filter(d=>S.canBuild(x,me,d)).sort((p,q)=>q-p)[0];if(of)return;
  if(l!=null){const y=Object.assign({},x,{lv:Object.assign({},x.lv,{[l]:(x.lv[l]||0)+1})});b.append(deed(x,l,rn,{note:"Build a "+R.FLOOR[(x.lv[l]||0)+1].toLowerCase()+" and rent goes from "+$(S.rent(x,l))+" to "+$(S.rent(y,l))+"."}),el("button",{class:"btn-big",text:"Build for "+$(S.floorCost(x,me,l)),onclick:()=>act("build",{d:l},"pop")}))}
  else{const near=S.deeds(x,me).flatMap(d=>R.mates(d).filter(m=>x.own[m]!=null&&x.own[m]!==me&&S.free(x,m)).map(m=>[d,m]))[0];
    if(near)b.append(deed(x,near[1],rn,{note:uname(x,x.own[near[1]],rn)+" has it. You own "+S.name(x,near[0])+", so this one would double your rent."}),el("button",{class:"btn-big",text:"Make an offer",onclick:()=>{tr={to:x.own[near[1]],give:[],want:[near[1]],cash:Math.min(u.cash,Math.round(R.price(near[1])*1.2/10)*10)};tab="deal";K.FX.play("tap");K.renderPlayer()}}));
    else if(!V)b.append(mini(x,me));else b.append(el("p",{class:"sub",text:"Drag to look around. Use the arrows to walk the block."}))}
}
function streets(b,x,me,rn,act){
  const el=K.el,l=S.deeds(x,me),u=x.u[me];if(!l.length){b.append(el("p",{class:"big-msg",text:"No streets yet"}),el("p",{class:"sub",text:"Land on an open one and buy it, or win it in an auction."}));return}
  const go=(t,d,snd)=>()=>act(t,{d,id:undefined},snd);
  [0,1,2,3,4,5,-1].forEach(h=>{const m=l.filter(d=>R.hood(d)===h);if(!m.length)return;
    m.forEach(d=>{const lv=x.lv[d]||0,cap=S.cap(x,d),on=openD===d||x.step.k==="owe"&&x.step.u===me,q=deed(x,d,rn),bt=el("button",{type:"button",class:"rd-open","aria-expanded":String(on),"aria-label":S.name(x,d)+", more",onclick:()=>{openD=openD===d?null:d;K.FX.play("tap");K.renderPlayer()}});q.append(el("p",{class:"rd-note",text:x.pawn[d]?"Pawned. No rent until you get it back.":"Rent "+$(S.rent(x,d))+(m.length>1&&h>=0?" · "+m.length+" of 3 owned":"")}),bt);
      if(S.canBuild(x,me,d))q.append(el("button",{type:"button",class:"btn-small rd-build",text:"▴ "+$(S.floorCost(x,me,d)),"aria-label":"Build a "+R.FLOOR[lv+1]+" for "+$(S.floorCost(x,me,d)),onclick:go("build",d,"pop")}));b.append(q);
      if(on)b.append(el("div",{class:"row rd-more"},lv?el("button",{class:"btn-small btn-chalk",text:"Sell a floor, +"+$(S.sellFor(d)),onclick:go("sell",d)}):x.pawn[d]?el("button",{class:"btn-small",text:"Get it back, "+$(S.redeem(d)),disabled:u.cash<S.redeem(d)?"":null,onclick:go("redeem",d,"solve")}):el("button",{class:"btn-small btn-chalk",text:"Pawn it, +"+$(S.pawnFor(d)),onclick:go("pawn",d)}),h>=0&&!cap?el("p",{class:"sub",text:"Own two here to build."}):h>=0&&lv>=cap&&cap<4?el("p",{class:"sub",text:"Own all three to build higher."}):null))})});
}
function dealPage(b,x,me,rn,act){
  const el=K.el,out=x.offers.find(o=>o.a===me),u=x.u[me];
  if(out){b.append(el("p",{class:"big-msg",text:"Your offer is on "+uname(x,out.b,rn)+"'s phone"}),el("button",{class:"btn-chalk",text:"Take it back",onclick:()=>{K.act("no",{id:out.id});K.FX.play("tap")}}));return}
  const others=x.u.map((q,i)=>i).filter(i=>i!==me);if(!others.includes(tr.to))tr={to:others.length===1?others[0]:null,give:[],want:[],cash:0};
  const ref=()=>{K.FX.play("tap");K.renderPlayer()};
  b.append(el("p",{class:"rd-lead",text:"Deal with"}),el("div",{class:"rd-who"},...others.map(i=>{const q=el("button",{type:"button","aria-pressed":String(tr.to===i),onclick:()=>{tr={to:i,give:[],want:[],cash:0};ref()}},K.avEl((x.u[i].pids.map(p=>(K.P.state.roster||[]).find(r=>r.pid===p)).find(Boolean)||{}).av,"idle","sm",uname(x,i,rn)),el("span",{text:uname(x,i,rn)}));q.style.setProperty("--c",COLORS[i]);return q})));
  if(tr.to==null)return;tr.want=tr.want.filter(d=>x.own[d]===tr.to&&S.free(x,d));tr.give=tr.give.filter(d=>x.own[d]===me&&S.free(x,d));
  const chips=(i,k)=>{const l=S.deeds(x,i).filter(d=>S.free(x,d));return l.length?el("div",{class:"rd-chips"},...l.map(d=>{const h=R.hood(d),help=k==="want"&&R.mates(d).some(m=>x.own[m]===me),q=el("button",{type:"button","aria-pressed":String(tr[k].includes(d)),onclick:()=>{tr[k]=tr[k].includes(d)?tr[k].filter(z=>z!==d):tr[k].concat(d).slice(-3);ref()}},el("i",{text:h>=0?R.MARK[h]:"🚀"}),el("span",{text:S.name(x,d)}),help?el("em",{text:"fits yours"}):null);q.style.setProperty("--h",h>=0?R.COLOR[h]:"#33405e");return q})):el("p",{class:"sub",text:"Nothing that can move right now."})};
  const max=u.cash,min=-x.u[tr.to].cash,say=()=>tr.cash>0?"You add "+$(tr.cash):tr.cash<0?"They add "+$(-tr.cash):"No money",amt=el("output",{class:"rd-amt sm",text:say()}),add=n=>{tr.cash=Math.max(min,Math.min(max,tr.cash+n));amt.textContent=say();K.FX.play("tap")};
  b.append(el("p",{class:"rd-lead",text:"You want"}),chips(tr.to,"want"),el("p",{class:"rd-lead",text:"You give"}),chips(me,"give"),el("div",{class:"rd-step"},el("button",{type:"button","aria-label":"50 less from you",text:"−50",onclick:()=>add(-50)}),el("button",{type:"button","aria-label":"10 less from you",text:"−10",onclick:()=>add(-10)}),amt,el("button",{type:"button","aria-label":"10 more from you",text:"+10",onclick:()=>add(10)}),el("button",{type:"button","aria-label":"50 more from you",text:"+50",onclick:()=>add(50)})),
    el("button",{class:"btn-big",text:"Send the offer",disabled:tr.want.length||tr.give.length?null:"",onclick:()=>{act("offer",{id:undefined,b:tr.to,give:tr.give,want:tr.want,cash:tr.cash},"swoosh")}}));
}

setInterval(tick,250);setInterval(leave,500);
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Rent's Due",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. You're inside the town: the TV sees what the mover sees, and your phone is your own eyes and your wallet."},
    rules:["Roll, move, and buy the open street you land on. If you pass on it, everybody gets one secret bid.","Land on somebody's street and you pay rent. Two streets in a neighborhood double your rent, three triple it.","With two in a neighborhood you can build. Do it any time from your phone, even when it's not your turn.","Make deals any time: streets for streets, or streets for cash.","Going broke costs one of your three chances, and the bank fronts you $"+S.FRESH+". Richest after the last round wins."]},
  defaults:{rounds:"auto",wallet:"solo",chances:"on",board:""},
  levels:R.B.map(b=>({id:b.id,name:b.name,say:b.rule.say,where:b.where,min:b.min,set:{board:b.id}})),
  upgrades:[{id:"rent-credit",icon:"💳",name:"Good Credit",say:"Start Rent's Due with $60 more",max:2},{id:"rent-handy",icon:"🔨",name:"Handy Cousin",say:"Building costs you 10% less",max:2},{id:"rent-alley",icon:"↪",name:"Knows a Back Way",say:"One more shortcut in Rent's Due",max:2}],
  startPhase:"play",cardPhases:["play","result"],hud:"own",
  init(core){K=core},cpu,auto(){return null},cfgRows,deal,pub,onAct,renderHost,renderPlayer,
  /* a saved game goes on where it stopped: the clock moves up to now */
  thaw(x){if(x&&x.step&&x.t)shift(x,now()-x.t);last=now()},
  scene(ph){const x=K&&K.H?X():K&&K.P&&K.P.state&&K.P.state.ext;if(!x)return null;return ph==="play"?[board(x).name,"Rent's Due"]:ph==="result"?["Rent's paid","Rent's Due"]:null},
  cine(p){const x=X();if(!x||!x.u)return null;const b=board(x);
    if(p==="play")return ["intro",{eyebrow:b.rule.name,title:b.name,sub:b.say,who:K.cineCast(x.u.map(u=>u.pids[0])),where:b.where,ms:Q.first("rent")?4800:3400}];
    if(p==="result"){const w=x.win||[];return ["win",{eyebrow:"Rent's paid",title:w.length>1?"It's a tie!":uname(x,w[0]||0,K.nameOf)+" runs the town!",sub:w.length?$(S.worth(x,w[0]))+" to the name":"",who:K.cineCast(w.flatMap(i=>x.u[i].pids).slice(0,6)),sahab:"win"}]}return null},
  music(ph){return ph==="play"?["lobby",.18]:["party",.3]},
  score(ph){const x=X();return ph==="play"?x&&x.u&&(x.round>=x.rounds-1||x.step&&x.step.k==="owe")?"peak":"main":"after"},
  test:{S,R,get V(){return V},COLORS}
};
})();
