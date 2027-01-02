/* Connected scoring for the immersive games. Each game is one suite: one key, one tempo, one short melody (the motif)
   and its own instruments. Every cue is built from that motif, so the opening, the scenes, the transitions, the rewards and the
   endings all belong together, and changes land on the beat.
     GN_SCORE.go(game, scene)  keep playing `scene` (see SCENES), changing over on the next bar
     GN_SCORE.cue(game, name)  a one-off: intro, transition, hit, reward, power, danger, win, lose
     GN_SCORE.hold(id, scene)  a story scene plays its own song until hold(null); what the page asks for comes back after it
     GN_SCORE.stop()
   Recorded tracks (Suno and ACE Music) in music/games/ take over from the built-in players wherever they are listed in FILES. */
window.GN_SCORE=(function(){
"use strict";
/* The recorded tracks: glitch.main is music/games/glitch-main.mp3. For the beds (main, suspicion, peak) the number is the second where
   the loop closes, for the one-offs it is the second where the big moment lands. A cue without a recording is played by the built-in band. */
const FILES={
  home:{main:83.21,theme:52,sting:2.01},
  agenda:{main:31.42,peak:52.36,intro:3,sting:4,win:.01},
  chess:{main:75.81,peak:25.27,intro:5.34,sting:6.87,win:.01},
  copycat:{main:53.6,peak:26.8,intro:3,sting:4,win:.01},
  dnd:{main:50,peak:20,intro:3,sting:4,win:.01},
  escape:{main:41.8,peak:52.25,intro:3,sting:4,win:.01},
  flaugin:{main:66.98,peak:22.32,intro:3,sting:4,win:.01},
  floor:{main:64,peak:21.33,intro:3,sting:4,win:.01},
  glitch:{main:47.99,suspicion:21.1,peak:21.1,intro:9.2,sting:5.42,gotaway:3.35,win:.01},
  sort:{main:53.26,peak:17.554,intro:3,sting:4,win:.01},
  court:{main:49.768,peak:24.874,intro:3,sting:4,win:.01},
  heist:{main:41.746,peak:20.872,intro:3,sting:4,win:.01},
  pot:{main:41.746,peak:20.872,intro:3,sting:4,win:.01},   /* plays the song of The Smallest Heist until it has its own, see SAME */
  chairs:{main:43.894,peak:14.144,intro:3,sting:4,win:.01},
  ladder:{main:43.64,peak:17.455,intro:3,sting:4,win:.01},
  aintme:{main:41.746,peak:20.872,intro:3,sting:4,win:.01},
  mafia:{main:56.47,peak:22.59,intro:3,sting:4,win:.01},
  brawl:{main:29.782,peak:22.33,sting:4,win:.01},
  front:{main:53.6,peak:26.8,intro:3,sting:4,win:.01},
  says:{main:46.08,peak:46.08,intro:3,sting:4,win:.01},
  page:{main:41.162,suspicion:41.146,peak:41.14,sting:4,win:.01},
  racer:{main:64,peak:42.67,intro:7.2,sting:5.42,win:.01},
  ride:{main:39.826,peak:19.518,intro:3,sting:4,win:.01},
  rules:{main:56.89,peak:28.45,intro:3,sting:4,win:.01},
  think:{main:56.89,peak:28.45,intro:3,sting:4,win:.01},
  spades:{main:40.79,peak:27.19,intro:7.9,sting:5.42,win:.01},
  taboo:{main:46.08,peak:46.08,intro:3,sting:4,win:.01},
  capcity:{main:46.08,peak:46.08,intro:3,sting:4,win:.01},
  uno:{main:39.33,peak:19.66,intro:3,sting:4,win:.01},
  goods:{main:39.33,peak:19.66,intro:3,sting:4,win:.01},
  wave:{main:60.66,peak:20.22,intro:3,sting:4,win:.01},
  runback:{main:64,peak:21.33,intro:3,sting:4,win:.01},
  buckets:{main:58.52,peak:19.5,intro:3,sting:4,win:.01},
  rush:{intro:3,win:.01},
  /* the holidays' own songs, and the story's */
  kwanzaa:{main:45.422},
  newyear:{main:35.206,intro:3},
  dignity:{main:40.558},
  birthday:{main:36.226,intro:3,win:.01},
  bingo:{main:36.226,intro:3,win:.01},   /* plays the birthday song until it has its own, see SAME */
  love:{main:43.31},
  story:{main:52.004,sting:3,win:.01},
  static:{main:47.216,sting:3},
  credits:{main:41.754},
  heart:{main:42.658,win:.01},
  victory:{main:41.29},
  decision:{main:32.368,suspicion:21.572,peak:21.57},
  loud:{main:29.782,peak:22.33,sting:4,win:.01},
  lull:{main:31.994,suspicion:32,peak:32},
  showdown:{main:41.162,suspicion:41.146,peak:41.14,sting:4,win:.01}
};
/* Songs that were cut into beds. Their parts can have different tempos, so the length of a beat is kept for each: a change waits for
   the next beat of the bed that is playing, and a bed that comes back goes on from the bar where it left off. */
const BEAT={
  home:{main:60/92.3},
  glitch:{main:60/80.02,suspicion:60/91,peak:60/91},
  chess:{main:60/75.98,peak:60/75.98},
  brawl:{main:0.46534,peak:0.46521},
  page:{main:0.85754,suspicion:0.85721,peak:0.85708},
  racer:{main:60/90,peak:60/90},
  ride:{main:0.62228,peak:0.60994},
  spades:{main:60/141.2,peak:60/141.2},
  dnd:{main:60/96,peak:60/96},
  runback:{main:60/90,peak:60/90},
  floor:{main:60/90,peak:60/90},
  buckets:{main:60/98.43,peak:60/98.43},
  uno:{main:60/97.65,peak:60/97.65},goods:{main:60/97.65,peak:60/97.65},
  sort:{main:0.55479,peak:0.54856},
  court:{main:0.77762,peak:0.77731},
  heist:{main:0.65228,peak:0.65225},
  pot:{main:0.65228,peak:0.65225},
  chairs:{main:0.91446,peak:0.884},
  ladder:{main:60/110,peak:60/110},
  agenda:{main:60/91.67,peak:60/91.67},
  wave:{main:60/94.96,peak:60/94.96},
  flaugin:{main:60/86,peak:60/86},
  escape:{main:60/91.87,peak:60/91.87},
  taboo:{main:60/125,peak:60/125},says:{main:60/125,peak:60/125},capcity:{main:60/125,peak:60/125},
  rules:{main:60/67.5,peak:60/67.5},think:{main:60/67.5,peak:60/67.5},
  aintme:{main:0.65228,peak:0.65225},mafia:{main:60/85,peak:60/85},
  copycat:{main:60/107.47,peak:60/107.47},front:{main:60/107.47,peak:60/107.47},
  /* measured on the recordings: the length of one beat. Songs in three count a whole bar as one */
  kwanzaa:{main:0.70972},
  newyear:{main:0.55009},
  dignity:{main:1.26744},
  birthday:{main:0.56603},
  bingo:{main:0.56603},
  love:{main:0.90229},
  story:{main:0.65005},
  static:{main:0.98367},
  credits:{main:0.65241},
  heart:{main:0.88871},
  victory:{main:0.64516},
  decision:{main:0.67433,suspicion:0.67413,peak:0.67406},
  loud:{main:0.46534,peak:0.46521},
  lull:{main:0.99981,suspicion:1.0,peak:1.0},
  showdown:{main:0.85754,suspicion:0.85721,peak:0.85708}
};
const PHRYG=[0,1,3,5,7,8,10],MINOR=[0,2,3,5,7,8,10],MAJOR=[0,2,4,5,7,9,11],DORIAN=[0,2,3,5,7,9,10];
/* root: MIDI note. prog: chord degrees, one per bar. motif: [step (16ths), scale degree, length in steps].
   k/s/h: kick, snare, hat patterns over 16 steps. x: the game's own percussion. */
const SUITES={
  /* the ship itself: the opening and the cockpit */
  home:{bpm:92.3,root:50,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,3],[3,4,3],[6,7,2],[8,6,4],[12,4,4]],lead:"brass",chord:"strings",bass:"808",swing:0,air:"hum",spark:"sonar",
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["tick8","x...x...x...x..."]},
  glitch:{bpm:91,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,3],[3,2,3],[6,4,4],[10,3,2],[12,2,4]],lead:"ghost",chord:"strings",bass:"synth",swing:0,air:"rain",spark:"zap",dark:1,
    k:"x.....x...x.....",s:"....x.......x..x",h:"x.x.x.x.x.x.x.x.",x:["heart","x.......x......."]},
  escape:{bpm:91.87,root:50,scale:MINOR,prog:[0,0,3,4],motif:[[0,0,2],[2,0,2],[4,2,2],[6,3,2],[8,4,3],[12,6,4]],lead:"clav",chord:"stab",bass:"synth",swing:.08,
    k:"x..x..x.x..x....",s:"....x.......x...",h:"xxx.xxx.xxx.xxxx",x:["clock","x...o...x...o..."],air:"hum",spark:"creak"},
  agenda:{bpm:91.67,root:50,scale:MINOR,prog:[0,5,1,4],motif:[[0,4,2],[2,5,2],[4,4,4],[8,2,2],[10,1,2],[12,0,4]],lead:"vibes",chord:"trem",bass:"upright",swing:.12,
    k:"x.......x.......",s:"............x...",h:"..x...x...x...x.",x:["bongo","x.ox..xox.o.x.oo"],air:"hum",spark:"sonar"},
  dnd:{bpm:96,root:50,scale:MINOR,prog:[0,6,3,4],motif:[[0,0,4],[4,4,4],[8,3,2],[10,4,2],[12,6,4]],lead:"flute",chord:"strings",bass:"808",swing:0,
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.xxx.x.x.x.",x:["tom","x..............x"],air:"wind",spark:"chime"},
  chess:{bpm:76,root:50,scale:MINOR,prog:[0,5,6,4],motif:[[0,0,3],[3,0,1],[4,4,4],[8,5,2],[10,4,2],[12,2,4]],lead:"brass",chord:"strings",bass:"808",swing:0,
    k:"x..x....x.x.....",s:"....x..x....x.xx",h:"x.xxx.x.x.xxx.xx",x:["line","x.xxx.xxx.xxxxxx"],air:"grid",spark:"blip"},
  flaugin:{bpm:86,root:42,scale:MINOR,prog:[0,1,0,5],motif:[[0,0,4],[6,1,2],[8,0,4],[13,4,3]],lead:"ghost",chord:"strings",bass:"808",swing:0,air:"hum",spark:"vent",dark:1,
    k:"x.........x.....",s:"............x...",h:"..............x.",x:["heart","x.......x......."]},
  mafia:{bpm:85,root:45,scale:MINOR,prog:[0,5,3,4],motif:[[0,4,4],[4,3,2],[6,2,2],[8,0,6]],lead:"ghost",chord:"strings",bass:"upright",swing:.1,air:"night",spark:"deep",dark:1,
    k:"x.......x.......",s:"............x...",h:"....x.......x...",x:["tom","x.....o....x...."]},
  rules:{bpm:67.5,root:50,scale:MINOR,prog:[0,1,5,4],motif:[[0,0,2],[2,1,2],[4,2,4],[8,1,2],[10,0,2],[12,4,4]],lead:"flute",chord:"strings",bass:"808",swing:0,air:"wind",spark:"gong",
    k:"x..x....x.x.....",s:"....x.......x...",h:"x.xxx.xxx.xxx.xx",x:["bongo","x..ox.o.x..ox.oo"]},
  /* borrows the songs of RuleBreakers, the other desert, until it gets its own */
  think:{bpm:67.5,root:50,scale:MINOR,prog:[0,1,5,4],motif:[[0,0,2],[2,1,2],[4,2,4],[8,1,2],[10,0,2],[12,4,4]],lead:"flute",chord:"strings",bass:"808",swing:0,air:"wind",spark:"gong",
    k:"x..x....x.x.....",s:"....x.......x...",h:"x.xxx.xxx.xxx.xx",x:["bongo","x..ox.o.x..ox.oo"]},
  copycat:{bpm:107.47,root:58,scale:MAJOR,prog:[0,3,4,0],motif:[[0,0,2],[3,2,2],[6,4,2],[8,5,2],[10,4,2],[12,2,4]],lead:"pan",chord:"keys",bass:"upright",swing:.06,air:"jungle",spark:"squawk",
    k:"x..x....x..x....",s:"....x..x....x..x",h:"x.x.x.x.x.x.x.x.",x:["cow","x..x..x...x.x..."]},
  /* borrows the songs of Copycat until it gets its own */
  front:{bpm:107.47,root:58,scale:MAJOR,prog:[0,3,4,0],motif:[[0,0,2],[3,2,2],[6,4,2],[8,5,2],[10,4,2],[12,2,4]],lead:"pan",chord:"keys",bass:"upright",swing:.06,air:"hum",spark:"chime",
    k:"x..x....x..x....",s:"....x..x....x..x",h:"x.x.x.x.x.x.x.x.",x:["cow","x..x..x...x.x..."]},
  taboo:{bpm:125,root:48,scale:MINOR,prog:[0,3,0,4],motif:[[0,0,2],[2,2,1],[4,4,2],[7,3,1],[8,2,2],[12,0,3]],lead:"clav",chord:"stab",bass:"synth",swing:.1,air:"city",spark:"radio",
    k:"x..x..x...x.....",s:"....x.......x...",h:"x.x.x.xxx.x.x.xx",x:["cow","....x.......x..."]},
  wave:{bpm:94.96,root:48,scale:MAJOR,prog:[0,5,3,4],motif:[[0,4,4],[4,2,4],[8,1,4],[12,2,4]],lead:"vibes",chord:"strings",bass:"808",swing:0,air:"dream",spark:"chime",
    k:"x.........x.....",s:"........x.......",h:"....x.......x...",x:["vinyl","................"]},
  spades:{bpm:141.2,root:48,scale:MINOR,prog:[0,0,5,6],motif:[[0,4,2],[2,3,2],[4,2,3],[8,0,2],[11,2,1],[12,4,4]],lead:"vibes",chord:"keys",bass:"808",swing:0,air:"grill",spark:"laugh",
    k:"x.....x...x.....",s:"........x.......",h:"x.x.x.xxx.x.xxxx",x:["bongo","..x.......x....."]},
  goods:{bpm:97.65,root:50,scale:MINOR,prog:[0,5,6,4],motif:[[0,0,1],[3,2,1],[4,4,2],[8,4,1],[10,2,1],[12,0,3]],lead:"chip",chord:"stab",bass:"chipb",swing:0,air:"grid",spark:"blip",
    k:"x...x...x...x...",s:"....x.......x...",h:"..x...x...x...x.",x:["tick8","x.xxx.x.x.xxx.x."]},
  uno:{bpm:97.65,root:50,scale:MINOR,prog:[0,5,6,4],motif:[[0,0,1],[2,2,1],[4,4,1],[6,7,1],[8,4,2],[12,2,2]],lead:"chip",chord:"stab",bass:"chipb",swing:0,air:"grid",spark:"blip",
    k:"x...x...x...x...",s:"....x.......x...",h:"..x...x...x...x.",x:["tick8","x.xxx.x.x.xxx.x."]},
  floor:{bpm:90,root:50,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,3],[3,2,3],[6,4,2],[8,6,4],[12,4,4]],lead:"brass",chord:"strings",bass:"synth",swing:0,air:"city",spark:"siren",
    k:"x...x...x...x...",s:"....x.......x...",h:"..x...x...x...x.",x:["cow","x..x..x..x..x.x."]},
  sort:{bpm:108.1,root:48,scale:MINOR,prog:[0,5,3,6],motif:[[0,0,3],[3,2,3],[6,4,2],[8,7,4],[12,4,4]],lead:"vibes",chord:"strings",bass:"808",swing:.05,air:"hum",spark:"chime",
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["tick8","x...x...x...x..."]},
  lawn:{bpm:88,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,1],[2,2,1],[3,4,2],[6,3,1],[8,2,2],[12,4,1],[14,0,2]],lead:"clav",chord:"keys",bass:"upright",swing:.2,air:"night",spark:"chime",
    k:"x..x....x.x.....",s:"....x.......x...",h:"x.xxx.x.x.xxx.x.",x:["bongo","..x...x...x...x."]},
  court:{bpm:77.1,root:43,scale:MINOR,prog:[0,3,4,0],motif:[[0,0,3],[3,4,3],[6,3,2],[8,2,4],[12,0,4]],lead:"brass",chord:"trem",bass:"upright",swing:.12,air:"hum",spark:"gong",
    k:"x.......x..x....",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["tom","x.......x.x....."]},
  pot:{bpm:92,root:48,scale:MINOR,prog:[0,3,5,4],motif:[[0,0,2],[2,2,1],[4,4,2],[7,3,1],[8,2,2],[12,0,4]],lead:"vibes",chord:"keys",bass:"upright",swing:.18,air:"night",spark:"chime",
    k:"x.....x...x.....",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["tick8","....x.......x..."]},
  /* borrows the songs of The Smallest Heist until it gets its own */
  aintme:{bpm:92,root:48,scale:MINOR,prog:[0,0,3,4],motif:[[0,0,1],[2,2,1],[4,3,1],[6,4,2],[10,3,1],[12,2,3]],lead:"clav",chord:"stab",bass:"upright",swing:.16,air:"night",spark:"creak",
    k:"x.....x...x.....",s:"............x...",h:"..x...x...x...x.",x:["tick8","x.x.x.x.x.x.x.x."]},
  heist:{bpm:92,root:48,scale:MINOR,prog:[0,0,3,4],motif:[[0,0,1],[2,2,1],[4,3,1],[6,4,2],[10,3,1],[12,2,3]],lead:"clav",chord:"stab",bass:"upright",swing:.16,air:"night",spark:"creak",
    k:"x.....x...x.....",s:"............x...",h:"..x...x...x...x.",x:["tick8","x.x.x.x.x.x.x.x."]},
  /* Rush! is the one game whose band is the family: the four parts are played live in games/rush.js, and this suite only covers the scenes around it */
  rush:{bpm:112.6,root:53,scale:MAJOR,prog:[0,3,4,0],motif:[[0,0,2],[2,2,2],[4,4,3],[8,5,2],[10,4,2],[12,7,4]],lead:"brass",chord:"stab",bass:"upright",swing:.08,air:"city",spark:"chime",
    k:"x...x...x...x...",s:"..x...x...x...xx",h:"x.x.x.x.x.x.x.x.",x:["cow","x..x..x.x..x..x."]},
  chairs:{bpm:131.2,root:50,scale:MINOR,prog:[0,3,5,4],motif:[[0,4,4],[4,2,4],[8,1,4],[12,0,4]],lead:"vibes",chord:"strings",bass:"upright",swing:0,air:"hum",spark:"chime",
    k:"x.......x.......",s:"............x...",h:"....x.......x...",x:["clock","x.......o......."]},
  /* borrows the songs of Talmbout until it gets its own */
  capcity:{bpm:125,root:48,scale:DORIAN,prog:[0,3,4,0],motif:[[0,0,2],[3,2,1],[4,4,2],[7,5,1],[8,7,3],[12,4,3]],lead:"vibes",chord:"keys",bass:"upright",swing:.16,air:"city",spark:"chime",
    k:"x.....x...x.....",s:"....x.......x...",h:"x.xxx.xxx.xxx.xx",x:["cow","......x.......x."]},
  says:{bpm:125,root:48,scale:MINOR,prog:[0,3,4,3],motif:[[0,4,2],[2,5,2],[4,7,3],[8,5,1],[10,4,2],[12,2,3]],lead:"brass",chord:"keys",bass:"upright",swing:.14,air:"hum",spark:"chime",
    k:"x.....x...x.x...",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["cow","....x.......x.x."]},
  rent:{bpm:102,root:51,scale:DORIAN,prog:[0,3,0,4],motif:[[0,4,2],[3,5,1],[4,4,2],[7,2,1],[8,3,3],[12,0,2],[14,2,2]],lead:"brass",chord:"keys",bass:"upright",swing:.16,air:"city",spark:"chime",
    k:"x.....x...x..x..",s:"....x.......x..x",h:"x.x.x.xxx.x.x.x.",x:["cow","..x..x....x..x.."]},
  ladder:{bpm:110,root:53,scale:MAJOR,prog:[0,4,3,0],motif:[[0,0,2],[2,2,2],[4,4,2],[6,6,2],[8,7,4]],lead:"chip",chord:"keys",bass:"synth",swing:.05,air:"grid",spark:"zap",
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.x.x.x.x.xx",x:["tick8","x..x..x.x..x..x."]},
  buckets:{bpm:98.43,root:50,scale:MINOR,prog:[0,0,3,4],motif:[[0,4,2],[3,3,1],[4,4,2],[8,6,2],[10,4,2],[13,2,3]],lead:"brass",chord:"stab",bass:"808",swing:.14,air:"crowd",spark:"horn",
    k:"x..x..x...x.x...",s:"....x.......x...",h:"x.xxx.xxx.xxx.xx",x:["line","....x.......x.x."]},
  runback:{bpm:90,root:41,scale:MINOR,prog:[0,5,3,6],motif:[[0,0,2],[2,2,1],[3,4,3],[8,6,2],[10,4,2],[12,7,4]],lead:"brass",chord:"stab",bass:"synth",swing:.06,air:"",spark:"zap",
    k:"x...x..xx...x...",s:"....x.......x..x",h:"x.xxx.xxx.xxx.xx",x:["cow","..x...x...x..x.."]},
  ride:{bpm:97.2,root:47,scale:MINOR,prog:[0,3,4,0],motif:[[0,0,2],[3,2,1],[4,4,2],[8,5,1],[10,4,2],[12,7,4]],lead:"brass",chord:"stab",bass:"synth",swing:.05,air:"grid",spark:"zap",
    k:"x..x..x.x..x....",s:"....x.......x...",h:"x.xxx.xxx.xxx.xx",x:["line","..x...x...x..x.."]},
  /* The holidays. While one of them has the ship, its song takes the place of the ship's own (see holiday) */
  kwanzaa:{bpm:84.5,root:50,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,3],[3,2,3],[6,4,4],[12,0,4]],lead:"flute",chord:"strings",bass:"upright",swing:0,air:"hum",spark:"chime",
    k:"x.....x.x.......",s:"............x...",h:"................",x:["bongo","x..ox.o.x..ox.oo"]},
  newyear:{bpm:109.1,root:50,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,2],[2,2,2],[4,4,4],[8,6,4],[12,7,4]],lead:"brass",chord:"strings",bass:"synth",swing:0,air:"hum",spark:"chime",
    k:"x...x...x...x...",s:"....x.......x...",h:"..x...x...x...x.",x:["tick8","x...x...x...x..."]},
  dignity:{bpm:94.7,root:44,scale:MAJOR,prog:[0,3,4,0],motif:[[0,0,4],[4,2,4],[8,4,8]],lead:"brass",chord:"strings",bass:"upright",swing:0,air:"hum",spark:"chime",
    k:"x.......x.......",s:"............x...",h:"................",x:["tom","x..............."]},
  bingo:{bpm:106,root:46,scale:MAJOR,prog:[0,5,3,4],motif:[[0,0,1],[2,2,1],[4,4,2],[8,7,2],[11,4,1],[12,5,4]],lead:"brass",chord:"stab",bass:"upright",swing:.14,air:"crowd",spark:"chime",
    k:"x.....x.x...x...",s:"....x.......x...",h:"x.x.x.xxx.x.x.x.",x:["cow","..x...x...x...x."]},
  birthday:{bpm:106,root:46,scale:MAJOR,prog:[0,3,4,0],motif:[[0,0,2],[3,2,1],[4,4,2],[8,5,2],[10,4,2],[12,7,4]],lead:"brass",chord:"stab",bass:"upright",swing:.06,air:"hum",spark:"chime",
    k:"x..x....x..x....",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["cow","x..x..x...x.x..."]},
  love:{bpm:66.5,root:46,scale:MAJOR,prog:[0,5,3,4],motif:[[0,4,4],[4,2,4],[8,1,4],[12,2,4]],lead:"vibes",chord:"keys",bass:"upright",swing:.08,air:"hum",spark:"chime",
    k:"x.........x.....",s:"....x.......x...",h:"....x.......x...",x:["vinyl","................"]},
  /* The story. Its theme was brought to the ship's own key and tempo, so the strings and the feelings in saga-stage.js can play along with it.
     static: the gray coats and the Chair's room. The bosses: loud, lull (the soft ones, three songs in one) and showdown (the Chair) */
  story:{bpm:92.3,root:50,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,3],[3,4,3],[6,7,2],[8,6,4],[12,4,4]],lead:"brass",chord:"strings",bass:"808",swing:0,air:"",spark:"sonar",
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["tick8","x...x...x...x..."]},
  static:{bpm:61,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,4],[4,2,4],[8,1,6]],lead:"ghost",chord:"strings",bass:"808",swing:0,air:"",spark:"deep",dark:1,
    k:"x.........x.....",s:"............x...",h:"................",x:["heart","x.......x......."]},
  credits:{bpm:92,root:53,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,3],[3,4,3],[6,7,2],[8,6,4],[12,4,4]],lead:"brass",chord:"strings",bass:"808",swing:.05,air:"",spark:"sonar",
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["vinyl","................"]},
  heart:{bpm:67.5,root:50,scale:MINOR,prog:[0,5,2,6],motif:[[0,0,4],[4,2,4],[8,4,8]],lead:"flute",chord:"strings",bass:"upright",swing:0,air:"",spark:"chime",
    k:"................",s:"................",h:"................",x:["vinyl","................"]},
  victory:{bpm:93,root:53,scale:MAJOR,prog:[0,4,5,3],motif:[[0,0,3],[3,2,3],[6,4,2],[8,7,8]],lead:"brass",chord:"strings",bass:"808",swing:0,air:"",spark:"chime",
    k:"x...x...x...x...",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",x:["tom","x..............x"]},
  decision:{bpm:89,root:50,scale:MINOR,prog:[0,0,3,4],motif:[[0,0,2],[4,2,2],[8,1,4]],lead:"clav",chord:"trem",bass:"synth",swing:0,air:"",spark:"sonar",
    k:"x.......x.......",s:"............x...",h:"..x...x...x...x.",x:["clock","x...o...x...o..."]},
  loud:{bpm:129,root:50,scale:MINOR,prog:[0,0,5,6],motif:[[0,0,2],[2,0,1],[4,3,2],[8,4,2],[12,6,4]],lead:"brass",chord:"stab",bass:"synth",swing:0,air:"",spark:"zap",
    k:"x...x...x...x...",s:"....x.......x...",h:"..x...x...x...x.",x:["line","..x..x..x..x..x."]},
  lull:{bpm:60,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,4],[4,4,4],[8,2,8]],lead:"vibes",chord:"strings",bass:"upright",swing:0,air:"",spark:"deep",vol:.62,
    k:"................",s:"................",h:"................",x:["vinyl","................"]},
  page:{bpm:70,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,2],[2,4,2],[4,7,2],[6,4,2],[8,0,2],[10,4,2],[12,7,4]],lead:"brass",chord:"strings",bass:"808",swing:0,air:"",spark:"deep",vol:.8,
    k:"x.......x.......",s:"............x...",h:"................",x:["tom","x..............x"]},
  showdown:{bpm:70,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,4],[4,1,4],[8,4,8]],lead:"brass",chord:"strings",bass:"808",swing:0,air:"",spark:"deep",vol:.8,
    k:"x.......x.......",s:"............x...",h:"................",x:["tom","x..............x"]},
  brawl:{bpm:129,root:50,scale:MINOR,prog:[0,5,3,6],motif:[[0,0,1],[1,0,1],[2,2,2],[6,4,2],[8,3,1],[10,2,1],[12,0,4]],lead:"brass",chord:"stab",bass:"808",swing:.04,air:"",spark:"zap",
    k:"x..x..x...x.x...",s:"....x.......x..x",h:"x.xxx.xxx.xxx.xx",x:["tom","..............xx"]},
  racer:{bpm:90,root:45,scale:MINOR,prog:[0,5,6,3],motif:[[0,0,1],[2,3,1],[4,4,2],[7,3,1],[8,7,3],[12,4,2]],lead:"brass",chord:"stab",bass:"synth",swing:.03,air:"grid",spark:"zap",
    k:"x...x...x...x.x.",s:"....x.......x...",h:"xxx.xxx.xxx.xxxx",x:["line","..x..x..x..x..x."]}
};
/* what plays in each kind of scene */
const SCENES={
  quiet:{pad:.5,bass:0,dr:0,x:.25,lead:.18,arp:0},
  main:{pad:.42,bass:.5,dr:.35,x:.4,lead:.25,arp:.25},
  tension:{pad:.5,bass:.55,dr:0,x:.7,lead:0,arp:.35,pulse:1,cut:900},
  peak:{pad:.45,bass:.75,dr:.9,x:.8,lead:.55,arp:.6},
  after:{pad:.5,bass:.5,dr:.6,x:.4,lead:.6,arp:.4,major:1}
};
/* the games where somebody can't be trusted: almost nothing, then a pulse, then everything at once */
const DARK={quiet:{pad:.45,bass:0,dr:0,x:.3,lead:.2,arp:0},main:{pad:.42,bass:.35,dr:0,x:.55,lead:.24,arp:0},tension:{pad:.5,bass:.6,dr:.12,x:1,lead:.18,arp:.3,pulse:1,cut:900},peak:{pad:.5,bass:.8,dr:.75,x:1,lead:.45,arp:.6,pulse:1}};
const mixOf=c=>c.S.dark&&DARK[c.scene]||SCENES[c.scene]||SCENES.main;
let C=null,bus=null,wet=null,echo=null,noiseB=null,vol=.5,cur=null,timer=0,ducked=1;
const hz=m=>440*Math.pow(2,(m-69)/12);
function ctx(){
  if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;C=new A();
    const comp=C.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;const lim=C.createDynamicsCompressor(),trim=C.createGain();lim.threshold.value=-5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;trim.gain.value=.8;comp.connect(lim);lim.connect(trim);trim.connect(C.destination);
    bus=C.createGain();bus.gain.value=vol;bus.connect(comp);
    const n=C.sampleRate*2.6,ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
    const rv=C.createConvolver();rv.buffer=ir;wet=C.createGain();wet.gain.value=.34;wet.connect(rv);rv.connect(bus);
    echo=C.createDelay(1);const fb=C.createGain();fb.gain.value=.32;echo.connect(fb);fb.connect(echo);const eg=C.createGain();eg.gain.value=.3;echo.connect(eg);eg.connect(bus);
    noiseB=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(C.state==="suspended")C.resume().catch(()=>{});
  return C;
}
/* ---------- players ---------- */
function env(t,a,d,v,dest,rev,del){const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.setValueAtTime(Math.max(.0002,v),t+Math.max(a,d*.55));g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(dest);if(rev){const r=C.createGain();r.gain.value=rev;g.connect(r);r.connect(wet)}if(del){const e=C.createGain();e.gain.value=del;g.connect(e);e.connect(echo)}return g}
function osc(type,f,t,d,to,det){const o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d+.05);return o}
function lp(f,q,to){const x=C.createBiquadFilter();x.type="lowpass";x.frequency.value=f;x.Q.value=q||.7;x.connect(to);return x}
function hiss(t,d,v,type,f,q,to,rev){const s=C.createBufferSource();s.buffer=noiseB;s.loop=true;const b=C.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);b.Q.value=q||1;const g=env(t,.003,d,v,to,rev);s.connect(b);b.connect(g);s.start(t,Math.random()*.5);s.stop(t+d+.05);return b}
const VOICE={
  ghost(f,t,d,v,to){const g=env(t,.12,d+.5,v*.5,to,.9,.5),o=osc("sine",f*.94,t,d+.6,g);o.frequency.exponentialRampToValueAtTime(f,t+.16);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.02,t+.5);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.6);osc("triangle",f*2.003,t,d+.3,env(t,.2,d+.3,v*.08,to,.6))},
  pan(f,t,d,v,to){const g=env(t,.004,d+.4,v*.55,to,.4,.3);const o=osc("sine",f*1.02,t,d+.45,g);o.frequency.exponentialRampToValueAtTime(f,t+.03);osc("sine",f*2.01,t,d+.3,env(t,.003,d+.25,v*.34,to,.3));osc("sine",f*4.03,t,.12,env(t,.002,.12,v*.12,to))},
  chip(f,t,d,v,to){osc("square",f,t,d*.8,env(t,.002,d*.8+.03,v*.2,to,.08,.2))},
  mute(f,t,d,v,to){const g=env(t,.03,d+.12,v*.5,to,.5,.5),x=lp(f*2,3,g);x.frequency.setValueAtTime(f*1.2,t);x.frequency.linearRampToValueAtTime(f*4,t+.09);x.frequency.linearRampToValueAtTime(f*2.2,t+d);const o=osc("sawtooth",f,t,d+.1,x);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.4;lg.gain.value=f*.011;l.connect(lg);lg.connect(o.frequency);l.start(t+.12);l.stop(t+d+.2)},
  clav(f,t,d,v,to){const g=env(t,.003,Math.min(.24,d+.05),v*.6,to,.2,.3),x=lp(3200,5,g);x.frequency.setValueAtTime(3600,t);x.frequency.exponentialRampToValueAtTime(500,t+.2);osc("square",f,t,.24,x);osc("sawtooth",f*2,t,.12,x)},
  vibes(f,t,d,v,to){const g=env(t,.004,d+1.1,v*.7,to,.7,.4);osc("sine",f*2,t,d+1.1,g);const h=env(t,.002,.35,v*.22,to,.4);osc("sine",f*8,t,.35,h)},
  flute(f,t,d,v,to){const g=env(t,.06,d+.16,v*.62,to,.8,.4);const o=osc("triangle",f*2,t,d+.2,g);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5;lg.gain.value=f*.018;l.connect(lg);lg.connect(o.frequency);l.start(t+.1);l.stop(t+d+.25);hiss(t,d*.8,v*.05,"bandpass",f*4,3,to,.4)},
  brass(f,t,d,v,to){const g=env(t,.025,d+.1,v*.42,to,.5),x=lp(700,1.4,g);x.frequency.setValueAtTime(500,t);x.frequency.linearRampToValueAtTime(3200,t+.07);x.frequency.linearRampToValueAtTime(1500,t+d);[0,-9,9].forEach(c=>osc("sawtooth",f,t,d+.1,x,c));osc("sawtooth",f/2,t,d+.1,x)},
  bell(f,t,d,v,to){[[1,1],[2.76,.45],[5.4,.2]].forEach(([m,a])=>osc("sine",f*m,t,d+.9,env(t,.003,(d+.9)/m*1.4,v*a*.5,to,.7,.35)))},
  strings(f,t,d,v,to){const g=env(t,Math.min(.35,d*.3),d+.35,v*.17,to,.7),x=lp(1900,.6,g);[-8,0,8].forEach(c=>osc("sawtooth",f,t,d+.4,x,c))},
  keys(f,t,d,v,to){const g=env(t,.01,Math.min(d,2.2),v*.3,to,.4,.15);osc("sine",f,t,2.2,g);osc("triangle",f*2,t,1,env(t,.004,.6,v*.07,to,.3))},
  stab(f,t,d,v,to){const g=env(t,.005,.17,v*.3,to,.25,.25),x=lp(1500,4,g);x.frequency.setValueAtTime(2600,t);x.frequency.exponentialRampToValueAtTime(600,t+.16);osc("sawtooth",f*2,t,.2,x)},
  trem(f,t,d,v,to){const g=env(t,.02,d,v*.26,to,.6);const m=C.createGain();m.gain.value=.6;m.connect(g);osc("triangle",f,t,d,m);osc("sine",f*2,t,d,m);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=6.2;lg.gain.value=.38;l.connect(lg);lg.connect(m.gain);l.start(t);l.stop(t+d)}
};
const BASS={
  chipb(f,t,d,v,to){osc("triangle",f*2,t,.16,env(t,.002,.16,v*.75,to))},
  upright(f,t,d,v,to){const g=env(t,.008,Math.min(.75,d+.1),v*.8,to,.08),x=lp(620,1,g);osc("triangle",f,t,.8,x);osc("sine",f/2,t,.6,x);hiss(t,.03,v*.12,"bandpass",900,2,to)},
  synth(f,t,d,v,to){const g=env(t,.005,Math.min(.3,d+.04),v*.55,to),x=lp(700,6,g);x.frequency.setValueAtTime(1100,t);x.frequency.exponentialRampToValueAtTime(180,t+.22);osc("sawtooth",f,t,.34,x);osc("square",f/2,t,.34,x)},
  808(f,t,d,v,to){const g=env(t,.004,d+.35,v*1,to);const o=osc("sine",f*2.2,t,d+.4,g);o.frequency.exponentialRampToValueAtTime(f,t+.05);osc("triangle",f*2,t,.2,env(t,.002,.2,v*.16,to))}
};
const DR={
  heart(t,v,to){[0,.19].forEach((q,i)=>{const o=osc("sine",i?62:72,t+q,.22,env(t+q,.006,.22,v*(i?.7:1),to));o.frequency.exponentialRampToValueAtTime(34,t+q+.16)})},
  cow(t,v,to,hi){const g=env(t,.002,.12,v*.09,to,.15);osc("square",hi?810:560,t,.12,g);osc("square",hi?1210:845,t,.12,g)},
  tick8(t,v,to,hi){osc("square",hi?1760:1320,t,.02,env(t,.001,.025,v*.06,to))},
  k(t,v,to){const o=osc("sine",150,t,.3,env(t,.002,.3,v*.95,to));o.frequency.exponentialRampToValueAtTime(44,t+.11)},
  s(t,v,to){hiss(t,.17,v*.42,"highpass",1500,.7,to,.3);const o=osc("triangle",220,t,.12,env(t,.002,.12,v*.35,to));o.frequency.exponentialRampToValueAtTime(140,t+.1)},
  h(t,v,to){hiss(t,.045,v*.16,"highpass",8200,.8,to)},
  tom(t,v,to,hi){const o=osc("sine",hi?150:95,t,.5,env(t,.003,.5,v*.75,to,.6));o.frequency.exponentialRampToValueAtTime(hi?90:52,t+.3);hiss(t,.06,v*.12,"bandpass",400,1,to,.4)},
  clock(t,v,to,hi){hiss(t,.03,v*.4,"bandpass",hi?3400:2300,14,to,.5);osc("square",hi?2100:1500,t,.02,env(t,.001,.022,v*.07,to,.4))},
  bongo(t,v,to,hi){const o=osc("sine",hi?430:300,t,.13,env(t,.002,.14,v*.45,to,.25));o.frequency.exponentialRampToValueAtTime(hi?360:240,t+.1)},
  line(t,v,to,hi){hiss(t,hi?.09:.05,v*(hi?.3:.17),"highpass",2300,1,to,.2)},
  vinyl(t,v,to){if(Math.random()<.5)hiss(t,.012,v*.12,"bandpass",2600+Math.random()*3000,8,to)}
};
/* ---------- the room itself: a bed of air under the music, and now and then something happens out there ---------- */
let air=null,longN=null;
function wash(A,type,f,q,v,hz2,depth){if(!longN){longN=C.createBuffer(1,C.sampleRate*4,C.sampleRate);const d=longN.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.6+(Math.random()*2-1)*.4;d[i]=b*1.6}}
  const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=longN;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=v;s.connect(b);b.connect(g);g.connect(A.out);s.start(0,Math.random()*3);A.n.push(s);
  if(hz2){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=hz2;lg.gain.value=v*depth;l.connect(lg);lg.connect(g.gain);l.start();A.n.push(l)}}
function drone(A,f,v){const g=C.createGain(),x=lp(240,1,g);g.gain.value=v;g.connect(A.out);[f,f*1.006,f*1.5].forEach(q=>{const o=C.createOscillator();o.type="sawtooth";o.frequency.value=q;o.connect(x);o.start();A.n.push(o)})}
/* the lowest note of the suite, so the hum of a place is in tune with its music */
const low=A=>hz((A.id?SUITES[A.id].root:45)%12+24+(A.id&&SUITES[A.id].root%12<5?12:0));
const AIRS={
  rain(A){wash(A,"highpass",2600,.5,.09,.13,.3);wash(A,"lowpass",300,.7,.16,.07,.5)},
  hum(A){drone(A,low(A),.09);wash(A,"bandpass",420,.8,.05,.09,.4)},
  night(A){wash(A,"lowpass",520,.6,.3,.11,.8);wash(A,"bandpass",4600,22,.12,7,.9)},
  wind(A){wash(A,"bandpass",520,2.2,.2,.08,.8);wash(A,"bandpass",980,5,.06,.13,.9)},
  jungle(A){wash(A,"bandpass",5200,18,.12,9,.9);wash(A,"bandpass",3300,24,.09,5,.9);wash(A,"lowpass",400,.6,.1)},
  city(A){wash(A,"lowpass",260,.7,.3,.06,.4);wash(A,"bandpass",900,1,.03,.1,.6)},
  dream(A){wash(A,"bandpass",700,1.4,.08,.05,.8);drone(A,low(A)*2,.03)},
  grill(A){wash(A,"highpass",4200,.5,.035,11,.9);wash(A,"bandpass",520,1.2,.06,.4,.5)},
  crowd(A){wash(A,"bandpass",760,.7,.16,.07,.8);wash(A,"bandpass",1500,1.6,.05,.31,.9)},
  grid(A){drone(A,low(A),.05);wash(A,"highpass",6500,.4,.012)}
};
const rn=(a,b)=>a+Math.random()*(b-a);
const SPARK={
  horn(t,to){[233,294,349].forEach(f=>osc("sawtooth",f,t,.7,lp(1300,1,env(t,.03,.75,.035,to,.9))))},
  zap(t,to){for(let i=0;i<5;i++)osc("square",rn(180,2400),t+i*.045,.035,env(t+i*.045,.001,.04,.07,to,.5));hiss(t,.2,.08,"bandpass",3000,3,to,.4)},
  vent(t,to){hiss(t,.09,.4,"bandpass",420,9,to,.9);hiss(t+.16,.07,.28,"bandpass",300,11,to,.9);osc("triangle",92,t,.5,env(t,.003,.5,.22,to,.9));for(let i=0;i<4;i++)hiss(t+.7+i*.17,.05,.1,"bandpass",620+i*60,8,to,.9)},
  creak(t,to){const o=osc("sawtooth",70,t,.9,lp(700,8,env(t,.1,.9,.07,to,.8)));o.frequency.linearRampToValueAtTime(118,t+.5);o.frequency.linearRampToValueAtTime(84,t+.9)},
  sonar(t,to){osc("sine",1180,t,.9,env(t,.003,1,.07,to,1,.6))},
  deep(t,to){const o=osc("sine",190,t,2.2,env(t,.4,2.3,.12,to,1));o.frequency.linearRampToValueAtTime(260,t+.8);o.frequency.linearRampToValueAtTime(120,t+2.2)},
  gong(t,to){[1,1.48,2.1,2.9].forEach((m,i)=>osc("sine",98*m,t,3,env(t,.01,3,.09/(i+1),to,1)))},
  squawk(t,to){for(let i=0;i<2;i++){const o=osc("sawtooth",900,t+i*.24,.18,lp(3200,3,env(t+i*.24,.01,.19,.07,to,.7)));o.frequency.linearRampToValueAtTime(1750,t+i*.24+.06);o.frequency.linearRampToValueAtTime(720,t+i*.24+.17)}},
  radio(t,to){hiss(t,.35,.1,"bandpass",1900,2,to,.2);osc("sine",1000,t+.3,.14,env(t+.3,.004,.14,.05,to,.2))},
  chime(t,to){[0,4,7,11].forEach((n,i)=>VOICE.bell(hz(76+n+Math.round(rn(0,1))*12),t+i*rn(.1,.2),.5,.09,to))},
  laugh(t,to){for(let i=0;i<5;i++){const o=osc("triangle",330-i*22,t+i*.13,.08,env(t+i*.13,.012,.09,.06,to,.6));o.frequency.linearRampToValueAtTime(270-i*20,t+i*.13+.08)}},
  blip(t,to){[0,7,12].forEach((n,i)=>osc("square",hz(72+n),t+i*.07,.05,env(t+i*.07,.002,.06,.03,to,.3)))},
  siren(t,to){const o=osc("sine",520,t,2.4,env(t,.5,2.5,.035,to,1));for(let i=0;i<4;i++)o.frequency.linearRampToValueAtTime(i%2?520:760,t+.6*(i+1))}
};
function airOn(id){const S=SUITES[id];if(air&&air.id===id)return;airOff();if(!S||!S.air)return;const A=air={id,n:[],out:C.createGain()};A.out.gain.value=.0001;A.out.gain.exponentialRampToValueAtTime(1,C.currentTime+2);A.out.connect(bus);const real=window.GN_FX&&GN_FX.air&&GN_FX.air(id,A.out);if(real){A.real=1;A.n.push(real)}else AIRS[S.air](A);
  const again=()=>{A.t=setTimeout(()=>{if(air!==A)return;if(!A.real&&window.GN_FX&&GN_FX.air&&GN_FX.air.has(id)){airOff();return airOn(id)} /* the recording has arrived */if(C.state==="running"&&!(cur&&cur.scene==="peak"))SPARK[S.spark](C.currentTime+.05,A.out);again()},rn(5000,13000))};again()}
function airOff(){if(!air)return;const A=air;air=null;clearTimeout(A.t);const t=C.currentTime;A.out.gain.cancelScheduledValues(t);A.out.gain.setValueAtTime(Math.max(.0001,A.out.gain.value),t);A.out.gain.exponentialRampToValueAtTime(.0001,t+.8);setTimeout(()=>{A.n.forEach(x=>{try{x.stop()}catch(e){}});A.out.disconnect()},1000)}
/* ---------- the band ---------- */
const deg=(S,d,maj)=>{const sc=maj?MAJOR:S.scale,n=sc.length;return S.root+12*Math.floor(d/n)+sc[((d%n)+n)%n]};
function step(now){
  const c=cur,S=c.S,st=60/S.bpm/4;
  while(c.t<now+.18){
    const i=c.n%16,bar=Math.floor(c.n/16);
    if(i===0&&c.next){c.scene=c.next;c.next=null;fade(c)}
    const L=mixOf(c),t=c.t+(i%2?st*S.swing:0),ch=S.prog[bar%S.prog.length],m=!!L.major,to=c.out;
    if(!c.file){
      if(i===0&&L.pad){const chord=[0,2,4,L.pulse?6:7].map(k=>deg(S,ch+k,m)+12);
        if(S.chord==="stab")[0,3,6,11].forEach(q=>chord.forEach(n=>VOICE.stab(hz(n),t+q*st,.1,L.pad*.8,to)));else chord.forEach(n=>VOICE[S.chord](hz(n),t,st*15,L.pad,to));
        VOICE.strings(hz(deg(S,ch,m)),t,st*15,L.pad*.7,to)}
      if(L.bass){if(L.pulse){if(i%2===0)BASS[S.bass](hz(S.root-12),t,st,L.bass*(i%4?.45:.8),to)}else if("x.....x.x..x....".charAt(i)==="x")BASS[S.bass](hz(deg(S,ch+(i===11?4:0),m)-12),t,st*2.4,L.bass,to)}
      if(L.dr){if(S.k[i]==="x")DR.k(t,L.dr*.8,to);if(S.s[i]==="x")DR.s(t,L.dr*(i%4?.4:.8),to);if(S.h[i]==="x")DR.h(t,L.dr*(i%4?.6:1),to)}
      if(L.x&&S.x[1][i]!=="."||S.x[0]==="vinyl")DR[S.x[0]](t,L.x*.8,to,S.x[1][i]==="x");
      if(L.arp&&i%2===0&&(bar%2||c.scene==="peak"))VOICE[S.lead==="brass"||S.lead==="ghost"?"clav":S.lead==="mute"?"keys":S.lead](hz(deg(S,ch+[0,2,4,7,4,2,4,2][i/2],m)+12),t,st,L.arp*.45,to);
      if(L.lead&&bar%4>=(c.scene==="peak"||c.scene==="after"?0:2)&&bar%2===0)S.motif.forEach(([s,d,l])=>{if(s===i)VOICE[S.lead](hz(deg(S,d,m)+12),t,l*st,L.lead,to)});
    }
    c.t+=st;c.n++;
  }
}
/* recorded beds have fewer layers than the band, so quiet scenes play them from the next room */
const NEXTDOOR={quiet:[.42,1500],main:[.82,18000],tension:[.8,1100],after:[.6,18000]};
function fade(c){const F=FILES[c.id]&&FILES[c.id].main?FILES[c.id]:null,v=c.S.vol||1,n=F&&(c.scene==="tension"&&F.suspicion?null:NEXTDOOR[c.scene])||[1,18000],t=C.currentTime;
  c.lpf.frequency.cancelScheduledValues(t);c.lpf.frequency.setValueAtTime(c.lpf.frequency.value,t);c.lpf.frequency.exponentialRampToValueAtTime(n[1],t+1.2);
  c.lvl.gain.cancelScheduledValues(t);c.lvl.gain.setValueAtTime(c.lvl.gain.value,t);c.lvl.gain.linearRampToValueAtTime(n[0]*v,t+1.2);if(F)bed(c)}
let bufs={};
const BED=["main","suspicion","peak"],LAP=1.5;
/* close the loop: the bars after the loop point are laid over the opening bars, so the repeat can't be heard */
function lap(b,end){const sr=b.sampleRate,L=Math.round(end*sr),n=Math.min(Math.round(LAP*sr),b.length-L);if(n<sr*.2)return;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++){const k=i/n*Math.PI/2;d[i]=d[i]*Math.sin(k)+d[L+i]*Math.cos(k)}}}
/* files that were replaced get a new number here */
const V={aintme:3,pot:3,sort:3,court:3,heist:3,chairs:3,ride:3};
/* A game without a song of its own borrows one: Square Up has the song of the loud story bosses, and Same Page has the Chair's, the one that grows with every round */
const SAME={bingo:"birthday",goods:"uno",aintme:"heist",pot:"heist",brawl:"loud",page:"showdown",front:"copycat",think:"rules",says:"taboo",capcity:"taboo"};
function load(id,name){const k=id+"-"+name;if(!bufs[k]){const e=bufs[k]={b:null};e.p=fetch("music/games/"+(SAME[id]||id)+"-"+name+".mp3?v="+(V[id]||2)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>C.decodeAudioData(b)).then(b=>{if(BED.includes(name))lap(b,FILES[id][name]);return e.b=b}).catch(()=>null)}return bufs[k].p}
/* fetch a game's other recordings one by one while people are joining, and let go of the last game's */
async function stock(id){Object.keys(bufs).forEach(k=>{if(!["story",id,ask&&real(ask[0]),held&&held[0]].includes(k.split("-")[0]))delete bufs[k]});for(const n of Object.keys(FILES[id]||{})){if(!cur||cur.id!==id)return;await load(id,n)}}
/* recorded beds: crossfade, and keep the place in the bar when the scene changes */
function bed(c){
  const F=FILES[c.id],want=c.scene==="opening"&&F.theme?"theme":c.scene==="peak"&&F.peak?"peak":c.scene==="tension"&&F.suspicion?"suspicion":F.main?"main":null;if(!want||c.playing===want)return;c.playing=want;
  load(c.id,want).then(b=>{if(!b||cur!==c||c.playing!==want)return;c.file=true;const now=C.currentTime,s=C.createBufferSource(),g=C.createGain(),bar=240/c.S.bpm;s.buffer=b;if(BED.includes(want)){s.loop=true;s.loopStart=0;s.loopEnd=F[want]}
    const beats=BEAT[c.id],old=c.src;let at=want==="theme"?0:((now-c.t0)%(bar*4)+bar*4)%(bar*4),go=now;
    if(beats&&want!=="theme"){c.left=c.left||{};if(old&&beats[old.want]){const q=beats[old.want],pos=(old.at+Math.max(0,now-old.go))%F[old.want];go=now+(q-pos%q)%q;c.left[old.want]=Math.floor((pos+go-now)/(q*4))*q*4%F[old.want]}at=c.left[want]||0}
    g.gain.setValueAtTime(.0001,go);g.gain.exponentialRampToValueAtTime(.8,go+(beats?.35:1.1));s.connect(g);g.connect(c.lvl);
    s.start(go,at);
    if(c.src){const o=c.src;o.g.gain.cancelScheduledValues(now);o.g.gain.setValueAtTime(o.g.gain.value,now);o.g.gain.setValueAtTime(o.g.gain.value,go);o.g.gain.exponentialRampToValueAtTime(.0001,go+1.3);o.s.stop(go+1.4)}c.src={s,g,want,at,go}});
}
/* What the page asks for, and who may answer. The ship's own song ("home") makes way for a holiday's, and a story scene can hold a song of its own:
   until it lets go, whatever the page asks for waits underneath. stop() means silence for everybody. */
let ask=null,held=null;
const LOOK={newyear:"newyear",kwanzaa:"kwanzaa",mlk:"dignity",bhm:"dignity",birthday:"birthday",valentine:"love",junkanoo:"copycat"};   /* Junkanoo has a groove already: Planet Polly's, with cowbells, goatskin drums and brass */
function holiday(){const E=window.GN_EDITION,K=window.GN_KWANZAA;if(!E||!E.look)return null;const l=E.look();
  /* the candles are lit to their own song, also on the days New Year's has the ship */
  return l==="newyear"&&K&&K.busy&&K.busy()?"kwanzaa":LOOK[l]||null}
const real=id=>id==="home"&&holiday()||id;
function go(id,scene){if(!SUITES[id])return stop();ask=[id,scene];tell()}
function stop(){ask=null;halt()}
function hold(id,scene){held=id&&SUITES[id]?[id,scene||"main"]:null;tell()}
function tell(){if(!ask)return;const [i,sc]=held||ask;run(real(i),sc)}
/* the holiday can change while the ship's song is playing */
setInterval(()=>{if(cur&&ask&&!held&&ask[0]==="home"&&real("home")!==cur.id)tell()},700);
function run(id,scene){
  const S=SUITES[id];if(!ctx())return;
  if(cur&&cur.id===id){if(cur.scene!==scene&&cur.next!==scene)cur.next=scene;else if(cur.scene===scene)cur.next=null;return}
  halt();echo.delayTime.value=60/S.bpm*.75;
  const out=C.createGain(),lpf=C.createBiquadFilter(),lvl=C.createGain();lvl.connect(lpf);lpf.type="lowpass";lpf.frequency.value=18000;lpf.connect(out);out.connect(bus);out.gain.setValueAtTime(.0001,C.currentTime);out.gain.exponentialRampToValueAtTime(1,C.currentTime+1.2);
  cur={id,S,scene,next:null,out:lpf,end:out,lpf,lvl,n:0,t:C.currentTime+.12,t0:C.currentTime+.12,file:false};
  if(FILES[id])fade(cur);stock(id);airOn(id);
  clearInterval(timer);timer=setInterval(()=>{if(cur&&C.state==="running"){if(cur.t<C.currentTime-.5)cur.t=C.currentTime+.05;step(C.currentTime)}},50);
}
function halt(){airOff();if(!cur)return;const c=cur;cur=null;clearInterval(timer);const t=C.currentTime;c.end.gain.cancelScheduledValues(t);c.end.gain.setValueAtTime(Math.max(.0001,c.end.gain.value),t);c.end.gain.exponentialRampToValueAtTime(.0001,t+.7);setTimeout(()=>{if(c.src)try{c.src.s.stop()}catch(e){}c.end.disconnect()},900)}
/* bend the bed down while a cue speaks */
function dip(ms,to){if(!cur)return;const g=cur.end.gain,t=C.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(Math.max(.0001,g.value),t);g.linearRampToValueAtTime(to==null?.22:to,t+.12);g.setValueAtTime(to==null?.22:to,t+ms/1000);g.linearRampToValueAtTime(1,t+ms/1000+.8)}
/* ---------- cues ---------- */
function riser(t,d,to){const b=hiss(t,d,.2,"bandpass",300,1.2,to,.5);b.frequency.exponentialRampToValueAtTime(6500,t+d)}
function boom(S,t,v,to){DR.k(t,v,to);DR.tom(t,v,to);BASS["808"](hz(S.root-12),t,1.1,v*.55,to);hiss(t,1.3,v*.17,"highpass",5200,.5,to,.7)}
function motif(S,t,st,o){S.motif.forEach(([s,d,l])=>{const n=deg(S,d+(o.up||0),o.maj)+(o.oct==null?12:o.oct);VOICE[o.v||S.lead](hz(n),t+s*st,l*st*(o.len||1),o.vol,o.to);if(o.harm)VOICE.strings(hz(deg(S,d+(o.up||0)+2,o.maj)+(o.oct==null?12:o.oct)),t+s*st,l*st,o.vol,o.to)})}
function hearts(t,to){[0,.62,1.16].forEach((q,i)=>DR.heart(t+q,.75+i*.15,to));riser(t+.5,1.2,to)}
const CUES={
  /* Morpheus builds the place: a run of light up the scale, then the floor lands */
  boot(S,t,to,st){for(let i=0;i<20;i++)VOICE[i%2?"chip":"bell"](hz(deg(S,i*.5|0)+12),t+i*.09,.12,.2+i*.012,to);riser(t+.3,1.5,to);boom(S,t+1.85,.9,to);[0,2,4].forEach(k=>VOICE.strings(hz(deg(S,k)+12),t+1.85,1.6,.8,to));return 3.2},
  /* reveals: the room holds its breath for 1.7 seconds while the shadow stands there, then the light comes on */
  caught(S,t,to){hearts(t,to);const h=t+1.72;boom(S,h,1,to);[0,1,6,7].forEach(n=>VOICE.brass(hz(S.root+n),h,.9,.5,to));for(let i=0;i<4;i++){const o=osc("sawtooth",i%2?620:830,h+.35+i*.26,.24,lp(1900,1,env(h+.35+i*.26,.01,.25,.12,to,.4)));o.frequency.linearRampToValueAtTime(i%2?560:900,h+.58+i*.26)}[0,2,4,7].forEach(k=>VOICE.strings(hz(deg(S,k,1)+12),h+1.5,1.8,.8,to));DR.k(h+1.5,1,to);return 5},
  gotaway(S,t,to){hearts(t,to);const h=t+1.72;BASS["808"](hz(S.root-12),h,2.4,.9,to);hiss(h,1.6,.12,"highpass",3600,.5,to,.9);S.motif.forEach(([,d],i)=>{const n=hz(deg(S,d)+24);VOICE.bell(n,h+.35+i*.34,.5,.34,to);VOICE.bell(n*1.03,h+.37+i*.34,.4,.16,to)});SPARK.laugh(h+.5,to);SPARK.laugh(h+1.7,to);VOICE.ghost(hz(S.root+13),h+2,1.6,.5,to);return 5.4},
  intro(S,t,to,st){riser(t,st*8,to);boom(S,t+st*8,1,to);[0,2,4,7].forEach(k=>VOICE.strings(hz(deg(S,k)+12),t+st*8,st*26,.9,to));motif(S,t+st*8,st,{vol:.8,to,harm:1});
    motif(S,t+st*24,st,{vol:.6,to,up:2,harm:1});for(let i=0;i<8;i++)DR.tom(t+st*(32+i),.3+i*.09,to,i%2);boom(S,t+st*40,1,to);VOICE[S.lead](hz(S.root+24),t+st*40,st*10,.7,to);return st*52},
  transition(S,t,to,st){riser(t,st*6,to);for(let i=0;i<4;i++)DR.tom(t+st*(2+i),.3+i*.14,to,i%2);boom(S,t+st*6,.85,to);[0,4,7].forEach(k=>VOICE.strings(hz(deg(S,k)+12),t+st*6,st*8,.7,to));S.motif.slice(0,3).forEach(([,d],i)=>VOICE[S.lead](hz(deg(S,d)+12),t+st*(6+i*2),st*2,.6,to));return st*14},
  hit(S,t,to,st){boom(S,t,.9,to);VOICE.brass(hz(S.root),t,st*3,.5,to);return st*6},
  reward(S,t,to,st){S.motif.slice(0,4).forEach(([,d],i)=>{VOICE.bell(hz(deg(S,d,1)+24),t+i*st*1.2,st*2,.5,to);VOICE[S.lead](hz(deg(S,d,1)+12),t+i*st*1.2,st*1.2,.35,to)});[0,2,4,7].forEach((k,i)=>VOICE.bell(hz(deg(S,k,1)+24),t+st*(5+i*.35),st*7,.4,to));return st*13},
  power(S,t,to,st){riser(t,st*3,to);[0,2,4,7,9,11].forEach((k,i)=>VOICE.clav(hz(deg(S,k,1)+12),t+i*st*.5,st,.5,to));boom(S,t+st*3,.7,to);VOICE.brass(hz(deg(S,0,1)+12),t+st*3,st*4,.5,to);VOICE.brass(hz(deg(S,4,1)+12),t+st*3,st*4,.4,to);return st*9},
  danger(S,t,to,st){[0,1,0,1].forEach((k,i)=>{VOICE.brass(hz(S.root+k),t+i*st*2,st*1.8,.6,to);DR.tom(t+i*st*2,.7,to)});boom(S,t+st*8,.9,to);return st*13},
  win(S,t,to,st){boom(S,t,.9,to);motif(S,t,st,{vol:.75,to,maj:1,harm:1});motif(S,t+st*16,st,{vol:.8,to,maj:1,up:2,harm:1,v:"brass"});for(let b=0;b<2;b++)for(let i=0;i<16;i++){if(S.k[i]==="x")DR.k(t+st*(b*16+i),.7,to);if(S.s[i]==="x")DR.s(t+st*(b*16+i),.6,to);if(S.h[i]==="x")DR.h(t+st*(b*16+i),.7,to)}
    boom(S,t+st*32,1,to);[0,2,4,7,9].forEach(k=>{VOICE.brass(hz(deg(S,k,1)+12),t+st*32,st*10,.32,to);VOICE.bell(hz(deg(S,k,1)+24),t+st*(32+k*.3),st*10,.25,to)});return st*48},
  lose(S,t,to,st){[4,3,2].forEach((d,i)=>VOICE[S.lead==="clav"?"mute":S.lead](hz(deg(S,d)+12),t+i*st*3,st*2.6,.6,to));const f=hz(S.root),g=env(t+st*9,.04,st*9,.35,to,.5),x=lp(900,2,g),o=osc("sawtooth",f*1.06,t+st*9,st*9,x);o.frequency.linearRampToValueAtTime(f*.86,t+st*18);DR.tom(t+st*9,.8,to);return st*22}
};
CUES.reveal=CUES.danger;
/* which recording a cue uses, the second at which its big moment has to land (0: play it from the top), and how long it may ring on */
const REC={caught:["sting",1.72,3.4],gotaway:["gotaway",1.72,5.2],reveal:["sting",.9,3.6],intro:["intro",1.2,9],transition:["transition",.9,1.6],reward:["reward",0,3.2],win:["win",0,14]};
let cueOut=null;
/* secs: how long the picture stays up, if the cue belongs to one */
function cue(id,name,secs){
  id=real(id);
  const S=SUITES[id];if(!S||!CUES[name]||!ctx())return 0;
  if(window.GN_FX&&GN_FX.scene)GN_FX.scene(id,name);
  const st=60/S.bpm/4,out=C.createGain(),F=FILES[id],R=name==="intro"&&F&&!F.intro?["sting",id==="home"||id==="story"?.15:1.2,id==="story"?6:4.2]:REC[name],rec=R&&F&&F[R[0]]?bufs[id+"-"+R[0]]:null,b=rec&&rec.b;out.gain.value=.6;out.connect(bus);
  /* land on the beat if the bed is playing */
  let t=C.currentTime+.03;if(!b&&cur&&cur.id===id&&C.state==="running"){const q=st*2,k=(t-cur.t0)/q;t=cur.t0+Math.ceil(k)*q}
  if(cueOut&&name!=="hit"&&name!=="reward"){const o=cueOut;o.gain.cancelScheduledValues(C.currentTime);o.gain.setValueAtTime(o.gain.value,C.currentTime);o.gain.linearRampToValueAtTime(.0001,C.currentTime+.25)}
  cueOut=out;let len;
  if(b){const at=R[1]?F[R[0]]:0,from=Math.max(0,at-R[1]),wait=Math.max(0,R[1]-at),s=C.createBufferSource();
    len=Math.min(b.duration-from+wait,R[1]+R[2],name==="intro"&&secs?Math.max(3,secs+.6):99);
    s.buffer=b;s.connect(out);out.gain.setValueAtTime(from?.0001:.95,t+wait);if(from)out.gain.exponentialRampToValueAtTime(.95,t+wait+.18);out.gain.setValueAtTime(.95,t+len-1);out.gain.exponentialRampToValueAtTime(.0001,t+len);
    s.start(t+wait,from);s.stop(t+len+.1);if(name==="caught"||name==="gotaway")hearts(t,out)}
  else{len=CUES[name](S,t,out,st);if(R&&F&&F[R[0]])load(id,R[0])}
  dip(len*1000*(name==="hit"?.3:b?.72:.8),["win","lose","intro","caught","gotaway"].includes(name)?.05:.3);
  setTimeout(()=>out.disconnect(),(len+4)*1000);
  return len;
}
return {go,cue,stop,hold,
  /* get a suite's recordings ready before anything plays */
  prep(id,names){id=real(id);if(ctx())(names||Object.keys(FILES[id]||{})).forEach(n=>load(id,n))},
  has:id=>!!SUITES[id],unlock:ctx,playing:()=>cur&&{id:cur.id,scene:cur.next||cur.scene},
  /* what is playing now, for the story's music (saga-stage.js): the note it is built on (0 is C), major or minor, the length of a beat, and how far into the music we are, in seconds */
  clock(){if(!cur||C.state!=="running")return null;const now=C.currentTime,r=cur.src,q=r&&BEAT[cur.id]&&BEAT[cur.id][r.want]||60/cur.S.bpm,rec=r&&r.want!=="theme"&&r.go<=now;return {id:cur.id,root:cur.S.root%12,major:cur.S.scale===MAJOR,q,pos:rec?r.at+now-r.go:now-cur.t0}},
  volume(v){if(v===vol)return;vol=v;if(bus){const t=C.currentTime,g=bus.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+.35)}},SUITES,FILES,
  /* render a cue or a scene to samples (for checking levels) */
  async _bounce(id,what,secs){const keep=[C,bus,wet,echo,noiseB,cur];C=null;const A=window.AudioContext;window.AudioContext=function(){return new OfflineAudioContext(2,44100*secs,44100)};
    try{ctx();const S=SUITES[id];bus.gain.value=.5;if(what==="air"){AIRS[S.air]({n:[],out:bus});SPARK[S.spark](.6,bus)}else if(CUES[what])CUES[what](S,.05,bus,60/S.bpm/4);else{cur={id,S,scene:what,out:bus,lpf:lp(18000,.7,bus),n:0,t:.05,t0:.05};while(cur.t<secs-1){const x=cur.t;step(x)}}
      const b=await C.startRendering();return b}finally{window.AudioContext=A;[C,bus,wet,echo,noiseB,cur]=keep}}
};
})();
