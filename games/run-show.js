/* Run It Back: what a special move and each of Sahab's forms look like out in the world. Built from simple shapes, the same kit the bosses use.
   k is the kit from games/run3d.js: grp, put, cube, G (shapes), glow (a colour that ignores the light), sheet(w,h,draw) a flat picture.
   PROP[kind](k,g,c) builds it in the group g, in the colour c of whoever used the move, and gives back tick(u): u runs 0 to 1 over a second and a half.
   Everything fades or leaves by itself, stays off the floor people are running on, and never flashes. */
window.GN_RUNSHOW=(function(){
"use strict";
const TAU=Math.PI*2,out=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),3),fade=u=>Math.min(1,Math.max(0,(1-u)*3)),rnd=i=>{const x=Math.sin(i*127.1+9.7)*43758.5;return x-Math.floor(x)};
const text=(g,t,x,y,s,c)=>{g.font="900 "+s+"px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineWidth=s*.16;g.lineJoin="round";g.strokeStyle="#15130e";g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
/* something big comes down and lands at u = .24 */
const land=(o,h)=>u=>{const a=Math.min(1,u/.24),b=u<.24?h*(1-a*a):Math.abs(Math.sin((u-.24)*16))*.5*Math.max(0,1-(u-.24)*4);o.position.y=b};
const PROP={
  /* Ennis: a blueprint opens out ahead */
  grid(k,g,c){
    const p=k.sheet(g,20,7,(x,w,h)=>{x.strokeStyle=c;x.globalAlpha=.5;x.lineWidth=2;for(let i=0;i<=w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=0;i<=h;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}x.globalAlpha=1;x.strokeStyle="#fff";x.lineWidth=6;x.beginPath();x.arc(w*.3,h*.5,54,0,TAU);x.stroke();x.beginPath();x.moveTo(w*.5,h*.8);x.lineTo(w*.62,h*.25);x.lineTo(w*.74,h*.8);x.closePath();x.stroke();x.strokeRect(w*.82,h*.3,90,100)});
    p.position.set(9,3.4,-1.6);return u=>{const a=out(u/.35);p.scale.x=a;p.position.x=9.5*a-.5;p.material.opacity=.95*fade(u)}},
  /* Coral: the play goes up on the board */
  plan(k,g,c){
    const p=k.sheet(g,9,5,(x,w,h)=>{x.fillStyle="rgba(24,70,52,.94)";x.beginPath();x.roundRect(8,8,w-16,h-16,26);x.fill();x.lineWidth=12;x.strokeStyle="#f3e2c0";x.stroke();x.lineWidth=9;x.strokeStyle="#fff";[[.18,.3],[.2,.7],[.42,.5]].forEach(([a,b])=>{x.beginPath();x.arc(a*w,b*h,24,0,TAU);x.stroke()});[[.68,.28],[.72,.72]].forEach(([a,b])=>{x.beginPath();x.moveTo(a*w-20,b*h-20);x.lineTo(a*w+20,b*h+20);x.moveTo(a*w+20,b*h-20);x.lineTo(a*w-20,b*h+20);x.stroke()});x.strokeStyle=c;x.lineWidth=11;x.beginPath();x.moveTo(w*.48,h*.5);x.quadraticCurveTo(w*.66,h*.5,w*.88,h*.5);x.moveTo(w*.83,h*.41);x.lineTo(w*.89,h*.5);x.lineTo(w*.83,h*.59);x.stroke()});
    return u=>{const a=out(u/.2);p.position.set(0,5.4+(1-a)*3,-1.4);p.scale.setScalar(.6+.4*a);p.material.opacity=fade(u)}},
  /* Essence: the bar comes down */
  bar(k,g,c){const o=k.grp(g);k.put(o,k.G("Cylinder",.11,.11,7,12),"#d8dcec",0,1.3,.4,[0,0,Math.PI/2]);[-1,1].forEach(s=>[[2.5,1.3,c],[2.95,1.1,"#2a2836"],[3.3,.75,c]].forEach(([x,r,q])=>k.put(o,k.G("Cylinder",r,r,.32,26),q,s*x,1.3,.4,[0,0,Math.PI/2])));const t=land(o,9);return u=>{t(u);o.visible=u<.8;o.scale.setScalar(Math.max(.01,Math.min(1,(.8-u)*8)))}},
  domino(k,g,c){const o=k.grp(g,0,0,-1.7);k.cube(o,2.4,4.4,.7,"#f7f2e4",0,2.2,.2);k.cube(o,2.1,.1,.06,k.glow("#15130e"),0,2.2,.58);[[-.6,3.5],[-.6,2.85],[.6,3.5],[.6,2.85],[-.6,4.05],[.6,4.05],[-.6,1.7],[-.6,1.1],[.6,1.7],[.6,1.1],[-.6,.5],[.6,.5]].forEach(([x,y])=>k.put(o,k.G("Sphere",.19,10,8),k.glow("#15130e"),x,y,.55));const t=land(o,9);return u=>{t(u);o.rotation.z=u<.24?(.24-u)*2:0;o.visible=u<.8;o.scale.setScalar(Math.max(.01,Math.min(1,(.8-u)*8)))}},
  /* smooth: the notes drift up */
  notes(k,g,c){const l=[0,1,2,3,4,5,6,7].map(i=>k.sheet(g,1.5,1.5,(x,w,h)=>text(x,i%2?"♫":"♪",w/2,h/2,h*.62,i%3?"#fff":c)));return u=>l.forEach((p,i)=>{const a=Math.max(0,u*1.25-i*.05);p.position.set((rnd(i)-.5)*13+Math.sin(u*7+i)*.6,.8+out(a)*5.6,.6);p.material.opacity=a>0?fade(u):0})},
  /* auntie: dinner is served */
  plate(k,g,c){const o=k.grp(g);k.put(o,k.G("Cylinder",2.1,1.5,.22,32),"#fffaf0",0,0,0);k.put(o,k.G("Cylinder",1.6,1.6,.08,32),c,0,.13,0);k.put(o,k.G("Sphere",.75,14,10),"#c9793a",-.6,.4,.2,null,[1.2,.7,1]);k.put(o,k.G("Sphere",.6,14,10),"#fff2a8",.7,.36,.1,null,[1,.6,1]);k.put(o,k.G("Sphere",.45,12,8),"#3f9a3a",.1,.34,.8,null,[1.2,.6,.8]);const s=[0,1,2].map(i=>k.sheet(g,.5,1.8,(x,w,h)=>{x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=16;x.lineCap="round";x.beginPath();x.moveTo(w/2,h*.92);x.bezierCurveTo(w*.05,h*.65,w*.95,h*.4,w/2,h*.08);x.stroke()}));
    return u=>{const a=out(u/.25),y=6.6-2.2*a;o.position.set(0,y,.2);o.rotation.set(.45,u*2,0);const v=Math.min(1,(1-u)*5);o.scale.setScalar(Math.max(.01,a*v));s.forEach((q,i)=>{q.position.set((i-1)*.9,y+1.7+Math.sin(u*9+i)*.15,.4);q.material.opacity=a*fade(u)*.85})}},
  bubbles(k,g,c){const l=[];for(let i=0;i<16;i++)l.push(k.put(g,k.G("Sphere",.5,16,12),k.see(i%3?c:"#ffffff",.42),0,0,0));return u=>l.forEach((p,i)=>{const a=i/16*TAU,r=out(u)*(5+rnd(i)*7);p.position.set(Math.cos(a)*r,1.4+Math.abs(Math.sin(a))*r*.6,.4);p.scale.setScalar(.5+rnd(i+9)*1.3);p.material.opacity=.45*fade(u)})},
  /* fro: the mirror ball drops, and the floor lights up */
  disco(k,g,c){const o=k.grp(g);k.put(o,k.G("Icosahedron",1.25,2),"#eef0ff",0,0,0);k.cube(o,.08,8,.08,"#c9cde0",0,5,0);const l=[c,"#7df0ff","#ff8ac8","#ffe27a","#9dff9d"].map((q,i)=>{const h=k.grp(o);k.put(h,k.G("Cylinder",.1,1.1,9,14,1,true),k.see(q,.22),0,-4.8,0);h.rotation.z=(i-2)*.42;return h});return u=>{const a=out(u/.22);o.position.y=12-5*a+(u>.82?(u-.82)*34:0);o.rotation.y=u*6;l.forEach((h,i)=>{h.rotation.z=(i-2)*.42+Math.sin(u*8+i)*.16;h.children[0].material.opacity=.24*a*fade(u)})}},
  crown(k,g,c){const o=k.grp(g);k.put(o,k.G("Cylinder",1.9,1.7,.8,24,1,true),"#ffcf4a",0,.4,0);k.put(o,k.G("Torus",1.78,.14,8,28),k.glow("#fff0b0"),0,.08,0,[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*TAU;k.put(o,k.G("Cone",.44,1.3,4),"#ffcf4a",Math.cos(a)*1.85,1.35,Math.sin(a)*1.85);k.put(o,k.G("Sphere",.18,10,8),k.glow(i%2?c:"#7df0ff"),Math.cos(a)*1.87,2.1,Math.sin(a)*1.87)}return u=>{const a=out(u/.3);o.position.y=9-5*a;o.rotation.set(.18,u*2.4,0);o.scale.setScalar(Math.max(.01,Math.min(1,(1-u)*6))*(.7+.3*a))}},
  /* the three that throw something: the throw itself is a ball in the game, so here is only the start of it */
  ball(k,g,c){return streak(k,g,c)},pitch(k,g,c){return streak(k,g,"#ffffff")},wave(k,g,c){return streak(k,g,"#7de0ff")}
};
function streak(k,g,c){const l=[0,1,2,3,4].map(i=>k.cube(g,5,.12,.12,k.see(c,.8),0,.5+i*.55,.3));return u=>l.forEach((p,i)=>{p.position.x=2+out(u*1.3)*(12+i*2);p.scale.x=5*(1-u*.8);p.material.opacity=.8*fade(u*1.5)})}
/* the big things that fly across the screen. They roll by turning g.userData.roll */
const BIG={
  ball(k,g){const r=k.grp(g);k.put(r,k.G("Sphere",1.35,24,18),"#f0813a",0,0,0);[[0,0,0],[0,Math.PI/2,0],[Math.PI/2,0,0]].forEach(q=>k.put(r,k.G("Torus",1.35,.055,6,36),k.glow("#2a1408"),0,0,0,q));g.userData.roll=r},
  pitch(k,g){const r=k.grp(g);k.put(r,k.G("Sphere",.95,22,16),"#fbfaf4",0,0,0);[-1,1].forEach(s=>k.put(r,k.G("Torus",.72,.06,6,30),k.glow("#d8342a"),s*.6,0,0,[0,Math.PI/2,0]));g.userData.roll=r;for(let i=0;i<4;i++)k.cube(g,3.4,.1,.1,k.see("#ffffff",.6),-2.8,-.6+i*.4,0)},
  wave(k,g){for(let i=0;i<4;i++)k.put(g,k.G("Sphere",1.25-i*.14,18,12),k.see(i%2?"#8fe6ff":"#1f9ad0",.82),-i*1.15,-.5-i*.16,i%2*.4,null,[1,1.5-i*.16,1]);[0,1,2].forEach(i=>k.put(g,k.G("Sphere",.38,10,8),k.glow("#ffffff"),.75-i*.5,.95+i*.22,.7))}
};
/* what Sahab wears in each form. y is where that cat's head is */
const WEAR={
  magnet(k,g){const m=k.grp(g);k.put(m,k.G("Torus",.42,.13,10,22,Math.PI),k.glow("#ff4a4a"),0,0,0);[-1,1].forEach(s=>{k.put(m,k.G("Cylinder",.13,.13,.34,12),k.glow("#ff4a4a"),s*.42,-.17,0);k.put(m,k.G("Cylinder",.135,.135,.2,12),k.glow("#ffffff"),s*.42,-.42,0)});const r=[0,1].map(()=>k.put(g,k.G("Torus",1,.035,6,40),k.see("#7df0ff",.7),0,0,0));return (t,h)=>{m.position.y=h+.62+Math.sin(t*4)*.05;m.rotation.z=Math.PI;r.forEach((q,i)=>{const u=(t*.8+i*.5)%1;q.scale.setScalar(3-u*2.4);q.position.y=h*.5;q.material.opacity=.35*Math.min(1,u*3)*Math.min(1,(1-u)*4)})}},
  lives(k,g){const o=k.put(g,k.G("Torus",.36,.06,8,28),k.glow("#ffe27a"),0,0,0,[1.25,0,0]),w=[-1,1].map(s=>{const q=k.grp(g);[0,1,2].forEach(i=>k.put(q,k.G("Sphere",.34,12,8),k.see("#fffdf0",.92),s*(.3+i*.1),.16-i*.2,0,[0,0,s*(.5+i*.35)],[1.5-i*.25,.36,.3]));return q});return (t,h)=>{o.position.y=h+.2+Math.sin(t*3)*.04;w.forEach((q,i)=>{q.position.set(i?.5:-.5,h*.62,-.12);q.rotation.z=(i?1:-1)*(.25+Math.sin(t*9)*.28)})}},
  big(k,g){const r=k.put(g,k.G("Torus",1,.05,6,40),k.see("#ff9a4a",.8),0,.1,0,[Math.PI/2,0,0]);return t=>{const u=(t*1.6)%1;r.scale.setScalar(.6+u*1.7);r.material.opacity=.8*(1-u)}}
};
return {PROP,BIG,WEAR,secs:1.6};
})();
