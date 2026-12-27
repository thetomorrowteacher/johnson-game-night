/* Front Seat, the phone: one big control for the ride you're on, and HANDS UP when the drop comes. The ride itself is on the TV.
     const Q=GN_PARKSEAT.seat({send(state),fx,buzz(pattern)})
     Q.box           put this on the page
     Q.ride(id,i,color,name)   which ride, and which seat is yours
     Q.snap(news)    the news from GN_PARK.game(...).snap()
   What it sends is always the whole truth ({h: hands, x, y, f: zapping, l, r: strokes so far, a: [question, answer], b: [call, switch]}), so a lost message does no harm. */
window.GN_PARKSEAT=(function(){
"use strict";
const P=window.GN_PARK,mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},clamp=P.clamp;
const ICON={hands:'<path d="M34 92V52l-9-16a7 7 0 0 1 12-7l9 14 2-27a7 7 0 0 1 14 0l1 25 6-23a7 7 0 0 1 13 4l-6 26 9-13a7 7 0 0 1 11 8L80 66v26z"/>',
  shield:'<path d="M60 10l38 14v28c0 26-17 44-38 54-21-10-38-28-38-54V24z"/>',boost:'<path d="M60 8c17 13 24 31 24 50l14 16v22l-22-9H44l-22 9V74l14-16C36 39 43 21 60 8zm-10 86h20l-10 20z"/>',duck:'<path d="M46 12h28v44h24L60 104 22 56h24z"/>',left:'<path d="M74 18v84L26 60z"/>',right:'<path d="M46 18v84l48-42z"/>'};
const svg=k=>'<svg viewBox="0 0 120 120" aria-hidden="true">'+ICON[k]+"</svg>";
function seat(o){
  const box=mk("div","pk-phone"),top=mk("div","pk-top"),name=mk("b"),mark=mk("span","pk-mark"),say=mk("p","pk-say"),hands=mk("button","pk-hands"),ht=mk("b"),hs=mk("small"),rest=mk("div","pk-rest"),rt=mk("b"),rs=mk("span");
  hands.type="button";hands.innerHTML=svg("hands");hands.append(ht,hs);say.setAttribute("role","status");top.append(name,mark);rest.append(rt,rs);
  let pad=mk("div","pk-pad"),L=null,id="",me=0,news=null,cue="",last=0,lastM="",at=0,bk="",picked={},swit={},need=0,got=-1;const m={h:0,x:0,y:0,f:0,l:0,r:0};box.append(top,say,pad,hands,rest);
  const fx=(k,b)=>{if(o.fx)o.fx(k);if(b&&o.buzz)o.buzz(b)};
  const push=force=>{const now=performance.now(),j=JSON.stringify(m);if(!force&&(j===lastM&&now-last<900||now-last<45))return;last=now;lastM=j;o.send(Object.assign({},m))};
  const line=t=>{if(say.textContent!==t)say.textContent=t};
  /* one finger, held or sliding. where: -1 to 1 across and up */
  function thumb(e,down,move,up){let pid=null;const go=v=>{const r=e.getBoundingClientRect();return [clamp((v.clientX-r.left)/r.width*2-1,-1,1),clamp(1-(v.clientY-r.top)/r.height*2,-1,1)]};
    e.addEventListener("pointerdown",v=>{if(pid!=null)return;pid=v.pointerId;try{e.setPointerCapture(pid)}catch(x){}v.preventDefault();down(...go(v))});e.addEventListener("pointermove",v=>{if(v.pointerId===pid&&move)move(...go(v))});
    ["pointerup","pointercancel","lostpointercapture"].forEach(k=>e.addEventListener(k,v=>{if(v.pointerId!==pid)return;pid=null;up()}))}
  const hold=(d)=>{if(!!m.h===d)return;m.h=d?1:0;hands.classList.toggle("on",d);hands.setAttribute("aria-pressed",String(d));if(d)fx("whoosh",18);push(true)};
  thumb(hands,()=>hold(true),null,()=>hold(false));hands.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();hold(true)}});hands.addEventListener("keyup",()=>hold(false));hands.addEventListener("contextmenu",e=>e.preventDefault());
  const BUILD={
    hands(){},
    fly(){const k=mk("i","pk-knob"),mid=()=>{m.x=m.y=0;k.style.left=k.style.top="50%";pad.classList.remove("on");push(true)},go=(x,y)=>{m.x=+x.toFixed(2);m.y=+y.toFixed(2);k.style.left=(x+1)*50+"%";k.style.top=(1-y)*50+"%";pad.classList.add("on");push()};pad.className="pk-pad fly";["up","down","left","right"].forEach(d=>pad.append(mk("i","ar "+d)));pad.append(k);keys(pad,go,mid);thumb(pad,go,go,mid)},
    aim(){const k=mk("i","pk-knob cross"),go=(x,y)=>{m.x=+x.toFixed(3);m.y=+y.toFixed(3);k.style.left=(x+1)*50+"%";k.style.top=(1-y)*50+"%";pad.classList.add("on");if(!m.f){m.f=1;push(true)}else push()};pad.className="pk-pad aim";pad.append(mk("span","pk-tv","This pad is the TV"),k);keys(pad,go,()=>{m.f=0;push(true)});thumb(pad,go,go,()=>{m.f=0;pad.classList.remove("on");push(true)})},
    paddle(){pad.className="pk-pad two";[["l","left","LEFT"],["r","right","RIGHT"]].forEach(([k,i,t])=>{const b=mk("button");b.type="button";b.dataset.k=k;b.innerHTML=svg(i);b.append(mk("b","",t));b.addEventListener("pointerdown",e=>{e.preventDefault();row(b,k)});b.addEventListener("keydown",e=>{if(!e.repeat&&(e.key===" "||e.key==="Enter")){e.preventDefault();row(b,k)}});pad.append(b)})},
    quiz(){pad.className="pk-pad quiz"},
    calls(){pad.className="pk-pad three";P.SWITCH.forEach((t,i)=>{const b=mk("button","s"+i);b.type="button";b.innerHTML=svg(["shield","boost","duck"][i]);b.append(mk("b","",t));b.addEventListener("click",()=>flip(b,i));pad.append(b)})}
  };
  const row=(b,k)=>{m[k]++;b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");fx("tap",10);push(true)};
  const flip=(b,i)=>{const c=news&&news.b;if(!c){fx("tap");line("Wait for the TV to shout one.");return}if(swit[c[0]]!=null)return;swit[c[0]]=i;m.b=[c[0],i];push(true);[...pad.children].forEach(q=>q.classList.toggle("pick",q===b));fx(i===c[1]?"accept":"reject",i===c[1]?25:[40,40,40])};
  /* arrow keys, for a person who can't slide */
  function keys(e,go,stop){e.tabIndex=0;e.setAttribute("role","application");e.setAttribute("aria-label",L.job==="aim"?"Aim. Use the arrow keys.":"Steer. Use the arrow keys.");let x=0,y=0;e.addEventListener("keydown",v=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[v.key];if(!d)return;v.preventDefault();const k=L.job==="aim"?.12:1;x=clamp((L.job==="aim"?x:0)+d[0]*k,-1,1);y=clamp((L.job==="aim"?y:0)+d[1]*k,-1,1);go(x,y)});e.addEventListener("keyup",v=>{if(/^Arrow/.test(v.key))stop()})}
  function options(q){const k=q[0]+"";if(bk===k)return;bk=k;pad.textContent="";q[2].forEach((t,i)=>{const b=mk("button");b.type="button";b.textContent=t[0].toUpperCase()+t.slice(1);b.onclick=()=>{if(picked[q[0]]!=null)return;picked[q[0]]=i;m.a=[q[0],i];push(true);[...pad.children].forEach((z,j)=>{z.classList.toggle("pick",j===i);z.disabled=true});fx("vote",15);line("Locked in. Look up!")};pad.append(b)});if(picked[q[0]]!=null)[...pad.children].forEach((z,j)=>{z.classList.toggle("pick",j===picked[q[0]]);z.disabled=true})}
  const idle=(a,b)=>{rest.hidden=false;rt.textContent=a;rs.textContent=b||""};
  function paint(){
    const s=news;if(!L||!s)return;const c=s.c,up=c&&c[1],now=c&&c[2],k=c?c[0]+"."+c[1]+"."+c[2]:"";mark.textContent=s.p[me]==null?"":s.p[me]+"%";
    if(k!==cue){cue=k;if(c&&!now&&up)fx("tick",[20,30,20]);if(c&&now)fx(up?"":"slam",up?[60,40,60,40,240]:[90]);if(!c&&m.h)hold(false)}
    /* the drop takes over the whole phone, whatever the ride */
    const big=L.job==="hands"||!!up;hands.hidden=!big;pad.hidden=big;hands.className="pk-hands"+(m.h?" on":"")+(c?up?now?" go":" soon":" no":"");if(s.w){idle("Hold on","The TV has the ride paused.");hands.hidden=pad.hidden=true;return}rest.hidden=true;
    if(big){ht.textContent=c?up?now?m.h?"WOOO!":"HANDS UP!":"Get ready":now?"HANDS DOWN!":"Let go now":"Wait for the sign";hs.textContent=c?up?now?"Keep holding":"Hold this when we drop":"Thumb off the phone":"Watch the TV";line(c?up?now?"Hold it down till the bottom!":"Here it comes…":"Red sign. Let go.":"Gold sign: hold. Red sign: let go.");return}
    if(L.job==="fly")line(m.x||m.y?"":"Slide your thumb. Aim for the gold ring.");
    if(L.job==="aim")line(m.f?"":"Put your thumb where you want to zap.");
    if(L.job==="paddle"){if(need!==s.n)need=s.n;[...pad.children].forEach(b=>b.classList.toggle("want",(b.dataset.k==="l"?-1:1)===s.n));line(s.n?"Paddle "+(s.n<0?"LEFT!":"RIGHT!"):"Good line. Hold it there.")}
    if(L.job==="quiz"){if(s.q){pad.hidden=false;options(s.q);if(picked[s.q[0]]==null)line(s.q[1])}else{pad.hidden=true;if(s.r){const ok=picked[s.r[0]]===s.r[1];if(got!==s.r[0]){got=s.r[0];fx(ok?"solve":"buzzer",ok?30:[60,60,120])}idle(ok?"You got it!":picked[s.r[0]]==null?"Time's up":"Nope","It was "+s.r[2]+".")}else idle("Look at the TV","Remember everything.");line("")}}
    if(L.job==="calls"){const on=!!s.b;pad.classList.toggle("live",on&&swit[s.b[0]]==null);if(!on){if(bk!=="x"){bk="x";[...pad.children].forEach(q=>q.classList.remove("pick"))}line(s.d?s.d[1]?"Got it!":"Ouch. Next one.":"Listen for the TV.")}else{if(bk!==s.b[0]){bk=s.b[0];fx("buzzer",[50,40,50])}line(swit[s.b[0]]==null?"NOW! What's the TV say?":swit[s.b[0]]===s.b[1]?"That's the one!":"Wrong switch!")}}
  }
  const beat=setInterval(()=>{if(box.isConnected&&news&&!news.w&&!news.e)push()},300);
  return {box,m,
    ride(k,i,color,who){me=i;box.style.setProperty("--ac",color);if(id===k)return;id=k;L=P.get(k.split(":")[0]);name.textContent=L.name;cue=bk="";picked={};swit={};got=-1;Object.assign(m,{h:0,x:0,y:0,f:0,l:0,r:0});delete m.a;delete m.b;news=null;pad.textContent="";pad.className="pk-pad";const p2=pad.cloneNode(false);pad.replaceWith(p2);pad=p2;BUILD[L.job]();pad.hidden=hands.hidden=true;line("");mark.textContent="";idle("Buckle up",L.how[0]+" "+L.how[1])},
    snap(s){news=s;paint()},rest(a,b){news=null;hands.hidden=pad.hidden=true;line("");idle(a,b)},get id(){return id},close(){clearInterval(beat);box.remove()}};
}
return {seat,svg};
})();
