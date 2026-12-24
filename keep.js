/* What a night leaves behind: after an episode the family makes a graphic novel or a cartoon of it.
   saga.js tells this file what is on the TV while it happens (LOGBOOK), and this file picks the best of it later (DIRECTOR).
   keep-art.js finds and draws the pictures, keep-comic.js makes pages, keep-toon.js makes the film. Everything is drawn in the browser, from art the game has.
   Nothing is uploaded: the nights are in this browser's own storage. The phones in the room get the night over the room, and draw it themselves.

   LOGBOOK, on the TV. g is tonight's state (H.tour.saga); g.kid names the night here.
     night(g,{n,t,at,where,season})   the night begins · part(g,key) the next piece of it. A piece that plays again after a reload is written over
     scene(g,shots,o)   what is shown · pick(g,o,r) a decision · stop(g,{i,n,game,name,place,won}) how a stop went
     done(g,{won,of,next})   the season has moved on · ready(g) the last scene is over: the phones get it
   A night: {id,n,t,at,where,season,cast:[[name,av]],log:[…],won,of,next,done}. In the log:
     {p,b,s:[shot]} a scene · {p,q:{q,e,o:[label],r,by,no,key}} a decision · {p,g:{…}} a stop.   b: the background, see GN_KEEP_ART.bg
   DIRECTOR. book(night,{size,off}) -> {…,frames,chapters}. A frame is one picture:
     {k:"cap",text,eyebrow} · {k:"talk",lines:[{who,text,later}]} · {k:"pick",q,opts,pick,by,no,key} · {k:"stop",…} · {k:"title",eyebrow,title,sub}
     and for all of them: bg, tone, mood, act, face, sfx, ch (which chapter), w (how much it matters, 1 to 10)
   ON THE SCREEN. row() the two buttons for the end of a night · open(format) the maker · phone() the same for a phone · shelf() how many nights there are. */
window.GN_KEEP=(function(){
"use strict";
const KEY="gn-keep",MAX=20;let A=null;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* ---------- the shelf ---------- */
let all=null;
function nights(){if(!all){try{all=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){all=[]}if(!Array.isArray(all))all=[]}return all}
function put(){for(;;){try{localStorage.setItem(KEY,JSON.stringify(all));return}catch(e){if(all.length<2)return;all.shift()}}}   // out of room: the oldest night goes
let later=0;const save=()=>{clearTimeout(later);later=setTimeout(put,400)};
const find=id=>nights().find(x=>x.id===id);
const mine=g=>g&&g.kid?find(g.kid):null;
/* worth making something of: a decision and a stop, at least */
const good=x=>x&&x.log.some(l=>l.g)&&x.log.some(l=>l.q);
const shelf=()=>nights().filter(good).slice().reverse();
addEventListener("pagehide",()=>{if(all)put()});

/* ---------- the logbook ---------- */
const people=()=>A&&A.people?A.people().slice(0,8).map(p=>[p.name,A.AV.norm(p.av,p.name)]):[];
function night(g,e){if(!g)return;if(!g.kid)g.kid="k"+Date.now().toString(36);if(mine(g))return;nights().push(Object.assign({id:g.kid,cast:people(),log:[]},e));while(all.length>MAX)all.shift();save()}
let part0="";
function part(g,key){part0=key;const x=mine(g);if(x)x.log=x.log.filter(l=>l.p!==key)}
function add(g,l){const x=mine(g);if(!x)return;x.log.push(Object.assign({p:part0},l));people().forEach(p=>{if(!x.cast.some(q=>q[0]===p[0])&&x.cast.length<8)x.cast.push(p)});save()}
const SHOT={k:"k",who:"w",text:"x",eyebrow:"e",title:"t",sub:"s",mood:"m",act:"a",feel:"f",cue:"c",alt:"l"};
const small=s=>{const o={};for(const k in SHOT)if(s[k])o[SHOT[k]]=s[k]===true?1:s[k];if(s.who2)o.g=1;return o};
const big=s=>{const o={};for(const k in SHOT)if(s[SHOT[k]]!=null)o[k]=s[SHOT[k]];if(s.g)o.all=1;return o};
const where=o=>o.room==="chair"?"chair":o.place?"place:"+JSON.stringify(o.place):o.game?"game:"+o.game:o.bg||"";
const scene=(g,shots,o)=>add(g,{b:where(o||{}),s:shots.filter(s=>s&&s.k!=="scare").map(small)});
const pick=(g,o,r)=>{if(r&&o.size!=="strip")add(g,{q:{q:o.q,e:o.eyebrow&&o.eyebrow.length<60?o.eyebrow:"",o:o.opts.map(x=>x.label),go:o.opts.some(x=>x.game)?1:undefined,c:o.c==="chair"?1:undefined,r:r.pick,by:r.by||"",no:(r.losers||[]).map(p=>p.name),key:r.key}})};
const stop=(g,s)=>{const x=mine(g);if(x&&!x.log.some(l=>l.g&&l.g.i===s.i))add(g,{g:s})};
function done(g,o){const x=mine(g);if(x){Object.assign(x,o,{done:1});save()}}
let fresh=null;   // the night that just ended, for the phones
function ready(g){const x=mine(g);if(!good(x))return;put();fresh=x.id;tell()}
function tell(g){if(g&&g.kid)fresh=g.kid;const x=fresh&&find(fresh);if(x&&A&&A.send&&JSON.stringify(x).length<180000)A.send("book",{x})}
/* a phone gets the night, and keeps it */
function got(p){const x=p&&p.x;if(!x||typeof x.id!=="string"||!Array.isArray(x.log)||!Array.isArray(x.cast)||!good(x))return false;fresh=x.id;if(find(x.id))return false;nights().push(x);while(all.length>MAX)all.shift();put();return true}

/* ---------- the director ---------- */
const CUT={h:"",n:"WHOOSH!",b:"DING!",k:"BAM!"},NOISE={danger:"KRAKOOM!",tear:"KRRRK!",wrong:"UH OH!",dial:"BZZZT!",jump:"ZWOOP!",back:"ZWOOP!",rewind:"PWEEER!",quest:"PSST!",item:"DING!",hang:"CLICK.",stamp:"THUNK."};
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h};
/* the same night always comes out the same */
function dice(seed){let s=hash(String(seed))||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const WEIGHT=[[/^(prev|chan)$/,2],[/^open$/,8],[/^cost$/,5],[/^(turn|new)$/,7],[/^endtalk$/,3],[/^fin$/,8],[/^ending$/,9],[/^(split|fork)$/,6],[/^tag$/,3],[/^sting$/,5],[/^nextup$/,1],[/^q0$|^b\d+(q|cq)$/,6],[/talk$/,3]];
const weigh=p=>(WEIGHT.find(x=>x[0].test(p))||[0,4])[1];
const chapterOf=(p,ch)=>/^(prev|chan|open|q0|cost|go0)$/.test(p)?"start":/^(endtalk|fin|ending)$/.test(p)?"end":/^(split|fork)$/.test(p)?"split":/^(tag|sting|nextup)$/.test(p)?"after":ch;
const NAME={start:"How it started",end:"The last decision, and how it ended",split:"When reality split",after:"Afterwards, somewhere else"};
function frames(x){
  const out=[],F=window.GN_FILM,chapters=[];let ch="start";const tone=(s,b)=>F?F.toneOf(s,{room:b==="chair"?"chair":null}):null;
  const chap=(id,name)=>{if(!chapters.some(c=>c.id===id))chapters.push({id,name:name||NAME[id]||"Along the way"});return id};
  /* the episode's own moments happen where the episode happens, not on the ship */
  const spot=x.at&&!/Banneker/.test(x.at)?"place:"+JSON.stringify({t:x.t,at:x.at}):"",OWN=/^(open|q0|cost|turn|fin|ending|thread|b\d+q)$/,at=(p,b,e)=>spot&&OWN.test(p)&&!/^(chair|game:|place:)/.test(b||"")&&(e==null||e===x.t||p==="fin")?spot:b;
  x.log.forEach(l=>{
    if(l.g){ch="s"+l.g.i;chap(ch,"Stop "+(l.g.i+1)+": "+l.g.name);out.push(Object.assign({k:"stop",bg:"tile:"+l.g.game,tone:l.g.won?"gold":"cold",w:9,ch},l.g,{i0:l.g.i}));return}
    ch=chapterOf(l.p,ch);chap(ch);const w=weigh(l.p);
    if(l.q){const q=l.q;out.push({k:"pick",q:q.q,eyebrow:q.e,opts:q.o,pick:q.r,by:q.by,no:q.no||[],key:q.key,bg:q.c?"chair":at(l.p,"",q.e),tone:q.by==="static"?"dread":"night",mood:"think",w:q.go?2:/\.in\d/.test(q.key||"")?4:l.p==="fin"?10:/^q0$/.test(l.p)?9:l.p==="split"||l.p==="fork"?8:7,go:q.go,ch});return}
    let last="night",held=null;
    l.s.map(big).forEach((s,i)=>{
      const t=last=tone(s,l.b)||last,f={bg:at(l.p,l.b),tone:t,ch,p:l.p};
      if(s.k==="say"){if(s.text==="…")return;const line={who:s.who,text:s.text,later:s.alt?1:undefined};
        /* the Chair says its lines without a pause */
        if(held&&s.who==="chair"&&held.lines[0].who==="chair"){if(held.lines.length<3&&held.lines.reduce((n,q)=>n+q.text.length,s.text.length)<190){held.lines.push(line);return}}
        else /* two people, one picture, when neither talks long */
        if(held&&held.lines.length<2&&held.lines[0].who!==s.who&&held.lines[0].text.length+s.text.length<150){held.lines.push(line);held=null;return}
        held=Object.assign(f,{k:"talk",lines:[line],mood:s.mood,w:l.p==="open"&&i<6&&!out.some(q=>q.k==="talk"&&q.w>8)?9:w-(i>1?1:0)});out.push(held);return}
      held=null;
      if(s.k==="title"){/* "Stop 1 is ours" is already a picture of its own */
        if(/^b\d+talk$/.test(l.p)||l.p==="open"||l.p==="nextup")return;out.push(Object.assign(f,{k:"title",eyebrow:s.eyebrow,title:s.title,sub:s.sub,w:w-1}));return}
      out.push(Object.assign(f,{k:"cap",text:s.text,eyebrow:s.eyebrow,mood:s.mood,act:s.act,all:s.all,sfx:NOISE[s.cue]||(s.act?CUT[s.act]:"")||undefined,w:w+(s.act?0:i?l.p==="ending"?-1:0:1)}));
    });
  });
  out.forEach((f,i)=>f.i=i);const one=out.find(f=>f.k==="cap"&&f.p==="open");if(one){one.first=1;one.w=10}return {frames:out,chapters};
}
const SIZE={short:16,full:34,all:999};
function book(x,o){
  o=o||{};const r=frames(x),off=o.off||[],max=SIZE[o.size]||SIZE.full;let l=r.frames.filter(f=>!off.includes(f.ch));
  /* what matters least goes first, and from the middle before the ends */
  if(l.length>max){const mid=l.length/2,cut=l.map((f,i)=>({f,s:f.w+Math.abs(i-mid)/l.length})).sort((a,b)=>a.s-b.s).slice(0,l.length-max).map(c=>c.f);l=l.filter(f=>!cut.includes(f))}
  return Object.assign({},x,{log:undefined,frames:l,chapters:r.chapters});
}
/* the end of the book: what they decided */
const decided=x=>x.log.filter(l=>l.q&&!l.q.go&&!/\.in\d/.test(l.q.key||"")).map(l=>[l.q.q,l.q.o[l.q.r]]);

/* ---------- the maker ---------- */
const LOOK=[["color","Full color"],["noir","Midnight ink"],["paper","Old paper"]],LEN={comic:[["short","Short"],["full","Full story"],["all","Everything"]],toon:[["short","About a minute"],["full","About three minutes"],["all","Everything"]]};
const FORMAT=[["comic","Graphic novel"],["toon","Cartoon"]];
let dlg=null,close0=null;
/* while it is open, the keys are for this and not for the game under it. dialog.keys: what the reader or the player does with them */
addEventListener("keydown",e=>{if(!dlg)return;e.stopImmediatePropagation();if(e.key==="Escape"){e.preventDefault();shut()}else if(dlg.keys&&!e.metaKey&&!e.ctrlKey&&!e.altKey)dlg.keys(e)},true);
const pref=(k,d)=>{try{return localStorage.getItem(KEY+":"+k)||d}catch(e){return d}},setPref=(k,v)=>{try{localStorage.setItem(KEY+":"+k,v)}catch(e){}};
function seg(label,opts,cur,on){const f=mk("fieldset","keep-seg"),row=mk("div");f.append(mk("legend","",label));opts.forEach(([v,t])=>{const b=mk("button","",t);b.type="button";b.setAttribute("aria-pressed",String(v===cur));b.onclick=()=>{[...row.children].forEach(c=>c.setAttribute("aria-pressed",String(c===b)));on(v)};row.append(b)});f.append(row);return f}
function shut(){if(close0){const f=close0;close0=null;f()}if(dlg){const d=dlg;dlg=null;if(d.open)d.close();d.remove();if(A&&A.quiet)A.quiet()}}
function dialog(label){
  shut();dlg=mk("dialog","keep");dlg.setAttribute("aria-label",label);const d=dlg;
  d.addEventListener("cancel",e=>{e.preventDefault();shut()});d.addEventListener("click",e=>e.stopPropagation());
  document.body.append(d);d.showModal();if(A&&A.quiet)A.quiet();return d;
}
function open(format,id){
  const list=shelf();if(!list.length)return;let x=find(id||fresh)||list[0];if(!good(x))x=list[0];
  const o={format:format||pref("format","comic"),look:pref("look","color"),size:pref("size","full"),off:[]};
  const d=dialog("Make something from the adventure"),box=mk("div","keep-make"),head=mk("header");
  const x0=mk("button","keep-x","Close");x0.type="button";x0.onclick=shut;head.append(mk("h2","","Make it into a story"),x0);
  const body=mk("div","keep-body"),pic=mk("div","keep-pre"),form=mk("div","keep-form"),go=mk("button","keep-go","");go.type="button";
  let n=0;
  const preview=async()=>{const me=++n,cv=await window.GN_KEEP_COMIC.cover(book(x,{size:"all"}),o.look,false);if(me!==n||dlg!==d)return;pic.textContent="";if(cv){cv.setAttribute("role","img");cv.setAttribute("aria-label","The cover of "+x.t);pic.append(cv)}};
  const paint=()=>{
    form.textContent="";go.textContent=o.format==="comic"?"Make the graphic novel":"Make the cartoon";
    if(list.length>1){const f=mk("label","keep-which"),s=mk("select");f.append(mk("span","","Which night"),s);list.forEach(y=>{const q=mk("option","","Episode "+y.n+": "+y.t+(y.done?"":" (so far)"));q.value=y.id;q.selected=y===x;s.append(q)});s.onchange=()=>{x=find(s.value);o.off=[];paint();preview()};form.append(f)}
    form.append(seg("Make a",FORMAT,o.format,v=>{o.format=v;setPref("format",v);paint()}),seg("Look",LOOK,o.look,v=>{o.look=v;setPref("look",v);preview()}),seg("Length",LEN[o.format],o.size,v=>{o.size=v;setPref("size",v)}));
    const m=mk("fieldset","keep-parts");m.append(mk("legend","","Moments to put in"));frames(x).chapters.forEach(c=>{const l=mk("label"),i=mk("input");i.type="checkbox";i.checked=!o.off.includes(c.id);i.onchange=()=>{o.off=o.off.filter(q=>q!==c.id);if(!i.checked)o.off.push(c.id);go.disabled=!book(x,o).frames.length};l.append(i,mk("span","",c.name));m.append(l)});form.append(m);
  };
  go.onclick=()=>show(x,o);paint();preview();body.append(pic,form);box.append(head,body,go);d.append(box);go.focus({preventScroll:true});
}
function show(x,o){
  const d=dialog(x.t),back=()=>open(o.format,x.id),bk=book(x,o);bk.decided=decided(x);
  close0=(o.format==="toon"?window.GN_KEEP_TOON:window.GN_KEEP_COMIC).show(d,bk,{look:o.look,size:o.size,back,close:shut,say,FX:A&&A.FX,AV:window.GN_AV});
}
/* the finished file: a phone offers its share sheet, a computer downloads it */
function give(box,blob,name){
  const f=typeof File==="function"?new File([blob],name,{type:blob.type}):null,touch=matchMedia("(hover: none)").matches,url=URL.createObjectURL(blob);let can=false;try{can=touch&&f&&navigator.canShare&&navigator.canShare({files:[f]})}catch(e){}
  const w=mk("div","keep-file"),a=mk("a","keep-go","Save "+Math.max(.1,blob.size/1048576).toFixed(1)+" MB");a.href=url;a.download=name;
  a.onclick=async e=>{if(!can)return;e.preventDefault();try{await navigator.share({files:[f],title:name})}catch(q){if(q&&q.name!=="AbortError"){can=false;a.click()}}};
  box.textContent="";w.append(mk("span","",name),a);box.append(w);a.focus({preventScroll:true});return ()=>URL.revokeObjectURL(url);
}
const say={mk,give,file:(b,ext)=>("Game Night Episode "+b.n+" - "+b.t).replace(/[^\w .-]/g,"")+"."+ext};

/* ---------- the buttons ---------- */
function row(id){
  const l=shelf();if(!l.length)return null;const x=find(id||fresh)||l[0],w=mk("div","keep-row");w.append(mk("p","","“"+x.t+"” is a story now. Keep it."));const r=mk("div");
  [["comic","Make our graphic novel"],["toon","Make our cartoon"]].forEach(([f,t])=>{const b=mk("button",f==="comic"?"btn-big":"btn-felt",t);b.type="button";b.onclick=()=>open(f,x.id);r.append(b)});w.append(r);return w;
}
/* on the season card: every night so far */
function button(){const n=shelf().length;if(!n)return null;const b=mk("button","saga-reset","Our adventures: "+n);b.type="button";b.title="Make a graphic novel or a cartoon of any night";b.onclick=()=>open(null,shelf()[0].id);return b}
/* on a phone in the lobby after the last stop */
const phone=()=>fresh&&find(fresh)?row(fresh):null;
return {init(a){A=a},night,part,scene,pick,stop,done,ready,tell,got,shelf,book,row,button,phone,open,show,shut,dice,playing:()=>!!dlg,
  forget(){all=[];put();fresh=null},_:{nights,frames,find,decided}};
})();
