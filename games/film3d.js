/* The film look, in pieces any of our 3D games can pick up. It knows nothing about a game, and three.js is handed in, so a page loads it once.
     const F=GN_FILM3D(T,{phone});
     F.worn(p,k)       painted metal that has seen some races: panels, vents, chips, scratches. For models with vertex colours and a "glow" number per vertex. k: {size: metres per panel, wear: 0 to 1}
     F.stone(p,k)      rock with grit and cavities. Works on one rock or on thousands
     F.asteroid(n,seed) a real asteroid shape: lumpy, ridged, with craters. n: how fine (1 far away, 6 up close)
     F.rocks(list,o)   thousands of asteroids at once: [x, y, z, size or [x,y,z], turn, tint, lean]. Call .see(camera, far, share) before each picture: fine close by, simple far off, gone in the fog
     F.air(r,c,sun)    a planet's air: a thin bright skin on the side the sun is on. Give it the planet's radius
     F.plasma(c,hot)   engine fire, for F.flame(radius) shapes one metre long (stretch them). material.uniforms.power is 0 to 1
     F.shade(sun,size) real shadows that follow the camera: .at(point, direction to the sun, how far around)
     F.NEBULA, F.GRADE shader text: clouds in space with light in them, and the last touch of colour on the finished picture */
window.GN_FILM3D=(function(){
"use strict";
const NOISE=`
float fmH(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fmN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fmH(i),fmH(i+vec3(1,0,0)),f.x),mix(fmH(i+vec3(0,1,0)),fmH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fmH(i+vec3(0,0,1)),fmH(i+vec3(1,0,1)),f.x),mix(fmH(i+vec3(0,1,1)),fmH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fmF(vec3 p){return fmN(p)*.52+fmN(p*2.03+7.)*.27+fmN(p*4.1+3.)*.14+fmN(p*8.3+5.)*.07;}
`;
/* light through a cloud, in steps along the line of sight. c is the sky behind it, back is how much of that still shows */
const NEBULA=NOISE+`
float fmD(vec3 p){return smoothstep(.46,.8,fmF(p+vec3(fmN(p*.9),fmN(p*.9+4.),fmN(p*.9+9.))*1.3));}
vec3 nebula(vec3 d,vec3 L,vec3 ca,vec3 cb,vec3 cs,float k,out float back){float T=1.;vec3 a=vec3(0.);float j=fmH(d*431.)*.12;
for(int i=0;i<FM_STEPS;i++){float t=.7+(float(i)+j)*(2.2/float(FM_STEPS));vec3 p=d*t*1.55+vec3(3.1,.4,7.7);float q=fmD(p);
if(q>.01){float s=fmD(p+L*.24)*.7+fmD(p+L*.55)*.5,l=exp(-s*2.6);vec3 cc=mix(ca,cb,smoothstep(.36,.66,fmN(p*.8+5.)));float w=q*(5./float(FM_STEPS));a+=T*w*(cc*(.22+2.*l)+cs*.3*l*l);T*=exp(-w*1.3);}if(T<.04)break;}
back=mix(1.,T,min(1.,k));return a*k;}`;
/* cool shadows, warm light, a little silver in the grain. c is the finished colour, 0 to 1, before the screen's own curve */
const GRADE=`
vec3 grade(vec3 c,vec2 v,vec3 cool,vec3 warm,float k,float t){float l=dot(c,vec3(.2126,.7152,.0722));vec3 g=c+(cool-dot(cool,vec3(.333)))*.10*k*(1.-smoothstep(0.,.45,l))*smoothstep(0.,.06,l)+(warm-dot(warm,vec3(.333)))*.13*k*smoothstep(.22,.8,l);
g=mix(g,g*g*(3.-2.*g),.32*k);float n=fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.98,78.2)))*43758.5)-.5;return max(vec3(0.),g+n*.011*k*(1.-l));}`;
const POS=`
vec4 fmQ=vec4(transformed,1.);float fmS=1.;vec3 fmO=vec3(0.);
#ifdef USE_INSTANCING
fmS=length(instanceMatrix[0].xyz);fmO=instanceMatrix[3].xyz;
#endif
`;
const BUMP=`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(fmB)*r1+dFdy(fmB)*r2);normal=normalize(abs(dt)*normal-gr);}`;
return function(T,o){
  o=o||{};const phone=!!o.phone;
  function patch(m,key,vert,decl,color,rough,metal,bump){
    m.onBeforeCompile=sh=>{
      sh.vertexShader="attribute float glow;varying float fmG;varying vec3 fmP,fmV;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nfmG=glow;"+POS+vert);
      sh.fragmentShader="varying float fmG;varying vec3 fmP,fmV;float fmB=0.,fmR=1.,fmM=0.;\n"+NOISE+decl+sh.fragmentShader
        .replace("#include <color_fragment>","#include <color_fragment>\n"+color)
        .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n"+rough)
        .replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n"+metal)
        .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+(phone?"":bump))
        .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*fmG;")};
    m.customProgramCacheKey=()=>"film"+key+phone;return m}
  function worn(p,k){k=Object.assign({size:.62,wear:1},k);const z=k.size.toFixed(3),w=k.wear.toFixed(3);
    return patch(new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.34,metalness:.5},p)),"worn"+z+w,"fmP=position*(fmS>1.?fmS:1.);fmV=normal;","",
`float fmLit=step(.05,fmG);{vec3 a=abs(fmV);vec2 q=(a.y>max(a.x,a.z)?fmP.xz:a.x>a.z?fmP.zy:fmP.xy)/${z};vec2 fw=fwidth(q);float far=clamp(1.2-max(fw.x,fw.y)*2.4,0.,1.);
q+=.31;vec2 c=floor(q),f=fract(q),z=vec2(1.);float id=fmH(vec3(c,2.)),id2=fmH(vec3(c,8.)),k=.3+.4*fmH(vec3(c,5.));
/* each square of plate is left whole or cut once or twice, so no two sides of a ship read as bricks */
if(id>.3&&id<.62||id>.86){float s=step(k,f.x);f.x=s>.5?(f.x-k)/(1.-k):f.x/k;z.x=s>.5?1.-k:k;id2=fract(id2*3.7+s*.37);}
if(id>.62&&fract(f.x*.5+id)>.2){float s=step(1.-k,f.y);f.y=s>.5?(f.y-1.+k)/k:f.y/(1.-k);z.y=s>.5?k:1.-k;id2=fract(id2*5.3+s*.41);}
float e=min(min(f.x,1.-f.x)*z.x,min(f.y,1.-f.y)*z.y);
float line=(1.-smoothstep(.018,.05+max(fw.x,fw.y),e))*far,n=fmF(fmP*2.6),vent=step(.9,id2)*step(.1,e)*far;
float chip=smoothstep(.6,.66,n+(1.-smoothstep(0.,.16,e))*.1*far)*${w},dirt=smoothstep(.35,.75,fmF(fmP*1.1+9.))*${w};
float scr=smoothstep(.83,.95,fmN(vec3(q.x*1.3,q.y*26.,2.)))*.55*far*${w};
vec3 d=diffuseColor.rgb*(.8+.34*id2);d=mix(d,d*vec3(.42,.38,.36),dirt*.62);d=mix(d,vec3(.42,.42,.45)*(.7+n*.6),clamp(chip*.85+scr*.5,0.,1.));d*=1.-line*.66;d=mix(d,d*(.16+.5*step(.5,fract(f.y*5.))),vent);
diffuseColor.rgb=mix(d,diffuseColor.rgb,fmLit);fmR=mix(.72+dirt*1.3+line*.6-chip*.25,1.,fmLit);fmM=mix(clamp(chip+scr,0.,1.)*.45-dirt*.25,0.,fmLit);fmB=(-line*.03+id2*.006*far-chip*.008-vent*step(.5,fract(f.y*5.))*.02)*${z}*(1.-fmLit);}`,
      "roughnessFactor=clamp(roughnessFactor*fmR,.08,1.);","metalnessFactor=clamp(metalnessFactor+fmM,0.,1.);",BUMP)}
  function stone(p,k){k=Object.assign({grit:1},k);const g=k.grit.toFixed(3);
    return patch(new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.92,metalness:0},p)),"stone"+g,"fmP=position*max(1.,fmS*.32)+fract(fmO*.37)*9.;fmV=normal;","",
`{float a=fmF(fmP*2.1),b=${phone?"a":"fmF(fmP*7.3+2.)"},far=clamp(1.4-length(fwidth(fmP))*5.,0.,1.);diffuseColor.rgb*=mix(1.,(.5+a*.95)*(.72+b*.55),${g});fmB=(a*.10+b*.045*far)*${g};}`,"","",
      `fmB*=length(vViewPosition)<160.?1.:.4;`+BUMP)}
  /* ---------- rocks ---------- */
  const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},sm=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
  const n3=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=sm(x-a),v=sm(y-b),w=sm(z-c),h=(i,j,k)=>rnd((a+i)*1.31+(b+j)*57.17+(c+k)*13.7);return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)};
  function asteroid(n,seed){
    seed=seed||0;const g=new T.IcosahedronGeometry(1,n),p=g.attributes.position,at={},P=[],C=[],I=[],pits=[...Array(9)].map((_,i)=>{const a=rnd(seed+i*3.1)*6.283,y=rnd(seed+i*5.7)*2-1,r=Math.sqrt(1-y*y);return [Math.cos(a)*r,y,Math.sin(a)*r,.2+rnd(seed+i*7.9)**2*.42]});
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round(x*1e4)+","+Math.round(y*1e4)+","+Math.round(z*1e4);if(at[k]==null){at[k]=P.length/3;const s=seed*3.7;
        let r=.74+n3(x*1.2+s,y*1.2,z*1.2)*.52+(1-Math.abs(n3(x*2.6+s,y*2.6+4,z*2.6)*2-1))*.17+(n3(x*6+s,y*6,z*6+2)-.5)*.13,c=.5+r*.42;
        pits.forEach(([a,b,d,w])=>{const q=Math.acos(Math.max(-1,Math.min(1,x*a+y*b+z*d)))/w;if(q<1.35){const h=q<1?(q*q-1)*.36*w+.06*w:.06*w*(1.35-q)/.35;r+=h;c+=h*1.6}});P.push(x*r*1.12,y*r*.86,z*r);C.push(c,c*.985,c*.965)}I.push(at[k])}
    g.dispose();const q=new T.BufferGeometry();q.setAttribute("position",new T.Float32BufferAttribute(P,3));q.setAttribute("color",new T.Float32BufferAttribute(C,3));q.setAttribute("glow",new T.Float32BufferAttribute(new Float32Array(P.length/3),1));q.setIndex(I);q.computeVertexNormals();return q}
  let shapes=null;const SHAPE=()=>shapes||(shapes=[0,1,2].map(i=>[phone?2:5,phone?1:3,phone?0:1].map(n=>asteroid(n,i*17+3))));
  /* rocks in squares of space. Each square holds one list of places and three finenesses to draw it in */
  function rocks(list,k){
    k=Object.assign({cell:64,material:null,near:16,mid:62},k);const G=new T.Group(),m=k.material||stone(),by={},M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Color(),cells=[];
    list.forEach(l=>{const q=Math.floor(l[0]/k.cell)+","+Math.floor(l[1]/k.cell)+","+Math.floor(l[2]/k.cell);(by[q]=by[q]||[]).push(l)});
    const big=l=>Array.isArray(l[3])?l[3][0]:l[3];Object.values(by).forEach((l,j)=>{l.sort((a,b)=>big(b)-big(a));/* biggest first: a slow screen drops the smallest */const s=SHAPE()[j%3],q=s.map(g=>new T.InstancedMesh(g,m,l.length)),f=q[0];l.forEach(([x,y,z,sz,ry,c,rx],i)=>{M.compose(A.set(x,y,z),Q.setFromEuler(E.set(rx||0,ry||0,0)),Array.isArray(sz)?B.set(...sz):B.setScalar(sz));f.setMatrixAt(i,M);f.setColorAt(i,C.set(c||"#fff"))});f.computeBoundingSphere();
      q.forEach((o,i)=>{if(o!==f){o.instanceMatrix=f.instanceMatrix;o.instanceColor=f.instanceColor;o.boundingSphere=f.boundingSphere}o.frustumCulled=true;o.castShadow=o.receiveShadow=!phone&&i<2;o.userData.keep=1;G.add(o)});cells.push({q,n:l.length,c:f.boundingSphere.center,r:f.boundingSphere.radius})});
    G.see=(cam,far,share)=>cells.forEach(c=>{const d=Math.max(0,cam.position.distanceTo(c.c)-c.r*.6),s=share==null?1:share,l=d<k.near*s?0:d<k.mid*(.5+s/2)?1:2,n=Math.ceil(c.n*s*(l>1?.6:1));c.q.forEach((o,i)=>{o.visible=i===l&&d<far*(.6+.4*Math.min(1,s*1.5));o.count=n})});
    G.total=list.length;return G}
  /* ---------- air, fire ---------- */
  const TONE="\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}";
  function air(r,c,sun){const m=(side,f)=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c)},s:{value:sun.clone().normalize()}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side,vertexShader:"varying vec3 n,e;void main(){vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}",fragmentShader:"varying vec3 n,e;uniform vec3 c,s;void main(){vec3 N=normalize(n),E=normalize(e);float l=smoothstep(-.35,.75,dot(N,s));"+f+TONE}),g=new T.Group();
    g.add(new T.Mesh(new T.SphereGeometry(r*1.012,64,40),m(T.FrontSide,"float k=pow(1.-max(0.,dot(N,E)),3.2);gl_FragColor=vec4(c*k*(.06+2.1*l),1.);")),new T.Mesh(new T.SphereGeometry(r*1.13,64,40),m(T.BackSide,"float k=pow(max(0.,-dot(N,E))*2.05,3.);gl_FragColor=vec4(c*min(1.6,k)*(.03+.62*l),1.);")));return g}
  const time={value:0};
  function plasma(c,hot){return new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c)},h:{value:new T.Color(hot||"#fff")},t:time,power:{value:.5},seed:{value:Math.random()*9}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:"varying vec2 q;varying vec3 n,e,p;uniform float t,seed;void main(){q=uv;p=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}",
    fragmentShader:NOISE+"varying vec2 q;varying vec3 n,e,p;uniform vec3 c,h;uniform float t,power,seed;void main(){float a=q.y,f=abs(dot(normalize(n),normalize(e)));float s=fmN(vec3(p.x*9.+seed,p.z*9.,a*5.-t*17.))*.65+fmN(vec3(p.x*22.,p.z*22.+seed,a*11.-t*31.))*.35;float core=pow(f,2.6)*(1.-a*.55),d=pow(.5+.5*cos(a*(30.-power*9.)),7.)*smoothstep(.62,.05,a)*f;float body=pow(f,1.15)*pow(1.-a,1.5)*smoothstep(.12+a*.62,.75,s+.24*(1.-a));vec3 o=c*body*(2.1+power*1.1)+mix(c,h,.15+.4*power)*(core*pow(1.-a,4.)*.8+d*(.35+power*.7))+c*pow(f,1.5)*pow(1.-a,4.)*.4;gl_FragColor=vec4(o*"+(phone?".5":"1.")+",1.);"+TONE})}
  /* one metre long, wide at the nozzle, lying along +z once the ship turns it */
  function flame(r){const p=[];for(let i=0;i<=10;i++){const a=i/10;p.push(new T.Vector2(r*(a<.12?.86+a*2:1.1-(a-.12)*1.02),a-.5))}return new T.LatheGeometry(p,18)}
  /* ---------- shadows ---------- */
  function shade(sun,size){const s=sun.shadow,R=new T.Matrix4(),I=new T.Matrix4(),A=new T.Vector3(),O=new T.Vector3(),U=new T.Vector3(0,1,0);sun.castShadow=true;s.mapSize.set(size,size);s.bias=-.0006;s.normalBias=.06;s.radius=2;
    return {at(p,dir,far){const c=s.camera;if(c.right!==far){c.left=c.bottom=-far;c.right=c.top=far;c.near=1;c.far=420;c.updateProjectionMatrix()}
      /* move in whole dots of the shadow picture, so edges don't crawl */
      A.copy(dir).normalize();R.lookAt(A,O.set(0,0,0),U);I.copy(R).invert();const d=far*2/size,q=p.clone().applyMatrix4(I);q.x=Math.round(q.x/d)*d;q.y=Math.round(q.y/d)*d;q.applyMatrix4(R);sun.target.position.copy(q);sun.position.copy(q).addScaledVector(A,200);sun.target.updateMatrixWorld();sun.updateMatrixWorld()}}}
  return {worn,stone,asteroid,rocks,air,plasma,flame,shade,time,NOISE,NEBULA,GRADE,dispose(){if(shapes)shapes.flat().forEach(g=>g.dispose());shapes=null}};
};
})();
