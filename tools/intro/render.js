/* Renders the title film. Run beside unpacked copies of Dot's art packs; the paths below are from the machine it was made on. */
// node render.js stills t1,t2,.. outdir | node render.js film from to out.mp4
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),{spawn}=require('child_process');
const P='/tmp/packs/',G='/home/claude/johnson-game-night/';
const D={ennis:P+'p02/ennis-asset-pack/',coral:P+'p03/coral-asset-pack/',essence:P+'p01/essence-asset-pack/',eden:P+'p04/eden-asset-pack/',sahab:P+'p05/sahab-production/',ship:P+'p06/AWTJ-Game-Night-Experience/'};
const S=q=>{const [w,r]=[q.slice(0,q.indexOf('/')),q.slice(q.indexOf('/')+1)];const d=D[w]+(w==='ship'?'':'sprites/')+path.dirname(r)+'/';const f=fs.readdirSync(d).find(f=>f.startsWith(path.basename(r)));if(!f)throw Error(q);return d+f};
const A={'b-essence':G+'cockpit/essence.webp','b-coral':G+'cockpit/coral.webp','b-ennis':G+'cockpit/ennis.webp','b-eden':G+'cockpit/eden.webp','b-sahab':G+'worlds/story/cast/sahab-turnaround-05.webp',
ship:S('ship/occupied-vehicles/long-range'),rover:S('ship/occupied-vehicles/ground-rover'),shipSide:S('ship/vehicle-turnarounds/compact-occupied/02'),
dEnnis:S('ennis/costumes/03'),dCoral:S('coral/costumes/03'),dEsse:S('essence/costumes/03'),dEden:S('eden/costumes/03'),
fEnnis:S('ennis/actions/08'),fCoral:S('coral/actions/08'),fEsse:S('essence/actions/08'),fSahab:S('sahab/actions/07'),
gCoral:S('coral/actions/05'),gEnnis:S('ennis/game-night-reactions/04'),gEden:S('eden/expressions/02'),gEsse:S('essence/expressions/03'),
jSahab:S('sahab/actions/03'),jEden:S('eden/actions/06'),jEsse:S('essence/actions/05'),jEnnis:S('ennis/actions/05'),
pEden:S('eden/actions/04'),pEnnis:S('ennis/actions/03'),pEsse:S('essence/actions/03'),pCoral:S('coral/actions/03'),loaf:S('sahab/cockpit/03'),smug:S('sahab/expressions/02'),blink:S('sahab/expressions/01'),
tEsse:S('essence/dialogue-off-camera/03'),tEden:S('eden/dialogue-off-camera/03'),tCoral:S('coral/dialogue/03'),tEnnis:S('ennis/off-camera-dialogue/03'),tSahab:S('sahab/gaze/03'),
eEden:S('eden/cinematic/03'),eSahab:S('sahab/cinematic/03'),catSit:S('sahab/cockpit/01')};
const FULL={eEnnis:D.ennis+'scenes/ennis-extreme-close-up.png',eCoral:S('coral/dialogue/05'),eEsse:D.essence+'scenes/essence-extreme-close-off-camera.png',sEnnis:D.ennis+'scenes/ennis-morpheus-creation.png',sCoral:D.coral+'scenes/coral-strategist.png',sEsse:D.essence+'scenes/essence-morpheus-sync.png',sEden:D.eden+'scenes/eden-the-universal-court.png',bCat:G+'worlds/story/cast/bg-cradle.webp',crew:'/tmp/film/a/crew.png',bFwd:G+'worlds/story/cast/bg-fwd.webp',doors:'/tmp/film/a/doors.png',logo:'/tmp/film/a/logo.png'};
const W={wGlitch:'glitch',wDnd:'dnd',wRacer:'racer',wSpades:'spades',wRun:'runback',wFlaug:'flaugin'};
(async()=>{const files={...A,...FULL};
const sv=http.createServer((q,s)=>{const u=q.url.slice(1);const f=files[u]||{'film.js':'/tmp/film/film.js','bow':'/tmp/fonts/node_modules/@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2','orb':'/tmp/fonts/node_modules/@fontsource/orbitron/files/orbitron-latin-900-normal.woff2'}[u]||(u.startsWith('w:')&&'/tmp/film/a/'+u.slice(2)+'.svg');if(u===''){s.setHeader('content-type','text/html');return s.end('<meta charset=utf-8><style>@font-face{font-family:Bowlby;src:url(/bow)}@font-face{font-family:Orbitron;font-weight:900;src:url(/orb)}</style><canvas width=1920 height=1080></canvas><script src=/film.js></script>')}
 if(!f||!fs.existsSync(f)){s.statusCode=404;console.error('404',u);return s.end()}if(f.endsWith('.svg'))s.setHeader('content-type','image/svg+xml');s.end(fs.readFileSync(f))}).listen(0);
const sc=(()=>{const w={};new Function('window',fs.readFileSync(G+'worlds.js','utf8'))(w);return w.GN_SCENES})();for(const k of Object.values(W))fs.writeFileSync('/tmp/film/a/'+k+'.svg',sc[k]());
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.error('ERR',e.message));p.on('console',m=>console.error(m.text()));await p.goto('http://localhost:'+sv.address().port);
const list=[...Object.keys(A).map(k=>[k,'/'+k,1]),...Object.keys(FULL).map(k=>[k,'/'+k,0]),...Object.entries(W).map(([k,v])=>[k,'/w:'+v,0])];
await p.evaluate(async l=>{await document.fonts.load('40px Bowlby');await document.fonts.load('900 40px Orbitron');await FILM.load(l);FILM.prep();window.G=document.querySelector('canvas').getContext('2d',{willReadFrequently:true});window.shot=(t,q)=>{FILM.draw(G,t);return document.querySelector('canvas').toDataURL('image/jpeg',q).slice(23)}},list);
const [,,mode,x,y,o]=process.argv;
if(mode==='stills'){for(const t of x.split(',').map(Number))fs.writeFileSync(y+'/s'+t.toFixed(2).padStart(5,'0')+'.jpg',Buffer.from(await p.evaluate(t=>shot(t,.85),t),'base64'));console.log('end',await p.evaluate(()=>[FILM.END,FILM.T.map(x=>x[0].toFixed(2)).join(' ')]))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p',o]);ff.stderr.pipe(process.stderr);const t0=Date.now();for(let i=+x;i<+y;i++){const buf=Buffer.from(await p.evaluate(t=>shot(t,.95),(i+.01)/24),'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(x,y,((Date.now()-t0)/(y-x))|0,'ms/frame')}
await b.close();sv.close()})().catch(e=>{console.error(e);process.exit(1)});
