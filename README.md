# Johnson Family Game Night

Party games on the TV, played on everyone's phones. Open the site on a TV or laptop, pick a game, and everyone joins with a 4-letter PIN or by scanning the QR code. No accounts, no app.

## Games

- **Flaugin** (Memphis slang for lying, fronting, faking it). Everyone gets the secret word except whoever is flaugin'. One-word clues, then vote. TV or one phone. Optional **Troll** (turn on in settings, 4+ players): knows the word but wins by getting voted out (+3 to the Troll, +2 to the Flauger).
- **Parrot**. Everyone gets a secret mission for a debate; the Parrot's mission is a little different, so they have to parrot everyone else. TV or one phone.
- **Tweakin**. Everyone reads the same case file, except one file has two details changed and nobody knows whose. TV or one phone.
- **Secret Agenda**. A family decision with four choices; everyone has a hidden goal. Secret first pick, debate, final vote. TV.
- **RuleBreakers**. The gate has a secret rule. Test words or numbers, watch ACCEPTED/REJECTED, pick the rule (2 guesses). TV.

Content for every game lives in `content.js`.

## How it works

- `index.html` + `app.js`: static site, served by GitHub Pages.
- Live rooms use Supabase Realtime (broadcast + presence) on the PFLX Applications project.
- Secret cards come from the `gamenight` Supabase edge function, so each phone only receives its own card. The word and Flaugin list never reach other phones until the reveal.
- Data lives in `gamenight_rooms` / `gamenight_players` (RLS on, no browser access). Rooms older than a day are cleaned up automatically.

## Sound

- Theme music: "Game Show Grind" (`theme.mp3`), supplied by the Johnsons.
- Announcer: Kenney Voiceover Pack #1 by Kenney Vleugels (kenney.nl), CC0, the same female/male voice clips PFLX uses in X-Live and Battle Arena (`announcer/`).
- Small sound effects are synthesized in the browser (`fx.js`). The big moments (fights, racing, the ship, weather, reveals, scene changes, winners) add recordings, played on the TV only (`sfx.js`), from four combined files:
  - `sfx/sprite.mp3`: effects from the Adobe Animate 2021 library, one from [Mixkit](https://mixkit.co/license/#sfxFree) and seven made with ElevenLabs.
  - `sfx/world.mp3`: ships, weather, scene changes, HUD and room sounds from Mixkit, and countdown sounds from PFLX that the Johnsons bought.
  - `sfx/run.mp3`: footsteps, vents, drums, boss voices and world backgrounds for Run It Back, made with ElevenLabs. Loaded only for that game.
  - `sfx/extra.mp3`: comedy sound bites from [Myinstants](https://www.myinstants.com) and similar. Their licenses are unknown, so take this file out before any commercial use (the top of `sfx.js` says how).

  They are for use inside the game, not to be handed out as separate sounds.
- The title film (`intro/adventures.mp4`) plays after "Come aboard", once per visit, and from "Watch the intro" in the cockpit. It is drawn in code with Dot's art (`tools/intro/`), with a cut of the ship's Suno theme and the family's ElevenLabs voice. `node tools/intro/patch.js <fonts> film out.mp4 old.mp4` redraws only the middle shots (The Chair's back, the dragon, the race, the boss, the choice) into the first cut and leaves the sound alone; `film.js` says how.

## Walkthroughs (walk.js)
The first time somebody is in the room for a game, everybody practices before the round is dealt: three to six short steps on their own phone, each one a real move from that game, while a finger does the same steps on the TV. It starts once everybody is done or has tapped Skip. When half the room is done the rest get 45 more seconds, and nothing lasts longer than 3 minutes. **Start now** on the TV skips it for the room.
- Once per person and game, remembered on the TV (`walked` in the browser's storage). Computer players are never waited on.
- The **?** at the top of a phone brings the steps back at any time, for that phone only. **Practice on the phones** in the TV's lobby runs them again for everybody.
- A new game gets its steps in `walk-steps.js`; the comment at the top lists the controls a step can use. A game without steps is dealt right away.

## Timers and settings
Each game has its own house rules, saved on the device that hosts:
- **Card study time** (Off to 1 min, default 30 sec): phones get time to study their cards, then the round starts by itself.
- **10-second countdown** before the talking starts, so nobody has to press Start.
- **Each player's turn** (Off to 2 min): every player gets their own turn in a random order; the clock moves on by itself, and the speaker can tap "I'm done" on their phone.
- **Open talk / debate timer** after the turns.
- Every stretch has **Skip** and **+30 sec** on the TV.
- Also per game: number of Flaugers or Parrots (6+ players), Tweakin details changed (1 to 3), RuleBreakers word/number mode and guesses (1 to 3).

## Music
The cockpit, the opening and every game play recorded tracks from `music/games/`, made with [Suno](https://suno.com) and [ACE Music](https://acemusic.ai) (see `music/games/CREDITS.md`). `score.js` lists them in `FILES` with the second where each loop closes or each hit lands. `BEAT` holds the beat length of each cut from a full song, so scenes change on the beat. The built-in band covers any cue without a recording. On a holiday the ship plays that holiday's song (`LOOK` in `score.js`), and `GN_SCORE.hold(id)` lets a story scene or the credits hold a song over whatever is playing until `hold(null)`. A story scene can name its own with `song` in its options. Game Show Grind (`theme.mp3`) is the fallback for the home screen. Cuts from Lofi Gameshow, Spin the Wreck, Spin the Wreck 2 and Gravity Glitch (in `music/`) play under the lobby, the deal, the talking, voting and results, with short stingers for the deal, "go", votes and wins. Music only plays on the TV, never on phones.

## Intro, transitions and ratings
- First visit each session plays the Adventures with the Johnsons logo scene (tap or any key skips), then the home screen.
- Red, gold and green bars sweep between screens, with title cards for each step: round, clues/debate, vote, reveal, and the next game.
- 5-star rating for each game, on its tile on the home screen, on players' phones after a round, and after one-phone rounds. One rating per device per game; stored in `gamenight_game_ratings`. The best-rated game gets a "Top rated" ribbon and a line under the title.

## Logging in and leaderboards
- Players tap their character to log in. The phone remembers it (`flaudjer:av`, `flaudjer:myName`); guests type a name.
- Tonight's leaderboard lives on the TV for as long as the room is open, survives a reload, and shows in the lobby on the TV and on phones.
- The all-time leaderboard is stored in `gamenight_scores`, one row per person per finished round. A family character is one person on every phone; guests go by name. Rounds that fail to save wait on the TV and are sent again.

## Save and exit
Every game has a "Save and exit" button at the top of the TV and of every phone in the round (a phone asks once more first). It keeps the whole round in the TV's browser, one save per game, and takes everybody back to the lobby. "Continue" is in the lobby and on the home screen. People are matched by phone, then character, then name, so a saved game can go on another night in a new room, with somebody missing if enough players are there. The save is used up when the game ends. One-phone games save on that phone.
A plugin game that keeps things outside `K.H.ext` or waits on a timer adds `freeze`, `thaw` and `thawed` (see "save and exit" in app.js). Flaugin's secret word lives on the server, so continuing it uses the `redeal` action of the edge function.

## Tournaments and friends
- A tournament runs tonight until somebody ends it, or for 3 days, a week or a month. It can have a planned list of games or count anything you play. While one is on, every finished round on that TV counts.
- Each has a 5-letter code. Any TV can open it with the code and keep playing. Only the TV that started it can end it. Stored in `gamenight_cups`; its rounds are rows in `gamenight_scores` with that `cup`.
- Guests who have played before, on this phone or on the all-time leaderboard, are one tap away when joining. Most games take up to 30 phones; Spades seats 4 and Stack seats 10.

## Newer games (games/*.js)
Each newer game is a plugin in `games/` that registers on `window.GN_PLUGINS`; `app.js` hands it a small toolkit (`CORE`).
- **Talmbout** (`taboo`): Taboo-style. Team Red vs. Team Green; the describer and the other team see the card on their phones; the other team buzzes banned words.
- **Vibe Check** (`wave`): Wavelength-style. A Psychic sees a secret spot on a dial and gives a clue; everyone slides a guess on their phone.
- **Man Gone** (`mafia`): Mafia-style, kid friendly. The Opps snatch at night, Big Mama protects, the Nosy Neighbor peeks; day talk and phone votes.
- **Spades** (`spades`): 4 players, partners across. Big Joker, Little Joker, then the 2 of spades on top; 2 of clubs and 2 of hearts removed. The TV shows the table, deck and books; hands stay on phones.
- **Stack** (`uno`): Uno-style. The TV shows the draw and play piles; hands stay on phones. Stack +2s and +4s, play doubles and triples, call last card or get caught. Its 29 levels switch on more rules, borrowed from the many versions of Uno: bigger draws and a 25-card limit, a deck with a dark side, an all-wild deck, dares, Uno Party cards (pointing, a pile that goes around, two people linked), jumping in, partners, trading hands, a cannon to draw from, and pairs that add up. Runs and counting up come from Phase 10 and Skip-Bo, and two modes play like those whole games: `games/stack-phase.js` (finish the phases, `mode:"phase"`) and `games/stack-count.js` (count to 12 and empty your stash, `mode:"count"`). The rules a level can set are listed at the top of `games/stack.js`. After changing a rule, run `node tools/stack-check.js` (or `node tools/stack-check.js phases` for one level): computer players play every level with 2 to 10 people, and no game may lose a card or get stuck.
- **Run the Block** (`floor`): like the TV show The Floor. Everyone owns a square and a category on the TV; the randomizer picks a challenger who duels a neighbor on chess clocks (multiple choice on phones, pass costs 3 seconds); the winner takes the loser's squares.
- **Switch It** (`ladder`): a word ladder race. Go from the START word to the GOAL word (like SHOE → FORK) by changing one letter at a time, and every step has to be a real word. Players race on their phones solo or as Team Red vs Team Green; the TV shows the race and gold match meters, never the words, until the reveal shows everyone's ladder next to the shortest one. 191 checked puzzles of 3, 4 and 5 letters.
- **Get It Together** (`sort`): a word sort for the whole crew. Sixteen words belong on four shelves, four to a shelf, and they are split up across everybody's phones, so people have to talk. A seventeenth word belongs nowhere: it comes from Blip, the small signal that ran away from the Static, and thrown out of the airlock those words add up to a message. A trip is 3, 5 or 7 of ten wings, each with its own trick (hidden shelf names, words that change phones, backwards words, a dark room), with three chances. The boards are in `games/sort-words.js`. The plugin also says how a computer player sorts (`cpu(pid)`) and lists its wings as `levels`; nothing calls those two yet.
- **Rent's Due** (`rent`): a board game about buying streets, in the family of The Landlord's Game. The town is a real 3D place seen from the street (`games/rent3d.js`): the TV looks through the eyes of whoever is moving, and each phone looks through its own player's eyes (drag to look around, arrows or the Map to visit a place). Each phone is also a wallet that can roll, buy, bid, build, pawn and trade, and building and trading work at any time. Turning down a street starts an auction with one secret bid each. Twelve towns in `games/rent-boards.js`, each with its own streets and house rule (a flood, a parade, a dragon, a rent party). Six to fourteen rounds, three chances, two to eight wallets (bigger groups share). The rules and the computer players are in `games/rent-sim.js`; `node tools/rent-check.js 5` plays every board through with every crew size and fails if a game gets stuck.
- **Order in the Court** (`court`): a silly trial, argued out loud. Two sides pick exhibits off their phones, some of them shaky, and the rest of the room is the jury. Each of the ten cases has its own house rule, and anybody can call an objection. Sahab is the judge and has three paws of patience: use them up and it is a mistrial. The cases are in `games/court-cases.js`.
- **The Smallest Heist** (`heist`): the crew is ant sized and moves as one. Every phone shows one layer of the map (guards, walls, keys, traps) and some of the arrows, so nobody can do it alone. Three rooms in a run, ten places, three chances. The maps are in `games/heist-maps.js`; every one is checked for a way out when it is built.
- **Rush!** (`rush`): a Junkanoo rush where each phone is a drum, cowbell, horn or dancer. Tap as the note meets the line; whoever holds the part is louder on the TV. Four stretches of road, three chances, ten roads. The TV plays the band live with Web Audio, so there are no recordings, and phones match its clock with a short ping. The patterns are in `games/rush-band.js`.
- **Nine Chairs** (`chairs`): a seating puzzle for the whole table. Each phone has clues nobody else can see, everybody moves the same guests, and the candles are the clock. Three courses, ten suppers, three chances. `games/chairs-seats.js` builds each table with exactly one answer.

  These four belong to season mode (`story:true` in their config): they stay off the home screen until the story finds them. They share `games/story-kit.js`, `games/story-worlds.js` (their places) and `games/story-games.css`, and all of them have computer players.
- **Buckets** (`buckets`): basketball with the phone as the ball. Hold the ball with a thumb and flick the phone (or swipe). The phone sends how hard and how straight, measured against that player's own normal shot, and the TV works out the flight under the real gravity of Neo Memphis, the Moon, Mars or Jupiter, with bounces off the rim and glass. Modes: 3-point contest, H-O-R-S-E (or C-A-T) and a two-team race where gravity switches halfway. The court is a painted 3D view on a canvas, so it needs no WebGL.
- **Run It Back** (`runback`): a side scroller where everybody runs the same 3D stage on the TV and each phone is a controller. There are 32 stages: sixteen worlds (the newest is Neon Lagos), each with its own look, sounds, tricks and boss, and a Side B of each at another hour with a new path and a tougher boss. `ORDER` in `games/run-more.js` puts them from easy to hard, and `games/run-sim.js` makes a stage meaner by its place in that list. The next stage opens when one is beaten, or after two tries (`ladder` in `app.js`, on for any game with `ladder:true`). They are the game's levels, so the trip, the votes and the saved progress in `tourney.js` and `save.js` use them. The villain is Mane Frame, who waits in the Record Vault. The crew has three chances, plus Extra Hearts. People can earn five upgrades for this game (`UPS` in `games/runback.js`). Eight run at once and bigger groups tag in, up to 30. `games/run-stages.js` holds the first ten stages as data, `games/run-more.js` builds the other twenty from pieces with a fixed seed, `games/run-moves.js` each person's special move and Sahab's four forms, `games/run-show.js` how those look, `games/run-sim.js` the rules (fixed 60 steps a second, no drawing), `games/run-cpu.js` the computer players, `games/run-worlds.js` each world's colours, sky and boss, `games/run3d.js` draws it with three.js, and `games/runback.js` is the plugin. After changing a stage, run `node tools/run-check.js` (or `node tools/run-check.js train` for one stage) to have computer players try it. Not every crew wins every time, but no crew should get stuck. `link.js` opens a direct WebRTC data channel from each phone to the TV, with the room channel carrying the handshake; if a phone can't open one, its presses go through the room channel instead.
- **Square Up** (`brawl`): a platform fighter. Up to eight fight on one arena on the TV (computer players take the empty spots, bigger groups take turns), and each phone is a controller: stick, Jump, Hit, Trick and a super. Hits don't knock anybody out by themselves; they raise a percentage that decides how far the next hit sends you, and you lose a chance when you fly past the edge. Three ways to play (`MODES`): Last One Standing, Two Teams and Record Grab (hold ten records for ten seconds). Ten arenas in `games/brawl-stages.js`, borrowed from the worlds of Run It Back and drawn by the same `games/run3d.js`; the rules and the twelve fighters (`F`) are in `games/brawl-sim.js`, the computer players in `games/brawl-cpu.js`, and what only this game draws in `games/brawl-show.js`. `node tools/brawl-check.js` plays every arena in every mode with computers and says when a fight never ends. `brawl.html` is a practice page: one phone or laptop, no room needed.
- **Same Page** (`page`): a co-op adventure on a split screen. Two crews are in two different stories, side by side on the TV, and neither can finish without the other: their switch makes your bridge, you hold the lift they ride. Ten chapters, two places each (`games/page-chapters.js`); the rooms and rules are in `games/page-sim.js`, computer partners in `games/page-cpu.js`, how the places look in `games/page-worlds.js` and the picture in `games/page3d.js`, with light, shadows, skies and glow from `games/look3d.js` (it lowers itself on a slow screen and remembers that). The TV shows one picture per crew, or up to four, one per player; the Screens button on the TV and on phones moves them (`games/page-screens.js`). A phone is a pad, holds the map its partners need, and can draw the story from behind its own player ("See it on my phone"). `node tools/page-check.js` plays every chapter with computer crews and says when one can't be finished. `page.html` is practice for one person. Music: the `showdown` set until it gets its own (`SAME` in `score.js`).
- **Space Racer** (`racer`): a race through thirteen worlds, steered by tilting the phone like a wheel (or sliding a thumb). The five easy courses are plain racing; the other eight split the road (a narrow, fast way and a wide way with the boxes) and add blasts to dodge and gaps to jump. Slide through bends to fill the boost, flip off ramps, hold two of thirteen power ups, and bolt an upgrade on to your ship before every race. Two to five laps, one course, a cup of four or five, or all thirteen. Up to four people split the TV (squares, side by side, stacked or one big, picked on the TV or a phone before a race or with "Change screens" during it; `spots()` in `games/racer.js` has the shapes); with five or more the TV shows the race from the trackside and each phone draws its own cockpit. Eight race at a time, and bigger groups go in heats, up to 30. `games/race-sim.js` holds the tracks and the rules (fixed 60 steps a second, no drawing), `games/race3d.js` draws them with three.js on the TV and on cockpit phones, `games/race-worlds.js` holds the scenery of each course, `games/race-sound.js` makes the engines, the air of each course and the power up sounds live with Web Audio, and `games/racer.js` is the plugin. It uses `link.js` like Run It Back.
- **Get Off My Lawn** (`lawn`): the whole street is sleepwalking and wants the porch light off. Everybody stands in the same front yard: the TV is the view from the porch, and each phone sees through its own person's eyes in 3D (`games/lawn3d.js`, with a map instead on phones that can't). Juice from right answers and from glowing drops grows plants that hold five lanes, slippers wake up whoever gets past them, and the Big Yawn at the end needs half the crew to answer at once. Questions can be turned off. Twelve yards in `games/lawn-stages.js`, each with its own rule (a tide, a blackout, moon hops, a bus). The questions come from Run the Block's box. Rules and computer players are in `games/lawn-sim.js`; `node tools/lawn-check.js 5` plays every yard with every crew size and fails if a game gets stuck. `lawn.html` is one yard for one person, no TV.
- **Ride Out** (`ride`): an AR-style ride from the couch. Each phone shows the room through its own camera, and the walls, floor and ceiling break away to show the ride outside; the TV is the front window. Twenty rides (ten of them real places moved to another time or planet, in `games/ride-worlds.js`), three chances for the whole couch, one to three rides in a row. `games/ride-sim.js` holds the tracks and the rules (the same seed builds the same ride on every screen), `games/ride3d.js` draws the ten worlds and the breaking walls with three.js, `games/ride-ar.js` is the camera, the motion sensor and the three-tap room measuring, and `games/ride.js` is the plugin. iPhone browsers have no WebXR, so the phone tracks where it points, not where it moves: people stay seated. The camera picture never leaves the phone. Without a camera the room is painted, without a motion sensor you drag to look, and a phone without WebGL gets two buttons. `ride.html` is the same ride for one person with only a phone. Computer players ride along (they are driven from the TV's loop). It uses `link.js` like Run It Back.
- **Locked In** (`escape`): team escape room against the clock. Every phone gets different secret clues. Eleven rooms (`games/locked-rooms.js` holds the later eight).
- **Dungeons & Johnsons** (`dnd`): a team storyline adventure in the spirit of tabletop role-playing. Ten stories, seven of them with a dragon, six heroes, votes, big-die rolls and fights on a 3D stage. Stories live in `games/dnd-stories.js` and `games/dnd-more.js`.
- **Check Yaself** (`chess`): chess as a live role-playing battle. Every phone is one or more pieces, nobody waits for a turn (or pick Take turns), pieces fight, level up and use powers.

Every game is its own place. **Adventures** (`dnd`, `glitch`, `escape`, `mafia`, `rules`, `runback`, `page`, `racer`, `ride`, `sort`, `rush`, `chairs`, `lawn`) are trips The Banneker flies to; the rest are **game nights** that Morpheus builds on board. The pieces:
- `worlds.js`: the 20 places, painted in code. Flaugin and Secret Agenda happen in rooms of The Banneker that Dot painted (`worlds/rooms/`: `vault`, `deck`, `quarters`, `chamber`). `world.js` shows them, adds the weather in the air, and runs arrivals and cut scenes.
- `missions.js`: what each game's cut scenes say and when: arrival, intro, reveals, wins and losses.
- `score.js`: the music, background sound and cues for each game, which shift with the phase of the round.
- `avatars/<id>/`: Dot's art for the family and Sahab. `face-<mood>.webp` for small spots, `<mood>.webp` for whole bodies, costumes (`hero`, `royal`, `sleuth`, `champ`), the action poses `run`, `land`, `leap`, `guard` and `surge`, and `walk.webp`, a walk of six frames side by side. `avatars.js` picks the file; on stage (`cast.js`) the family walks on, walks to a new place and runs when it is far; `FIT` says which costume a game wears.
- `avatars/ship/`: The Banneker as `core`, `rover` and `transport` with the crew inside, and `empty` for nights with guests. `worlds/story/`: the painted shots in the opening film.
- `tutorials.js`: the how-to-play film for each game, drawn from its own world and the family cartoons (`avatars/`), with a voice reading in `voice/`.
- `walk.js`, `walk-steps.js`, `walk.css`: the walkthroughs, where everybody tries a game's controls on their own phone (see below).
- `league.js`: the opening film and the "Brought back to Earth" facts.
- `tiles/`: home screen pictures, made from the world and the cartoons.

The server function source lives in `supabase/functions/gamenight/index.ts` (actions: create, join, touch, deal, dealCards, setCards, card, reveal, ratings, rate, score, leaders, cupStart, cup, cupEnd). Its table changes are in `supabase/migrations/`.

## Background and motion
`bg.js` keeps the mood of the screen; its old drifting background is off now that the ship draws the sky (`cockpit.js`). Screen changes rotate between bar, iris, stripe and curtain transitions. Everything respects reduced-motion settings.

## The home screen: the Banneker's cockpit

On a TV or laptop the home screen is the ship's cockpit (`cockpit.js`, `cockpit.css`): the crew from behind in their seats, space and other times going past the window, and each game a place on the flight console. Arrow keys, clicks or taps pick a place and Enter flies there, which presses that game's own button in `index.html`. Left alone, the ship drifts on to the next place by itself. Phones and tall screens see the same sky above the list of games. A new game needs only its `.game-tile` article; its place and year come from `missions.js`, and Morpheus' line about it from `LINES` in `cockpit.js`.

The opening plays once per visit, can be skipped, and is short on phones. People who ask their device for less motion get a still sky and no opening flight. The sky also stands behind every other screen that isn't inside a game's own world.

### The painted look

- `plates.js`: the painted picture behind each game and level place (`worlds/plates/`, 1600x900). A new game needs one: save the picture, add its name to `ALL`, and list it in `FX` if a lamp, mist or light should move in front of it. Without a painting, the scene drawn in `worlds.js` shows instead. The title cards use the same paintings, so rerun `tools/title-cards.js` after a change.
- `look.css`: the finish on panels, buttons, playing cards, the card table and small words on a painting. It is loaded last with low weight, so a game's own style wins.
- `worlds/ground/`: floors, walls, felt and walnut that repeat without a seam. `games/run3d.js` paints the ground of each stage with them (`GROUND`), and has a sky painting per stage. `games/ride3d.js` has one per ride for the TV (`SKY`).
- `games/look3d.js`: light, glow, contact shade and quality steps for the 3D games. It steps down by itself when a screen is slow.
- Dot's December 25 pack: `avatars/<who>/special-r` and `-l` (wind up, action, recovery), `avatars/sahab/form-<form>-r` and `-l`, and `games/art/boss-danfo.webp`. Cells are 256 with the feet at 243; Danfo Prime's are 512 with the feet at 490. The pack's extra run pictures repeat the three poses the game already has, so they are not used. The guests' bodies wait for Ennis' review.

`tools/title-cards.js` paints the title cards in `tiles/` from Dot's character packs (kept in Drive). Give each card its own scene and poses nobody else is using. `tools/new-poses.py` cuts the action poses, the walk and the rooms from the same packs, and `tools/story-cast.py` cuts the figures that `episodes.js`, `tutorials.js` and `cast.js` name.

`tools/dot-art.py <packs>` makes the pictures from Dot's December 24 packs. Everybody in the family has their own drawing for each direction, so never mirror them:
- `avatars/<who>/`: `walk-l` (6 frames), and `stop`, `dash`, `hit`, `use` with `-r` and `-l`. `act()` in `games/run3d.js` picks the picture and the frame. `drive.webp` is the person at the wheel in Space Racer (4 from behind, 4 from the right; from in front the face card shows).
- `games/art/`: the ten Run It Back bosses and four bots (drawn facing left only, so those are flipped when they face right), and six D&D dragons (waiting, breathing, giving up).
- `worlds/story/`: the choice plates, The Chair's room and the close-ups. `saga-shots.js` lists them in `SHOT`, `FACES` (one person, nine states on one canvas), `GROUP` and `PAIR`; `feel/` has the feelings in three poses (`dot-art.py <packs> feelings`).
- New strips need hats too: `STRIPS="walk-l stop-r" python3 tools/editions/hats.py <hats> - - christmas` makes only those, and `MOVES` in `editions.js` lists them.

## Story Mode, Free Play and the way home

- `home.js` (`GN_HOME`): the home screen asks one thing first. **Story Mode** is an episode (`saga.js`) with recording. **Free Play** opens every game, one at a time or 3, 5 or 7 in a row, without the story and without recording.
- **Home** sits next to Full screen on the TV and on phones. On the TV a running round is saved first; on a phone it asks for a second tap, and the seat is kept (Rejoin).
- **Refresh**: `home.js` looks for a newer version every five minutes by comparing the `?v=` numbers in `index.html`, so bump them with every change. The notice waits while a round, a scene or a recording is on, and nothing refreshes by itself. When an episode is over, the lobby and the phones say to refresh, and the refresh opens the next episode.
- **Voices** (`saga-mics.js`, `GN_MICS`): in Story Mode every phone is asked once whether its mic may be on. The sound goes straight from the phone to the TV (WebRTC, local network), only at story choices and big moments, and the phone shows "Recording your voice" while it does. `saga-rec.js` mixes it with the TV's sound into the one file on that computer. Nothing is uploaded, and the TV doesn't play the voices back. A browser on a phone can't record its own screen, so the picture is always the TV's.
- After a refresh in the middle of an episode the browser wants a fresh yes: press "Record this episode" in the corner.
- `GN_AFTER.push({label,run,ready})` adds a button to the "end of the episode" panel.
- **Upright and sideways**: `home.css` holds the layout for phones held sideways (`orientation:landscape` and up to 500px high). A new game's phone screen should fit 390 by 664 and 740 by 330 with every button in reach.

## Trips, levels, saving and upgrades

- `tourney.js`: the family trip. Chances, votes on the way, scenes between stops. `H.tour` and `H.run` are explained at the top.
- `lives.js` (`GN_LIVES`): chances for the games where people play against each other, one set per player or team.
- `save.js` (`GN_SAVE`): the one place for lasting progress. Named drawers, a copy on the family's phones after every round. The round in play saves itself every 8 seconds through `freeze`/`thaw` in app.js.
- `upgrades.js` (`GN_UP`): XP, ranks and upgrades. A game adds its own with `upgrades:[{id,icon,name,say,max}]`.
- `go.js` (`GN_GO`): Skip, Next and votes on every phone. A step from a game's `auto()` that carries `next:"label"` puts that button on the phones.
- `haptics.js`: a light buzz on button presses. Phones that can't vibrate from a web page (iPhones) get an invisible switch over ordinary buttons, because a real tap on a switch ticks. Game pads are left alone there, so controls stay reliable. Games send their own patterns through `navigator.vibrate`.
- `levels.js`: levels per game. `place:"id"` picks one of the worlds in `places.js`.
- `side.js`: mini games, secret dares and crew challenges. `GN_MINI.play({tag,title,sub,level})` runs one mini game and resolves with who won; `GN_SIDE` decides what a break brings. How a game is written is explained at the top.
- `side-story.js`, `side-story.css`: ten more mini games that the season finds, each on its own night (`story:true`). Until then they stay out of every random pick.
- Every mini game gives the crew three chances (`S.miss()` in `side.js`), except Show Out, which nobody can lose. A missed round costs one, running out of time costs one and buys more time.
- `side-games.js`: the first 17 mini games. `side-text.js`: their questions and words, and the dares. `side.css`: how they look on the TV and the phones.
- `boss.js` (`GN_BOSS`): the eight boss battles of the season, run by `side.js` as hidden games. `GN_BOSS.play({id})` resolves like `GN_MINI.play`, also when it's skipped. Three chances per fight: a lost round costs one and is played again, a little easier. "Boss rematch" shows up in the lobby once the story has reached one. How a boss is written is explained at the top; `boss.css` is how they look. The Chair is never seen from the front, and the Quiet can't be beaten, only held off.
- `cpu.js`: computer players. A game answers for one with `cpu(pid)`.
- `twists.js` (`GN_TWISTS`): the twist the family votes on before a round. It changes clocks, chances, points, XP, the world or the TV's look. `H.twist` is the one being played.
- `beats.js` (`GN_BEATS`): cut-ins and surprise decisions inside a round. A game names its quiet phases with `quiet:["ready"]` and its own lines with `beats:{idle:[],lead:[],last:[]}`.
- `FX.moment(name)` and `FX.place(id)` in `sfx.js`: the sounds for all of these, and what a world sounds like.
- `side.js` (`GN_SIDE`, optional): `between({kind,i,n,game,won,hearts})` returns a promise and the trip waits for it.

## Three chances

Every game is played until about three chances are gone, on a trip and in free play. An Extra Heart upgrade adds one.

- **The crew plays together** (Flaugin, Parrot, Tweakin, RuleBreakers, Man Gone, Locked In, Dungeons & Johnsons, Run It Back, Ride Out, Get It Together and the four story games): one shared count in `H.run.hearts`. A win costs nothing and leads to another level, with the same chances. Out of chances with a level beaten, the stop counts as done. With none beaten, the family is asked: three more, a mini game for one, or fly on. In a season the story asks (`GN_SAGA.out`).
- A game that counts for itself has `tour:{own:true}`, keeps the count in `H.ext.lives`, and starts with `GN_TOUR.left(id)`. In Locked In the clock running out costs one and buys more time. In Dungeons & Johnsons it's the whole party going down.
- **People play against each other**: everybody, or each team, has their own list in `H.ext.ch`. Spades: a missed bid. Talmbout It and the team race: the team that got less. Vibe Check: a guess off the colors. Run the Block: a lost duel. Switch It, the 3-point contest and Space Racer: the slower half. Chess RPG: the King goes down. H-O-R-S-E already has its letters. Whoever has the most chances left wins.
- Stack and Secret Agenda keep the list in `H.run.ch`, from hand to hand (`HANDS` in `tourney.js`).
- "How it ends" in a game's settings turns this off. On a trip, after `STAY` minutes on one game the next win ends the stop, and any phone can say "Fly on" after a win.

## Equipment and rewards (gear.js)

Everybody carries one thing for each kind of game: action (Run It Back), puzzles (Locked In), driving (Space Racer, Ride Out) and hoops (Buckets). It's chosen on the phone under "Your gear" in the lobby, or on the screen before a game that uses it.

- **Nobody needs a certain hero.** The 12 shared tools are open to everybody. The 17 signature pieces (Ennis's Mainframe Gauntlet, Esse's AR Glasses...) each do exactly what one of those tools does. Everybody starts with something in each slot, so nobody has to choose before they can play. No level needs a tool, nothing is ever sold, and no tool gives points or an answer.
- **What a tool does lives in its game**: `games/run-sim.js` (once at every gate, on the third button), `games/locked.js` (`useGear`, once a room), `games/race-sim.js` and `games/ride-ar.js` (a trade: more of one thing, less of another), `games/buckets.js` (it only tells you how far off a shot was). Computer players use the same rules. Card, word and deduction games have none.
- **Fair races**: on a trip or in a cup, Space Racer puts everybody on factory settings (`GN_GEAR.even()`).
- **Rewards** come from `GN_GEAR.round()` after every round and `GN_GEAR.trip()` at the end of a trip or an episode, both called in `tourney.js`. Six badges, and six family finds that each come home once. Every reward says what it is, who got it and why.
- **Research tokens** open somebody else's piece or a new shell for one you have. That changes the look, never the strength. A new player starts with one.
- **Three places**: your quarters (what you carry), the Legacy Vault (finds, badges, the crew's gear, also on the TV from the home screen and the lobby) and the Simulation Chamber ("Try it").
- Saved on the TV in the drawer `gear` (`save.js`). Pictures are Dot's: `tools/gear-art.py` makes `gear/*.webp`. Never flip or redraw them.
- `node tools/run-check.js <stage> 1,2,4 - gear` plays Run It Back with tools in every hand. Leave off `gear` to compare.

## Raising Sahab (sahab.js, sahab-sim.js)

Sahab the cat fell asleep on the time engine and woke up small. The family raises her again, together. Open her room by tapping her on the cockpit's dash ("Raise Sahab"), from the home screen on a phone-sized window, or from the lobby. In a room, every phone gets a "Take care of her" card in the lobby and after a round. Sahab is a girl: she and her, everywhere.

- **One Sahab for the family.** She lives on the TV in the drawer `sahab` (`save.js`). Phones send what they do (the `sahab` broadcast, `GN_SAHAB.take`) and get her back in the public state (`pub`). A phone that isn't in a room only visits.
- **Care**: belly, fun and coat. They sink slowly and never hurt her. When she's in a good mood she learns faster.
- **Train**: Catch the Dot (paws), Don't Knock It Over (poise), Copy the Cat (wits). Each takes 1 of her 5 energy, which comes back 1 every 20 minutes and 1 after every family game. Stopping early gives it back.
- **Levels and powers**: 20 levels, six looks from Pocket Sahab to Queen of the Banneker, six powers that open with treats. A power only helps with raising her. Nothing here changes another game, nothing is sold, and she can't get sick, leave or lose a level.
- **When everybody leaves** she naps and learns, or looks for treats, for up to 8 hours.
- **Gifts** (her fourth tab): one gift a day for the whole family, by the TV's own date, and every seventh is a big one with a toy. A missed day doesn't start the count again. One box at a time to guard, for 1, 4 or 12 hours; a longer wait holds more, and a box that's ready waits. The minutes left come from the TV, so a phone's clock doesn't matter.
- **Visits**: on the days of a holiday edition or a birthday, somebody docks with a rare keepsake, once a year each (`GN_EDITION.visits()`). A missed edition that is played as a backstory brings its visitor too. A birthday that is only on its way never shows here, so no date is given away. New editions work by themselves; give them a keepsake in `KEEPSAKES`. Try one with `?edition=christmas` or `?edition=birthday-coral`, but not on the family's own TV: it counts as the real visit.
- Family games feed it too: `GN_SAHAB.round({won})` after every round, called in `tourney.js`.
- A game, or the practice before one, closes her room on the phones (`GN_SAHAB.away`).
- The rules are all in `sahab-sim.js`. `node tools/sahab-check.js` plays months of them for four kinds of families and prints how fast she grows. Run it after any change to the numbers.

## Season mode: a tournament is an episode

`saga.js` (`GN_SAGA`) puts a story over a trip: cold open, decisions, time trips, side quests, reality splits, an ending and credits. Free play never uses it. `tourney.js` calls `begin`, `between` and `finale` and waits for their promises.

- The year has 60 episodes. 1 to 52 are in `saga-episodes.js`; `saga-road.js` has the last season (53 to 60), where the vote after 53 picks one of three roads for 54 to 57, the crossroads after 13, 26 and 39, the long story, 12 endings, and `NEW`: the night each new game, mini game and boss first appears.
- `saga-ways.js`: nights that start in the middle of the trouble, the ways into a game, and running out of chances. A choice opens the doors to the next games. The way in picks the level and what follows: quiet leads to a side quest, loud to the Chair's offer, odd to a jump through time. `GN_SAGA.out({i,game})` asks what to do when the chances are gone and gives `{do:"more"|"play"|"on"}`.
- `saga-shots.js`: which close-up or medium shot fits a person and a mood (think, look, worry, shock, sure, smile). Never mirror one: the logos would flip.
- Something the story hasn't reached yet is hidden: `GN_SAGA.found(id)`, `story:true` on the game or mini game. The lobby can open everything. Until a boss or mini game is built, ones we already have stand in under its name.
- `node tools/story-map.js map.html` draws the flowchart of every route from these files. It gives everything away, so keep the output out of the repo.
- `saga-episodes.js`: 52 episodes, plus quick questions per game (`QUICK`). `saga-scenes.js`: the middle of each episode. `saga-talk.js`: dialogue, places of the games, wrong turns, secret questions.
- `saga-branches.js`: eight realities ("channels"). Each has a look and its own voting rule.
- `saga-more.js` and `saga-places.js`: time trips, side quests, wild answers. **To add more, write a new file that calls `GN_SAGA_ADD({time,quest,wild,ship,wrong,deal,secret,quick,talk,place,channel})`** and load it before `saga.js`.
- `film.js` and `film.css`: the film camera for every cutscene. Each shot gets a camera move, a light that fits its feeling, and black bars. `toneOf`, `moveOf` and `beat` choose from a shot's `cue`, `mood`, `act` and words; set `tone`, `move` or `beat` on a shot to choose yourself. Once in a scene the picture and the sound go away right before the big moment (`beat`), then `GN_SAGA_STAGE.hit()` lands it. Trip scenes go wide, then cut to a face. Reduced motion keeps the light and drops the movement and the black.
- `feel.js` and `feel.css`: what a decision feels like. Each question has a feeling (calm, stress, suspense, surprise, joy, sadness, frustration, awe, relief, comedy), from `feel` on the question or else from its words. Tense ones get a heartbeat with the edge of the screen breathing on the same beat, on the TV and quietly on phones, and it lets go when the choice is made. Ordinary votes have neither. Jump scares (`scare`) are on from the start (Ennis, December 24), the host can turn them off, and they come once a night at most, and never inside a decision. The start card has "Feelings: full, gentle, still" and "Jump scares", and any phone can press "Calm the screen" during a tense question. Reduced motion means still.
- Feelings in three poses: `GN_SAGA_SHOTS.act(who, feeling)` in `saga-shots.js` plays the wind-up, the big pose and how it settles (`worlds/story/feel/`, one strip per person and feeling, 362 pixels a pose). They are small, so they are for rows of people (`row:true` on a shot, or `who2`), for everybody's jump after a fright, and for phones, where each person sees themselves feel what the room feels. Whoever fills the TV gets one of the big drawings. Guests keep their own drawing.
- `PAIR` in `saga-shots.js`: seven close-ups of two people together, for ordinary questions and for the first line of a talk between those two.
- `photo:1` on an episode shows `worlds/story/photo.webp` near the end of the story. It gives the ending away, so don't show it around.
- `puppet.js`: bends one drawing so it breathes, looks around, blinks, talks and reacts. A new drawing needs a line in `RIG` (where the neck, eyes and mouth are) or it only breathes. The `<who>-close-mouth-…` drawings are real mouth shapes and take turns while somebody talks.
- `saga-beds.js`: recorded story music, one bed for each feeling. All ten are in, made with ACE Music (`music/story/`, approved by Ennis on December 24); a feeling that isn't listed gets strings made in code. Rules, so nothing clashes: D minor or F major, 92.3 beats a minute, the chords Dm, B flat, F, C, one a bar. Beds change into each other on the bar line and keep their place in the phrase. A game's own music in another key or tempo is silent while story music plays, and comes back after the last chord has rung out. Short story sounds are moved to the key of whatever is playing.
- The music under a scene (`under`, `level`, `riser`, `cutoff`, `hit` in `saga-stage.js`) climbs from the first shot to the last, and turns up in the last seconds of a decision.
- `saga-stage.js`: the story's sounds (made in code, plus `sfx.js`), effects on canvas, and the painted places.
- `saga-rec.js`: records the TV tab to a file on that computer, and short voice clips from phones. Clips go to the TV only and are gone when it closes.
- `saga-voices.js`: which lines have a recorded voice. Put clips in `voice/cast/<id>.mp3` and run `node tools/saga-lines.js --write`. `node tools/saga-lines.js coral` prints one person's lines.
- `keep.js` (`GN_KEEP`): after the last stop, the family makes a graphic novel or a cartoon of the night. It writes each night down as it happens (scenes, decisions, how the stops went; the last 20 nights, in `gn-keep` on that device), `book()` picks the moments, and `open()` is the maker. The TV sends the night to the phones (`book`), so every phone makes its own; nothing goes to a server. `row()` is the pair of buttons after a trip, `button()` the shelf on the season card, `playing()` is true while the maker, the reader or the player is open.
- `keep-art.js` draws the pictures for both: figures, places, balloons, captions, three looks. `keep-comic.js` lays out pages (tall and wide, again when the screen turns) and writes the PDF. `keep-toon.js` paints the cartoon as a function of time, tall or wide, and saves it by recording it once while it plays.
- A new kind of scene shows up by itself if it goes through `scene()` or `ask()`. A shot that needs its own picture gets one in `frames()`.
- The season lives in the `saga` drawer of `GN_SAVE`. Things are kept by name, because a player's id changes when a trip is picked up again.
- `node tools/check-saga.js` checks that nothing is missing and every line fits.

The story's rules: the Static is a very old, polite organization that wants every world to be quiet. Its head sits in a chair and is never seen from the front. Blip is the small signal that got away from it. Nothing in the story says when the family was somewhere or where they live.

## Birthday adventures (party.js)
A small story of its own around somebody's birthday: three parts for the days before, and the party on the day. It shows up on the first screen and in the lobby while the edition is that person's birthday, and it needs at least one phone.
- **A part** is a scene, a choice on the phones, a mini game (`side.js`), a scene, a second choice and a second mini game. Losing a mini game changes the story, never stops it. At the party the birthday person makes one choice alone, if they are on a phone.
- **The party remembers** the second choice of every part. That is kept on the TV in the `party` drawer of `GN_SAVE`, by year.
- **It never touches the season:** no episode number, no scenes, nobody from its story.
- **Written so far:** Coral. Anybody else is one more entry in `STORIES`. This file is public, so no dates, ages or places.
- **Trying it:** `?edition=birthday-coral-soon` for the days before, `?edition=birthday-coral` for the day.

## Special editions (editions.js)
On a holiday the game dresses up by itself, and when the days are over it goes back to normal by itself. **Christmas** runs December 1 to 25, **Kwanzaa** December 26 to January 1, **New Year's** December 31 and January 1, and each of the four has a **birthday** edition that starts to go up days ahead.
- **What changes:** the opening film (`intro/adventures-christmas.mp4`: hats, lights on the ship, a ribbon on the title, snow, sleigh bells), the cockpit, the four rooms of the ship, and everybody's hat, guests and the cat included. The first time an edition comes up on a screen, a greeting says so.
- **What never changes:** the season. Its scenes, choices, episode number and progress don't know what day it is, and in a story scene everybody wears what they always wear.
- **The date** is always on the home screen: at the top of the cockpit on a TV (with the year of the place beside it, when that place has one), under the title on a phone. `today()` in `cockpit.js` writes it and changes it at midnight.
- **The countdown** is under the date: Christmas all of December, New Year's from December 26 (hours and then minutes on the last evening), and the last week before MLK Day and Valentine's Day. An edition gets one with `to` in `EDS`. The birthday lookup sends names and never a number of days, so birthdays have none.
- **The day** is read from the TV's own clock. Phones in the room wear what the TV wears (`ed` in `publicState()`). A screen that stays on changes over at midnight, but only from the home screen, never in a game.
- **Turning it off:** "Normal look" at the top of the cockpit, or under the logo on a phone. It stays off until the next edition.
- **Trying one on any day:** add `?edition=christmas` to the address, or `?edition=none`.
- **Kwanzaa** (`kwanzaa.js`): one principle a day. "Habari gani?" comes up once a day, somebody lights that day's candle, and the screen says the principle, how to say it, what it means and one thing to talk about. The facts and where they were checked are at the top of the file. Kwanzaa isn't mixed with other holidays: no hats and no jokes, and when New Year's has the ship its candle keeps a screen of its own. Try a day with `?edition=kwanzaa&day=3`.
- **MLK Day** (`today.js`): Saturday to Monday around the third Monday of January, worked out for every year. One true story a day, one thing to talk about, and a promise the family picks for its "day on", which then hangs on a board in the cockpit. The rules for writing about real people, and the sources, are at the top of the file. Try a day with `?edition=mlk&day=2`.
- **Black History Month** (`history.js`, shown by `today.js`): all of February, a real person a day, and the garland changes every week: the sky, makers, voices, movers. Every person has the page their facts were checked against in a comment above them. A new line needs a source, a quote needs an exact one, and no photos or recordings unless somebody has checked who owns them. Try a day with `?edition=bhm&day=13`.
- **Valentine's Day** visits on February 13 and 14, and that day's story stays on its button. **The anniversary** has no date here, like the birthdays; the server says when it is.
- **Backstories:** an edition is "played" when a round on the TV ends while it is on. If its days go by without that, a "Backstory" button waits on the home screen and takes the ship back to it until it has been played. Newer editions still set the look. It is saved with the family's progress (`GN_SAVE`, drawer `editions`), so the phones carry a copy. Games on one phone don't count. A birthday with a story of its own counts once its party was played.
- **Birthdays:** everybody wears a party hat and the birthday person wears a crown. The dates are private and this repository is public, so they are not in it: the TV asks the `gamenight-today` function whose day it is, and whose is on its way, and it answers with names or nothing. When a holiday falls in that week the holiday has the ship, and the birthday adventure keeps its button. In the lead-up everybody wears a party hat; the crown and the cake come out on the day. The dates sit in the `gamenight_days` table, entered by hand. Try one with `?edition=birthday-coral` (or `eden`, `ennis`, `essence`).
- **Adding one:** an entry in `EDS` with its days, words and `sets` (which folder of `editions/` has which pictures, under the same names as the normal ones; `party` has a party hat for everybody), and its own styles under `.ed-<look>`. `GN_EDITION.art(path)` gives the dressed-up picture when there is one, and the normal one when there isn't.
- **The art** is drawn in code on top of Dot's pictures by `tools/editions`: `hat.js` then `hats.py` (hats on every pose; places in `hats.json`; also `party` and `crown`), `party-art.js` (New Year's and birthdays, `ships.js`, `rooms.js`, `cockpit-art.js`, and for the film `film-track.py`, `film-art.js`, `film.py` and `film-bells.py`. The tune in the film is Jingle Bells (James Pierpont, 1857), which is free to use.
