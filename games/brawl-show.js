/* Square Up: what only this game has to draw, added to the picture games/run3d.js makes. paint(S, infos) gives back the function run3d calls every frame.
   Everybody fights in hard-light gloves the Banneker prints, in their own colour, so a punch is easy to see from the couch and looks right on every drawing.
   Nothing here flashes: rings and beams grow and fade once. */
window.GN_BRAWLSHOW=(function(){
"use strict";
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),out=u=>1-Math.pow(1-clamp(u,0,1),3);
/* where the glove is during a hit: [forward, up, size], u runs from 0 when it starts to 1 when it's over, h is how far into the reach it is */
const REACH={jab1:[1.45,1.4,.4],jab2:[1.45,1.65,.4],jab3:[1.75,1.35,.52],side:[1.6,.55,.5],low:[1.6,.35,.46],air:[1.45,1,.5],airup:[.5,3,.5],up:[.75,3,.56],slam:[.2,-.15,.66],rise:[.4,3,.5],big:[2.05,1.35,.8]};
/* the things people throw, by whose trick it is */
const THROW={
  ennis(k,g){const r=k.grp(g);k.put(r,k.G("Cylinder",.2,.2,1.05,14),k.glow("#4aa8ff"),0,0,0,[0,0,Math.PI/2]);[-.3,0,.3].forEach(x=>k.put(r,k.G("Cylinder",.21,.21,.05,14),k.glow("#ffffff"),x,0,0,[0,0,Math.PI/2]));return [r,14]},
  coral(k,g){const r=k.grp(g);k.cube(r,.8,1,.1,k.glow("#c98a4a"),0,0,0);k.cube(r,.64,.8,.12,k.glow("#ffffff"),0,-.04,0);k.cube(r,.34,.14,.16,k.glow("#d8dcec"),0,.46,0);[.18,0,-.18].forEach(y=>k.cube(r,.44,.05,.14,k.glow("#ff5a4a"),0,y,0));return [r,-15]},
  eden(k,g){const r=k.grp(g);k.put(r,k.G("Sphere",.42,16,12),"#f0813a",0,0,0);[[0,0,0],[0,Math.PI/2,0]].forEach(q=>k.put(r,k.G("Torus",.42,.028,6,22),k.glow("#2a1408"),0,0,0,q));return [r,-9]},
  auntie(k,g){const r=k.grp(g);k.put(r,k.G("Cylinder",.62,.42,.12,20),"#fffaf0",0,0,0);k.put(r,k.G("Sphere",.3,12,8),"#c9793a",-.14,.16,0);k.put(r,k.G("Sphere",.22,10,8),k.glow("#ff7a3a"),.24,.14,0);return [r,-5]},
  unc(k,g){k.cube(g,.42,.78,.16,"#f7f2e4",0,0,0);k.cube(g,.36,.04,.18,k.glow("#15130e"),0,0,0);[[-.1,.24],[.1,.14],[0,-.2]].forEach(([x,y])=>k.put(g,k.G("Sphere",.05,8,6),k.glow("#15130e"),x,y,.09));return [g,-11]},
  cap(k,g){const r=k.grp(g);k.put(r,k.G("Sphere",.3,14,10),"#ffffff",0,0,0);k.put(r,k.G("Torus",.24,.03,6,20),k.glow("#d8342a"),.08,0,0,[0,.6,0]);for(let i=0;i<3;i++)k.cube(g,1.5,.06,.06,k.see("#ffffff",.55),-1.1,-.18+i*.18,0);return [r,0]},
  queen(k,g){const r=k.grp(g);k.put(r,k.G("Cylinder",.44,.38,.26,16,1,true),"#ffcf4a",0,0,0);for(let i=0;i<6;i++){const a=i/6*TAU;k.put(r,k.G("Cone",.12,.34,4),"#ffcf4a",Math.cos(a)*.42,.26,Math.sin(a)*.42);k.put(r,k.G("Sphere",.06,8,6),k.glow("#ff6ab0"),Math.cos(a)*.42,.46,Math.sin(a)*.42)}k.put(g,k.G("Sphere",.8,14,10),k.see("#8a4ac8",.25),0,0,0);return [r,0,3]}
};
const ITEM={
  tea(k,g){k.put(g,k.G("Cylinder",.34,.27,.8,16),k.see("#c8742a",.9),0,.45,0);k.put(g,k.G("Cylinder",.36,.36,.06,16),k.glow("#ffffff"),0,.86,0);k.put(g,k.G("Torus",.17,.06,8,16),k.glow("#ffe14a"),.32,.86,0);k.cube(g,.05,.8,.05,k.glow("#ff5a6a"),-.08,1.1,0,[0,0,.2])},
  sauce(k,g){k.put(g,k.G("Cylinder",.25,.25,.7,14),k.glow("#e8301f"),0,.36,0);k.put(g,k.G("Cone",.25,.3,14),k.glow("#e8301f"),0,.85,0);k.put(g,k.G("Cylinder",.1,.1,.2,10),k.glow("#2f9a3a"),0,1.03,0);k.cube(g,.36,.3,.36,k.glow("#fff2c8"),0,.36,.06)},
  shoes(k,g){[-.24,.24].forEach((x,i)=>{k.cube(g,.36,.24,.7,k.glow("#ffffff"),x,.2,i*.1);k.cube(g,.32,.34,.34,k.glow("#4ae0ff"),x,.42,-.14+i*.1);k.cube(g,.38,.1,.74,k.glow("#ff5ad0"),x,.06,i*.1)})},
  gold(k,g){const r=k.grp(g,0,.65,0);k.put(r,k.G("Cylinder",.55,.55,.07,26),"#ffcf3a",0,0,0,[Math.PI/2,0,0]);k.put(r,k.G("Cylinder",.2,.2,.09,18),k.glow("#c8301f"),0,0,0,[Math.PI/2,0,0])}
};
const heat=p=>{const k=clamp(p/140,0,1);return k<.5?`rgb(255,255,${Math.round(255-k*2*190)})`:`rgb(255,${Math.round(255-(k-.5)*2*180)},${Math.round(65-(k-.5)*2*10)})`};
function paint(S,infos){
  const own=g=>{g.userData.own=1};
  return (v,dt)=>{
    const {thing,showKit:k,men}=v,col=p=>infos[p]?infos[p].glove||infos[p].color:"#ffffff";
    S.order.forEach(id=>{
      const p=S.players[id],q=men[id];if(!q)return;
      /* name and how shook they are */
      const pc=Math.round(p.pct),key=pc+"|"+(p.hot>0)+(p.quick>0);if(q.key!==key){q.key=key;if(!q.pc){q.pc=document.createElement("b");q.pc.className="bw-pc";q.tag.append(q.pc);q.tag.style.setProperty("--c",infos[id].own||infos[id].color);q.tag.style.setProperty("--t",infos[id].ownInk||infos[id].ink)}q.pc.textContent=pc+"%"+(p.hot>0?" \u25B2":"")+(p.quick>0?" \u00BB":"");q.pc.style.color=heat(pc);q.wide=0}
      if(p.st!=="on")return;const c=col(id);
      /* the glove */
      const a=p.at,ch=p.charge>=.2;
      if(a||ch){const g=thing(p.gl||(p.gl={}),g=>{own(g);g.userData.g=k.grp(g);k.put(g.userData.g,k.G("Sphere",1,16,12),k.glow(c),0,0,0,null,[1.12,.95,.9]);k.put(g.userData.g,k.G("Sphere",.42,12,8),k.glow("#ffffff"),.1,.5,.62);k.put(g.userData.g,k.G("Cylinder",.62,.7,.42,14),k.glow("#ffffff"),-1.05,0,0,[0,0,Math.PI/2]);g.userData.arc=k.put(g,k.G("Ring",.7,1,24,1,0,2.2),k.see(c,.55),0,0,-.1)}),u=g.userData;
        let x,y,s;if(ch){const w=clamp((p.charge-.2)/.9,0,1);x=-1.05-w*.25;y=1.5+Math.sin(S.t*46)*.04*w;s=.42+w*.5}else{const r=REACH[a.k]||REACH.jab1,h=a.h,e=a.t<h.s?-.35*(a.t/Math.max(.01,h.s)):a.t<h.s+.05?(a.t-h.s)/.05:1-Math.max(0,(a.t-h.a)/Math.max(.05,h.e-h.a))*.6;x=r[0]*e;y=1.2+(r[1]-1.2)*Math.max(0,e);s=r[2]*(a.pow>1?1+(a.pow-1)*.6:1)*(a.k==="low"?1:1)}
        g.position.set(p.x+x*p.face,p.y+y,.65);u.g.scale.set(s*p.face,s,s);u.g.rotation.z=a&&["up","airup","rise"].includes(a.k)?p.face*1.35:a&&a.k==="slam"?-p.face*1.5:0;
        const on=a&&a.t>=a.h.s&&a.t<a.h.a+.06;u.arc.visible=!!on;if(on){const w=(a.t-a.h.s)/Math.max(.05,a.h.a+.06-a.h.s);u.arc.position.set(-x*p.face,1.2-y,0);const R=Math.hypot(x,y-1.2)+s*.9;u.arc.scale.set(R*p.face,R,1);u.arc.rotation.z=(["up","airup","rise"].includes(a.k)?.6:a.k==="slam"?-2.4:a.k==="low"?-1.6:-1.1)*p.face;u.arc.material.opacity=.55*(1-w)}
        if(a&&a.k==="low"){const g2=thing(p.gl2||(p.gl2={}),g=>k.put(g,k.G("Sphere",1,14,10),k.glow(c),0,0,0));g2.position.set(p.x-x*p.face,p.y+y,.65);g2.scale.setScalar(s*.85)}}
      /* charging a shoulder, spinning, being shook, being stuck */
      if(p.rush){const g=thing(p.rg||(p.rg={}),g=>{own(g);for(let i=0;i<4;i++)k.cube(g,2.6,.09,.09,k.see(c,.7),-1.8,.35+i*.5,0)});g.position.set(p.x,p.y,.3);g.scale.x=p.face;if(p.rush.q.k==="spin")g.rotation.y=S.t*14}
      if(p.daze>0||p.slowed>0){const g=thing(p.dz||(p.dz={}),g=>[0,1,2].forEach(i=>k.put(g,k.G("Octahedron",.17,0),k.glow("#ffe27a"),0,0,0)));g.position.set(p.x,p.y+2.7,.2);g.children.forEach((s,i)=>{s.position.set(Math.cos(S.t*5+i*2.1)*.75,0,Math.sin(S.t*5+i*2.1)*.5)})}
      if(p.stick>0){const g=thing(p.gm||(p.gm={}),g=>k.put(g,k.G("Sphere",.95,16,10,0,TAU,0,Math.PI/2),k.glow("#ff8ac8"),0,0,0,null,[1,.38,.8]));g.position.set(p.x,p.y,.3)}
      if(p.float>0){const g=thing(p.fl||(p.fl={}),g=>{own(g);k.put(g,k.G("Sphere",1.65,22,16),k.see("#ff9ad8",.34),0,0,0)});g.position.set(p.x,p.y+1.2,.2)}
      /* the records somebody is holding ride over their head */
      if(p.recs>0){const g=thing(p.st0||(p.st0={}),g=>{for(let i=0;i<10;i++)k.put(g,k.G("Cylinder",.36,.36,.1,18),i%2?"#ffcf4a":"#e8a82a",0,i*.14,0)});g.position.set(p.x,p.y+2.75,-.2);g.rotation.y=S.t*2;g.children.forEach((m,i)=>{m.visible=i<p.recs})}
    });
    S.shots.forEach(s=>{const g=thing(s,g=>{own(g);if(s.k==="big"){(k&&window.GN_RUNSHOW.BIG[s.prop]||window.GN_RUNSHOW.BIG.ball)(k,g);return}g.userData.r=(THROW[s.k]||THROW.eden)(k,g)});g.position.set(s.x,s.y,.35);g.scale.x=s.vx<0?-1:1;if(g.userData.roll)g.userData.roll.rotation.z-=dt*9;const r=g.userData.r;if(r){r[0].rotation.z+=r[1]*dt;if(r[2])r[0].rotation.y+=r[2]*dt}
      const c=col(s.pid),o=thing(s.ow||(s.ow={}),g=>{own(g);k.put(g,k.G("Torus",(s.q.r||.5)*1.35,.05,6,26),k.see(c,.75),0,0,0)});o.position.set(s.x,s.y,.3)});
    S.traps.forEach(t=>{const g=thing(t,g=>{own(g);if(t.k==="gum"){k.put(g,k.G("Sphere",.95,18,8,0,TAU,0,Math.PI/2),"#ff8ac8",0,0,0,null,[1,.22,.8]);[-.4,.1,.5].forEach((x,i)=>k.put(g,k.G("Sphere",.2,10,8),"#ffb0dc",x,.16,.3-i*.2))}else{k.put(g,k.G("Cylinder",1.45,1.45,.06,26),k.see("#ff9a3a",.75),0,.04,0);[0,1,2,3].forEach(i=>k.put(g,k.G("Cone",.2,.7,7),k.glow(i%2?"#ffd23a":"#ff7a3a"),(i-1.5)*.7,.32,.3))}k.put(g,k.G("Torus",t.k==="gum"?1.05:1.5,.045,6,30),k.see(col(t.pid),.9),0,.06,0,[Math.PI/2,0,0])});g.position.set(t.x,t.y,.1);if(t.k==="plate")g.children.slice(1,5).forEach((q,i)=>{q.scale.y=.8+Math.sin(S.t*8+i*2)*.25});g.visible=t.t>1.5||Math.floor(S.t*5)%2===0});
    S.items.forEach(t=>{const g=thing(t,g=>{own(g);const o=g.userData.o=k.grp(g);o.scale.setScalar(1.15);ITEM[t.k](k,o);g.userData.r=k.put(g,k.G("Torus",.95,.06,6,30),k.see("#fff6b0",.8),0,.6,-.1)});g.position.set(t.x,t.y+.15+Math.sin(S.t*4)*.08,.2);g.userData.o.rotation.y=S.t*1.6;g.visible=t.t>3||Math.floor(S.t*5)%2===0});
    S.rings.forEach(r=>{const g=thing(r,g=>{own(g);const c=r.c?col(r.c):"#ffffff";k.put(g,k.G("Ring",.82,1,36),k.see("#ffffff",.95),0,0,0);k.put(g,k.G("Ring",.62,.8,36),k.see(c,.95),0,0,0);if(!r.big)for(let i=0;i<6;i++){const s=k.cube(g,.55,.13,.05,k.see(i%2?c:"#ffffff",.95),0,0,0);s.userData.a=i/6*TAU+.4}}),u=r.t/.32,s=r.r*(r.big?out(u):.35+.65*out(u));g.position.set(r.x,r.y,.9);g.children.forEach(m=>{const a=m.userData.a;if(a!=null){m.position.set(Math.cos(a)*s*1.15,Math.sin(a)*s*1.15,0);m.rotation.z=a;m.scale.x=.55*s*(1-u)}else m.scale.setScalar(s);m.material.opacity=.95*(1-u)})});
    /* somebody left the arena: a beam of their colour shoots back in from the edge */
    S.beams.forEach(b=>{const g=thing(b,g=>{own(g);k.cube(g,26,2.6,.3,k.see(col(b.pid),.6),13,0,0);k.cube(g,26,1,.34,k.see("#ffffff",.85),13,0,.05)}),u=b.t/.8;g.position.set(b.x,b.y,.5);g.rotation.z=Math.atan2(3-b.y,-b.x);g.scale.set(.25+out(u)*.75,1-u*.75,1);g.children.forEach((m,i)=>{m.material.opacity=(i?.85:.6)*(1-u)})});
  };
}
return {paint,heat};
})();
