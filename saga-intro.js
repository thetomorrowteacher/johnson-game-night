/* The beginning of the chapter: every episode starts with it, right after the opening titles. A storybook opens, the narrator reads where the big story has got to
   and what tonight is about, and the pictures move while the words are read. The words are in saga-intro-text.js; saga.js (intro) calls it.
     const x = GN_SAGA_INTRO.play(o)     o: {n, where, season, title, at, goal, first: pages for the very first episode, arc: [[look, words]..], tonight: [words, words],
                                         crew: [{av, name}..], AV, ST, FX, on(): is there sound, voice(words): a recording or null, ms(words): reading time, still}
     x.done   resolves when it is over    x.next()   the next line    x.end()   stop now
   Two spreads: "The story so far" and "Tonight". A spread has one picture at a time and one line under it. Nothing flashes, and with less motion everything just stands. */
window.GN_SAGA_INTRO=(function(){
"use strict";
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const img=(src,c)=>{const e=mk("img",c);e.src=src;e.alt="";return e};
const P="worlds/plates/",R="worlds/rooms/",C="worlds/story/cast/";
/* a painted place for the nights that have one; "drawn:" is one of keep-props.js, and the others get the place saga-stage.js draws */
const PIC={2:P+"escape-kitchen.webp",3:P+"glitch.webp",4:"drawn:field",7:"drawn:harbor",9:"drawn:rock",5:R+"deck.jpg",6:P+"rush-bridge.webp",8:P+"p-beale.webp",10:"drawn:lab",11:P+"chairs-picnic.webp",12:P+"court.webp",13:P+"sort-core.webp",14:R+"quarters.jpg",16:P+"taboo.webp",17:P+"buckets-jupiter.webp",
  18:P+"dnd.webp",20:P+"sort-lockers.webp",21:P+"sort-school.webp",22:R+"deck.jpg",23:P+"p-snowtrain.webp",26:R+"deck.jpg",27:P+"glitch.webp",28:P+"dnd-bluehole.webp",30:P+"rush-alley.webp",32:P+"p-trench.webp",33:R+"chamber.jpg",34:P+"aintme-boiler.webp",36:P+"says.webp",
  37:P+"chairs-wedding.webp",38:P+"escape-studio.webp",40:P+"rent.webp",41:P+"court.webp",42:P+"p-library.webp",43:P+"rush.webp",44:R+"quarters.jpg",45:P+"lawn.webp",46:P+"dnd.webp",48:P+"rent.webp",49:P+"heist-vault.webp",50:R+"vault.jpg",51:P+"sort-pantry.webp",
  52:P+"lawn.webp",53:P+"lawn.webp",54:P+"p-crystal.webp",56:R+"deck.jpg",57:P+"ladder.webp",58:P+"sort-dark.webp",59:"worlds/story/chair-room.webp",60:P+"chairs.webp",
  "The Guest List":R+"deck.jpg","The Sunday It Started":P+"pot.webp","The Old Argument":P+"chairs-other.webp","First Day at Work":"worlds/story/chair-council.webp","Employee of the Month":"worlds/story/chair-council.webp","The Yes Men":"worlds/story/chair-council.webp"};

/* ---------- drawn things ---------- */
const stars=(n,c)=>{let s='<svg class="si-stars '+(c||"")+'" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">';for(let i=0;i<n;i++)s+='<circle'+(i%9===0?' class="tw" style="--d:'+(i%5)*.7+'s"':"")+' cx="'+(i*337+i*i*11)%1600+'" cy="'+(i*191+i*i*7)%900+'" r="'+(1+i%3*.8)+'" fill="'+(i%7?"#fff8e6":"#43e0ff")+'" opacity="'+(.35+i%4*.18)+'"/>';return s+"</svg>"};
const earth=c=>'<svg class="si-earth '+(c||"")+'" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="#2b7fd0"/><path fill="#4fb86a" d="M50 52q28-22 52-14 6 20-14 26-4 22-26 22-22-10-12-34zM104 96q28-10 44 8-2 34-26 54-20-12-16-34-14-12-2-28zM142 46q18 6 26 24-14 8-26-2-8-14 0-22zM44 118q16 0 20 18-8 14-20 4-6-12 0-22z"/><circle cx="100" cy="100" r="92" fill="none" stroke="#15130e" stroke-width="7"/><path d="M30 76q32-16 70-6M84 168q30 6 62-14" fill="none" stroke="#fff8e6" stroke-width="7" stroke-linecap="round" opacity=".75"/></svg>';
const put=(box,html)=>{const t=mk("div","si-svg");t.innerHTML=html;box.append(t);return t};
const cast=(o,l,c)=>{const r=mk("div","si-cast "+(c||""));l.forEach((p,i)=>{const f=mk("figure");f.style.setProperty("--i",i);f.append(o.AV.el(p.av,"idle","xl full",p.name),mk("figcaption","",p.name));r.append(f)});return r};
const FAMILY=[["ennis","Ennis"],["coral","Coral"],["essence","Esse"],["eden","Eden"],["sahab","Sahab"]].map(x=>({av:x[0],name:x[1]}));

/* ---------- what a line looks like: [build(box,o), sound(o)] ---------- */
const LOOK={
  crew:[(b,o)=>b.append(img(R+"deck.jpg","si-bg push"),cast(o,FAMILY)),o=>o.rec("transition-air",.25)],
  worm:[b=>{put(b,stars(90));const w=mk("div","si-worm");w.append(mk("i"),mk("i"),mk("i"));b.append(w,img(C+"ship-long.webp","si-ship lost"))},o=>o.rec("transition-epic",.3)],
  map:[(b,o)=>{put(b,stars(120,"drift"));const at=Math.max(.06,Math.min(.8,(o.n-1)/52));
    put(b,'<svg class="si-road" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><path class="all" d="M130 640C460 860 620 250 900 430S1240 560 1400 260" pathLength="1"/><path class="been" style="--p:'+at.toFixed(3)+'" d="M130 640C460 860 620 250 900 430S1240 560 1400 260" pathLength="1"/></svg>');
    const e=put(b,earth());e.classList.add("si-goal");e.append(mk("b","","Earth"));const s=mk("div","si-us");s.append(img(C+"ship-long.webp"),mk("b","","Us"));b.append(s);
    /* the ship stands on the road, as far along as the season is */
    const p=b.querySelector(".been"),put2=()=>{const q=p.getPointAtLength(p.getTotalLength()*at),k=p.ownerSVGElement.getScreenCTM(),r=b.getBoundingClientRect();if(!k||!r.width)return;s.style.left=(k.a*q.x+k.e-r.left)/r.width*100+"%";s.style.top=(k.d*q.y+k.f-r.top)/r.height*100+"%"};o.soon(put2)},o=>o.rec("ship-pass-by",.3)],
  ship:[b=>{b.append(img("worlds/story/morpheus.webp","si-bg push"));b.append(mk("div","si-scan"))},o=>o.ST.play("dial")],
  blip:[b=>{b.append(img(R+"quarters.jpg","si-bg push dim"));const r=mk("div","si-rings");r.append(mk("i"),mk("i"),mk("i"));b.append(r,img(C+"blip-happy.webp","si-blip"))},o=>o.ST.play("knock")],
  stops:[b=>{put(b,stars(90,"drift"));["spades","glitch","rules"].forEach((x,i)=>{const c=mk("div","si-card");c.style.setProperty("--i",i);c.append(img(P+x+".webp"));b.append(c)})},o=>{o.ST.play("cap");o.later(700,()=>o.ST.play("cap"));o.later(1400,()=>o.ST.play("cap"))}],
  coats:[b=>{b.append(img(P+"rush-rain.webp","si-bg push gray"));const r=mk("div","si-coats");["umbrella","hat","newspaper"].forEach((x,i)=>{const e=img(C+"coat-"+x+"-back.webp");e.style.setProperty("--i",i);r.append(e)});b.append(r,mk("div","si-fog"))},o=>o.ST.play("watch")],
  quiet:[b=>{put(b,stars(140));const h=mk("div","si-hole");b.append(h);["♪","♫","♩","♬","♪","♫"].forEach((x,i)=>{const e=mk("i","si-note",x);e.style.setProperty("--i",i);e.style.setProperty("--r",i*60+"deg");b.append(e)})},o=>o.ST.play("nobody")],
  earths:[b=>{put(b,stars(110,"drift"));[[12,30,9,40],[28,66,13,150],[46,26,11,290],[50,56,20,0],[72,70,10,90],[80,30,14,220],[92,62,8,330]].forEach((x,i)=>{const e=put(b,earth());e.className="si-many"+(x[3]?"":" ours");e.style.cssText="left:"+x[0]+"%;top:"+x[1]+"%;width:"+x[2]+"vw;--h:"+x[3]+"deg;--i:"+i})},o=>o.rec("ship-pass-by",.25)],
  home:[b=>b.append(img(P+"lawn.webp","si-bg push"),mk("div","si-lamp")),o=>o.ST.play("relief")],
  screens:[b=>{const g=mk("div","si-tvs");for(let i=0;i<6;i++){const t=mk("div");t.style.setProperty("--i",(i*5)%6*2);t.append(img("worlds/story/chair-room.webp"),mk("i"));g.append(t)}b.append(g)},o=>o.ST.play("chair")],
  table:[b=>b.append(img(P+"chairs-faces.webp","si-bg push gray"),mk("div","si-fog")),o=>o.ST.play("sadness")],
  knock:[b=>{put(b,stars(130,"drift"));const r=mk("div","si-rings at");r.append(mk("i"),mk("i"),mk("i"));b.append(img(C+"ship-long.webp","si-ship"),r)},o=>o.later(1500,()=>o.ST.play("knock"))]
};
function place(b,o){
  const src=PIC[o.title]||PIC[o.n];
  if(o.n===1)LOOK.knock[0](b,o);else if(o.n===39)LOOK.quiet[0](b,o);
  else if(src&&src.startsWith("drawn:")){const e=img("","si-bg push");e.removeAttribute("src");b.append(e);Promise.resolve(window.GN_KEEP_ART&&GN_KEEP_ART.bg(src)).then(c=>{e.src=c.toDataURL?c.toDataURL("image/jpeg",.9):c.src}).catch(()=>{e.src=R+"deck.jpg"})}
  else{const d=!src&&o.ST.place({t:o.title,at:o.at});if(d){d.classList.add("si-bg","push");b.append(d)}else b.append(img(src||R+"deck.jpg","si-bg push"))}
  const dust=mk("div","si-dust");for(let i=0;i<14;i++){const e=mk("i");e.style.cssText="left:"+(i*71%100)+"%;top:"+(20+i*37%75)+"%;--i:"+i;dust.append(e)}b.append(dust,mk("div","si-dark"));
}

/* ---------- the book ---------- */
function play(o){
  const still=!!o.still,T=new Set(),box=mk("div","si"+(still?" still":"")),book=mk("div","si-book"),sky=mk("div","si-sky"),live=mk("p","si-live");
  let over=false,voice=null,pass=null,res;const done=new Promise(ok=>res=ok);
  o.rec=(n,v)=>{if(o.on()&&!(o.FX.rec&&o.FX.rec(n,{vol:v})))o.ST.play("cap")};
  o.later=(ms,f)=>{const t=setTimeout(()=>{T.delete(t);if(!over)f()},ms);T.add(t)};
  o.soon=f=>requestAnimationFrame(()=>{if(!over)f()});
  box.setAttribute("role","region");box.setAttribute("aria-label","The beginning of the chapter");live.setAttribute("aria-live","polite");
  sky.innerHTML=stars(70);box.append(sky,book,live);document.body.append(box);
  const hush=()=>{if(voice){voice.pause();voice.onended=null;voice=null}};
  const wait=ms=>new Promise(ok=>{if(over)return ok();const fin=()=>{clearTimeout(t);T.delete(t);if(pass===fin)pass=null;ok()},t=setTimeout(fin,ms);T.add(t);pass=fin});
  /* a line takes as long as its recording, and one without a recording as long as it takes to read */
  const say=t=>{live.textContent=t;const src=o.on()&&o.voice(t);if(!src)return wait(o.ms(t));
    return new Promise(ok=>{let gone=false,t1=setTimeout(fin,o.ms(t)+1500);T.add(t1);const v=voice=new Audio(src);function fin(){if(gone)return;gone=true;clearTimeout(t1);if(v===voice)hush();if(pass===fin)pass=null;ok()}pass=fin;
      v.onended=()=>{clearTimeout(t1);t1=setTimeout(fin,900);T.add(t1)};v.play().then(()=>{clearTimeout(t1);if(!gone){t1=setTimeout(fin,40000);T.add(t1)}}).catch(()=>{})})};
  function spread(head,cls){const s=mk("div","si-spread "+(cls||"")),pic=mk("div","si-pic"),pap=mk("div","si-paper"),w=mk("p","si-words");pap.append(mk("p","si-head",head),w);s.append(pic,pap,mk("div","si-fold"));s.pic=pic;s.w=w;return s}
  function picture(s,f){const n=mk("div","si-look");f(n);const old=s.pic.querySelector(".si-look:last-of-type");s.pic.append(n);if(old){n.classList.add("in");const t=setTimeout(()=>old.remove(),still?0:1100);T.add(t)}}
  const words=(s,t)=>{s.w.textContent=t;s.w.classList.remove("on");void s.w.offsetWidth;s.w.classList.add("on")};
  /* the right half of the old spread turns over and comes down as the left half of the new one */
  async function turn(a,b){
    book.append(b);if(still||!a){if(a)a.remove();return}
    const fa=a.cloneNode(true),fb=b.cloneNode(true);fa.className+=" flap out";fb.className+=" flap come";a.classList.add("left");b.classList.add("right");book.append(a,fb,fa);o.rec("transition-air",.4);
    await wait(1250);a.remove();fa.remove();fb.remove();b.classList.remove("right");
  }
  (async()=>{
    /* the cover */
    const cover=mk("div","si-cover"),face=mk("div","si-face");face.append(mk("p","",o.season),mk("h1","","Adventures with the Johnsons"),mk("b","",o.where));cover.append(face,mk("div","si-inside"));
    const arc=o.arc,s1=spread("The story so far"),s2=spread("Tonight","night");
    const look=(s,k)=>picture(s,b=>LOOK[k][0](b,o));look(s1,arc[0][0]);book.append(s1);if(!still)book.append(cover);book.classList.add("shut");
    o.rec("transition-magic",.3);await wait(still?300:2100);if(over)return;
    book.classList.remove("shut");cover.classList.add("open");o.ST.play("cap");await wait(still?0:1500);if(over)return;cover.remove();
    for(let i=0;i<arc.length;i++){const k=arc[i][0];if(i&&k!==arc[i-1][0])look(s1,k);if(!i||k!==arc[i-1][0])LOOK[k][1](o);o.feel(i);words(s1,arc[i][1]);await say(arc[i][1]);if(over)return}
    /* tonight */
    picture(s2,b=>place(b,o));const t=mk("div","si-title");t.append(mk("p","",o.at),mk("h2"));const h=t.lastChild;h.setAttribute("aria-label",o.title);o.title.split(" ").forEach((w,i)=>{const e=mk("span","",w);e.style.setProperty("--i",i);h.append(e," ")});
    s2.pic.append(t);await turn(s1,s2);if(over)return;o.rec("transition-epic",.28);if(o.n===1)LOOK.knock[1](o);o.feel(2);s2.classList.add("go");
    if(o.crew.length){const r=cast(o,o.crew.slice(0,5),"small");s2.pic.append(r)}
    words(s2,o.tonight[0]);await say(o.tonight[0]);if(over)return;
    s2.classList.add("trouble");o.ST.play("question");o.feel(3);words(s2,o.tonight[1]);
    const g=mk("div","si-aim");g.append(mk("b","","Tonight"),mk("span","",o.goal));o.later(still?0:Math.min(5200,o.ms(o.tonight[1])*.55),()=>{s2.pic.append(g);o.ST.play("quest")});
    await say(o.tonight[1]);if(over)return;if(!g.isConnected){s2.pic.append(g);o.ST.play("quest")}live.textContent="Tonight: "+o.goal;await wait(still?1600:2300);end();
  })().catch(e=>{console.error("intro",e);end()});
  function end(){if(over)return;over=true;hush();T.forEach(clearTimeout);T.clear();if(pass)pass();box.classList.add("out");setTimeout(()=>box.remove(),still?0:600);res()}
  return {done,end,next(){if(pass)pass()}};
}
return {play,LOOK:Object.keys(LOOK),PIC};
})();
