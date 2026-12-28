/* The drawing hand behind the graphic novel (keep-comic.js) and the cartoon (keep-toon.js): it finds the game's own pictures and draws on a canvas.
     load(src)            a picture, once · bg(name) the background a scene had: a file, "game:<id>", "tile:<id>", "chair" or "place:{t,at}"
     dress(frame,cast,n)  everything a frame needs, loaded: frame.A = {bg,figs:[{img,rig,who}]}
     cover, fig           draw a picture over an area, somebody standing at the bottom of it
     wrap, fit            lines of words that fit · caption, balloon, letters   words in a box, in a balloon, and as big lettering
     rays, dots, ink      the marks of a comic · look(ctx,box,style) color, noir or paper
   Characters are never flipped: their shirts have words on them. The Chair is only ever its room, seen from behind. */
window.GN_KEEP_ART=(function(){
"use strict";
const INK="#15130e",GOLD="#ffc62e",CREAM="#fff6dc",BODY="'Comic Neue','Figtree',sans-serif",SHOUT="'Bangers','Bowlby One','Arial Black',sans-serif";
const NAME={ennis:"Ennis",coral:"Coral",essence:"Esse",eden:"Eden",sahab:"Sahab",morpheus:"Morpheus",blip:"Blip",chair:"The Chair",mama:"Big Mama",six:"Six O'Clock",weather:"The weather man",odessa:"Miss Odessa",banneker:"Mr. Banneker",dell:"Miss Dell",pearl:"Miss Pearl",rewind:"DJ Rewind",winnie:"Miss Winnie",loretta:"Cousin Loretta"};
const COLOR={ennis:"#F5C518",coral:"#ff5a4d",essence:"#5fd35f",eden:"#5aaaf0",sahab:"#fff2dc",morpheus:"#43e0ff",blip:"#ff7ac0",chair:"#e9dcc0",mama:"#ff9d4d",six:"#e0a848",weather:"#c3c3cf",odessa:"#c99bff",banneker:"#ffd98a",dell:"#ff8a5c",pearl:"#b9c8ff",rewind:"#ff7ad9",winnie:"#ffd45e",loretta:"#8fe08a"};
const TONE={night:["#2b2a6b","#6f5bd6"],gold:["#e0762a","#ffd45e"],wonder:["#12707f","#6fe8da"],dream:["#7a2f9c","#ffa6dc"],cold:["#1d4468","#7fb2d6"],dread:["#160f1e","#5a3b52"],danger:["#8f1220","#ff6a3c"]};
const tone=t=>TONE[t]||TONE.night;
const ED=p=>window.GN_EDITION?GN_EDITION.art(p):p,SH=()=>window.GN_SAGA_SHOTS,AV=()=>window.GN_AV;

/* ---------- pictures ---------- */
const got=new Map();
function load(src){
  if(!src)return Promise.resolve(null);if(got.has(src)){const p=got.get(src);got.delete(src);got.set(src,p);return p}
  const p=new Promise(ok=>{const i=new Image();i.onload=()=>{(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i))};i.onerror=()=>{got.delete(src);ok(null)};i.src=src});
  got.set(src,p);if(got.size>70)got.delete(got.keys().next().value);return p;
}
/* a drawing made of code becomes a picture too. w, h: its size, when it doesn't say */
function svg(text,w,h){
  let s=String(text).slice(String(text).indexOf("<svg"));s=s.slice(0,s.lastIndexOf("</svg>")+6);if(!/^<svg[^>]*xmlns=/.test(s))s=s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');
  if(!/^<svg[^>]*\swidth=/.test(s))s=s.replace("<svg",'<svg width="'+w+'" height="'+h+'"');
  return load("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s));
}
const ROOM=["worlds/rooms/deck.jpg","worlds/rooms/quarters.jpg","worlds/rooms/chamber.jpg"];
/* stars, and a little color far away */
let sky=null;
function space(){if(sky)return sky;const c=sky=document.createElement("canvas");c.width=1600;c.height=900;const g=c.getContext("2d"),r=window.GN_KEEP.dice("space");g.fillStyle="#0c0a26";g.fillRect(0,0,1600,900);
  [["#3b2a86",380,260,560],["#7a2f9c",1180,520,520],["#16546e",700,820,480],["#b0508c",1330,430,240]].forEach(([k,x,y,d])=>{const s=g.createRadialGradient(x,y,0,x,y,d);s.addColorStop(0,k+"b0");s.addColorStop(1,k+"00");g.fillStyle=s;g.fillRect(0,0,1600,900)});
  for(let i=0;i<420;i++){const d=.6+r()*r()*3;g.globalAlpha=.35+r()*.65;g.fillStyle=["#fff","#bfe9ff","#ffe6b8"][i%3];g.beginPath();g.arc(r()*1600,r()*900,d,0,7);g.fill()}g.globalAlpha=1;return c}
/* small things of the story nobody has a drawing of: a sound in the dark, a hand of static on the glass, lost socks, a gray button */
const small=(w,h,f)=>()=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),window.GN_KEEP.dice("small"+w+h));return c};
const DRAWN={
  sound:small(900,700,g=>{const s=g.createRadialGradient(450,350,0,450,350,150);s.addColorStop(0,"#fff");s.addColorStop(.25,"#ffb8e6");s.addColorStop(1,"rgba(255,90,200,0)");g.fillStyle=s;g.fillRect(0,0,900,700);
    for(let i=1;i<6;i++){g.beginPath();g.ellipse(450,350,i*78,i*62,-.12,0,7);g.strokeStyle=i%2?"#ff7ac0":"#43e0ff";g.globalAlpha=1-i*.15;g.lineWidth=13-i*1.6;g.setLineDash([60-i*4,14+i*7]);g.lineDashOffset=i*37;g.stroke()}}),
  hand:small(620,760,(g,r)=>{const cut=document.createElement("canvas");cut.width=620;cut.height=760;const q=cut.getContext("2d");q.lineCap="round";q.lineJoin="round";q.strokeStyle=q.fillStyle="#fff";
    q.beginPath();q.ellipse(320,530,142,160,0,0,7);q.fill();[[215,470,150,205,62],[285,430,262,105,66],[352,430,372,85,66],[418,470,478,160,60],[215,590,72,430,64]].forEach(([a,b,c,d,w])=>{q.lineWidth=w;q.beginPath();q.moveTo(a,b);q.lineTo(c,d);q.stroke()});
    g.shadowColor="#43e0ff";g.shadowBlur=60;g.drawImage(cut,0,0);g.shadowBlur=0;g.globalCompositeOperation="source-atop";g.fillStyle="#2c2350";g.fillRect(0,0,620,760);for(let y=0;y<760;y+=10)for(let x=0;x<620;x+=14){const v=r();g.fillStyle=v<.12?"#ff7ac0":v<.24?"#43e0ff":v<.55?"#fff":v<.8?"#8d86a8":"#17102e";g.fillRect(x,y,14+r()*10,9)}}),
  socks:small(900,520,(g,r)=>{const C=["#ff5a4d","#F5C518","#5fd35f","#5aaaf0","#ff7ac0","#b06bff","#fff2dc","#43e0ff"];g.lineJoin=g.lineCap="round";
    for(let i=0;i<34;i++){const row=i<14?0:i<25?1:i<31?2:3,n=[14,11,6,3][row],k=i-[0,14,25,31][row],x=450+(k-(n-1)/2)*58+r()*20,y=430-row*92+r()*20,c=C[i*5%8];g.save();g.translate(x,y);g.rotate((r()-.5)*2.4);
      const sock=()=>{g.beginPath();g.moveTo(-24,-70);g.lineTo(24,-70);g.lineTo(24,8);g.quadraticCurveTo(76,14,72,44);g.quadraticCurveTo(66,64,20,58);g.quadraticCurveTo(-24,54,-24,10);g.closePath()};sock();g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle=C[(i*5+3)%8];g.fillRect(-30,-74,60,22);if(i%2)[-34,-12].forEach(q=>g.fillRect(-30,q,60,10));g.beginPath();g.arc(70,40,24,0,7);g.fill();g.restore();sock();g.lineWidth=8;g.strokeStyle=INK;g.stroke();g.restore()}}),
  folded:small(900,520,(g,r)=>{const C=["#ff5a4d","#F5C518","#5fd35f","#5aaaf0","#ff7ac0","#b06bff","#fff2dc","#43e0ff"];g.lineJoin="round";let k=0;
    [[150,4],[350,6],[550,5],[750,3]].forEach(([x,n])=>{for(let i=0;i<n;i++){const y=492-i*62,c=C[k*5%8],d=C[(k*5+3)%8];k++;g.save();g.translate(x+(r()-.5)*8,y);
      g.beginPath();g.roundRect(-88,-56,176,56,22);g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle=d;g.fillRect(-88,-56,40,56);if(k%2){g.fillRect(-20,-56,14,56);g.fillRect(12,-56,14,56)}g.fillStyle="rgba(10,6,24,.16)";g.fillRect(-88,-14,176,14);g.restore();
      g.beginPath();g.roundRect(-88,-56,176,56,22);g.lineWidth=8;g.strokeStyle=INK;g.stroke();g.beginPath();g.moveTo(-46,-28);g.lineTo(80,-28);g.lineWidth=5;g.stroke();g.restore()}})}),
  button:small(520,360,g=>{g.fillStyle="rgba(10,6,24,.45)";g.beginPath();g.ellipse(270,235,215,88,0,0,7);g.fill();[["#5c5c66",205],["#9a9aa4",178]].forEach(([c,y])=>{g.beginPath();g.ellipse(260,y,205,112,0,0,7);g.fillStyle=c;g.fill();g.lineWidth=14;g.strokeStyle=INK;g.stroke()});g.beginPath();g.ellipse(260,176,150,76,0,0,7);g.fillStyle="#84848e";g.fill();g.lineWidth=7;g.strokeStyle="#6a6a74";g.stroke();
    [[215,155],[305,155],[215,198],[305,198]].forEach(([x,y])=>{g.beginPath();g.ellipse(x,y,20,11,0,0,7);g.fillStyle="#2b2b33";g.fill()});g.beginPath();g.ellipse(200,120,70,16,-.35,0,7);g.fillStyle="rgba(255,255,255,.5)";g.fill()})};
/* n: which room of the ship, when the scene's own picture already has people in it and somebody is going to stand in front */
function bg(name,crowd,n){
  name=name||"";
  if(name==="space")return space();
  if(name==="chair")return load("worlds/story/chair-room.webp");
  if(name.startsWith("drawn:"))return window.GN_KEEP_PROPS[name.slice(6)]();
  if(name.startsWith("tile:"))return load(ED("tiles/"+name.slice(5)+".jpg"));
  if(name.startsWith("game:")){const id=name.slice(5),W=window.GN_WORLD;if(!W||!W.has(id))return load(ROOM[n%3]);const a=W.art(id),m=/^\s*<img[^>]*src="([^"]+)"/.exec(a);return m?load(m[1].replace(/&amp;/g,"&")):svg(a,1600,900)}
  if(name.startsWith("place:")){let p=null;try{p=JSON.parse(name.slice(6))}catch(e){}const S=window.GN_SAGA_STAGE,d=p&&S?S.place(p):null;
    return d?svg(d.innerHTML.replace("<defs>","<style>.glow{fill:"+((/--glow:(#\w+)/.exec(d.innerHTML)||[])[1]||GOLD)+"}.twin{transform:translate(-46px,-10px);opacity:.35}</style><defs>"),1600,900):load(ROOM[n%3])}
  if(!name||crowd&&/cast\/bg-/.test(name))return load(ED(ROOM[n%3]));
  return load(ED(name));
}
const rig=f=>{const R=window.GN_PUPPET&&GN_PUPPET.RIG||{},k=String(f).replace("!","");return R[k]||R[(/^\w+-close(?=-)/.exec(k)||[])[0]]||null};
/* somebody's face. mood: think look worry shock sure smile */
async function close(who,mood,r){
  if(who==="chair"||who==="morpheus")return {who};
  if(who==="blip")return {who,img:await load("worlds/story/cast/blip-"+({worry:"scared",shock:"shouting",think:"proud"}[mood]||"happy")+".webp"),rig:[50,80,0,0,0,0,0,50,52,60]};
  const l=SH()&&SH().SHOT[who];if(!l)return null;const a=(l[mood]||l.look).filter(f=>!f.endsWith("!")),f=a[r()*a.length|0];return {who,img:await load(SH().src(f)),rig:rig(f)};
}
/* the whole body, also for a guest */
async function body(p,mood){
  const id=p[1]==="sahab"?"sahab":AV().norm(p[1],p[0]),e=AV().el(id,mood,"xl full",p[0]),i=e.querySelector("img");
  const im=i?await load(i.getAttribute("src")):await svg(e.innerHTML,580,620);
  return {who:id,name:p[0],full:1,k:i&&im?AV().size(id,mood,im.naturalHeight):1,img:im};
}
const POSE={h:["win","power","hero","win"],n:["run","leap","surge","run"],b:["think","sleuth","point","think"],k:["point","power","hero","win"],win:["win","power","hero","win"],"":["point","win","talk","think"]};
const FAMILY=["ennis","coral","essence","eden"];
const crewOf=c=>c&&c.length?c:FAMILY.map(id=>[NAME[id],id]);
/* something in the picture, or a few things one in front of the other */
const prop=async p=>Array.isArray(p)?Promise.all(p.map(prop)):(DRAWN[p.src]||(window.GN_KEEP_PROPS||{})[p.src]||(()=>load(p.src)))();
async function dress(f,cast,n){
  if(f.A)return f.A;const r=window.GN_KEEP.dice(n+"|"+(f.text||f.q||f.title||f.name||(f.lines?f.lines[0].text:""))),c=crewOf(cast),A={figs:[]},tense=["danger","dread","cold"].includes(f.tone);
  /* a panel of the story says itself who is in it */
  if(f.book&&f.pic&&f.k==="talk")A.pic=await prop(f.pic);
  if(f.book&&f.k==="cap"){if(f.crew)A.figs=[{who:"all",group:1,img:await load(SH().src(SH().GROUP[f.crew]))}].filter(x=>x.img);else if(f.who)A.figs=[await close(f.who[0],f.who[1]||"look",r)].filter(Boolean);
    if(f.pic)A.pic=await prop(f.pic);A.bg=await bg(f.bg,false,n);A.r=r();f.A=A;return A}
  if(f.k==="talk")A.figs=(await Promise.all(f.lines.map(l=>close(l.who,f.mood||(tense?/!/.test(l.text)?"shock":"worry":/!/.test(l.text)?"smile":/\?/.test(l.text)?"think":"look"),r)))).filter(Boolean);
  else if(f.k==="cap"&&f.bg!=="chair"){
    const kin=c.filter(p=>FAMILY.includes(AV().norm(p[1],p[0])));
    if((f.all||f.act||f.first)&&c.length){const l=c.slice(0,4),k=f.act||(f.mood==="win"||f.first?"win":"");
      /* all four of them, and something to feel: Dot drew that */
      if(kin.length>3&&f.all&&!f.first&&SH()&&SH().GROUP){const g=await load(SH().src(SH().GROUP[f.mood==="win"?"laugh":"hug"]));if(g)A.figs=[{who:"all",img:g,group:1}]}
      if(!A.figs.length)A.figs=await Promise.all(l.map((p,i)=>body(p,POSE[k][(i+n)%4])))}
    else if(f.mood||!/^game:|cast\/bg-/.test(f.bg||"")){const p=c[n%c.length],id=AV().norm(p[1],p[0]),m=f.mood==="win"?"smile":f.mood||(tense?"worry":"look");A.figs=[SH()&&SH().SHOT[id]?await close(id,m,r):await body(p,m==="shock"?"shock":m==="smile"?"win":"think")].filter(Boolean)}}
  else if(f.k==="pick"&&f.bg!=="chair"){const p=c[n%c.length],id=AV().norm(p[1],p[0]);A.figs=[SH()&&SH().SHOT[id]?await close(id,f.tone==="dread"?"worry":"think",r):await body(p,"think")].filter(Boolean)}
  A.bg=await bg(f.bg,A.figs.length>0,n);if(!A.bg&&f.bg)A.bg=await bg("",true,n);A.r=r();f.A=A;return A;
}
const fonts=()=>document.fonts&&document.fonts.load?Promise.race([Promise.all(["700 30px 'Comic Neue'","30px 'Bangers'"].map(f=>document.fonts.load(f).catch(()=>{}))),new Promise(ok=>setTimeout(ok,4000))]):Promise.resolve();

/* ---------- pictures on the page ---------- */
/* fill the box; fx, fy: what to keep in view (0 to 1), z: closer */
function cover(g,i,x,y,w,h,fx,fy,z){const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height;if(!iw)return;const k=Math.max(w/iw,h/ih)*(z||1),dw=iw*k,dh=ih*k;g.drawImage(i,x-(dw-w)*(fx==null?.5:fx),y-(dh-h)*(fy==null?.5:fy),dw,dh)}
/* somebody, standing on y with their middle at x, h tall and no wider than w. Gives back where their mouth is. */
function fig(g,f,x,y,h,w,glow){
  if(f.who==="morpheus"){const r=Math.min(h*.36,w*.42),cy=y-h*.5,s=g.createRadialGradient(x,cy,r*.05,x,cy,r);s.addColorStop(0,"#eaffff");s.addColorStop(.35,"#43e0ff");s.addColorStop(.75,"#1b5fae");s.addColorStop(1,"#0a1c4a");g.save();g.lineWidth=r*.05;g.strokeStyle=INK;g.fillStyle=s;g.beginPath();g.arc(x,cy,r*.72,0,7);g.fill();g.stroke();g.strokeStyle="#9ff3ff";g.lineWidth=r*.045;[[1,.3,.4],[.34,1,.2]].forEach(([a,b,t])=>{g.beginPath();g.ellipse(x,cy,r*a,r*b,t+(glow||0),0,7);g.stroke()});g.restore();return {x:x,y:cy,top:cy-r}}
  const i=f.img;if(!i)return {x,y:y-h*.6,top:y-h};const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height,k=(f.k?Math.min(h,w*2.5)*f.k/ih:Math.min(h/ih,w/iw)),dw=iw*k,dh=ih*k,l=x-dw/2,t=y-dh;
  g.save();if(!dots.keep){g.shadowColor="rgba(8,4,20,.45)";g.shadowBlur=h*.03;g.shadowOffsetY=h*.012}g.drawImage(i,l,t,dw,dh);g.restore();const m=f.rig;
  return {x:m&&m[7]?l+dw*m[7]/100:x,y:m&&m[8]?t+dh*m[8]/100:t+dh*(f.full?.2:.5),top:t,l,w:dw,h:dh};
}

/* ---------- words ---------- */
const face=(px,f)=>(f===SHOUT?"":"700 ")+px+"px "+(f||BODY);
function wrap(g,text,w){const out=[];let line="";String(text).split(/\s+/).forEach(q=>{const t=line?line+" "+q:q;if(line&&g.measureText(t).width>w){out.push(line);line=q}else line=t});if(line)out.push(line);return out}
/* the largest size, from max down to min, at which the words fit in w by h */
function fit(g,text,w,h,max,min,f){let px=max;for(;;){g.font=face(px,f);const l=wrap(g,text,w),lh=px*(f===SHOUT?1.02:1.2),wide=Math.max(0,...l.map(q=>g.measureText(q).width));if(l.length*lh<=h&&wide<=w||px<=min)return {px,l,lh,w:wide,h:l.length*lh,f};px=Math.max(min,px-1)}}
function lines(g,t,x,y,color,mid){g.font=face(t.px,t.f);g.fillStyle=color;g.textAlign=mid?"center":"left";g.textBaseline="alphabetic";t.l.forEach((q,i)=>g.fillText(q,x,y+t.lh*i+t.px*.86))}
/* the storyteller: a box with words, and a small line above them. o: {max,min,dark,eyebrow,right}. Gives back its box; dry: only that. */
function caption(g,text,x,y,w,h,o){
  o=o||{};const p=o.max*.42,e=o.eyebrow?fit(g,o.eyebrow,w-p*2,o.max*2.1,o.max*.86,o.min*.7,SHOUT):null,t=fit(g,text,w-p*2,Math.max(20,h-p*1.7-(e?e.h+p*.35:0)),o.max,o.min);
  const bw=Math.min(w,Math.max(t.w,e?e.w:0)+p*2),bh=t.h+p*1.5+(e?e.h+p*.35:0),bx=o.right?x+w-bw:x;if(o.dry)return {x:bx,y,w:bw,h:bh};
  g.save();g.lineWidth=o.max*.1;g.strokeStyle=INK;g.fillStyle=INK;g.fillRect(bx+o.max*.16,y+o.max*.16,bw,bh);g.fillStyle=o.dark?"#1b1433":CREAM;g.fillRect(bx,y,bw,bh);g.strokeRect(bx,y,bw,bh);
  if(e)lines(g,e,bx+p,y+p*.7,o.dark?GOLD:"#b3231c");lines(g,t,bx+p,y+p*.75+(e?e.h+p*.35:0),o.dark?"#fff8e6":INK);g.restore();return {x:bx,y,w:bw,h:bh};
}
function round(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
/* somebody talks. to: {x,y} their mouth. o: {max,min,name,color,dark,right,n: only the first n words are out yet} */
function balloon(g,text,x,y,w,h,to,o){
  const p=o.max*.62,nm=o.name?o.max*.95:0,t=fit(g,text,w-p*2,Math.max(20,h-p*1.6-nm*.5),o.max,o.min),bw=Math.min(w,Math.max(t.w+p*2,o.max*4,nm?(g.font=face(o.max*.8,SHOUT),g.measureText(o.name).width+p*2.4):0)),bh=t.h+p*1.5+(nm?nm*.38:0),bx=o.right?x+w-bw:x,fill=o.dark?"#120c1c":"#fffdf6",ln=o.max*.11;if(o.dry)return {x:bx,y:y-(nm?nm*.62:0),w:bw,h:bh+(nm?nm*.62:0)};
  g.save();g.lineJoin="round";
  const tail=()=>{if(!to)return;const cx=Math.max(bx+bw*.2,Math.min(bx+bw*.8,to.x)),cy=y+bh/2,dx=to.x-cx,dy=to.y-cy,d=Math.hypot(dx,dy)||1;if(d<bh*.55)return;
      /* it stops short of the mouth, and never gets longer than a finger */
      const k=Math.min(.84,(Math.min(d,bh*.5+o.max*3.4))/d),ex=cx+dx*k,ey=cy+dy*k,v=Math.abs(dy)>Math.abs(dx)*.5,a=o.max*.62;g.beginPath();
      if(v){const by=dy>0?y+bh-p*.4:y+p*.4;g.moveTo(cx-a,by);g.quadraticCurveTo(cx-a*.2,(by+ey)/2,ex,ey);g.quadraticCurveTo(cx+a*.9,(by+ey)/2,cx+a,by)}
      else{const sx=dx>0?bx+bw-p*.4:bx+p*.4;g.moveTo(sx,cy-a);g.quadraticCurveTo((sx+ex)/2,cy-a*.2,ex,ey);g.quadraticCurveTo((sx+ex)/2,cy+a*.9,sx,cy+a)}g.closePath()};
  const box=()=>{g.beginPath();round(g,bx,y,bw,bh,o.dark?o.max*.2:Math.min(bh*.46,o.max*1.5))};
  g.strokeStyle=o.dark?"#e9dcc0":INK;g.lineWidth=ln*2;tail();if(to)g.stroke();box();g.stroke();g.fillStyle=fill;tail();if(to)g.fill();box();g.fill();
  if(nm){g.font=face(o.max*.8,SHOUT);const nw=g.measureText(o.name).width+o.max*.7,nx=o.right?bx+bw-nw-p*.9:bx+p*.9,ny=y-nm*.62;g.beginPath();g.rect(nx,ny,nw,nm);g.fillStyle=o.color||GOLD;g.strokeStyle=INK;g.lineWidth=ln;g.fill();g.stroke();g.fillStyle=INK;g.textAlign="left";g.textBaseline="alphabetic";g.fillText(o.name,nx+o.max*.35,ny+nm*.78)}
  let l=t.l;if(o.n!=null){let left=o.n;l=t.l.map(q=>{const a=q.split(" "),k=a.slice(0,Math.max(0,left)).join(" ");left-=a.length;return k})}
  lines(g,Object.assign({},t,{l}),bx+(bw-t.w)/2,y+p*.72+(nm?nm*.38:0),o.dark?"#f3e8cf":INK);g.restore();return {x:bx,y:y-(nm?nm*.62:0),w:bw,h:bh+(nm?nm*.62:0)};
}
/* big lettering, centered on x, y. o: {w,h,max,min,fill,rot,edge} */
function letters(g,text,x,y,o){
  g.save();const t=fit(g,String(text).toUpperCase(),o.w,o.h,o.max,o.min||12,SHOUT);g.translate(x,y);g.rotate(o.rot||0);if(o.k)g.scale(o.k,o.k);g.textAlign="center";g.textBaseline="alphabetic";g.lineJoin="round";g.font=face(t.px,SHOUT);
  const top=-t.h/2+t.px*.86;[["shadow",t.px*.055],["edge",0],["fill",0]].forEach(([k,d])=>t.l.forEach((q,i)=>{const yy=top+t.lh*i+d;if(k==="fill"){if(Array.isArray(o.fill)){const s=g.createLinearGradient(0,yy-t.px*.8,0,yy);s.addColorStop(0,o.fill[0]);s.addColorStop(1,o.fill[1]);g.fillStyle=s}else g.fillStyle=o.fill||"#fff";g.fillText(q,0,yy)}else{g.strokeStyle=o.edge||INK;g.lineWidth=t.px*(o.line||.16);g.strokeText(q,d,yy)}}));
  g.restore();return t;
}

/* ---------- the marks of a comic ---------- */
/* light from one point. n: how many beams, turn: where they start */
function rays(g,x,y,w,h,cx,cy,c1,c2,n,turn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=c1;g.fillRect(x,y,w,h);g.fillStyle=c2;const R=Math.hypot(w,h);for(let i=0;i<n;i++){const a=(turn||0)+i*Math.PI*2/n;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a,a+Math.PI/n);g.closePath();g.fill()}g.restore()}
/* lines that rush at the middle */
function rush(g,x,y,w,h,cx,cy,r,color){g.save();g.fillStyle=color;const R=Math.hypot(w,h);for(let i=0;i<46;i++){const a=i/46*Math.PI*2+r()*.1,d=Math.min(w,h)*(.46+r()*.3),b=.006+r()*.014;g.beginPath();g.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);g.lineTo(cx+Math.cos(a-b)*R,cy+Math.sin(a-b)*R);g.lineTo(cx+Math.cos(a+b)*R,cy+Math.sin(a+b)*R);g.closePath();g.fill()}g.restore()}
/* printed dots that grow toward the bottom */
function dots(g,x,y,w,h,step,color,from){
  /* a film draws the same dots thirty times a second: they are kept as a picture */
  if(dots.keep){const m=g.getTransform(),k=[w,h,step,color,from,m.a].join();let c=dots.keep.get(k);if(!c){c=document.createElement("canvas");c.width=Math.ceil(w*m.a);c.height=Math.ceil(h*m.d);const q=c.getContext("2d"),kp=dots.keep;q.scale(m.a,m.d);dots.keep=null;dots(q,0,0,w,h,step,color,from);dots.keep=kp;if(kp.size>3)kp.clear();kp.set(k,c)}g.drawImage(c,x,y,w,h);return}
  g.save();g.fillStyle=color;g.beginPath();const y0=y+h*(from==null?.45:from);for(let yy=y0,k=0;yy<y+h+step;yy+=step*.5,k++){const r=step*.36*(yy-y0)/(y+h-y0+1);if(r<.5)continue;for(let xx=x+(k%2?step/2:0);xx<x+w+step;xx+=step){g.moveTo(xx+r,yy);g.arc(xx,yy,r,0,6.3)}}g.fill();g.restore()}
/* fast: for a film. No soft shadows, and the dots are drawn once */
const fast=on=>{if(!on)dots.keep=null;else if(!dots.keep)dots.keep=fast.kept||(fast.kept=new Map())};
/* the style of the whole book, over an area that is already painted */
function look(g,x,y,w,h,style,step){
  g.save();
  if(style==="noir"){g.globalCompositeOperation="saturation";g.fillStyle="#808080";g.fillRect(x,y,w,h);g.globalCompositeOperation="overlay";g.fillStyle="rgba(152,158,196,.55)";g.fillRect(x,y,w,h);g.globalCompositeOperation="source-over";dots(g,x,y,w,h,step,"rgba(4,4,14,.42)",.5)}
  else if(style==="paper"){g.globalCompositeOperation="saturation";g.globalAlpha=.3;g.fillStyle="#808080";g.fillRect(x,y,w,h);g.globalAlpha=1;g.globalCompositeOperation="multiply";g.fillStyle="#fbeac4";g.fillRect(x,y,w,h);g.globalCompositeOperation="source-over";dots(g,x,y,w,h,step*1.25,"rgba(110,48,20,.26)",.1)}
  else dots(g,x,y,w,h,step,"rgba(20,10,50,.24)",.5);
  g.restore();
}
return {INK,GOLD,CREAM,NAME,COLOR,BODY,SHOUT,FAMILY,tone,load,bg,close,body,dress,crewOf,fonts,cover,fig,face,wrap,fit,lines,caption,balloon,letters,rays,rush,dots,look,fast,round};
})();
