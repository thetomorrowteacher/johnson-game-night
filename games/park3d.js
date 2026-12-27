/* Front Seat, the picture on the TV: what you see from the front seat of a ride. The worlds themselves are in park-worlds.js, the rides and rules in park-sim.js.
   three.js is handed in, so a page loads it once.
     const E=GN_PARK3D(T,canvas,over,{phone,reduce,who:[{id,name,color}]})   over is a flat canvas on top, for crosshairs, spray and speed
     E.load(R)        builds the world of a ride made by GN_PARK.make
     E.draw(S,t,dt)   one picture. S is the game from GN_PARK.game
     E.event(e)       something that happened in the game: ["pop",…], ["lamp",…]
     E.shot(w,h)      the ride photo's background, as a canvas */
window.GN_PARK3D=function(T,canvas,over,o){
"use strict";
o=o||{};const P=window.GN_PARK,{ease,mix,clamp}=P,phone=!!o.phone,V=(x,y,z)=>new T.Vector3(x||0,y||0,z||0),TAU=Math.PI*2;
const Rn=new T.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"}),L=window.GN_LOOK3D(T,Rn,{phone}),g2=over.getContext("2d");
const cam=new T.PerspectiveCamera(70,16/9,.08,700);cam.rotation.order="YXZ";
let W=1280,H=720,R=null,D=null,sc=null,body=null,scenes=[],junk=[],rnd=Math.random,clock=0,who=o.who||[];

/* ---------- building blocks ---------- */
const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,14),cyl6:new T.CylinderGeometry(.5,.5,1,6),cone:new T.ConeGeometry(.5,1,14),cone4:new T.ConeGeometry(.5,1,4),ball:new T.SphereGeometry(.5,phone?10:16,phone?7:11),rock:new T.IcosahedronGeometry(.5,1),half:new T.SphereGeometry(.5,18,9,0,TAU,0,Math.PI/2),ring:new T.TorusGeometry(.5,.04,8,40),pill:new T.CapsuleGeometry(.5,1,4,10),
  ghost:new T.LatheGeometry([[0,1.62],[.2,1.58],[.34,1.42],[.38,1.2],[.37,.9],[.42,.5],[.52,.12],[.5,0]].reverse().map(p=>new T.Vector2(...p)),18),bowl:new T.SphereGeometry(.5,16,8,0,TAU,Math.PI*.25,Math.PI*.75)};
const M=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),A=V(),B=V(),C=new T.Color();
/* one shape out of many: [shape, color (or a function of the point), glow, x, y, z, rx, ry, rz, size] */
function model(parts){const PO=[],N=[],K=[],GL=[],I=[];let base=0;const nm=new T.Matrix3();
  parts.forEach(([g,c,gl,x,y,z,rx,ry,rz,s])=>{M.compose(A.set(x||0,y||0,z||0),Q.setFromEuler(E3.set(rx||0,ry||0,rz||0)),Array.isArray(s)?B.set(...s):B.setScalar(s||1));nm.getNormalMatrix(M);const p=g.attributes.position,n=g.attributes.normal,fn=typeof c==="function";if(!fn)C.set(c);
    for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i);if(fn)C.set(c(A.x,A.y,A.z));A.applyMatrix4(M);PO.push(A.x,A.y,A.z);A.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(A.x,A.y,A.z);K.push(C.r,C.g,C.b);GL.push(gl||0)}
    if(g.index)for(let i=0;i<g.index.count;i++)I.push(base+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(base+i);base+=p.count});
  return geo(PO,N,K,GL,I)}
function geo(PO,N,K,GL,I){const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f("position",PO,3);if(N)f("normal",N,3);f("color",K,3);f("glow",GL,1);g.setIndex(I);if(!N)g.computeVertexNormals();junk.push(g);return g}
const paint=L.paint({roughness:.6}),shiny=L.paint({roughness:.22,metalness:.55}),both=L.paint({roughness:.7,side:T.DoubleSide}),spook=L.paint({roughness:.4,transparent:true,opacity:.78,depthWrite:true},{rim:1.4}),glass=L.paint({roughness:.1,transparent:true,opacity:.35,depthWrite:false});
const add=(g,m,s)=>{const q=new T.Mesh(g,m||paint);q.castShadow=q.receiveShadow=!phone;(s||sc).add(q);return q};
const put=(parts,x,y,z,ry,s,m)=>{const q=add(model(parts),m);q.position.set(x||0,y||0,z||0);q.rotation.y=ry||0;q.scale.setScalar(s||1);return q};
/* the same shape many times: [x, y, z, turn, size or [x,y,z], tint, lean x, lean z] */
const many=(g,list,m,s)=>{const q=new T.InstancedMesh(g,m||paint,Math.max(1,list.length));q.count=list.length;list.forEach((l,i)=>setAt(q,i,l));q.castShadow=q.receiveShadow=!phone;(s||sc).add(q);return q};
const setAt=(q,i,[x,y,z,ry,s,c,rx,rz])=>{M.compose(A.set(x,y,z),Q.setFromEuler(E3.set(rx||0,ry||0,rz||0,"YXZ")),Array.isArray(s)?B.set(...s):B.setScalar(s==null?1:s));E3.order="XYZ";q.setMatrixAt(i,M);if(c)q.setColorAt(i,C.set(c))};
const ground=(c,r,y,x,z,k)=>{const g=new T.CircleGeometry(r,48);junk.push(g);const m=L.ground({color:c,polygonOffset:!!k,polygonOffsetFactor:-(k||0),polygonOffsetUnits:-(k||0)*4});junk.push(m);const q=new T.Mesh(g,m);q.rotation.x=-Math.PI/2;q.position.set(x||0,y||0,z||0);q.receiveShadow=!phone;sc.add(q);return q};

/* ---------- the track ---------- */
const at=(s,x,y,z)=>{const p=P.pose(R.K,s);Q.setFromEuler(E3.set(p[3],p[4],p[5],"YXZ"));E3.order="XYZ";return V(x||0,y||0,z||0).applyQuaternion(Q).add(A.set(p[0],p[1],p[2])).clone()};
/* beside the track, flat on the ground side of it: side meters to the right, up from the height given (or from the track) */
const beside=(s,side,y)=>{const p=P.pose(R.K,s);return [p[0]+Math.cos(p[4])*side,y==null?p[1]:y,p[2]-Math.sin(p[4])*side,p[4],p[1]]};
/* pulls a cross-section [[x,y],…] along the track, in pieces so far ones can be skipped. inside: seen from within */
function sweep(prof,s0,s1,st,col,gl,m,closed){const n=prof.length,cc=typeof col==="function"?col:()=>col;for(let a=s0;a<s1;a+=120){const b=Math.min(s1,a+120),PO=[],K=[],GL=[],I=[];let k=0;
  for(let s=a;;s=Math.min(b,s+st)){prof.forEach(([x,y],j)=>{const q=at(s,x,y);PO.push(q.x,q.y,q.z);C.set(cc(s,j));K.push(C.r,C.g,C.b);GL.push(typeof gl==="function"?gl(s,j):gl||0)});if(k)for(let j=0;j<n-(closed?0:1);j++){const u=(k-1)*n+j,v=(k-1)*n+(j+1)%n;I.push(u,u+n,v,v,u+n,v+n)}k++;if(s>=b)break}
  add(geo(PO,null,K,GL,I),m||both)}}
/* how far a spot is from the track, seen from above */
const clear=(x,z,r)=>{const K=R.K;for(let i=0;i<K.n;i+=3)if((K.P[i*3]-x)**2+(K.P[i*3+2]-z)**2<r*r)return false;return true};
const bounds=(s0,s1)=>{const b=[1e9,1e9,-1e9,-1e9,1e9,-1e9],K=R.K;for(let i=Math.floor(s0||0);i<(s1||K.n)&&i<K.n;i++){const x=K.P[i*3],y=K.P[i*3+1],z=K.P[i*3+2];b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z);b[4]=Math.min(b[4],y);b[5]=Math.max(b[5],y)}return {x:(b[0]+b[2])/2,z:(b[1]+b[3])/2,r:Math.hypot(b[2]-b[0],b[3]-b[1])/2,low:b[4],top:b[5]}};
const setRange=k=>{const l=R.K.segs.filter(g=>g.set===k);return [l[0].s0,l[l.length-1].s1]};
/* spots around the track that leave it alone */
function spread(n,b,far,gap,fn){const out=[];for(let i=0,t=0;i<n&&t<n*9;t++){const a=rnd()*TAU,d=Math.sqrt(rnd())*(b.r+far),x=b.x+Math.cos(a)*d,z=b.z+Math.sin(a)*d;if(!clear(x,z,gap))continue;i++;out.push(fn(x,z,i))}return out}

/* ---------- scenes: a ride can have several, one after the other ---------- */
function scene(w){sc=new T.Scene();const l=L.world(sc,Object.assign({hemi:["#cfd8ff","#584a3a",2],fog:["#223",60,300],below:["#000","none","#000"],clouds:.5,stars:0},w));l.shadow(phone?0:1024);const q={sc,w:l,step:[]};scenes.push(q);return q}

/* ---------- sparks, fireworks, spray: one pool ---------- */
const SP=phone?260:700,sp={p:new Float32Array(SP*3),v:new Float32Array(SP*3),c:new Float32Array(SP*3),b:new Float32Array(SP*3),l:new Float32Array(SP),d:new Float32Array(SP),g:new Float32Array(SP),i:0};
const spG=new T.BufferGeometry();spG.setAttribute("position",new T.BufferAttribute(sp.p,3));spG.setAttribute("color",new T.BufferAttribute(sp.c,3));
const dot=(()=>{const c=document.createElement("canvas");c.width=c.height=32;const g=c.getContext("2d"),r=g.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,"#fff");r.addColorStop(.4,"rgba(255,255,255,.7)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,32,32);return new T.CanvasTexture(c)})();
const dots=(size,op)=>new T.PointsMaterial({size,map:dot,vertexColors:true,transparent:true,opacity:op||1,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true,fog:false});
const spM=new T.Points(spG,dots(.9));spM.frustumCulled=false;
function burst(x,y,z,col,n,pow,life,grav,up){C.set(col);for(let k=0;k<n;k++){const i=sp.i++%SP,a=Math.random()*TAU,u=Math.random()*2-1,q=Math.sqrt(1-u*u),f=pow*(.55+Math.random()*.55);sp.p.set([x,y,z],i*3);sp.v.set([Math.cos(a)*q*f,(up?Math.abs(u)*up:u)*f,Math.sin(a)*q*f],i*3);sp.b.set([C.r*2.4,C.g*2.4,C.b*2.4],i*3);sp.l[i]=sp.d[i]=life*(.6+Math.random()*.6);sp.g[i]=grav}}
function sparks(dt){for(let i=0;i<SP;i++){if(sp.l[i]<=0){sp.c[i*3]=sp.c[i*3+1]=sp.c[i*3+2]=0;continue}sp.l[i]-=dt;sp.v[i*3+1]-=sp.g[i]*dt;const k=Math.max(0,sp.l[i]/sp.d[i]);for(let j=0;j<3;j++){sp.v[i*3+j]*=1-dt*.9;sp.p[i*3+j]+=sp.v[i*3+j]*dt;sp.c[i*3+j]=sp.b[i*3+j]*k}}spG.attributes.position.needsUpdate=spG.attributes.color.needsUpdate=true}
/* little lights that hang in the air */
function motes(list,size,col,s){const g=new T.BufferGeometry(),p=new Float32Array(list.length*3),c=new Float32Array(list.length*3);list.forEach((l,i)=>{p.set(l.slice(0,3),i*3);C.set(l[3]||col);c.set([C.r*2,C.g*2,C.b*2],i*3)});g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("color",new T.BufferAttribute(c,3));junk.push(g);const m=dots(size);junk.push(m);const q=new T.Points(g,m);(s||sc).add(q);return q}

/* ---------- on the glass: crosshairs, zaps, speed, water, a cloud you fly into ---------- */
const FX={fade:0,fadeC:"#fff",speed:0,flash:0,wet:[],zaps:[],pops:[],hurt:0,shield:0};
const seatX=i=>W*(.5+(i-(who.length-1)/2)*Math.min(.12,.82/Math.max(1,who.length)));
const px=(x,y)=>[W/2+x*W/2,H/2-y*H/2];
function glassy(S,dt){
  const g=g2,w=over.width,k=w/W;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,over.height);g.scale(k,k);const cx=W/2,cy=H*.46;
  if(FX.speed>.02&&!o.reduce){g.lineCap="round";const n=Math.floor(46*FX.speed);for(let i=0;i<n;i++){const a=Math.random()*TAU,r=W*(.34+Math.random()*.3),l=W*(.04+.12*FX.speed*Math.random());g.strokeStyle="rgba(255,255,255,"+(.05+.22*FX.speed*Math.random()).toFixed(3)+")";g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.7);g.lineTo(cx+Math.cos(a)*(r+l),cy+Math.sin(a)*(r+l)*.7);g.stroke()}}
  if(R.L.job==="aim"&&!S.done){const u=H/100;
    FX.zaps=FX.zaps.filter(z=>(z.l-=dt)>0);FX.zaps.forEach(z=>{const [x,y]=px(z.x,z.y),a=z.l/.12;g.globalCompositeOperation="lighter";g.strokeStyle=z.c;g.globalAlpha=a;g.lineWidth=u*1.1*a;g.beginPath();g.moveTo(z.s,H*.86);g.lineTo(x,y);g.stroke();g.strokeStyle="#fff";g.lineWidth=u*.35*a;g.stroke();if(z.h){g.fillStyle="#fff";g.beginPath();g.arc(x,y,u*2.4*a,0,TAU);g.fill()}g.globalAlpha=1;g.globalCompositeOperation="source-over"});
    who.forEach((p,i)=>{const q=S.in[p.id];if(!q||S.away[p.id])return;p.ax=p.ax==null?q.x:mix(p.ax,q.x,Math.min(1,dt*18));p.ay=p.ay==null?q.y:mix(p.ay,q.y,Math.min(1,dt*18));const [x,y]=px(p.ax,p.ay),r=u*(who.length>12?2.4:3.4),on=q.f;g.lineWidth=u*.95;g.strokeStyle="rgba(8,4,20,.75)";g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.lineWidth=u*.5;g.strokeStyle=p.color;g.globalAlpha=on?1:.55;g.beginPath();g.arc(x,y,r,0,TAU);for(let a=0;a<4;a++){const c=Math.cos(a*TAU/4),s=Math.sin(a*TAU/4);g.moveTo(x+c*r*1.05,y+s*r*1.05);g.lineTo(x+c*r*1.6,y+s*r*1.6)}g.stroke();g.fillStyle=p.color;g.beginPath();g.arc(x,y,u*.4,0,TAU);g.fill();g.font="800 "+u*2+"px Poppins,sans-serif";g.textAlign="center";g.lineWidth=u*.6;g.strokeStyle="rgba(8,4,20,.8)";g.strokeText(p.name.slice(0,9),x,y+r+u*3);g.fillText(p.name.slice(0,9),x,y+r+u*3);g.globalAlpha=1})}
  FX.pops=FX.pops.filter(p=>(p.l-=dt)>0);FX.pops.forEach(p=>{const a=1-p.l/p.d,[x,y]=px(p.x,p.y+a*.12),u=H/100;g.globalAlpha=1-a*a;g.font="900 "+u*(p.z||4.4)+"px Poppins,sans-serif";g.textAlign="center";g.lineWidth=u;g.strokeStyle="rgba(8,4,20,.85)";g.strokeText(p.t,x,y);g.fillStyle=p.c;g.fillText(p.t,x,y);g.globalAlpha=1});
  if(FX.shield>0){FX.shield-=dt;const a=clamp(FX.shield/.9,0,1);const r=g.createRadialGradient(cx,cy,W*.2,cx,cy,W*.62);r.addColorStop(0,"rgba(90,220,255,0)");r.addColorStop(1,"rgba(90,220,255,"+(.75*a)+")");g.fillStyle=r;g.fillRect(0,0,W,H)}
  if(FX.hurt>0){FX.hurt-=dt;const a=clamp(FX.hurt/.7,0,1),r=g.createRadialGradient(cx,cy,W*.25,cx,cy,W*.65);r.addColorStop(0,"rgba(255,90,40,0)");r.addColorStop(1,"rgba(255,90,40,"+(.5*a)+")");g.fillStyle=r;g.fillRect(0,0,W,H)}
  FX.wet=FX.wet.filter(d=>(d.l-=dt)>0);FX.wet.forEach(d=>{d.y+=d.v*dt;const a=Math.min(1,d.l),r=d.r;g.globalAlpha=a*.8;const q=g.createRadialGradient(d.x-r*.3,d.y-r*.4,r*.1,d.x,d.y,r);q.addColorStop(0,"rgba(255,255,255,.95)");q.addColorStop(.35,"rgba(190,230,240,.25)");q.addColorStop(.85,"rgba(150,205,225,.35)");q.addColorStop(1,"rgba(255,255,255,.55)");g.fillStyle=q;g.beginPath();g.ellipse(d.x,d.y,r*.85,r*(1+Math.min(.6,d.v/400)),0,0,TAU);g.fill();g.globalAlpha=1});
  if(FX.fade>.004){g.globalAlpha=clamp(FX.fade,0,1);g.fillStyle=FX.fadeC;g.fillRect(0,0,W,H);g.globalAlpha=1}
  if(FX.flash>0){FX.flash-=dt*2;g.globalAlpha=clamp(FX.flash,0,1)*(o.reduce?.35:.85);g.fillStyle="#fff";g.fillRect(0,0,W,H);g.globalAlpha=1}
}
const splash=n=>{for(let i=0;i<n;i++)FX.wet.push({x:Math.random()*W,y:Math.random()*H*.8,r:H*(.008+Math.random()**3*.05),v:10+Math.random()*H*.09,l:1.2+Math.random()*2.4})};
const pop=(x,y,t,c,z)=>FX.pops.push({x,y,t,c,z,l:1,d:1});

/* ---------- the camera ---------- */
const eye=V(0,1.5,0),look={roll:0,dip:0,sh:0,kick:0,fov:0};let bobs=0;
/* a spot on the TV (-1 to 1) at a distance in front of the seat, in the world */
const unproject=(x,y,d)=>{const h=Math.tan(cam.fov*Math.PI/360)*d;return V(x*h*cam.aspect,y*h,-d).applyMatrix4(cam.matrixWorld)};
const API={T,L,G,V,model,geo,paint,shiny,both,spook,glass,add,put,many,setAt,ground,at,beside,sweep,clear,bounds,setRange,spread,scene,burst,motes,FX,splash,pop,cam,look,unproject,phone,TAU,ease,mix,clamp,reduce:!!o.reduce,rnd:()=>rnd(),get R(){return R},get scenes(){return scenes},now:()=>cur.sc,film:null,seatX};
if(window.GN_FILM3D){const F=window.GN_FILM3D(T,{phone});API.film=F}
function clean(){scenes.forEach(q=>{q.sc.traverse(m=>{if(m.isInstancedMesh)m.dispose()});q.w.drop()});scenes=[];junk.forEach(j=>j.dispose());junk=[];if(D&&D.drop)D.drop();D=null}
function load(r){clean();R=r;rnd=P.rng(r.seed*31+7);Object.assign(FX,{fade:0,speed:0,flash:0,wet:[],zaps:[],pops:[],hurt:0,shield:0});Object.assign(look,{roll:0,dip:0,sh:0,kick:0,fov:0});sp.l.fill(0);
  body=new T.Group();D=window.GN_PARK_WORLDS[r.id](API,r);if(D.car){body.add(add(model(D.car),shiny))}if(D.body)D.body(body);cur=null;size(W,H);show(0)}
let cur=null;
function show(i){if(cur===scenes[i])return;cur=scenes[i];cur.sc.add(body,spM)}
let slow=0,seen=0;
function draw(S,t,dt){
  if(!D)return;clock=t;dt=Math.min(.1,dt);const gentle=R.gentle||o.reduce?.35:1;let v=0;
  if(R.K){
    const s=S.s||0,p=P.pose(R.K,s),q=P.pose(R.K,Math.min(R.K.n-2,s+2.5+p[6]*.06));v=p[6];
    if(D.scene)show(D.scene(s,S));
    Q.setFromEuler(E3.set(p[3],p[4],p[5],"YXZ"));body.quaternion.copy(Q);body.position.set(p[0],p[1],p[2]);const off=D.off?D.off(S,t):[0,0,0];A.set(off[0],off[1],0).applyQuaternion(Q);body.position.add(A);
    const sh=(look.sh+(D.shake||.012)*Math.min(1,v/22))*gentle;look.sh*=Math.exp(-dt*3.4);bobs+=v*dt;
    A.set(Math.sin(bobs*1.9)*sh,eye.y+(D.eye||0)+look.dip+Math.sin(bobs*2.7+1)*sh,0).applyQuaternion(Q);cam.position.copy(body.position).add(A);
    /* the head looks a little way ahead of the car, and lags in the lean */
    Q.setFromEuler(E3.set(p[3],p[4],p[5],"YXZ"));B.set(0,0,0);const q2=new T.Quaternion().setFromEuler(E3.set(q[3],q[4],q[5],"YXZ"));E3.order="XYZ";Q.slerp(q2,.7);cam.quaternion.copy(Q);
    look.roll=mix(look.roll,off[2]||0,Math.min(1,dt*5));Q.setFromEuler(E3.set(Math.sin(bobs*2.3)*sh*.25-(D.nod||0),0,look.roll*gentle+Math.sin(bobs*1.3)*sh*.3));cam.quaternion.multiply(Q);
    if(off[2])body.quaternion.multiply(Q.setFromEuler(E3.set(0,0,(off[2]||0)*gentle)));
  }
  look.kick*=Math.exp(-dt*2);const f=(D.fov||70)+clamp((v-14)*.38,0,13)*gentle+look.kick*gentle;look.fov=look.fov?mix(look.fov,f,Math.min(1,dt*4)):f;cam.fov=look.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  FX.speed=D.speed?D.speed(v,S):clamp((v-19)/22,0,1);
  D.step(S,t,dt,v);cam.updateMatrixWorld();sparks(dt);cur.w.follow(cam,t);cur.w.dome.position.y=cam.position.y-(D.sink||2);
  L.render(cur.sc,cam);glassy(S,dt);
  /* a screen that can't keep up gets a simpler picture */
  if(dt>.034&&dt<.099)slow++;else slow=Math.max(0,slow-.5);if(slow>50&&L.level()<3){slow=0;L.step();if(L.level()>1){cur.w.shadow(0);scenes.forEach(q=>q.w.shadow(0))}if(L.level()===3)Rn.setPixelRatio(Math.min(1,Rn.getPixelRatio()))}
  if(o.fps&&(seen=mix(seen||60,1/Math.max(.001,dt),.05)))g2.fillStyle="#fff",g2.font="700 20px sans-serif",g2.textAlign="left",g2.fillText(Math.round(seen)+" pictures a second, step "+L.level(),20,H-20);
}
function event(e){const [k,a,b,c,d]=e;if(k==="photo"){FX.flash=1}if(k==="cue"&&a)look.kick=8;if(k==="zap"){const i=who.findIndex(p=>p.id===a);if(i>=0)FX.zaps.push({s:seatX(i),x:b,y:c,c:who[i].color,h:d,l:.12})}if(D&&D.event)D.event(k,a,b,c,d)}
function size(w,h){W=w;H=h;Rn.setPixelRatio(Math.min(phone?1.5:1.75,window.devicePixelRatio||1,1920/w*1));Rn.setSize(w,h,false);cam.aspect=w/h;const k=Math.min(1.5,window.devicePixelRatio||1);over.width=Math.round(w*k);over.height=Math.round(h*k)}
function shot(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;L.render(cur.sc,cam);const g=c.getContext("2d"),k=Math.max(w/canvas.width,h/canvas.height);g.drawImage(canvas,(w-canvas.width*k)/2,(h-canvas.height*k)/2,canvas.width*k,canvas.height*k);return c}
return {load,draw,event,size,shot,cam,who:l=>who=l,level:()=>L.level(),info:()=>Rn.info.render,drop(){clean();L.drop();[paint,shiny,both,spook,glass].forEach(m=>m.dispose());Object.values(G).forEach(q=>q.dispose());spG.dispose();Rn.dispose()}};
};
