/* Frontin': the made-up pages. One line each: handle | bio. The picture is games/art/front/<line number>.webp.
   Nobody's real name, job or looks are in here on purpose: a page should fit anybody in the room. */
window.GN_FRONT={pages:`Fresh Laces|Never creased. Never will be.
Extra Butter|Single. The crab legs, I mean.
Loud On Purpose|I repeat things. I repeat things.
Sunday Driver|Going 20 in the fast lane.
Kinda Prickly|Come closer. No, not that close.
Skate Night|Knees bad. Still got it.
Big Baby|Looks mean. Cries at commercials.
Breakfast For Dinner|Don't call me before noon.
Royal Quack|Bow first. Then we can talk.
Island Time|I said I'm on the way.
B Side|You wouldn't know the song.
Three Second Memory|Hey! Have we met?
Bring My Own Sauce|Your food's fine. Hold on, though.
Almost There|Left yesterday. Be there soon.
Nap Champion|Undefeated. Mostly lying down.
Impulse Buy|It was on sale. All of it.
That's My Chair|You can sit there. For now.
Nice Smile|Why does everybody leave?
Not Bossy|I just have better ideas.
Clean Freak|Take your shoes off. Please.
Corner Piece|I came for the corner piece.
Cookout Ready|Got the chair. Who's got the food?
One Leg Up|Overdressed for the weather.
Night Snack|That noise was not me.
It's Fine|Everything is fine.
Second Place|Robbed. Ask anybody.
Bright Idea|Hear me out.
Too Fly To Spit|But don't test me.
Mixed Signals|Cold outside. Warm inside.
Regifted|You're going to love it. I didn't.
Five More Minutes|I said five more minutes.
Left On Read|I saw it. I see everything.`.split("\n").map((l,i)=>{const [n,b]=l.split("|");return {n,b,src:"games/art/front/"+(i+1)+".webp"}})};
