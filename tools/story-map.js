/* The flowchart of the season, drawn from the story files, so it always shows what the game really does. It gives away everything.
   node tools/story-map.js out.html */
global.window=global;["episodes","scenes","talk","branches","more","places","road","ways"].forEach(f=>require("../saga-"+f+".js"));
const S=GN_SAGA_EPISODES,R=GN_SAGA_ROAD,Y=GN_SAGA_WAYS,e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const KIND={game:"New game",mini:"New mini game",boss:"Boss battle"},news=(n,road)=>R.NEW.filter(x=>x[0]===n&&(!x[9]||x[9]===road)).map(x=>`<span class="t ${x[1]}">${KIND[x[1]]}: ${e(x[3])}</span>`).join("");
const card=n=>{const x=(R.THREAD[n]||[]);return Array.isArray(x)&&x.find(y=>y.card)};
const later={};S.L.concat(R.PATH.seat,R.PATH.table).forEach(x=>{if(x.m)(later[x.m[0]]=later[x.m[0]]||new Set()).add(x.n)});Object.entries(R.THREAD).forEach(([n,x])=>{if(x.of)(later[x.of]=later[x.of]||new Set()).add(+n)});
const back=n=>later[n]?`<small>Your choice comes back in ${[...later[n]].sort((a,b)=>a-b).map(x=>x).join(", ").replace(/, (\d+)$/," and $1")}</small>`:"";
const ep=(x,road)=>`<li${Y.MIDDLE[x.n]?' class="mid"':""}><i>${x.n}</i><div><b>${e(x.t)}</b><p><q>${e(x.fin[1])}</q> or <q>${e(x.fin[3])}</q></p>${back(x.n)}${road?"":news(x.n)}${card(x.n)?`<span class="t card">Place card ${card(x.n).card}: ${e(card(x.n).name)}</span>`:""}</div></li>`;
const SUM=["Something's knocking on the ship. It's Blip, a small signal that ran away from a very quiet organization, the Static.","Blip lives with the family. Something called the Quiet is eating sound, and it's looking for the loudest family in space.","The family goes in after the Quiet, and finds out that the Static used to be a family too.","Home, through every wrong Earth. All nine place cards turn up, and a letter addressed to the family that never came."];
const cross={13:"Does Blip get a room?",26:"Who goes out into the dark?",39:"What happens to the Quiet?"};
const season=k=>`<section class="s s${k}"><header><h2>Season ${k+1}: ${e(S.SEASONS[k])}</h2><p>${SUM[k]}</p></header><ol class="line">${S.L.slice(k*13,k*13+13).map(x=>ep(x)).join("")}</ol></section>`+(R.CROSS[k*13+13]?`<section class="x"><h3>Crossroad after episode ${k*13+13}: ${cross[k*13+13]}</h3><div class="two">${[0,1].map(a=>`<div><b>${e(S.L[k*13+12].fin[a?3:1])}</b><p>${e(R.CROSS[k*13+13][a])}</p></div>`).join("")}</div><p class="note">Later scenes, what Blip and the Quiet do, and the epilogue follow the side you picked.</p></section>`:"");
const UN={off:"Turn it off, and win more than half the stops",offx:"Turn it off, but lose half the stops or more",pull:"Pull up a chair, and win more than half the stops",pullx:"Pull up a chair, but lose half the stops or more",all:"Road: Pull the Plug",sit:"Road: Take the Seat. Win the night, and owe the Chair nothing",sitx:"Road: Take the Seat. Sit down while you owe it a favor, or after a bad night",call:"Road: Set the Table",blip:"Blip trusts you a lot. It's also there when nothing else was earned",hush:"You sang the Quiet to sleep in 39",camera:"The Static is watching you closely, after loud choices and favors",static:"Nobody votes. It starts again from episode 1"};
const PL={off:"o",offx:"o",pull:"o",pullx:"o",all:"r",sit:"r",sitx:"r",call:"r",blip:"u",hush:"u",camera:"u",static:"z"};
const roads=R.FORK.opts.map(o=>`<div class="road ${o[0]}"><h3>${e(R.ROADS[o[0]])}</h3><p>${e(o[2])}</p><ol class="line">${R.PATH[o[0]].map(x=>ep(x,o[0]).replace("</div></li>",(x.n===57?news(57,o[0]):"")+"</div></li>")).join("")}</ol></div>`).join("");
const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Game Night story map</title>
<meta name="claude:search" content="A tall flowchart of a 60-episode choice-based family game show: four seasons, three crossroads, three roads through the last season and twelve numbered endings, drawn like a transit map. Shows how one night branches and where each new game, mini game and boss battle appears. Also a branching story chart, a Bandersnatch-style decision map.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@500;700;900&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#17101f);--ink:light-dark(#1b1426,#fbf6ff);--dim:light-dark(#5d5470,#c3b8d6);--soft:light-dark(#f1ecf8,#271c35);--a:#d8344a;--b:#1d7fc4;--c:#7a3fc0;--d:#d9620f;--e:#0c8a72}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.45 Overpass,"Trebuchet MS",sans-serif;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:clamp(24px,4vw,56px) max(16px,3vw)}h1,h2,h3{line-height:1.08;margin:0;font-weight:900;text-wrap:balance}h1{font-size:clamp(34px,5.4vw,52px)}h2{font-size:clamp(24px,3.2vw,34px)}h3{font-size:20px}p{margin:0}
.lead{max-width:62ch;font-size:18px;margin-top:12px}
section{position:relative}
.night{margin-top:32px}.night h2{margin-bottom:18px}
.f{display:grid;gap:0;justify-items:center}.f>*{width:100%}
.n{background:var(--soft);border-radius:10px;padding:14px 16px;text-align:center}.n b{display:block;font-weight:900;font-size:18px}.n p{font-size:15px}
.go{height:30px;display:grid;place-items:center}.go::before{content:"";width:6px;height:100%;background:var(--ink)}
.r3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.r2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.r3{grid-template-rows:auto 24px auto;row-gap:0}.r3>div{display:grid;grid-row:span 3;grid-template-rows:subgrid}
.v{width:6px;height:100%;margin:auto}.q .n:first-child{background:#0c8a72;color:#fff}.l .n:first-child{background:#d8344a;color:#fff}.o .n:first-child{background:#7a3fc0;color:#fff}.q .v{background:#0c8a72}.l .v{background:#d8344a}.o .v{background:#7a3fc0}
.dark{background:var(--ink);color:var(--bg)}
.split{height:30px;width:100%;display:block;color:var(--ink)}
.s{--k:var(--a);margin-top:0}.s1{--k:var(--b)}.s2{--k:var(--c)}.s3{--k:var(--d)}
.s header{background:var(--k);color:#fff;padding:20px 22px;border-radius:12px}.s header p{max-width:72ch;margin-top:6px}
.line{list-style:none;margin:0;padding:0 0 0 14px;position:relative}.line::before{content:"";position:absolute;left:28px;top:0;bottom:0;width:8px;background:var(--k)}
.line li{display:grid;grid-template-columns:36px minmax(0,1fr);gap:16px;padding:10px 0;position:relative}.line i{width:36px;height:36px;border-radius:50%;border:5px solid var(--k);background:var(--bg);display:grid;place-items:center;font:900 14px/1 Overpass,sans-serif;padding-top:2px}
.line .mid i{background:var(--k);color:#fff}.line b{font-weight:900;font-size:18px;line-height:1.2}.line p{color:var(--dim);font-size:15px}.line q{quotes:"“" "”"}.line small{display:block;font-size:14px;font-weight:700}
.s .line li>div{display:grid;grid-template-columns:minmax(0,1fr);gap:1px}@media(min-width:800px){.s .line li>div{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);column-gap:24px;align-items:start}.s .line li>div>:is(b,p,small){grid-column:1}.s .line li>div>.t{grid-column:2;grid-row:auto/span 1}.s .line li>div>b{grid-row:1}.s .line li>div>.t:nth-of-type(1){grid-row:1}}
.t{justify-self:start;display:inline-block;margin:4px 6px 2px 0;padding:5px 12px 3px;font-weight:700;font-size:15px;border-radius:6px;line-height:1.25}.game{background:#ffd21f;color:#1b1426}.mini{background:#8fe3d3;color:#0b2f28}.boss{background:#1b1426;color:#fff;outline:3px solid #d8344a;outline-offset:-3px;padding:7px 14px 5px}.card{background:none;box-shadow:inset 0 0 0 2px var(--dim)}
.x{padding:0 0 0 0;margin:8px 0}.x h3{padding:16px 0 12px;text-align:center}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.two>div{border:5px solid var(--ink);border-radius:12px;padding:14px 16px}.two b{font-size:19px;font-weight:900}.two p{margin-top:4px;font-size:15px}.note{text-align:center;color:var(--dim);font-size:15px;padding:10px 0 18px}
.fork header{background:var(--e);color:#fff;padding:20px 22px;border-radius:12px;margin-bottom:0}.fork header p{margin-top:6px;max-width:72ch}.fork{--k:var(--e)}
.roads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}.road{border-radius:12px;padding:14px 14px 10px;background:var(--soft)}.road>p{font-size:15px;color:var(--dim);min-height:2.9em}.pull{--k:#1d7fc4}.seat{--k:#d9620f}.table{--k:#d8344a}.road h3{color:var(--ink)}.road .line{padding-left:0}.road .line::before{left:14px}.road .line i{background:var(--soft)}
.end{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;list-style:none;margin:0;padding:0}.end li{border-radius:12px;padding:16px;background:var(--soft)}.end i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--ink);color:var(--bg);font:900 20px/1 Overpass,sans-serif;padding-top:3px}.end b{display:block;font-weight:900;font-size:19px;line-height:1.15;margin:10px 0 4px}.end p{font-size:15px}.end .r{background:#ffd21f;color:#1b1426}.end .u{background:#7a3fc0;color:#fff}.end .z{background:#1b1426;color:#fff;box-shadow:inset 0 0 0 2px #5d5470}.end :is(.r) i{background:#1b1426;color:#ffd21f}.end :is(.u,.z) i{background:#fff;color:#1b1426}
@media(max-width:820px){.end{grid-template-columns:1fr 1fr}.road .line li{grid-template-columns:minmax(0,1fr);gap:4px}.road .line::before{display:none}.road{padding:12px 10px}.t{font-size:14px;padding-inline:9px}}
@media(max-width:560px){.fork .split{display:none}.roads{grid-template-columns:1fr}.r3{gap:8px}.n{padding:12px 8px}.n b{font-size:16px}.n p{font-size:14px}.road>p{min-height:0}.road .line li{grid-template-columns:36px minmax(0,1fr);gap:12px}.road .line::before{display:block}}
</style></head><body><main>
<h1>Every way the story can go</h1>
<p class="lead">60 episodes a year, 68 written. The family's choices pick the games, and the way they go into a game picks what happens next. This chart gives everything away, the finale too.</p>
<section class="night"><h2>One night</h2><div class="f">
<div class="r2"><div class="n"><b>The family sets off</b><p>From the ship, toward an adventure</p></div><div class="n"><b>Or it's already going wrong</b><p>${Object.keys(Y.MIDDLE).length} episodes start in the middle, filled circles below</p></div></div><div class="go"></div>
<div class="n dark"><b>The first choice of the episode</b><p>Two answers of its own and a wild one: heart, nerve, brains or hustle</p></div><div class="go"></div>
<div class="n"><b>That answer opens three doors</b><p>Two games that follow from it, and one other way out. A new game is always one of the doors on its night.</p></div>
<svg class="split" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M150 0V15M50 30V15H250V30M150 15V30" fill="none" stroke="currentColor" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>
<div class="r3">${[["q","The quiet way in","One level of the game","A side quest","Somebody small noticed, and needs a favor"],["l","The loud way in","Another level","The Chair calls","The Static heard you. Take its offer, and you owe it"],["o","The odd way in","A third level, with a twist","Time slips","A jump to the past or future, or change an earlier night"]].map(x=>`<div class="${x[0]}"><div class="n"><b>${x[1]}</b><p>${x[2]}</p></div><div class="v"></div><div class="n"><b>${x[3]}</b><p>${x[4]}</p></div></div>`).join("")}</div>
<svg class="split" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V15H250V0M150 0V30" fill="none" stroke="currentColor" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>
<div class="n"><b>Out of chances in the game?</b><p>Fight for one more in a mini game. Or call the Chair for three more, and owe a favor. Or get out, and somebody's left behind: the next scene is getting them back.</p></div><div class="go"></div>
<div class="n dark"><b>A new choice, new doors, the next game</b><p>3, 5 or 7 stops. New mini games and bosses come at the last break of their night.</p></div><div class="go"></div>
<div class="n"><b>The last choice of the episode</b><p>Two answers, and whether you won more than half the stops: four endings for every episode</p></div></div></section>
<div class="go" style="height:56px"></div>
${[0,1,2,3].map(season).join("")}
<div class="go" style="height:40px"></div>
<section class="fork"><header><h2>Season 5: The Ninth Chair</h2><p>The Static began as a family of nine at one Sunday dinner. Five plates were kept warm for guests who never came. The guests were us.</p></header><ol class="line">${ep(S.L[52])}</ol>
<h3 style="text-align:center;padding:14px 0 0">The biggest crossroad: ${e(R.FORK.q)}</h3>
<svg class="split" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M150 0V15M50 30V15H250V30M150 15V30" fill="none" stroke="currentColor" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>
<div class="roads">${roads}</div>
<svg class="split" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V15H250V0M150 0V30" fill="none" stroke="currentColor" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>
<ol class="line">${S.L.slice(57,59).map(x=>ep(x)).join("")}<li><i>60</i><div><b>${e(S.L[59].t)}</b><p>The last vote: ${e(S.L[59].fin[0])}</p></div></li></ol></section>
<section style="margin-top:20px"><h2 style="margin-bottom:6px">Twelve endings</h2><p style="margin-bottom:16px;max-width:68ch">“Turn it off” and “Pull up a chair” are always there. The yellow ones belong to a road, the purple ones have to be earned. The game remembers which ones you found, also after a new season.</p>
<ol class="end">${Object.keys(R.END).map((k,i)=>`<li class="${PL[k]}"><i>${i+1}</i><b>${e(R.END[k][0])}</b><p>${UN[k]}</p></li>`).join("")}</ol></section>
</main></body></html>`;
require("fs").writeFileSync(process.argv[2]||"story-map.html",html);console.log(html.length+" characters");
