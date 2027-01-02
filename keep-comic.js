/* The graphic novel: pages drawn on a canvas from the frames keep.js picked, a reader for them, and a PDF to keep.
   Two shapes of page, laid out on their own: tall (1200 x 1800) for a phone held up and for paper, wide (1920 x 1080) for a TV and a phone on its side.
   The reader takes the shape of the screen and changes over when the phone is turned, at the same moment of the story.
     cover(night, style, wide) -> a canvas · layout(book, wide) -> pages · page(book, pages, n, style, wide, scale) -> a canvas
     pdf(canvases as jpeg) -> a file · show(dialog, book, o) the reader. o: {look, back, close, say} from keep.js */
window.GN_KEEP_COMIC=(function(){
"use strict";
const K=window.GN_KEEP_ART,TALL=[1200,1800],WIDE=[1920,1080],PAPER={color:"#fffaf0",noir:"#0c0c14",paper:"#efdcb2"};
const SFX={gold:["#fff3b0","#ff9d1c"],danger:["#ffe14d","#ff3b1f"],dread:["#ffd2f0","#b03cff"],cold:["#e8fbff","#58b8ff"]};

/* ---------- what goes on which page ---------- */
const len=f=>f.k==="talk"?f.lines.reduce((n,l)=>n+l.text.length,0):(f.text||"").length;
function unit(f,wide){
  const big=f.k==="stop"||f.k==="title"||f.k==="pick"||f.k==="talk"&&f.lines.length>1||f.bg==="chair"&&f.k==="talk"&&len(f)>40||f.act||f.all||f.first||len(f)>105;
  return wide?f.k==="pick"||f.k==="talk"&&f.lines.length>1?1.7:big?1.5:1:big?2:1;
}
const tallness=f=>f.k==="pick"?1.2:f.k==="stop"?1.3:f.k==="title"?.8:1;
function layout(b,wide){
  const cap=wide?3.25:2,per=wide?2:3,rows=[];let row=null;
  b.frames.forEach((f,i)=>{const u=unit(f,wide);if(!row||row.u+u>cap){row={u:0,h:0,cells:[]};rows.push(row)}row.cells.push({f,u,i});row.u+=u;row.h=Math.max(row.h,wide?1:tallness(f))});
  const pages=[];rows.forEach(r=>{const p=pages[pages.length-1];if(!p||p.rows.length>=per)pages.push({rows:[r]});else p.rows.push(r)});
  /* no lonely strip on the last page */
  const z=pages[pages.length-1],y=pages[pages.length-2];if(!wide&&z&&y&&z.rows.length===1&&y.rows.length===3)z.rows.unshift(y.rows.pop());
  return [{cover:1}].concat(pages,{back:1});
}

/* ---------- one picture ---------- */
async function panel(g,b,c,q,style,S){
  const f=c.f,A=await K.dress(f,b.cast,f.i),r=window.GN_KEEP.dice(b.id+f.i),t=K.tone(f.tone);
  const x0=Math.min(q[0][0],q[3][0]),x1=Math.max(q[1][0],q[2][0]),y0=q[0][1],y1=q[2][1],W=x1-x0,H=y1-y0,L=Math.max(q[0][0],q[3][0])+S*.5,R=Math.min(q[1][0],q[2][0])-S*.5,T=y0+S*.5,B=y1-S*.5,w=R-L,h=B-T,side=w/h>1.2;
  const path=()=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
  g.save();path();g.clip();
  /* the place, in the light of the moment */
  if(f.k==="title"||!A.bg&&f.k==="pick"){K.rays(g,x0,y0,W,H,x0+W/2,y0+H*.62,t[0],t[1],14,A.r*6);g.globalAlpha=.55;g.fillStyle=t[0];g.fillRect(x0,y0,W,H);g.globalAlpha=1}
  else if(f.art){K.cover(g,A.bg,x0,y0,W,H,.5,.42,1)}
  else{const chair=f.bg==="chair";K.cover(g,A.bg,x0,y0,W,H,chair||f.k==="stop"?.5:.2+A.r*.6,chair?.4:f.k==="stop"?.24:f.bg==="drawn:rock"&&W>H*2?.2:.55,chair||f.k==="stop"?1:1.08+A.r*.5);
    if(f.k!=="stop"){g.globalCompositeOperation="multiply";const s=g.createLinearGradient(0,y0,0,y1);s.addColorStop(0,t[1]);s.addColorStop(1,t[0]);g.globalAlpha=chair?.3:.55;g.fillStyle=s;g.fillRect(x0,y0,W,H);g.globalAlpha=1;g.globalCompositeOperation="source-over"}}
  if(A.figs.length&&["danger","gold"].includes(f.tone))K.rush(g,x0,y0,W,H,x0+W/2,y0+H*.6,r,f.tone==="gold"?"rgba(255,246,200,.55)":"rgba(20,4,10,.5)");
  const o={max:S,min:S*.62},n=A.figs.length,todo=[];
  /* a page of the story (saga-book.js) can put its words at the bottom, and a thing in the picture */
  const cap=(t,x,y,cw,ch,q2)=>{if(f.low){const m=K.caption(g,t,x,y,cw,ch,Object.assign({},q2,{dry:1}));y=B-m.h}return K.caption(g,t,x,y,cw,ch,q2)};
  if(A.pic)[].concat(f.pic).forEach((p,i)=>{const im=[].concat(A.pic)[i];if(!im)return;const pw=W*p.w,ph=pw*(im.naturalHeight||im.height)/(im.naturalWidth||im.width);
    /* rain and snow fill the panel, everything else fits in it */
    if(p.x==null)return K.cover(g,im,x0,y0,W,H,.5,.5,1);
    /* somebody down to the shoulders stands on the panel's edge (foot), a bridge goes from one side to the other (wide) */
    if(p.foot||/sahab-close/.test(p.src)){const h=Math.min(H*(W>H*2?.82:.72),W*.92*ph/pw),v=h*pw/ph;g.save();g.shadowColor="rgba(8,4,20,.5)";g.shadowBlur=S;g.drawImage(im,x0+W*p.x-v/2,y1-h+2,v,h);g.restore();return}
    if(p.wide){const h=Math.min(H*.7,ph*W/pw);return g.drawImage(im,x0-4,y0+H*p.y-h/2,W+8,h)}
    const k=p.w>1?1:Math.min(1,H*.86/ph);g.save();g.translate(x0+W*p.x,y0+H*p.y);g.rotate(p.tilt||0);g.shadowColor="rgba(8,4,20,.5)";g.shadowBlur=S;g.drawImage(im,-pw*k/2,-ph*k/2,pw*k,ph*k);g.restore()});
  if(f.k==="cap"){
    const dark=f.bg==="chair";
    if(!n)todo.push(()=>{const m=cap(f.text,L,T,Math.min(w,Math.max(w*.7,S*15)),h*.7,Object.assign({dark,eyebrow:f.eyebrow},o));return m});
    /* the four of them in a narrow panel: the words above, all of them below */
    else if(f.book&&A.figs[0].group&&w/h<2){const m0=cap(f.text,L,T,w,h*.4,Object.assign({dry:1},o));K.fig(g,A.figs[0],x0+W/2,y1+S*.6,Math.max(H*.5,Math.min(H*.78,y1-m0.y-m0.h)),W*1.02);todo.push(()=>K.caption(g,f.text,L,T,w,h*.4,o))}
    else if(A.figs[0].full||A.figs[0].group){const g0=A.figs[0].group,cw=side?Math.max(w*.44,S*11):w,fx=side?L+cw+(w-cw)*.5:L+w/2,fw=side?w-cw:w,fh=side?h*1.02:h*.66;
      if(g0)K.fig(g,A.figs[0],side?R-w*.27:fx,y1+S*.6,H*(side?1:.7),side?w*.6:W*1.05);
      else A.figs.forEach((p,i)=>{const s=fw/n;K.fig(g,p,(side?L+cw:L)+s*(i+.5),y1+S*.25,(fh)*(.94+.06*((i+f.i)%2)),s*1.25)});
      todo.push(()=>cap(f.text,L,T,cw,side?h:h*.36,Object.assign({eyebrow:f.eyebrow,dark},o)));
    }else if(side){const right=f.i%2>0;K.fig(g,A.figs[0],right?R-w*.2:L+w*.2,y1+S*.3,H*.98,w*.5);todo.push(()=>cap(f.text,right?L:L+w*.42,T,w*.58,h,Object.assign({eyebrow:f.eyebrow,right:!right,dark},o)))}
    else{const m0=K.caption(g,f.text,L,T,w,h*.52,Object.assign({eyebrow:f.eyebrow,dry:1},o));K.fig(g,A.figs[0],L+w*(f.i%2?.6:.4),y1+S*.4,Math.max(H*.4,Math.min(H*.72,(y1-m0.y-m0.h)*1.1)),W*1.06);todo.push(()=>cap(f.text,L,T,w,h*.52,Object.assign({eyebrow:f.eyebrow,dark},o)))}
    const thing=f.book&&!n&&[].concat(f.pic||[]).find(p=>p.x!=null&&p.src!=="sound");
    /* the lettering goes beside a thing in the picture, not over it */
    if(f.sfx&&thing)todo.push(m=>{const r=thing.x>.5;K.letters(g,f.sfx,x0+W*(r?.24:.77),B-H*.2,{w:W*.4,h:H*.3,max:S*3.4,min:S,fill:SFX[f.tone]||SFX.gold,rot:-.09});return m});
    else if(f.sfx&&f.book&&!n)todo.push(m=>{const t=f.low?T:m.y+m.h+S*.6,e=f.low?m.y-S*.6:B;K.letters(g,f.sfx,x0+W/2,(t+e)/2,{w:w*.9,h:e-t,max:S*4.6,min:S,fill:SFX[f.tone]||SFX.gold,rot:-.07});return m});
    else if(f.sfx){todo.push(m=>K.letters(g,f.sfx,side&&n?m.x>L+S?m.x+m.w-w*.18:L+w*.18:R-w*.26,B-S*1.6,{w:w*.36,h:S*4,max:S*2.6,min:S,fill:SFX[f.tone]||SFX.gold,rot:-.1+r()*.05}))}
  }else if(f.k==="talk"){
    const two=f.lines.length>1&&f.lines[0].who!=="chair",ch=f.bg==="chair";
    if(two){const m=A.figs.map((p,i)=>K.fig(g,p,i?R-w*(side?.15:.24):L+w*(side?.15:.24),y1+S*.3,H*(side?.86:.6),w*(side?.4:.52)));
      f.lines.forEach((l,i)=>todo.push(()=>K.balloon(g,l.text,side?L+w*(i?.36:.24):L+(i?w*.16:0),side?T+S*.7+i*h*.47:T+S*.7+i*h*.27,side?w*.42:w*.84,side?h*.36:h*.22,m[i],Object.assign({name:K.NAME[l.who],color:K.COLOR[l.who],right:i>0},o))));
    }else{const l=f.lines[0],who=l.who;
      if(who==="chair"||ch&&!n){const o2=Object.assign({dark:1,color:K.COLOR.chair},o),bw=side?w*.62:w-S*.8,hs=f.lines.map((q2,i)=>K.balloon(g,q2.text,0,0,bw,h*.3,null,Object.assign({name:i?"":"The Chair",dry:1},o2)).h);let y=B-hs.reduce((a,z)=>a+z,0)-S*.35*f.lines.length;
        f.lines.forEach((q2,i)=>{const at=y+(i?0:S*.55),z=i;todo.push(()=>K.balloon(g,q2.text,L+S*.4+z*(w-bw-S*.6)*.4,at,bw,h*.3,z?null:{x:x0+W*.5,y:y0+H*.3},Object.assign({name:z?"":"The Chair"},o2)));y+=hs[i]+S*.35})}
      else{const right=f.i%2>0,p=A.figs[0],t1=f.book&&!p&&[].concat(f.pic||[])[0],near=t1?{x:x0+W*t1.x,y:y0+H*(t1.y-.16)}:null;/* somebody we only see a little of */
        if(side){const m=p?K.fig(g,p,right?R-w*.21:L+w*.21,y1+S*.3,H*.98,w*.52):null;todo.push(()=>K.balloon(g,l.text,right?L:L+w*.44,T+S*.7,w*.56,h*.8,m||near,Object.assign({name:K.NAME[who]+(l.later?", later":""),color:K.COLOR[who],right:!right},o)))}
        else{const m0=K.balloon(g,l.text,L,T+S*.7,w,h*.42,null,Object.assign({name:"x",dry:1},o)),m=p?K.fig(g,p,L+w*.5,y1+S*.4,Math.max(H*.4,Math.min(H*.74,(y1-m0.y-m0.h)*1.08)),W*1.05):null;if(m&&f.book)m.y=m0.y+m0.h+(m.y-m0.y-m0.h)*.3;/* the tail points at the head, not across the face */todo.push(()=>K.balloon(g,l.text,L,T+S*.7,w,h*.42,m||near,Object.assign({name:K.NAME[who]+(l.later?", later":""),color:K.COLOR[who],right},o)))}}}
  }else if(f.k==="pick"){
    const p=A.figs[0],right=f.i%2>0,cw=side?w*.6:w,cx=side&&!right?R-cw:L;if(p)K.fig(g,p,side?(right?R-w*.19:L+w*.19):L+w*.72,y1+S*.3,H*(side?.96:.42),w*(side?.46:.6));
    todo.push(()=>{const m=K.caption(g,f.q,cx,T,cw,h*.34,Object.assign({dark:1,eyebrow:f.eyebrow||"The family decides"},o,{max:S*1.08})),k=f.opts.length,foot=f.by==="static"?"Nobody picked. The Static did.":f.by==="wheel"?"It was a tie. The wheel decided.":f.no.length?"Outvoted: "+f.no.slice(0,3).join(", "):"";
      const top=m.y+m.h+S*.6,room=B-top-(foot?S*1.3:0),bh=Math.min(S*3,(room-(k-1)*S*.4)/k);
      f.opts.forEach((q2,i)=>{const y=top+i*(bh+S*.4),on=i===f.pick,ow=cw*(on?1:.9),tt=K.fit(g,q2,ow-S*2.6,bh*.86,S,S*.55);g.lineWidth=S*.11;g.strokeStyle=K.INK;g.beginPath();K.round(g,cx,y,ow,bh,S*.4);g.globalAlpha=on?1:.88;g.fillStyle=on?K.GOLD:"#d9d2e6";g.fill();g.globalAlpha=1;g.stroke();
        g.beginPath();g.arc(cx+S*1.05,y+bh/2,S*.55,0,7);g.fillStyle=on?K.INK:"#fff";g.fill();if(on){g.strokeStyle=K.GOLD;g.lineWidth=S*.18;g.beginPath();g.moveTo(cx+S*.78,y+bh/2);g.lineTo(cx+S,y+bh/2+S*.22);g.lineTo(cx+S*1.36,y+bh/2-S*.24);g.stroke()}else{g.lineWidth=S*.09;g.stroke()}
        K.lines(g,tt,cx+S*2,y+(bh-tt.h)/2,on?K.INK:"#443c58")});
      if(foot){const y=top+k*(bh+S*.4)+S*.1,ft=K.fit(g,foot,cw-S*.6,S*1.1,S*.8,S*.5);g.fillStyle="rgba(12,8,28,.85)";g.fillRect(cx,y-S*.1,ft.w+S*.6,ft.h+S*.25);K.lines(g,ft,cx+S*.3,y,"#fff8e6")}});
  }else if(f.k==="stop"){
    const s=g.createLinearGradient(0,y1-H*.55,0,y1);s.addColorStop(0,"rgba(8,4,24,0)");s.addColorStop(1,"rgba(8,4,24,.86)");g.fillStyle=s;g.fillRect(x0,y1-H*.55,W,H*.55);
    todo.push(()=>{K.caption(g,(f.place?f.place+". ":"")+"Stop "+(f.i0+1)+" of "+f.n,L,T,w*.8,h*.3,o);K.letters(g,f.name,x0+W/2,B-S*1.5,{w:w*.94,h:S*3.6,max:S*3,min:S,fill:["#fff","#ffd45e"],rot:-.03});
      const sx=R-S*3.2,sy=w<h?B-S*5.9:T+S*3.6;g.save();g.translate(sx,sy);g.rotate(.2);g.fillStyle=f.won?"#1f9a3d":"#c8211a";g.strokeStyle="#fff";g.lineWidth=S*.2;g.beginPath();for(let i=0;i<32;i++){const a=i/32*6.283,d=S*(i%2?2.35:2.9);g.lineTo(Math.cos(a)*d*1.12,Math.sin(a)*d*.86)}g.closePath();g.fill();g.stroke();g.restore();K.letters(g,f.won?"We won!":"Got away",sx,sy,{w:S*4.4,h:S*3,max:S*1.5,min:S*.6,fill:"#fff",rot:.2,line:.1})});
  }else if(f.k==="title")todo.push(()=>{const e=f.eyebrow?S*1.6:0,sb=f.sub?h*.24:0;if(e)K.letters(g,f.eyebrow,x0+W/2,T+e*.6,{w:w*.92,h:e,max:S,min:S*.5,fill:"#fff",line:.2});K.letters(g,f.title,x0+W/2,T+e+(h-e-sb)/2,{w:w*.92,h:h-e-sb-S*.4,max:S*3.4,min:S,fill:["#fffbe0",K.GOLD],rot:-.02});
    if(f.sub){const m=K.fit(g,f.sub,w*.8,sb-S*.6,S,S*.55);g.fillStyle="rgba(12,8,28,.8)";g.fillRect(x0+W/2-m.w/2-S*.4,B-m.h-S*.6,m.w+S*.8,m.h+S*.5);K.lines(g,m,x0+W/2,B-m.h-S*.4,"#fff8e6",true)}});
  K.look(g,x0,y0,W,H,style,S*.36);let m=null;for(const d of todo)m=d(m)||m;g.restore();
  g.save();path();g.lineJoin="miter";g.lineWidth=S*.17;g.strokeStyle=style==="noir"?"#f4efe0":K.INK;g.stroke();g.restore();
}

/* ---------- whole pages ---------- */
function sheet(wide,scale){const [W,H]=wide?WIDE:TALL,c=document.createElement("canvas");c.width=Math.round(W*scale);c.height=Math.round(H*scale);const g=c.getContext("2d");g.scale(c.width/W,c.height/H);g.imageSmoothingQuality="high";return {c,g,W,H}}
/* the crew in a row, in front */
async function lineup(g,b,x,w,y,h,cat){const c=K.crewOf(b.cast).slice(0,wideEnough(w,h)),f=(await Promise.all(c.map((p,i)=>K.body(p,["hero","power","win","point"][i%4])))),s=w/Math.max(2,f.length);
  const x0=x+(w-s*f.length)/2;[...f.keys()].sort((a,z)=>Math.abs(z-(f.length-1)/2)-Math.abs(a-(f.length-1)/2)).forEach(i=>K.fig(g,f[i],x0+s*(i+.5),y,h*(i%2?.93:1),s*1.7));
  if(cat){const p=await K.body(["Sahab","sahab"],"idle");K.fig(g,p,x+w*.93,y+h*.03,h*.36,w*.3)}}
const wideEnough=(w,h)=>Math.max(4,Math.min(6,Math.round(w/h*2.6)));
/* the picture on the front: where the night happened */
const front=b=>{const l=(b.frames||[]).map(f=>f.bg).filter(x=>/^(place|game):/.test(x||""));return l.find(x=>x[0]==="p")||l[0]||"worlds/rooms/chamber.jpg"};
async function cover(b,style,wide,scale){
  await K.fonts();const {c,g,W,H}=sheet(wide,scale||.5),r=window.GN_KEEP.dice(b.id),pal=[["#c8211a","#ff7a2e"],["#4a2bb0","#b06bff"],["#0d6f8a","#4fe0d0"],["#b03076","#ff9ac8"],["#1f7a3a","#9be36a"]][(b.n||0)%5],im=await K.bg(front(b),true,b.n||0);
  K.rays(g,0,0,W,H,W*(wide?.68:.5),H*.62,pal[0],pal[1],18,r()*6);if(im){g.save();g.globalAlpha=.5;g.globalCompositeOperation="soft-light";K.cover(g,im,0,0,W,H,.5,.5,1);g.restore();
    /* the place, in a round window behind them */
    const R=wide?H*.43:W*.44,cx=W*(wide?.68:.5),cy=H*(wide?.5:.56);g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.save();g.clip();K.cover(g,im,cx-R,cy-R,R*2,R*2,.5,.5,1.05);g.restore();g.lineWidth=16;g.strokeStyle=K.INK;g.stroke();g.lineWidth=6;g.strokeStyle="#fff";g.stroke();g.restore()}
  if(wide)await lineup(g,b,W*.4,W*.57,H*.99,H*.68,1);else await lineup(g,b,W*.03,W*.94,H*.93,H*.42,1);
  K.look(g,0,0,W,H,style,16);
  const hx=wide?W*.225:W/2,hw=wide?W*.4:W*.92;
  K.letters(g,"Game Night with",hx,H*(wide?.09:.047),{w:hw,h:80,max:wide?66:74,fill:"#fff",rot:-.015});K.letters(g,"The Johnsons",hx,H*(wide?.21:.125),{w:hw,h:220,max:wide?150:210,fill:["#fff6b8",K.GOLD],rot:-.02,line:.18});
  const t=b.t||"";K.letters(g,t,hx,H*(wide?.56:.265),{w:hw*.98,h:H*(wide?.42:.15),max:wide?150:140,min:40,fill:"#fff",edge:pal[0],line:.22,rot:wide?-.03:-.012});
  g.font=K.face(wide?40:44);const ep=b.where||"Episode "+b.n;K.caption(g,ep,wide?W*.03:W*.04,wide?H*.83:H*.93-20,wide?W*.36:W*.66,H*.1,{max:40,min:26,eyebrow:b.season});
  if(b.of){const sx=wide?W*.94:W*.86,sy=wide?H*.12:H*.36;g.save();g.translate(sx,sy);g.rotate(.18);g.beginPath();for(let i=0;i<36;i++){const a=i/36*6.283,d=i%2?92:112;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}g.closePath();g.fillStyle="#ffc62e";g.strokeStyle=K.INK;g.lineWidth=8;g.fill();g.stroke();g.restore();K.letters(g,b.won+" of "+b.of+" stops won",sx,sy,{w:140,h:130,max:46,min:20,fill:"#fff",rot:.18,line:.2})}
  g.lineWidth=20;g.strokeStyle=style==="noir"?"#f4efe0":K.INK;g.strokeRect(10,10,W-20,H-20);return c;
}
async function back(b,style,wide,scale){
  await K.fonts();const {c,g,W,H}=sheet(wide,scale);K.rays(g,0,0,W,H,W/2,H*.75,"#1b1240","#2c1e63",16,.2);await lineup(g,b,wide?W*.04:W*.06,wide?W*.42:W*.88,H*(wide?.98:.985),H*(wide?.56:.3),1);K.look(g,0,0,W,H,style,16);
  K.letters(g,b.done?"The end":"To be continued",wide?W*.25:W/2,H*(wide?.16:.08),{w:wide?W*.42:W*.9,h:190,max:180,fill:["#fff6b8",K.GOLD],rot:-.02});
  const x=wide?W*.5:W*.06,w=wide?W*.46:W*.88;let y=wide?H*.06:H*.15;const end=wide?H*.95:H*.66,d=(b.decided||[]).slice(-5),px=wide?30:34;
  const head=t=>{const q=K.fit(g,t.toUpperCase(),w,60,px*1.35,20,K.SHOUT);K.lines(g,q,x,y,K.GOLD);y+=q.h+px*.4},para=(t,col)=>{const q=K.fit(g,t,w,px*3.8,px,px*.7);if(y+q.h>end)return;K.lines(g,q,x,y,col||"#fff8e6");y+=q.h+px*.25};
  if(d.length){head("What we decided");d.forEach(([q,a])=>{if(y+px*3>end-px*7)return;para(q,"#cfc4ee");para(a,"#fff");y+=px*.45})}
  if(b.cast.length){y+=px*.4;head("Starring");para(b.cast.map(p=>p[0]).concat("and Sahab as Sahab").join(", "))}
  if(b.next){y+=px*.4;head("Next time");para(b.next)}
  y+=px*.5;para("Characters drawn by Dot. Made at home by the Johnson family.","#b9acdf");
  g.lineWidth=20;g.strokeStyle=style==="noir"?"#f4efe0":K.INK;g.strokeRect(10,10,W-20,H-20);return c;
}
/* where the panels of a page are: the four corners of each, in the order they are read */
function quads(p,n,wide){
  const [W,H]=wide?WIDE:TALL,M=wide?36:44,G=wide?20:22,sum=p.rows.reduce((a,r)=>a+r.h,0),hh=H-M*2-(wide?26:34)-G*(p.rows.length-1),out=[];let y=M;
  for(let i=0;i<p.rows.length;i++){const r=p.rows[i],h=hh*r.h/sum,ww=W-M*2-G*(r.cells.length-1);let x=M,cut=[0,0];
    for(let j=0;j<r.cells.length;j++){const w=ww*r.cells[j].u/r.u,last=j===r.cells.length-1,k=last?0:h*.045*((n+i+j)%2?1:-1),x2=x+w;
      out.push([[x+cut[0],y],[x2+(last?0:k),y],[x2-(last?0:k),y+h],[x+cut[1],y+h]]);cut=[k,-k];x=x2+G}
    y+=h+G}
  return out;
}
async function page(b,pages,n,style,wide,scale,no){
  const p=pages[n];if(p.cover)return cover(b,style,wide,scale);if(p.back)return back(b,style,wide,scale);
  await K.fonts();const {c,g,W,H}=sheet(wide,scale),M=wide?36:44,S=wide?37:40,at=quads(p,n,wide),cells=p.rows.flatMap(r=>r.cells);g.fillStyle=PAPER[style];g.fillRect(0,0,W,H);
  for(let i=0;i<cells.length;i++)await panel(g,b,cells[i],at[i],style,S);
  g.font=K.face(24);g.fillStyle=style==="noir"?"#cfc8b4":"#5b513c";g.textBaseline="alphabetic";g.textAlign="left";g.fillText("Game Night with the Johnsons · "+b.t,M,H-(wide?20:26));g.textAlign="right";g.fillText(String(no==null?n+1:no),W-M,H-(wide?20:26));return c;
}
/* the same page in words, for somebody who can't see it */
function words(b,p){if(p.cover)return "Cover. Game Night with the Johnsons: "+b.t;if(p.back)return "The end. "+(b.decided||[]).map(d=>d[0]+" "+d[1]).join(". ");
  return p.rows.flatMap(r=>r.cells).map(({f})=>f.k==="talk"?f.lines.map(l=>K.NAME[l.who]+": "+l.text).join(" "):f.k==="pick"?f.q+" They picked: "+f.opts[f.pick]:f.k==="stop"?f.name+": "+(f.won?"won":"got away"):f.k==="title"?f.title:(f.eyebrow?f.eyebrow+". ":"")+f.text).join(" ")}

/* ---------- a PDF: one picture on every page, nothing else ---------- */
function pdf(list,W,H,title){
  const enc=new TextEncoder(),out=[],at=[];let n=0;const w=s=>{const u=typeof s==="string"?enc.encode(s):s;out.push(u);n+=u.length},obj=(i,s)=>{at[i]=n;w(i+" 0 obj\n"+s+"\nendobj\n")},pw=wideOf(W,H)?792:432,ph=pw*H/W,safe=title.replace(/[^\x20-\x7e]/g,"").replace(/[()\\]/g,"");
  w("%PDF-1.4\n");w(new Uint8Array([37,226,227,207,211,10]));obj(1,"<< /Type /Catalog /Pages 2 0 R >>");obj(2,"<< /Type /Pages /Count "+list.length+" /Kids ["+list.map((_,i)=>(4+i*3)+" 0 R").join(" ")+"] >>");obj(3,"<< /Title ("+safe+") >>");
  list.forEach((j,i)=>{const a=4+i*3,s="q "+pw+" 0 0 "+ph.toFixed(2)+" 0 0 cm /I Do Q";obj(a,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pw+" "+ph.toFixed(2)+"] /Resources << /XObject << /I "+(a+1)+" 0 R >> >> /Contents "+(a+2)+" 0 R >>");
    at[a+1]=n;w((a+1)+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+W+" /Height "+H+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+j.length+" >>\nstream\n");w(j);w("\nendstream\nendobj\n");obj(a+2,"<< /Length "+s.length+" >>\nstream\n"+s+"\nendstream")});
  const x=n,total=4+list.length*3;w("xref\n0 "+total+"\n0000000000 65535 f \n");for(let i=1;i<total;i++)w(String(at[i]).padStart(10,"0")+" 00000 n \n");w("trailer\n<< /Size "+total+" /Root 1 0 R /Info 3 0 R >>\nstartxref\n"+x+"\n%%EOF");
  return new Blob(out,{type:"application/pdf"});
}
const wideOf=(W,H)=>W>H;
const jpeg=c=>new Promise((ok,no)=>c.toBlob(b=>b?b.arrayBuffer().then(a=>ok(new Uint8Array(a)),no):no(new Error("no picture")),"image/jpeg",.88));
async function file(b,style,wide,step){const p=layout(b,wide),out=[];for(let i=0;i<p.length;i++){if(step&&step(i+1,p.length)===false)return null;out.push(await jpeg(await page(b,p,i,style,wide,1)))}return pdf(out,...(wide?WIDE:TALL),"Game Night with the Johnsons: "+b.t)}

/* ---------- the reader ---------- */
function show(d,b,o){
  const {mk}=o.say,box=mk("div","keep-read"),stage=mk("div","keep-stage"),bar=mk("div","keep-bar"),btn=(t,c,f)=>{const e=mk("button",c||"",t);e.type="button";e.onclick=f;return e};
  const num=mk("span","keep-num"),prev=btn("Back","",()=>go(-1)),next=btn("Next","keep-on",()=>go(1)),save=btn("Save as PDF","",make),say=mk("div","keep-say");say.setAttribute("role","status");
  const nav=mk("div","keep-nav");nav.append(prev,num,next);bar.append(btn("Change it","",o.back),nav,save,btn("Close","",o.close));box.append(stage,say,bar);d.append(box);
  let wide=null,pages=[],at=0,run=0,busy=false,free=null,dead=false;const kept=new Map();
  const scale=()=>{const r=stage.getBoundingClientRect(),[W,H]=wide?WIDE:TALL;return Math.min(1,Math.max(.4,Math.min(r.width/W,r.height/H)*Math.min(3,devicePixelRatio||1)))};
  const get=i=>{if(i<0||i>=pages.length)return null;const k=wide+"|"+i;if(!kept.has(k)){kept.set(k,page(b,pages,i,o.look,wide,scale()));if(kept.size>4)kept.delete(kept.keys().next().value)}return kept.get(k)};
  async function draw(dir){const me=++run;num.textContent=(at+1)+" of "+pages.length;prev.disabled=!at;next.disabled=at===pages.length-1;const c=await get(at);if(me!==run||dead||!c)return;
    c.setAttribute("role","img");c.setAttribute("aria-label",words(b,pages[at]));c.className=dir?dir>0?"in-r":"in-l":"";stage.textContent="";stage.append(c);get(at+1)}
  function go(n){const to=Math.max(0,Math.min(pages.length-1,at+n));if(to===at)return;at=to;if(o.FX&&o.FX.play)o.FX.play("swoosh");draw(n)}
  function fitTo(){const r=stage.getBoundingClientRect(),w=r.width>r.height;if(w===wide)return;
    /* the phone was turned: stay at the same moment */
    const p=pages[at],f=p&&p.rows?p.rows[0].cells[0].i:null,end=p&&p.back;wide=w;kept.clear();pages=layout(b,wide);at=end?pages.length-1:f==null?0:Math.max(0,pages.findIndex(q=>q.rows&&q.rows.some(s=>s.cells.some(c=>c.i>=f))));draw(0)}
  async function make(){if(busy)return;busy=true;save.disabled=true;const big=wide;
    try{const f=await file(b,o.look,big,(i,n)=>{if(dead)return false;say.textContent="Drawing page "+i+" of "+n});if(f&&!dead){if(free)free();free=o.say.give(say,f,o.say.file(b,"pdf"))}}catch(e){console.warn(e);say.textContent="The PDF didn't work on this device. Try the short length, or another browser."}busy=false;save.disabled=false}
  const key=e=>{if(e.key==="ArrowRight"||e.key==="PageDown"||e.key===" "&&e.target.tagName!=="BUTTON"&&e.target.tagName!=="A"){e.preventDefault();go(1)}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();go(-1)}};d.keys=key;
  let x0=null;stage.addEventListener("pointerdown",e=>{x0=e.clientX});stage.addEventListener("pointerup",e=>{if(x0==null)return;const q=e.clientX-x0,r=stage.getBoundingClientRect();x0=null;if(Math.abs(q)>40)go(q<0?1:-1);else go(e.clientX-r.left<r.width*.3?-1:1)});stage.addEventListener("pointercancel",()=>{x0=null});
  const ro=new ResizeObserver(fitTo);ro.observe(stage);fitTo();next.focus({preventScroll:true});
  return ()=>{dead=true;ro.disconnect();if(free)free()};
}
return {cover,layout,page,quads,file,show,unit,WIDE,TALL};
})();
