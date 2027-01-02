/* The look of our 3D worlds: painted surfaces with real light on them, a sky with clouds, haze in the low places, and a glow around whatever shines.
   It knows nothing about any one game. three.js is handed in, so a page loads it once.
     const L=GN_LOOK3D(T,renderer,{phone});
     L.paint(...)      a material for models with vertex colours and a "glow" number per vertex
     L.world(scene,o)  gives a scene its sky, sun, shadows, haze and reflections. Call w.follow(camera,time) before drawing it
     L.begin(w,h) … L.view(x,y,w,h) … L.end()   everything drawn in between is drawn bright and then finished: glow, colour, soft corners
     L.quality(q)      {ms, bloom, post}: how much a screen can carry. L.step() goes down one step, L.level() says where it is. With film on, ?fps=1 on the address shows it
   A game with flat, drawn people only needs two lines: const L=GN_LOOK3D(T,renderer,{flat:true}), and L.render(scene,cam[,{x,y,w,h}]) where it said renderer.render(scene,cam).
   film:F (the pieces from film3d.js) adds the film finish: L.film({cool, warm, k, shaft, sun:[across, up]}) for cool shadows, warm light, a little grain, and light that streams away from the sun.
   flat leaves every colour below 0.8 as it was drawn (a film finish shades it a little). Only what is brighter than 1 glows (material.color.multiplyScalar(2)). Not for see-through canvases. */
window.GN_LOOK3D=(function(){
"use strict";
const NOISE=`
float gnH(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gnN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gnH(i),gnH(i+vec3(1,0,0)),f.x),mix(gnH(i+vec3(0,1,0)),gnH(i+vec3(1,1,0)),f.x),f.y),mix(mix(gnH(i+vec3(0,0,1)),gnH(i+vec3(1,0,1)),f.x),mix(gnH(i+vec3(0,1,1)),gnH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gnF(vec3 p){return gnN(p)*.55+gnN(p*2.03+7.)*.29+gnN(p*4.1+3.)*.16;}`;
/* haze: thicker far away and thicker low down, warmer when you look toward the sun */
const HAZE=`
#ifdef USE_FOG
  {vec3 gv=normalize(gnW-cameraPosition);float gd=vFogDepth,gf=smoothstep(fogNear,fogFar,gd);
   float gl=(1.-exp(min(0.,gnW.y+1.6)*.17))*smoothstep(5.,34.,gd)*.86;
   vec3 gc=mix(fogColor,uSun,pow(max(dot(gv,uDir),0.),7.)*.5);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,gc,max(gf,gl));}
#endif`;
return function(T,R,o){
  o=o||{};const phone=!!o.phone,flat=!!o.flat,film=!!(o.film&&o.film.GRADE&&!phone),V3=(x,y,z)=>new T.Vector3(x||0,y||0,z||0);
  const U={uSun:{value:new T.Color("#fff")},uDir:{value:V3(0,1,0)},uRim:{value:new T.Color("#fff")},uTime:{value:0}};
  if(!flat)R.toneMapping=T.NeutralToneMapping;if(!flat)R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  /* ---------- surfaces ---------- */
  function patch(m,k){
    k=Object.assign({grain:1,bump:1,rim:.4,glow:false},k);const key=JSON.stringify(k);
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader=(k.glow?"attribute float glow;varying float gnG;\n":"")+"varying vec3 gnW,gnO;\n"+sh.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
        vec4 gnP=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          gnP=instanceMatrix*gnP;
        #endif
        gnW=(modelMatrix*gnP).xyz;gnO=position;${k.world?"gnO=gnW;":""}${k.glow?"gnG=glow;":""}`);
      sh.fragmentShader=(k.glow?"varying float gnG;\n":"")+"varying vec3 gnW,gnO;uniform vec3 uSun,uDir,uRim;float gnH0=0.;\n"+NOISE+"\n"+sh.fragmentShader
        .replace("#include <color_fragment>",`#include <color_fragment>
          gnH0=gnF(gnO*${(k.scale||2.1).toFixed(2)});float gnBig=gnN(gnO*.55+4.);
          diffuseColor.rgb*=1.+${k.grain.toFixed(2)}*((gnH0-.5)*.34+(gnBig-.5)*.22);`)
        .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
          roughnessFactor=clamp(roughnessFactor*(.78+gnH0*.44),.06,1.);`)
        .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
          ${phone?"":`{float gnFade=${(k.bump*.05).toFixed(4)}*smoothstep(38.,6.,length(vViewPosition));
          if(gnFade>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);
          vec3 gr=sign(dt)*(dFdx(gnH0)*r1+dFdy(gnH0)*r2);normal=normalize(abs(dt)*normal-gnFade*gr);}}`}`)
        .replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
          ${k.glow?"totalEmissiveRadiance+=vColor.rgb*(gnG*.55+max(0.,gnG-.4)*2.1);":""}`)
        .replace("#include <opaque_fragment>",`outgoingLight+=uRim*diffuseColor.rgb*pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.)*${k.rim.toFixed(2)};
          #include <opaque_fragment>`)
        .replace("#include <fog_fragment>","")
        .replace("#include <tonemapping_fragment>",HAZE+"\n#include <tonemapping_fragment>")};
    m.customProgramCacheKey=()=>"gnlook"+key+phone;return m}
  const paint=(p,k)=>patch(new T.MeshStandardMaterial(Object.assign({roughness:.62,metalness:0,vertexColors:true},p)),Object.assign({glow:true},k));
  const ground=(p,k)=>patch(new T.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0},p)),Object.assign({world:true,rim:.12,scale:1.3},k));
  /* a painted canvas becomes a bumpy surface: light paint stands up, dark paint sinks in */
  function bumps(c,n,pw){const s=document.createElement("canvas");s.width=s.height=n;const g=s.getContext("2d",{willReadFrequently:true});g.drawImage(c,0,0,n,n);const im=g.getImageData(0,0,n,n),d=im.data,h=new Float32Array(n*n);for(let i=0;i<h.length;i++)h[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,l=h[y*n+(x+n-1)%n],r=h[y*n+(x+1)%n],u=h[((y+n-1)%n)*n+x],b=h[((y+1)%n)*n+x],dx=(l-r)*pw,dy=(b-u)*pw,q=1/Math.hypot(dx,dy,1);d[i*4]=(dx*q*.5+.5)*255;d[i*4+1]=(dy*q*.5+.5)*255;d[i*4+2]=(q*.5+.5)*255;d[i*4+3]=255}
    g.putImageData(im,0,0);const t=new T.CanvasTexture(s);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=phone?2:8;return t}

  /* ---------- a world: sky, sun, shadow, haze, and what shiny things reflect ---------- */
  const skyFrag=`varying vec3 vD;uniform vec3 cA,cB,cC,cF,cSun,cOrb,cTwo;uniform vec3 dOrb,dTwo;uniform vec4 uK;uniform float rOrb,rTwo,uTime;
#include <clipping_planes_pars_fragment>
`+NOISE+`
  vec3 disc(vec3 col,vec3 d,vec3 o,float r,vec3 c,float night){float a=acos(clamp(dot(d,o),-1.,1.));float g=exp(-max(0.,a-r)*${"9."});col+=c*g*mix(.5,.26,night);
    float m=smoothstep(r,r*.965,a);if(m>0.){vec3 s=(d-o)/r;float cr=gnF(s*2.6+o*5.);float lit=mix(1.9,(.55+cr*.75)*(.72+.5*dot(s,normalize(vec3(-.5,.7,0.)))),night);col=mix(col,c*lit,m);}return col;}
  void main(){
#include <clipping_planes_fragment>
    vec3 d=normalize(vD);float y=d.y;vec3 col=y>.42?mix(cB,cA,clamp((y-.42)/.5,0.,1.)):y>.1?mix(cC,cB,(y-.1)/.32):mix(mix(cF,cSun,pow(max(dot(d,dOrb),0.),7.)*.5),cC,smoothstep(0.,.1,y));
    float night=uK.x;
    if(uK.y>0.){vec3 q=floor(d*190.);float s=gnH(q);vec3 f=fract(d*190.)-.5;float tw=.6+.4*sin(uTime*2.+s*400.);col+=vec3(.9,.95,1.)*smoothstep(1.-uK.y,1.,s)*smoothstep(.42,.0,length(f))*3.*tw*smoothstep(.02,.3,y);
      float n=gnF(d*3.2+2.)*gnF(d*6.+9.);col+=mix(cC,cB,.4)*n*.55*smoothstep(0.,.4,y);}
    if(rOrb>0.)col=disc(col,d,dOrb,rOrb,cOrb,night);if(rTwo>0.)col=disc(col,d,dTwo,rTwo,cTwo,night);
    if(uK.z>0.&&y>.015){vec2 p=d.xz/(y+.16);float t=uTime*.012;float n=gnF(vec3(p*1.15+t,1.+t))*.72+gnF(vec3(p*3.1-t*1.6,4.))*.28;float c=smoothstep(.62-uK.z*.22,.8-uK.z*.1,n)*smoothstep(.015,.2,y);
      float top=gnF(vec3(p*1.15+t+vec2(.13,.1),1.+t));vec3 lit=mix(mix(cB,cF,.35)*.86,mix(vec3(1.),cSun,.45)*mix(1.12,.42,night),clamp(.55+(n-top)*3.2,0.,1.));col=mix(col,mix(lit,cC,.18),c*.85);}
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
  const lowFrag=`varying vec3 gnW;uniform vec3 cA,cB,cF,cSun,cSky,dSun;uniform float uTime,uNear,uFar,uKind;
#include <clipping_planes_pars_fragment>
`+NOISE+`
  void main(){
#include <clipping_planes_fragment>
    vec2 p=gnW.xz;float d=length(gnW-cameraPosition);vec3 v=normalize(gnW-cameraPosition),col;
    if(uKind<.5){float n=gnF(vec3(p*.055+uTime*.018,uTime*.03)),m=gnF(vec3(p*.13-uTime*.03,3.));float k=smoothstep(.28,.72,n*.65+m*.35);col=mix(cA,cB,k);col*=.82+.36*smoothstep(-.12,.12,n-gnF(vec3(p*.055+uTime*.018+.12,uTime*.03)));}
    else if(uKind<1.5){vec2 g=abs(fract(p/8.)-.5)*8.;float w=.05+d*.0016;float l=smoothstep(w+.05,w,min(g.x,g.y)),h=exp(-min(g.x,g.y)*1.6);float pulse=.7+.5*pow(.5+.5*sin(p.y*.05+uTime*1.4),6.);col=cA*(.7+.4*gnN(vec3(p*.4,1.)))+cB*(l*1.7*pulse+h*.24);}
    else if(uKind<2.5){float n=gnF(vec3(p*.05,2.)),q=sin(p.y*.28+n*9.+p.x*.05);float e=gnF(vec3(p*.05+.1,2.));col=mix(cA,cB,smoothstep(-.6,1.,q)*.6+n*.4);col*=.8+.4*smoothstep(-.1,.1,n-e);}
    else{vec3 a=vec3(p*.22+uTime*.18,uTime*.25),b=vec3(p*.55-uTime*.22,uTime*.3);float e=.35;vec3 n=normalize(vec3((gnF(a)-gnF(a+vec3(e,0,0)))+(gnF(b)-gnF(b+vec3(e,0,0)))*.6,.85,(gnF(a)-gnF(a+vec3(0,e,0)))+(gnF(b)-gnF(b+vec3(0,e,0)))*.6));
      float f=.06+.94*pow(1.-max(dot(-v,n),0.),4.);col=mix(mix(cA,cB,gnF(a*.6)*.75),cSky,f*.75);vec3 r=reflect(v,n);col+=cSun*pow(max(dot(r,dSun),0.),90.)*3.;col+=vec3(1.)*smoothstep(.74,.82,gnF(b*1.4))*.22;}
    vec3 gc=mix(cF,cSun,pow(max(dot(v,dSun),0.),7.)*.5);col=mix(col,gc,smoothstep(uNear*.8,uFar,d));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
  const lin=c=>({value:new T.Color(c)}),KIND={mist:0,cloud:0,grid:1,dust:2,dune:2,water:3};let pm=null;
  function world(sc,w){
    const sun=new T.DirectionalLight(w.sun[0],w.sun[1]*1.55),dir=V3(...w.sun[2]).normalize(),night=w.stars>0&&!w.day,hot=w.orb?V3(...w.orb[2]).normalize():dir.clone(),tw=w.orb&&w.orb[3]?V3(w.orb[2][0]+.32,w.orb[2][1]-.04,w.orb[2][2]).normalize():V3(0,1,0);
    sc.fog=new T.Fog(w.fog[0],w.fog[1],w.fog[2]);const hemi=new T.HemisphereLight(w.hemi[0],w.hemi[1],w.hemi[2]*.42);sc.add(hemi,sun,sun.target);
    const su={cA:lin(w.sky[0]),cB:lin(w.sky[1]),cC:lin(w.sky[2]),cF:lin(w.fog[0]),cSun:lin(w.sun[0]),cOrb:lin(w.orb?w.orb[0]:"#fff"),cTwo:lin(w.orb&&w.orb[3]||"#fff"),dOrb:{value:hot},dTwo:{value:tw},rOrb:{value:w.orb?w.orb[1]*2/270:0},rTwo:{value:w.orb&&w.orb[3]?w.orb[1]/270:0},uK:{value:new T.Vector4(night?1:0,w.stars?Math.min(.02,w.stars/20000):0,w.clouds==null?.5:w.clouds,0)},uTime:U.uTime};
    const sm=new T.ShaderMaterial({uniforms:su,vertexShader:"varying vec3 vD;\n#include <clipping_planes_pars_vertex>\nvoid main(){vD=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}",fragmentShader:skyFrag,clipping:true,side:T.BackSide,depthWrite:false,fog:false});
    const dome=new T.Mesh(new T.SphereGeometry(300,32,20),sm);dome.renderOrder=-9;dome.frustumCulled=false;sc.add(dome);
    /* reflections: the sky itself, photographed once */
    pm=pm||new T.PMREMGenerator(R);const es=new T.Scene();es.add(new T.Mesh(dome.geometry,sm));const fl=new T.Mesh(new T.CircleGeometry(280,24),new T.MeshBasicMaterial({color:w.hemi[1]}));fl.rotation.x=-Math.PI/2;fl.position.y=-20;es.add(fl);const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;const env=pm.fromScene(es,.02,.1,400);R.toneMapping=tm;fl.geometry.dispose();fl.material.dispose();sc.environment=env.texture;sc.environmentIntensity=night?1.1:.55;
    let low=null;if(KIND[w.below[1]]!=null){low=new T.Mesh(new T.PlaneGeometry(600,600),new T.ShaderMaterial({uniforms:{cA:lin(w.below[0]),cB:lin(w.below[2]),cF:lin(w.fog[0]),cSun:lin(w.sun[0]),cSky:lin(w.sky[1]),dSun:{value:w.orb?hot:dir},uTime:U.uTime,uNear:{value:w.fog[1]},uFar:{value:w.fog[2]},uKind:{value:KIND[w.below[1]]}},clipping:true,vertexShader:"varying vec3 gnW;\n#include <clipping_planes_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);gnW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}",fragmentShader:lowFrag}));low.rotation.x=-Math.PI/2;low.position.y=w.lowY||-9;sc.add(low)}
    const S=sun.shadow,span=phone?13:20;S.camera.left=S.camera.bottom=-span;S.camera.right=S.camera.top=span;S.camera.near=1;S.camera.far=110;S.bias=-.0004;S.normalBias=.05;S.radius=phone?2:3;
    const X=V3(),Y=V3(),f=V3(),rim=new T.Color(w.sun[0]).lerp(new T.Color(w.sky[1]),.35);
    return {sun,dome,low,env,shadow(n){sun.castShadow=n>0;if(n>0&&S.mapSize.x!==n){S.mapSize.set(n,n);if(S.map){S.map.dispose();S.map=null}}},
      follow(cam,t){U.uTime.value=t;U.uSun.value.set(w.sun[0]);U.uRim.value.copy(rim);U.uDir.value.copy(w.orb?hot:dir);const c=cam.position;dome.position.set(c.x,0,c.z);if(low){low.position.x=c.x;low.position.z=c.z}
        /* the shadow box walks with the camera in whole steps, so edges don't crawl */
        cam.getWorldDirection(f);f.y=0;f.normalize();const px=c.x+f.x*span*.72,pz=c.z+f.z*span*.72,q=span*2/(S.mapSize.x||1024);X.set(0,1,0).cross(dir).normalize();Y.crossVectors(dir,X);const u=Math.round((px*X.x+pz*X.z)/q)*q,v=Math.round((px*Y.x+pz*Y.z)/q)*q,k=px*dir.x+pz*dir.z;
        sun.target.position.set(X.x*u+Y.x*v+dir.x*k,X.y*u+Y.y*v+dir.y*k,X.z*u+Y.z*v+dir.z*k);sun.position.copy(sun.target.position).addScaledVector(dir,60);sun.target.updateMatrixWorld()},
      drop(){env.dispose();if(S.map){S.map.dispose();S.map=null}}}}

  /* ---------- finishing: glow, colour, soft corners ---------- */
  const hdr=!!(R.extensions.has("EXT_color_buffer_float")||R.extensions.has("EXT_color_buffer_half_float")),fs=new T.Mesh(new T.PlaneGeometry(2,2)),fc=new T.OrthographicCamera(-1,1,1,-1,0,1),fsS=new T.Scene();fs.frustumCulled=false;fsS.add(fs);
  const quad=(frag,u,add)=>new T.ShaderMaterial({uniforms:u,vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"varying vec2 vU;"+frag,depthTest:false,depthWrite:false,toneMapped:false,...(add?{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation}:{})});
  const t0=()=>({value:null}),px=()=>({value:new T.Vector2()}),
    dn=quad(`uniform sampler2D t;uniform vec2 px;uniform float uFirst;vec3 s(vec2 o){vec3 c=min(texture2D(t,vU+o*px).rgb,vec3(24.));if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.1,2.3,l);c/=1.+l*.25;}return c;}
      void main(){gl_FragColor=vec4(s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.1875,1.);}`,{t:t0(),px:px(),uFirst:{value:0}}),
    upM=quad(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vU).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 e=vec2(cos(a),sin(a));c+=texture2D(t,vU+e*px).rgb*2.+texture2D(t,vU+vec2(e.x-e.y,e.x+e.y)*px).rgb;}gl_FragColor=vec4(c/16.*k,1.);}`,{t:t0(),px:px(),k:{value:1}},true),
    fin=quad(`uniform sampler2D t,b;uniform float uB,uVig,uFlat;${film?"uniform vec3 cool,warm;uniform float uK,uT,uShaft;uniform vec2 uAt;"+o.film.GRADE:""}
      vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,n=1.-d*d/(p+d-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
      void main(){vec3 c=texture2D(t,vU).rgb;if(uB>0.)c+=texture2D(b,vU).rgb*uB;${film?`if(uShaft>0.&&uB>0.){vec2 p=vU,e=(uAt-vU)*.075;p+=e*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);vec3 a=vec3(0.);float w=1.;for(int i=0;i<11;i++){a+=texture2D(b,p).rgb*w;w*=.9;p+=e;}c+=min(a*.085,vec3(1.2))*uShaft;}`:""}if(uFlat>.5){float p=max(c.r,max(c.g,c.b));if(p>.8){float n=1.-.04/(p-.6);c*=n/p;c=mix(vec3(n),c,1./(.12*(p-n)+1.));}}else{c=neutral(c*1.04);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);}vec2 q=vU-.5;c*=1.-uVig*smoothstep(.32,.95,dot(q,q)*2.1);
      c=clamp(c,0.,1.);${film?"if(uK>0.)c=clamp(grade(c,vU,cool,warm,uK,uT),0.,1.);":""}c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{t:t0(),b:t0(),uB:{value:.5},uVig:{value:o.vignette==null?flat?.2:.34:o.vignette},uFlat:{value:flat?1:0},cool:{value:new T.Color("#3a6cff")},warm:{value:new T.Color("#ffb060")},uK:{value:0},uT:{value:0},uShaft:{value:0},uAt:{value:new T.Vector2(.5,.8)}});
  let main=null,mips=[],q={ms:4,shadow:2048,bloom:true,post:true},on=false,W=0,H=0;
  const free=()=>{if(main)main.dispose();mips.forEach(m=>m.dispose());main=null;mips=[]};
  function begin(w,h){count();on=hdr&&q.post;if(!on){R.setRenderTarget(null);return}
    if(!main||w!==W||h!==H||main.samples!==q.ms||!!mips.length!==q.bloom){free();W=w;H=h;main=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:q.ms,resolveDepthBuffer:false});main.scissorTest=true;if(q.bloom)for(let i=0,a=w,b=h;i<(phone?4:5);i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);mips.push(new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false}))}}}
  function view(x,y,w,h){if(on){main.viewport.set(x,y,w,h);main.scissor.set(x,y,w,h);R.setRenderTarget(main)}else{R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.setScissorTest(true)}}
  function run(m,to){fs.material=m;R.setRenderTarget(to);R.render(fsS,fc)}
  function end(){if(!on)return;const cp=R.clippingPlanes;R.clippingPlanes=[];
    if(mips.length){mips.forEach((m,i)=>{const s=i?mips[i-1]:main;dn.uniforms.t.value=s.texture;dn.uniforms.px.value.set(1/s.width,1/s.height);dn.uniforms.uFirst.value=i?0:1;run(dn,m)});for(let i=mips.length-1;i>0;i--){const s=mips[i];upM.uniforms.t.value=s.texture;upM.uniforms.px.value.set(1/s.width,1/s.height);upM.uniforms.k.value=.85;run(upM,mips[i-1])}}
    fin.uniforms.t.value=main.texture;fin.uniforms.b.value=mips.length?mips[0].texture:null;fin.uniforms.uB.value=mips.length?.42:0;const pr=R.getPixelRatio();R.setRenderTarget(null);R.setViewport(0,0,W/pr,H/pr);R.setScissorTest(false);const ac=R.autoClear;R.autoClear=false;run(fin,null);R.autoClear=ac;R.clippingPlanes=cp}
  /* ?fps=1 on the address: how many pictures a second this screen draws, and the step it is on */
  let seen=0,from=0,meter=null;
  function count(){if(!film||!/[?&]fps=1/.test(location.search))return;const n=performance.now();seen++;if(!from)from=n;if(n-from<1000)return;const at=R.domElement.parentNode;if(at){if(!meter){meter=document.createElement("div");meter.style.cssText="position:absolute;inset:auto auto 8px 8px;width:auto;height:auto;z-index:9;font:16px monospace;color:#fff;background:#000a;padding:4px 8px;pointer-events:none"}if(meter.parentNode!==at)at.append(meter);meter.textContent=Math.round(seen*1000/(n-from))+" fps, step "+(lv+1)+" of "+STEPS.length}seen=0;from=n}
  /* the short way in, for a game that draws one scene, or a few side by side: begin and end look after themselves */
  const STEPS=[{ms:4,bloom:true,post:true},{ms:2,bloom:true,post:true},{ms:0,bloom:true,post:true},{ms:0,bloom:false,post:false}],sz=new T.Vector2();let lv=0;
  function render(sc,cam,rc){R.getDrawingBufferSize(sz);const w=sz.x,h=sz.y,ac=R.autoClear;if(!hdr||!q.post){if(!rc||rc.first!==false)count();R.setRenderTarget(null);if(rc){R.setViewport(rc.x,rc.y,rc.w,rc.h);R.setScissor(rc.x,rc.y,rc.w,rc.h);R.setScissorTest(true)}R.render(sc,cam);return}
    const k=R.getPixelRatio();if(!rc||rc.first!==false)begin(w,h);if(rc){view(Math.round(rc.x*k),Math.round(rc.y*k),Math.round(rc.w*k),Math.round(rc.h*k))}else view(0,0,w,h);R.autoClear=true;R.render(sc,cam);R.autoClear=ac;if(!rc||rc.last!==false)end()}
  /* the film finish. Leave a part out and it stays as it was */
  function look(v){const u=fin.uniforms;if(v.cool)u.cool.value.set(v.cool);if(v.warm)u.warm.value.set(v.warm);if(v.k!=null)u.uK.value=v.k;if(v.t!=null)u.uT.value=v.t%7;if(v.shaft!=null)u.uShaft.value=v.shaft;if(v.sun)u.uAt.value.set(v.sun[0],v.sun[1])}
  const step=()=>{lv=Math.min(STEPS.length-1,lv+1);q=Object.assign(q,STEPS[lv]);return lv};
  return {render,film:look,step,level:()=>lv,ok:hdr,paint,ground,patch,bumps,world,begin,view,end,quality(n){q=Object.assign(q,n)},U,drop(){free();if(pm)pm.dispose();[dn,upM,fin].forEach(m=>m.dispose());fs.geometry.dispose()}}}
})();
