/* Redraws only the shots that changed and puts them back into the finished title film, with its sound untouched. For when Dot's first packs aren't unpacked:
   everything it needs is in the game's folder, plus the two fonts.
     node tools/intro/patch.js <fonts folder> stills 23.7,25.4 <folder>       node tools/intro/patch.js <fonts folder> film out.mp4 [old film]
   The fonts folder has bowlby.woff2, orbitron.woff2 and figtree.woff2. The old film has to be the first cut (git show 7488186:intro/adventures.mp4). */
const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),os=require("os"),http=require("http"),{execFileSync:run}=require("child_process");
const G=path.join(__dirname,"../../"),[,,FONTS,MODE,X,Y]=process.argv,FPS=24,W=1280,H=720;
const at=n=>.18+2.6002*n,PART=[[at(9),at(10.5)],[at(11),at(11.5)],[at(12),at(13)-.6]].map(p=>p.map(t=>Math.ceil(t*FPS-.02)));
const A={dragon:["games/art/dragon-dragon.webp"],dj:["games/art/boss-feedback.webp"],chair:["worlds/story/chair-room.webp"],fSahab:["avatars/sahab/run.webp",1]};
for(const [k,w] of [["Ennis","ennis"],["Coral","coral"],["Esse","essence"],["Eden","eden"]]){A["r"+k]=["avatars/"+w+"/run-l.webp"];A["v"+k]=["avatars/"+w+"/drive.webp"];A["j"+k+"2"]=["avatars/"+w+"/jump-r.webp"]}
const SC={wDnd:"dnd",wRacer:"racer",wRun:"runback"};
(async()=>{
  const old=MODE==="film"&&Y||path.join(G,"intro/adventures.mp4"),tmp=fs.mkdtempSync(path.join(os.tmpdir(),"film-"));
  run("ffmpeg",["-v","error","-i",old,"-q:v","2","-start_number","0",tmp+"/%04d.jpg"]);
  const w={};new Function("window",fs.readFileSync(G+"worlds.js","utf8"))(w);
  const sv=http.createServer((q,s)=>{const u=q.url.slice(1);if(!u){s.setHeader("content-type","text/html");return s.end(`<meta charset=utf-8><style>@font-face{font-family:Bowlby;src:url(/f/bowlby)}@font-face{font-family:Orbitron;font-weight:900;src:url(/f/orbitron)}@font-face{font-family:Figtree;font-weight:800;src:url(/f/figtree)}</style><canvas width=1920 height=1080></canvas><script src=/film.js></script>`)}
    if(u.startsWith("w/")){s.setHeader("content-type","image/svg+xml");return s.end(w.GN_SCENES[u.slice(2)]())}
    const f=u==="film.js"?path.join(__dirname,"film.js"):u.startsWith("f/")?path.join(FONTS,u.slice(2)+".woff2"):u.startsWith("o/")?tmp+"/"+u.slice(2):path.join(G,A[u][0]);s.end(fs.readFileSync(f))}).listen(0);
  const b=await chromium.launch(),p=await b.newPage();p.on("pageerror",e=>console.error("ERR",e.message));await p.goto("http://localhost:"+sv.address().port);
  await p.evaluate(async l=>{for(const f of ["40px Bowlby","900 40px Orbitron","800 40px Figtree"])await document.fonts.load(f);await FILM.load(l);FILM.prep();const c=document.querySelector("canvas"),G=c.getContext("2d",{willReadFrequently:true}),s=document.createElement("canvas");s.width=1280;s.height=720;const S=s.getContext("2d");S.imageSmoothingQuality="high";
    window.shot=async(t,n,q)=>{const m={};for(const k of n){const i=new Image();i.src="/o/"+String(k).padStart(4,"0")+".jpg";await i.decode();m[k]=i}FILM.old(t=>m[Math.min(n[n.length-1],Math.max(n[0],Math.floor(t*24+.02)))]);FILM.draw(G,t);S.drawImage(c,0,0,1280,720);return s.toDataURL("image/jpeg",q).slice(23)}},
    [...Object.keys(A).map(k=>[k,"/"+k,A[k][1]]),...Object.entries(SC).map(([k,v])=>[k,"/w/"+v,0])]);
  const shot=(i,q)=>{const n=[];for(let k=i-8;k<=i+9;k++)n.push(k);return p.evaluate(([t,n,q])=>shot(t,n,q),[(i+.01)/FPS,n,q]).then(s=>Buffer.from(s,"base64"))};
  if(MODE==="stills")for(const t of X.split(",").map(Number))fs.writeFileSync(path.join(Y,"n"+t.toFixed(2)+".jpg"),await shot(Math.floor(t*FPS),.9));
  else{for(const [a,z] of PART)for(let i=a;i<z;i++)fs.writeFileSync(tmp+"/"+String(i).padStart(4,"0")+".jpg",await shot(i,.96));
    run("ffmpeg",["-v","error","-y","-framerate",""+FPS,"-i",tmp+"/%04d.jpg","-i",old,"-map","0:v","-map","1:a","-c:v","libx264","-preset","slow","-crf","24","-pix_fmt","yuv420p","-c:a","copy","-movflags","+faststart",X],{stdio:"inherit"})}
  await b.close();sv.close();fs.rmSync(tmp,{recursive:true})})().catch(e=>{console.error(e);process.exit(1)});
