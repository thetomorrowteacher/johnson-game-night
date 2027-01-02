/* Layered depth: scenery in several layers that slide past each other, so a side view feels deep.
   Painted pieces per world are in worlds/depth/<id>.webp (tools/depth-art.py packs them): cells 0 to 2 stand in the middle
   distance, 3 and 4 are low and wide, 5 is tall and thin. 3, 4 and 5 go right in front of the camera.

     GN_DEPTH.make(T)        for games/run3d.js (Run It Back and Square Up): build(S,W,id,near) per stage, tick(S,cam,dt,level) per frame
     GN_DEPTH.street(...)    for games/rush.js: the parade street, a flat canvas

   The rules, the same in both:
   - Each layer has its own distance, so it moves at its own speed and grows by its own amount when the camera leans in.
   - Nothing is laid out ahead of time. Piece number i of a layer always lands in the same place (spot), and only the pieces near
     the camera exist. One that goes out of view is used again on the other side.
   - Far layers sink into the sky's own haze. The front is dark and soft, and goes see-through when anyone or anything is behind it.
   - With reduced motion there is no front layer, and the street stands still. */
window.GN_DEPTH=(()=>{"use strict";
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mod=(a,n)=>((a%n)+n)%n,rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
/* where piece i of a layer is. l: {gap, cells, seed, vary} */
function spot(l,i,o={}){
  const n=l.cells.length,g=Math.floor(i/n),j=mod(i,n),s=l.seed||0;
  o.i=i;o.x=(i+.5+(rnd(i*1.7+s)-.5)*.5)*l.gap;o.cell=l.cells[rnd(g*3.1+s)>.5?n-1-j:j];o.k=1+(rnd(i*2.3+s+9)-.5)*(l.vary==null?.3:l.vary);o.flip=rnd(i*5.9+s+4)>.5;return o}
/* the first and last piece that can be seen between a and b */
const span=(l,a,b,wide)=>[Math.ceil((a-wide)/l.gap-.75),Math.floor((b+wide)/l.gap-.25)];
/* how wide and how high each of the six pieces is, as a share of its cell, and the painting's own haze */
function measure(img){
  const N=32,c=document.createElement("canvas");c.width=N*3;c.height=N*2;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0,N*3,N*2);const d=g.getImageData(0,0,N*3,N*2).data,out=[];
  for(let k=0;k<6;k++){let top=0,half=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(((k/3|0)*N+y)*N*3+k%3*N+x)*4+3]>60){top=Math.max(top,N-y);half=Math.max(half,Math.abs(x+.5-N/2)+.5)}out.push({h:top/N||1,w:half*2/N||1})}
  return out}
/* the colour of the air: halfway between the stage's haze and the middle of its painted sky */
function airOf(img){const c=document.createElement("canvas");c.width=8;c.height=8;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,img.height*.36,img.width,img.height*.24,0,0,8,8);const d=g.getImageData(0,0,8,8).data,s=[0,0,0];for(let i=0;i<256;i++)if(i%4<3)s[i%4]+=d[i]/64/255;return s}
const image=(src,ok)=>{const i=new Image();i.onload=()=>ok(i);i.src=src;return i};

/* ---------- for the 3D side view ---------- */
/* z: how far behind (-) or in front (+) of the crew. high: how tall a piece is. base: where its foot is, from the camera's ground line. up: how much it climbs along with the crew */
const LAYERS=[
  {id:"back",z:-36,gap:17,cells:[0,1,2],high:17,base:-8.5,up:.86,haze:.62,dim:.95,order:-2.6,seed:11,from:3},
  {id:"mid",z:-12,gap:15.5,cells:[2,0,1],high:11.5,base:-4.6,up:.7,haze:.34,dim:.74,order:-2.4,seed:37,from:4},
  {id:"low",z:5.4,gap:11,cells:[3,4],high:2.7,up:1,haze:.04,dim:.42,order:5,seed:71,front:1,from:2,vary:.24},
  {id:"post",z:6.6,gap:47,cells:[5],high:11,up:1,haze:.02,dim:.3,order:6,seed:5,front:1,from:2,vary:.1,run:1}
];
const VERT="varying vec2 vU,vC;uniform vec4 cell;void main(){vC=uv;vU=cell.xy+uv*cell.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const FRAG="varying vec2 vU,vC;uniform sampler2D map;uniform vec3 air;uniform float haze,dim,see,soft,sink;void main(){vec4 c=texture2D(map,vU,soft);float f=smoothstep(0.,.34,vC.y),a=c.a*see*mix(1.,smoothstep(0.,.2,vC.y),sink);if(a<.004)discard;gl_FragColor=vec4(mix(c.rgb*dim,air,mix(haze,mix(1.,haze,f),sink)),a);\n#include <colorspace_fragment>\n}";
function make(T){
  const root=new T.Group(),geo=new T.PlaneGeometry(1,1),ray=new T.Vector3(),air=new T.Color(),who=[];let tex=null,size=null,key=0,fight=false;
  geo.translate(0,.5,0);
  const layers=LAYERS.map(l=>Object.assign({on:new Map(),free:[]},l)),o={};let made=0;
  function piece(l){
    if(l.free.length)return l.free.pop();
    const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{map:{value:tex},cell:{value:new T.Vector4()},air:{value:air},haze:{value:l.haze},dim:{value:l.dim},see:{value:0},soft:{value:l.front?1.6:l.id==="back"?.4:0},sink:{value:l.front?0:1}},vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,toneMapped:false}));
    m.renderOrder=l.order;m.frustumCulled=false;made++;root.add(m);return m}
  const rest=(l,i,m)=>{m.visible=false;l.on.delete(i);l.free.push(m)};
  function clear(){layers.forEach(l=>l.on.forEach((m,i)=>rest(l,i,m)))}
  /* near: the plain coded layer of the stage, which the painted ones replace */
  function build(S,W,id,near){
    const mine=++key;clear();if(tex)tex.dispose();tex=size=null;fight=!!S.mode;air.set(W.sky[2]);
    image("worlds/skies/"+id+".webp",img=>{if(mine===key)air.lerp(new T.Color().setRGB(...airOf(img),T.SRGBColorSpace),.6)});
    image("worlds/depth/"+id+".webp",img=>{if(mine!==key)return;
      size=measure(img);tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;tex.needsUpdate=true;if(near)near.visible=false;
      layers.forEach(l=>l.free.forEach(m=>{m.material.uniforms.map.value=tex}))})}
  const see=(x,y,r)=>who.push(x,y,r);
  function tick(S,cam,dt,level){
    root.visible=!!tex;if(!tex)return;const c=S.cam,P=cam.position,tan=Math.tan(cam.fov*Math.PI/360);
    who.length=0;S.order.forEach(p=>{const q=S.players[p];see(q.x,q.y+1.1,1.5)});[S.bots,S.balls,S.haz,S.stars,S.steps].forEach(a=>a&&a.forEach(q=>{if(!q.got)see(q.x+(q.w||0)/2,(q.y||0)+.5,1.1+(q.w||0)/2)}));const L=S.L||{};[S.shots,L.traps,L.jets,L.bars,L.doors,...(L.doors||[]).map(q=>q.lamps)].forEach(a=>a&&a.forEach(q=>{if(Math.abs(q.x-c.x)<26)see(q.x,(q.y||0)+.9,1.3+(q.r||0)*.6)}));
    if(S.cat)see(S.cat.x,S.cat.y+.6,1);
    const boss=!!S.boss||S.A&&!fight&&c.x>S.A.a-20,calm=clamp((P.z-9.2)/3,0,1);if(S.boss&&S.boss.cx!=null)see(S.boss.cx,S.boss.cy+1.8,3.4);
    for(const l of layers){
      const far=P.z-l.z,off=level>=l.from||l.front&&(reduce||far<2.5)||l.run&&(fight||boss);
      if(off){if(l.on.size)l.on.forEach((m,i)=>rest(l,i,m));continue}
      const edge=s=>{ray.set(s,0,.5).unproject(cam).sub(P);return ray.z>-.04?P.x+s*95:P.x+clamp(ray.x*-far/ray.z,-95,95)};
      const [i0,i1]=span(l,edge(-1),edge(1),l.high*.7);l.on.forEach((m,i)=>{if(i<i0||i>i1)rest(l,i,m)});
      ray.set(0,0,-1).applyQuaternion(cam.quaternion);const straight=clamp((-ray.z-.93)/.05,0,1),floor=P.y+ray.y/Math.max(.2,-ray.z)*far-tan*far*1.03;
      for(let i=i0;i<=i1;i++){
        let m=l.on.get(i);spot(l,i,o);const s=size[o.cell],h=Math.min(l.high*o.k/s.h,l.front&&!l.run?7.5:99),u=m?m.material.uniforms:null;
        if(!m){m=piece(l);l.on.set(i,m);m.visible=true;const v=m.material.uniforms;v.map.value=tex;v.see.value=l.front?0:1;/* only the part of the cell with paint in it is drawn: empty picture costs a slow TV as much as a full one */
          const sw=Math.min(1,s.w+.06),sh=Math.min(1,s.h+.04),x=(o.cell%3+.5)/3,d=(o.flip?-1:1)*sw/3;v.cell.value.set(x-d/2,o.cell<3?.5:0,d,sh/2);m.scale.set(h*sw,h*sh,1)}
        /* the front stands on the lower edge of the picture, so nobody sees where it ends. It clears when the camera swings round */
        const y=l.front?Math.min(floor,c.y-1.2)-(l.run?.6:0):c.y*l.up+l.base-(1-o.k)*2;m.position.set(o.x,y,l.z);
        if(l.front){let want=.94*calm*straight;const hw=h*s.w*.46,top=y+h*s.h*.96;
          for(let j=0;j<who.length;j+=3){const k=far/P.z,x=P.x+(who[j]-P.x)*k,yy=P.y+(who[j+1]-P.y)*k,r=who[j+2]*k;if(Math.abs(x-o.x)<hw+r&&yy-r*.8<top){want=l.run?0:.1;break}}
          const v=(u||m.material.uniforms).see;v.value+=(want-v.value)*Math.min(1,dt*(want<v.value?11:3.5));m.visible=v.value>.01}
      }
    }
  }
  return {root,build,tick,info:()=>({made,on:Object.fromEntries(layers.map(l=>[l.id,[...l.on.values()].filter(m=>m.visible).length])),see:layers.filter(l=>l.front).flatMap(l=>[...l.on].map(([i,m])=>[l.id,i,+m.material.uniforms.see.value.toFixed(2)]))})};
}

/* ---------- the parade street in Rush! ---------- */
/* One strip, drawn flat. Lengths are shares of the strip's height. speed: how fast it slides next to the road (1). lean: how much it grows when the street picks up.
   o.who() gives [{av,color}], o.now() gives {go: 0 to 1, how well the band holds the road; sun: 0 to 1; beat: beats since the start; bpm; dark} */
const STREET=[
  {id:"far",speed:.16,gap:.84,cells:[2,0,1],high:.5,foot:.84,seed:3,lean:.01},
  {id:"near",speed:.48,gap:1.18,cells:[0,1,2],high:.7,foot:.86,seed:8,lean:.03},
  {id:"front",speed:1.75,gap:1.55,cells:[3,5,4,5],high:0,foot:1.08,seed:21,lean:.09}
],TALL=[0,0,0,.34,.32,1.12];
function street(o){
  const AV=window.GN_AV,ED=window.GN_EDITION,cv=document.createElement("canvas"),g=cv.getContext("2d"),mixC=(a,b,k)=>"rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()+")",t={};cv.className="ru-street";cv.setAttribute("aria-hidden","true");
  let sheet=null,size=null,tint=null,was="",pos=0,go=0,step=0,last=0,on=0,slow=0,skip=0,W=0,H=0;const crew=new Map();
  image("worlds/depth/rush.webp",i=>{sheet=i;size=measure(i);was="";draw()});
  /* the houses take the colour of the hour, the front stays dark. Painted again only when the light has moved a step */
  function light(n){
    const k=Math.round(n.sun*14)/14,key=[k,H,n.dark?1:0].join();if(key===was)return;was=key;const air=mixC(n.dark?[16,12,52]:[62,30,120],[255,158,112],k),night=(1-k)*(n.dark?.62:.34);
    tint=STREET.map(l=>{const c=document.createElement("canvas"),h=Math.min(448,Math.max(96,Math.ceil(H*(l.high||.8)*1.1)));c.width=h*3;c.height=h*2;const q=c.getContext("2d");q.drawImage(sheet,0,0,c.width,c.height);q.globalCompositeOperation="source-atop";
      (l.id==="far"?[["#0a0630",night*.5],[air,.6]]:l.id==="near"?[["#0a0630",night],[air,.2]]:[["#12082a",.66]]).forEach(([f,a])=>{q.globalAlpha=a;q.fillStyle=f;q.fillRect(0,0,c.width,c.height)});return c})}
  /* somebody walking: their own six-step walk, or a guest's four steps, with a line of their colour round them */
  function walker(av,color){
    const key=av+color;let w=crew.get(key);if(w)return w;const fam=!AV.isFamily||AV.isFamily(av),name=fam?"walk":"moves-r",n=fam?6:4;w={n,fam,c:null};crew.set(key,w);const src="avatars/"+av+"/"+name+".webp";
    image(ED&&ED.art?ED.art(src):src,i=>{const h=200,cw=Math.round(i.width/n*h/i.height),p=4,c=document.createElement("canvas");c.width=(cw+p*2)*n;c.height=h+p*2;const q=c.getContext("2d"),all=(x,y)=>{for(let f=0;f<n;f++)q.drawImage(i,f*i.width/n,0,i.width/n,i.height,f*(cw+p*2)+p+x,p+y,cw,h)};
      for(let a=0;a<12;a++)all(Math.cos(a*Math.PI/6)*3.2,Math.sin(a*Math.PI/6)*3.2);q.globalCompositeOperation="source-in";q.fillStyle=color||"#ffd91f";q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation="source-over";all(0,0);
      w.w=cw+p*2;w.h=h+p*2;w.k=fam?AV.size?AV.size(av,"walk",i.height)||1:1:AV.cell?AV.cell(av,"moves"):1;w.c=c;if(reduce)draw()});return w}
  function row(l,n,men){
    const z=1+l.lean*go,px=H*z,cam=pos*l.speed,half=W/2/px,im=tint[STREET.indexOf(l)],c=im.width/3,[a,b]=span(l,cam-half,cam+half,.6);
    for(let i=a;i<=b;i++){spot(l,i,t);const s=size[t.cell],h=(l.high||TALL[t.cell])*t.k/s.h*px,x=W/2+(t.x-cam)*px,y=(l.foot+(l.foot-.8)*(z-1))*H,top=y-h*s.h,hw=h*s.w/2;let see=1;
      if(l.id==="front"){for(const m of men)if(Math.abs(m.x-x)<hw+m.w*.45&&top<m.y-m.h*.16){see=.24;break}}
      g.globalAlpha=see;if(t.flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,t.cell%3*c,(t.cell/3|0)*c,c,c,-h/2,y-h,h,h);g.restore()}else g.drawImage(im,t.cell%3*c,(t.cell/3|0)*c,c,c,x-h/2,y-h,h,h)}
    g.globalAlpha=1}
  function draw(dt=0){
    const box=cv.parentNode;if(!box||!sheet)return;const r=Math.min(1.5,window.devicePixelRatio||1)*(slow>1?.66:1),w=Math.round(box.clientWidth*r),h=Math.round(box.clientHeight*r);if(!w||!h)return;if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h}W=w;H=h;
    const n=o.now();go+=((reduce?0:n.go)-go)*Math.min(1,dt*1.6);pos+=go*n.bpm/60*.36*dt;light(n);g.clearRect(0,0,W,H);
    row(STREET[0],n,[]);row(STREET[1],n,[]);
    const y0=H*.82,q=g.createLinearGradient(0,y0,0,H);q.addColorStop(0,mixC([44,26,84],[214,120,96],n.sun));q.addColorStop(1,mixC([20,12,48],[120,58,84],n.sun));g.fillStyle=q;g.fillRect(0,y0,W,H-y0);g.fillStyle=mixC([120,96,190],[255,214,160],n.sun);g.fillRect(0,y0,W,Math.max(2,H*.012));
    g.fillStyle="rgba(255,240,200,.5)";const d=.62*H,o0=mod(pos*H,d);for(let x=-o0-d;x<W+d;x+=d)g.fillRect(x,H*.945,d*.5,Math.max(2,H*.014));
    /* the crew, always in the clear */
    const on2=go>.28&&n.beat!=null,ph=on2?n.beat*3:(step+=dt*go*6);const list=o.who().slice(0,8),gap=Math.min(.42,W/H*.8/Math.max(1,list.length)),men=[];
    list.forEach((p,i)=>{const m=walker(p.av,p.color);if(!m.c)return;const hh=H*.61*(m.fam?m.k:m.k*1.1),ww=hh*m.w/m.h,x=W/2+(list.length/2-i-.5)*gap*H,still=reduce||go<.04,f=m.fam?still?0:mod(Math.floor(ph+i*3),6):still?1:1+mod(Math.floor(ph/1.5+i),2),hop=reduce?0:Math.abs(Math.sin((n.beat||0)*Math.PI))*go*H*.014,y=H*(.93+(i%2)*.025);
      g.fillStyle="rgba(8,4,30,.45)";g.beginPath();g.ellipse(x,y-H*.008,ww*.36,H*.018,0,0,7);g.fill();g.drawImage(m.c,f*m.w,0,m.w,m.h,x-ww/2,y-hh-hop+(m.fam?0:hh*.05),ww,hh);men.push({x,y,w:ww*.6,h:hh})});
    if(!reduce)row(STREET[2],n,men)}
  function frame(now){
    if(!cv.isConnected){on=0;return}requestAnimationFrame(frame);if(slow&&(skip^=1))return;const dt=Math.min(.1,(now-last)/1000||0);last=now;const t0=performance.now();draw(dt);const ms=performance.now()-t0;cost+=(ms-cost)*.05;if(cost>9&&slow<2){slow++;cost=4}}
  let cost=0;
  return {el:cv,put(box){box.append(cv);draw();if(!reduce&&!on){on=1;last=performance.now();requestAnimationFrame(frame)}},look(){if(reduce)draw()},info:()=>({pos,go,cost,slow,W,H})};
}
return {make,street,spot,span,measure,image,reduce,LAYERS,STREET};
})();
