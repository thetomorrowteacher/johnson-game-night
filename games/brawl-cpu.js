/* Square Up: a computer player. think(S, pid, how) looks at the fight and gives back the same thing a phone sends.
   how: 0 easy, 1 regular, 2 tough. It changes its mind a few times a second, so it can be fooled, and easy ones are slow about it. */
window.GN_BRAWLCPU=(function(){
"use strict";
const B=window.GN_BRAWL,near=(a,b,d)=>Math.abs(a-b)<d,HOW=[{wait:.42,hit:.4,guard:.05,trick:.25,big:.25,help:.75},{wait:.24,hit:.68,guard:.2,trick:.45,big:.45,help:1},{wait:.13,hit:.9,guard:.42,trick:.6,big:.6,help:1}];
const rnd=m=>{m.r=(m.r*16807)%2147483647;return m.r/2147483647};
function under(S,x,y,deep){let f=null;for(const s of S.floors())if(x>s.x+.1&&x<s.x+s.w-.1&&s.y<=y+.3&&y-s.y<(deep||30)&&(!f||s.y>f.y))f=s;return f}
function think(S,pid,how){
  const p=S.players[pid],q=HOW[how==null?1:how];let m=p.ai;if(!m){let h=17;for(const c of pid)h=(h*31+c.charCodeAt(0))%2147483646;m=p.ai={r:h+1,at:0,i:{x:0,y:0,jh:0,j:p.in.j,ah:0,a:p.in.a,t:p.in.t,s:p.in.s},ahT:0,jT:0,who:null,whoT:0}}
  const i=m.i,t=S.t;if(p.st!=="on"){i.x=i.y=0;i.jh=i.ah=0;return i}
  if(m.ahT&&t>m.ahT){i.ah=0;m.ahT=0}if(m.jT&&t>m.jT){i.jh=0;m.jT=0}
  const jump=h=>{i.j++;i.jh=1;m.jT=t+(h||.32)},hit=(x,y,h)=>{i.x=x;i.y=y;i.a++;i.ah=h?1:0;m.ahT=h?t+h:0;m.lock=t+.12};
  /* getting back comes before anything else */
  const [h0,h1,hy]=S.home,floor=under(S,p.x,p.y,p.on?1:30);
  if(!p.on&&!floor&&!p.hang){
    const s=S.L.solids.slice().sort((a,b)=>Math.max(a.x-p.x,p.x-a.x-a.w)-Math.max(b.x-p.x,p.x-b.x-b.w))[0],to=p.x<s.x?s.x+1.4:s.x+s.w-1.4;i.x=Math.sign(to-p.x);i.y=0;i.ah=0;
    if(p.stun<=0&&t>(m.backT||0)){if(p.dj>0&&p.vy<1&&p.y<s.y+1.5){jump(.4);m.backT=t+.3}else if(p.dj<1&&p.up&&p.vy<-2&&p.y<s.y-.6){if(rnd(m)<q.help){i.y=1;i.t++}m.backT=t+.35}}
    return i;
  }
  if(p.hang){i.x=-p.hang.d;return i}
  if(t<(m.lock||0))return i;
  if(p.stun>0||p.daze>0){i.x=p.x>0?-1:1;i.y=0;return i}
  if(p.stick>0){if(rnd(m)<.2)i.a++;return i}
  if(t<m.at)return i;m.at=t+q.wait*(.6+rnd(m)*.9);i.y=0;if(!m.ahT)i.ah=0;
  const foes=S.foes(p).filter(f=>f.inv<=.2||f.inv>90);
  if(!m.who||t>m.whoT||!foes.includes(S.players[m.who])){const l=foes.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)*(.6+rnd(m)*.9)-Math.hypot(b.x-p.x,b.y-p.y)*(.6+rnd(m)*.9));m.who=l[0]&&l[0].pid;m.whoT=t+3+rnd(m)*3}
  const f=S.players[m.who],REC=S.mode==="records",mine=S.hold.team===p.team;
  let gx=null,gy=0;
  if(REC&&!mine){const r=S.recs.filter(r=>!r.by).sort((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)-Math.abs(b.x-p.x)-Math.abs(b.y-p.y))[0];if(r&&Math.abs(r.x-p.x)<11){gx=r.x;gy=r.y-.6}}
  if(gx==null&&S.items.length){const r=S.items.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(Math.abs(r.x-p.x)<5&&rnd(m)<.6){gx=r.x;gy=r.y}}
  if(!f&&gx==null){i.x=p.x>h1?-1:p.x<h0?1:0;return i}
  const dx=f?f.x-p.x:0,dy=f?f.y-p.y:0,d=Math.hypot(dx,dy),dir=Math.sign(dx)||1;
  if(f){
    if(p.mt>=1&&d<(["ball","pitch","wave"].includes(p.move.prop)?(near(dy,0,2)?14:0):5)&&(["ball","pitch","wave"].includes(p.move.prop)?(p.face=dir,1):1)&&rnd(m)<q.hit){i.s++;i.x=0;return i}
    /* somebody is swinging right here: guard, sometimes */
    if(p.on&&p.on.k==="ground"&&d<2.8&&(f.at||f.rush||f.charge>.3)&&rnd(m)<q.guard){i.x=0;i.y=-1;m.at=t+.32;return i}
    if(near(dx,0,2.1)&&near(dy,0,1.5)&&rnd(m)<q.hit){
      if(p.on){const r=rnd(m);if(f.pct>70&&r<q.big&&!near(f.stun,0,.01)||f.pct>95&&r<q.big)hit(dir*.3,0,.3+rnd(m)*.6);else if(r<.5)hit(dir,0);else if(r<.68)hit(0,1);else if(r<.8)hit(0,-1);else{p.face=dir;hit(dir*.3,0);m.at=t+.16}}
      else dy<-.8&&floor?hit(0,-1):hit(dir,0);return i}
    if(near(dx,0,1.5)&&dy>=1.2&&dy<4&&rnd(m)<q.hit){hit(0,1);return i}
    if(!p.on&&near(dx,0,1.2)&&dy<-1.5&&floor&&rnd(m)<q.hit*.6){hit(0,-1);return i}
    if(p.ammo>=1&&rnd(m)<q.trick){const k=p.f.trick.k,r=k==="pulse"?3.4:k==="trap"?6:k==="rush"||k==="spin"?5:11;if(d<r&&(k==="seek"||k==="pulse"||near(dy,0,k==="lob"?4:1.7))&&(k!=="rush"&&k!=="spin"||under(S,p.x+dir*5,p.y,3))){i.x=dir;i.y=0;i.t++;m.lock=t+.1;return i}}
  }
  if(gx==null){gx=f.x-dir*1.2;gy=f.y;if(REC&&mine&&p.recs>2&&rnd(m)<.7){gx=p.x-dir*6;gy=p.y}}
  /* walk there, jump up to it, and don't walk off the edge for it */
  const w=Math.sign(gx-p.x);i.x=Math.abs(gx-p.x)<.6?0:w;
  if(p.on&&i.x){const next=under(S,p.x+w*1.5,p.y,4);if(!next){let far=null;for(let k=3;k<=9;k+=1)if((far=under(S,p.x+w*k,p.y+2.5,7)))break;if(far&&(gx-p.x)*w>2)jump(.45);else i.x=0}}
  if(gy>p.y+1.6&&Math.abs(gx-p.x)<6){if(p.on)jump(.4);else if(p.dj>0&&p.vy<2)jump(.4)}
  if(gy<p.y-1.8&&p.on&&p.on.k!=="ground"&&Math.abs(gx-p.x)<5&&under(S,p.x,p.y-.6)){i.y=-1;i.x=0;m.at=t+.14}
  /* the stove is about to come on */
  const j=S.L.jets.find(j=>near(j.x,p.x,1.3)&&window.GN_RUN.jetAt(j,t)>0);if(j&&how!==0)i.x=p.x>=j.x?1:-1;
  const b=S.L.bars.find(b=>near(b.x,p.x,b.r+1));if(b&&p.on&&rnd(m)<.25)jump(.3);
  return i;
}
return {think};
})();
