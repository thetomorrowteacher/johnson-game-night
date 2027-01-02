# Game music credits

## Made with Suno

Songs made on the Johnson family's [Suno](https://suno.com) Pro account and picked by Ennis on 2026-12-23, then cut into loops and one-offs. The full songs are not in this repository.

| Song | Plays in | Files |
|---|---|---|
| Banneker 1 | The cockpit and the show opening | `home-main`, `home-theme`, `home-sting` |
| Tweakin 1 | Tweakin, while the crew investigates | `glitch-main`, `glitch-intro`, `glitch-gotaway` |
| Tweakin 2 | Tweakin, the vote and the reveal | `glitch-suspicion`, `glitch-peak`, `glitch-sting`, `glitch-win` |
| Throne of Stars | Check Yaself | `chess-main`, `chess-peak`, `chess-intro`, `chess-sting`, `chess-win` |
| The Static | Space Racer | `racer-main`, `racer-peak`, `racer-intro`, `racer-sting`, `racer-win` |
| Spades 1 | Spades | `spades-main`, `spades-peak`, `spades-intro`, `spades-sting`, `spades-win` |

These songs were made earlier on the same family account and kept on the family's own drive. Each was cut on 2026-12-23 into `main`, `peak`, `intro`, `sting` and `win`.

| Song | Plays in | Files |
|---|---|---|
| Gamma Portals | Dungeons & Johnsons | `dnd-*` |
| Alien Checkpoint | Run It Back | `runback-*` |
| Gravity Glitch Gospel | Run the Block | `floor-*` |
| Neon Halo | Buckets | `buckets-*` |
| Orbital Mindstream | Stack. Put It Back! borrows it until it has its own song (`SAME` in score.js) | `uno-*` |
| Quantum HUD Drift | Switch It | `ladder-*` |
| Quantum Menu | Secret Agenda | `agenda-*` |
| Glass Interface Drift | Vibe Check | `wave-*` |
| Alien Heart Frequencies (1) | Flaugin | `flaugin-*` |
| PS5 Hyperglass HUD | Locked In | `escape-*` |
| Gravity In Slow Motion | Talmbout | `taboo-*` |
| Alien Heart Frequencies | RuleBreakers | `rules-*` |
| Neon Ghost in My Chest | Man Gone | `mafia-*` |
| Gravity In Your Eyes | Parrot | `copycat-*` |

Twenty more were made on December 24, 2026 and cut the same way. Two takes of each were made; the one in use was picked by measuring how it holds up as a loop, not by ear. The prompts name no artist, song or film. The story song was stretched to 92.3 beats a minute, so it is in step with the story's mood music.

| Song | Plays in | Files |
|---|---|---|
| Story theme | Story scenes and episode titles | `story-*` |
| Good ending | The big endings of the story, the credits of the last episode, a won story moment | `victory-main`, `story-win` |
| Quiet ending | The tender endings of the story | `heart-*` |
| Destination vote | Choosing where the ship goes next | `decision-*` |
| End credits | The credits of an episode | `credits-main` |
| The Static | The Chair's room, and the endings that belong to the Static | `static-*` |
| The Chair | The last boss fight; it grows with every round. Same Page uses it too | `showdown-*` |
| Loud bosses | The Feedback, The Switchboard, The Yes Men, The Old Argument. Square Up plays it too (`SAME` in score.js) | `loud-*` |
| Quiet bosses | The Long Hallway, Lullaby, The House That Won't Let Go | `lull-*` |
| Order in the Court | Order in the Court | `court-*` |
| The Smallest Heist | The Smallest Heist. Don't Touch the Pot borrows it until it has its own song (`SAME` in score.js) | `heist-*` |
| Rush! | Its opening and its win. The music of a round is made in the browser, because it is timed to the taps | `rush-*` |
| Nine Chairs | Nine Chairs | `chairs-*` |
| Get It Together | Get It Together | `sort-*` |
| Kwanzaa | The ship during Kwanzaa | `kwanzaa-main` |
| New Year's | The ship on New Year's | `newyear-*` |
| Dignity | The ship on MLK Day and in Black History Month | `dignity-main` |
| Birthday | The ship on a birthday. Holler! borrows it until it has its own song (`SAME` in score.js) | `birthday-*` |
| Love | The ship on Valentine's and the anniversary | `love-main` |
| Ride Out | Ride Out | `ride-*` |

These replace the ACE Music files of the same names listed further down. A few ACE cues are still in this folder but nothing plays them: `agenda-reward`, `agenda-transition`, `chess-reward`, `chess-transition`, `dnd-reward`, `dnd-transition`, `escape-reward`, `escape-transition`, `flaugin-gotaway`, `flaugin-reward`, `flaugin-suspicion`, `flaugin-transition`, `glitch-reward`, `glitch-transition`, `home-transition`.

## Made with ACE Music

AI-generated instrumental music made with [ACE Music](https://acemusic.ai).

- **Model:** ACE Music V1 Flash (4-bit language model, MLX), `acemusic` 0.3.2
- **Route:** run locally on a Mac; no hosted API was used
- **Code licence:** Apache License 2.0
- **Model licence:** [ACE Music v1 Flash Community License Agreement](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE), Copyright (c) 2026 TimeDomain, Inc.
- **Generated audio:** the licensor claims no rights in outputs. Commercial use is allowed under USD 500,000 annual revenue. Outputs may not be used to train other AI models.
- **Attribution:** products that use the model must show "ACE Music" linked to https://acemusic.ai. This app only plays finished tracks, so showing it is a courtesy that also covers the stricter reading.

## Files

`main`, `suspicion` and `peak` are bar-aligned loops (about -16 LUFS). `theme`, `intro`, `transition`, `sting`, `gotaway`, `win` and `reward` play once. All are 112 kbps stereo MP3. Tempo and key are what the model was told to use.

### Dungeons & Dragons style adventure (`dnd`), 84 BPM, D minor

- `dnd-intro.mp3` (seed 1133): Cinematic opening title cue, storybook opening, lone wooden flute over low strings, frame drum enters, swelling to a wondrous full orchestra arrival. Same sound palette as: fantasy adventure orchestra, low strings, frame drum, wooden flute, mystery growing into wonder. Instrumental, no vocals, immediate start, clear ending, 84 BPM, D minor
- `dnd-main.mp3` (seed 1130): fantasy adventure orchestra, low strings, frame drum, wooden flute, mystery growing into wonder. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 84 BPM, D minor
- `dnd-peak.mp3` (seed 1131): epic boss battle, choir-like synth pads, war drums, surging low strings, heroic brass. More intense version of: fantasy adventure orchestra, low strings, frame drum, wooden flute, mystery growing into wonder. Instrumental, no vocals, full energy from the first bar to the last, 84 BPM, D minor
- `dnd-transition.mp3` (seed 1134): Very short scene transition cue, quick frame drum roll and rushing string sweep into a soft low hit. Same sound palette as: fantasy adventure orchestra, low strings, frame drum, wooden flute, mystery growing into wonder. Instrumental, no vocals, immediate start, clear ending, 84 BPM, D minor
- `dnd-sting.mp3` (seed 1132): Short dramatic reveal sting, war drum roll, orchestral reveal chord, choir-like synth pad swell, final impact. Instrumental, no vocals, immediate start, clear final ending, 84 BPM, D minor
- `dnd-win.mp3` (seed 1135): Victory scene cue, heroic victory fanfare, triumphant brass, soaring strings and wooden flute, war drums, joyful final chord. Same sound palette as: fantasy adventure orchestra, low strings, frame drum, wooden flute, mystery growing into wonder. Instrumental, no vocals, immediate start, clear ending, 84 BPM, D minor
- `dnd-reward.mp3` (seed 1136): Short reward and power-up cue, magical treasure discovery, sparkling harp glissando, bells and a warm wooden flute flourish, bright final chord. Same sound palette as: fantasy adventure orchestra, low strings, frame drum, wooden flute, mystery growing into wonder. Instrumental, no vocals, immediate start, clear ending, 84 BPM, D minor

### Chess RPG (`chess`), 90 BPM, C minor

- `chess-intro.mp3` (seed 1143): Cinematic opening title cue, dark castle at dawn, solo cello ostinato, distant war horns, war drums enter, growing to a massive brass and 808 arrival. Same sound palette as: epic orchestral trap, war drums, cello ostinato, restrained brass, castle siege atmosphere. Instrumental, no vocals, immediate start, clear ending, 90 BPM, C minor
- `chess-main.mp3` (seed 1140): epic orchestral trap, war drums, cello ostinato, restrained brass, castle siege atmosphere. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 90 BPM, C minor
- `chess-peak.mp3` (seed 1141): full castle siege, thundering war drums, furious cello ostinato, blaring brass, heavy trap 808s. More intense version of: epic orchestral trap, war drums, cello ostinato, restrained brass, castle siege atmosphere. Instrumental, no vocals, full energy from the first bar to the last, 90 BPM, C minor
- `chess-transition.mp3` (seed 1144): Very short scene transition cue, war drum fill, cello sweep and low brass swell into a heavy hit. Same sound palette as: epic orchestral trap, war drums, cello ostinato, restrained brass, castle siege atmosphere. Instrumental, no vocals, immediate start, clear ending, 90 BPM, C minor
- `chess-sting.mp3` (seed 1142): Short dramatic reveal sting, war drum slam, cello slash, brass blast, heavy 808 impact. Instrumental, no vocals, immediate start, clear final ending, 90 BPM, C minor
- `chess-win.mp3` (seed 1145): Victory scene cue, royal conquest victory, triumphant brass fanfare, soaring cello, thundering war drums, trap 808s, majestic final chord. Same sound palette as: epic orchestral trap, war drums, cello ostinato, restrained brass, castle siege atmosphere. Instrumental, no vocals, immediate start, clear ending, 90 BPM, C minor
- `chess-reward.mp3` (seed 1146): Short reward and power-up cue, crown awarded, regal brass flourish, shimmering bells, cello run up, bright final chord. Same sound palette as: epic orchestral trap, war drums, cello ostinato, restrained brass, castle siege atmosphere. Instrumental, no vocals, immediate start, clear ending, 90 BPM, C minor

### Tweakin (`glitch`), 88 BPM, E minor

- `glitch-intro.mp3` (seed 1033): power flickers on, lone eerie bell motif over a deep drone, glitches gather, ominous beat arrives. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. Immediate start, clear ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-main.mp3` (seed 1030): sparse and paranoid, soft ticking pulse, low humming drone, quiet eerie bell motif, distant digital glitches. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-suspicion.mp3` (seed 1037): suspicion rising, insistent bass pulse, stuttering hi-hats, nervous staccato synth, creeping dissonance. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-peak.mp3` (seed 1031): emergency vote countdown, pounding electronic drums, alarm-like synth stabs, distorted bass, frantic glitch percussion. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-transition.mp3` (seed 1034): lights cut out, digital stutter, reversed whoosh into a low metallic thud. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. Immediate start, clear ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-sting.mp3` (seed 1032): impostor exposed, sudden silence then a massive distorted bass hit, shrieking synth, metallic crash. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. Immediate start, clear ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-gotaway.mp3` (seed 1038): the impostor escapes, sinister descending bell motif, mocking detuned synth, cold low final hit. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. Immediate start, clear ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-win.mp3` (seed 1035): danger over, dark synth theme turns triumphant, confident electronic beat, bold heroic chords, strong final chord. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. Immediate start, clear ending. Instrumental, no vocals, 88 BPM, E minor
- `glitch-reward.mp3` (seed 1036): clue unlocked, glowing digital chimes over a dark bass pulse, satisfying final chord. dark sci-fi social deduction, cold detuned synth bass, glitching digital textures, hollow metallic percussion, eerie bell tones. Immediate start, clear ending. Instrumental, no vocals, 88 BPM, E minor

### Locked In (`escape`), 120 BPM, C minor

- `escape-intro.mp3` (seed 1103): Cinematic opening title cue, vault door mood, lone ticking clock, pizzicato strings creep in, low synth pulses build to a sudden locked-in arrival. Same sound palette as: heist tension, ticking clock, pizzicato strings, low synth pulses, stealthy percussion. Instrumental, no vocals, immediate start, clear ending, 120 BPM, C minor
- `escape-main.mp3` (seed 1100): heist tension, ticking clock, pizzicato strings, low synth pulses, stealthy percussion. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 120 BPM, C minor
- `escape-peak.mp3` (seed 1101): heist countdown, urgent ticking, racing staccato strings, pounding low drums, rising brass. More intense version of: heist tension, ticking clock, pizzicato strings, low synth pulses, stealthy percussion. Instrumental, no vocals, full energy from the first bar to the last, 120 BPM, C minor
- `escape-transition.mp3` (seed 1104): Very short scene transition cue, ticking clock speeds up, pizzicato run and metallic lock clunk into a low hit. Same sound palette as: heist tension, ticking clock, pizzicato strings, low synth pulses, stealthy percussion. Instrumental, no vocals, immediate start, clear ending, 120 BPM, C minor
- `escape-sting.mp3` (seed 1102): Short dramatic reveal sting, ticking clock stops, orchestral slam, low brass hit, final boom. Instrumental, no vocals, immediate start, clear final ending, 120 BPM, C minor
- `escape-win.mp3` (seed 1105): Victory scene cue, escaped in time, triumphant strings and brass, driving drums, big relief, joyful final chord. Same sound palette as: heist tension, ticking clock, pizzicato strings, low synth pulses, stealthy percussion. Instrumental, no vocals, immediate start, clear ending, 120 BPM, C minor
- `escape-reward.mp3` (seed 1106): Short reward and power-up cue, lock opens, bright pizzicato run upward, metallic click, shimmering chimes, happy final chord. Same sound palette as: heist tension, ticking clock, pizzicato strings, low synth pulses, stealthy percussion. Instrumental, no vocals, immediate start, clear ending, 120 BPM, C minor

### Secret Agenda (`agenda`), 112 BPM, E minor

- `agenda-intro.mp3` (seed 1043): Cinematic opening title cue, secret briefing, sneaky walking bass alone, bongos and vibraphone join, twangy surf guitar theme, bold brass arrival. Same sound palette as: spy jazz, twangy surf guitar, bongos, vibraphone, sneaky walking bass, cool and secretive. Instrumental, no vocals, immediate start, clear ending, 112 BPM, E minor
- `agenda-main.mp3` (seed 1040): spy jazz, twangy surf guitar, bongos, vibraphone, sneaky walking bass, cool and secretive. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 112 BPM, E minor
- `agenda-peak.mp3` (seed 1041): big band spy theme, roaring brass, fast bongos, twangy surf guitar lead, driving drums, chase scene. More intense version of: spy jazz, twangy surf guitar, bongos, vibraphone, sneaky walking bass, cool and secretive. Instrumental, no vocals, full energy from the first bar to the last, 112 BPM, E minor
- `agenda-transition.mp3` (seed 1044): Very short scene transition cue, fast bongo fill, vibraphone run and twangy guitar slide into a soft hit. Same sound palette as: spy jazz, twangy surf guitar, bongos, vibraphone, sneaky walking bass, cool and secretive. Instrumental, no vocals, immediate start, clear ending, 112 BPM, E minor
- `agenda-sting.mp3` (seed 1042): Short dramatic reveal sting, spy brass stab, twangy guitar chord, vibraphone shimmer, final hit. Instrumental, no vocals, immediate start, clear final ending, 112 BPM, E minor
- `agenda-win.mp3` (seed 1045): Victory scene cue, mission accomplished, swinging big band spy jazz, triumphant brass, twangy surf guitar, confident final chord. Same sound palette as: spy jazz, twangy surf guitar, bongos, vibraphone, sneaky walking bass, cool and secretive. Instrumental, no vocals, immediate start, clear ending, 112 BPM, E minor
- `agenda-reward.mp3` (seed 1046): Short reward and power-up cue, agent bonus, sparkling vibraphone run, cool guitar lick, brass pop, bright final chord. Same sound palette as: spy jazz, twangy surf guitar, bongos, vibraphone, sneaky walking bass, cool and secretive. Instrumental, no vocals, immediate start, clear ending, 112 BPM, E minor

### Mafia (`mafia`), 66 BPM, D minor

- `mafia-main.mp3` (seed 1000): southern gothic night suspense, lonely slide guitar, low bowed drones, night crickets ambience, soft heartbeat kick drum, sparse and dark. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 66 BPM, D minor
- `mafia-peak.mp3` (seed 1001): driving heartbeat toms, urgent slide guitar riff, swelling low strings, tense and dramatic. More intense version of: southern gothic night suspense, lonely slide guitar, low bowed drones, night crickets ambience, soft heartbeat kick drum, sparse and dark. Instrumental, no vocals, full energy from the first bar to the last, 66 BPM, D minor
- `mafia-sting.mp3` (seed 1002): Short dramatic reveal sting, huge low drum hit, slide guitar shriek, dark drone swell, final boom. Instrumental, no vocals, immediate start, clear final ending, 66 BPM, D minor

### Flaugin (`flaugin`), 78 BPM, C minor

- `flaugin-intro.mp3` (seed 1013): a single light in a dark room, cold piano notes, bowed bass rises, menacing 808 beat arrives. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. Immediate start, clear ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-main.mp3` (seed 1010): quiet and distrustful, slow 808 heartbeat, sparse cold piano notes, low bowed bass, faint muted trumpet. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-suspicion.mp3` (seed 1017): someone is lying, tightening string pulse, ticking hi-hats, creeping upright bass, uneasy muted trumpet. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-peak.mp3` (seed 1011): accusation showdown, heavy 808s, stabbing strings, hard trap drums, dramatic piano hits, growling trumpet. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-transition.mp3` (seed 1014): door slam and bass drop, quick string scrape into a low thud. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. Immediate start, clear ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-sting.mp3` (seed 1012): liar exposed, tense string rise, sudden stop, enormous 808 drop with a piano smash. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. Immediate start, clear ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-gotaway.mp3` (seed 1018): the liar walks free, sly muted trumpet phrase, slow smirking bass, cold final piano note. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. Immediate start, clear ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-win.mp3` (seed 1015): the truth comes out, swaggering 808 beat, bold trumpet fanfare, warm piano, strong final chord. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. Immediate start, clear ending. Instrumental, no vocals, 78 BPM, C minor
- `flaugin-reward.mp3` (seed 1016): evidence found, rising piano run, trumpet flourish, crisp 808 hit, satisfying final chord. dark interrogation thriller, slow menacing 808 bass, muted trumpet, bowed upright bass, cold piano, tense strings. Immediate start, clear ending. Instrumental, no vocals, 78 BPM, C minor

### Parrot (`copycat`), 118 BPM, F major

- `copycat-main.mp3` (seed 1020): Bahamian Junkanoo groove, cowbells, goatskin drums, whistles, bright brass, tropical jungle, bouncy and playful. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 118 BPM, F major
- `copycat-peak.mp3` (seed 1021): full Junkanoo parade, thunderous goatskin drums, blazing brass, rapid cowbells, whistles, high energy. More intense version of: Bahamian Junkanoo groove, cowbells, goatskin drums, whistles, bright brass, tropical jungle, bouncy and playful. Instrumental, no vocals, full energy from the first bar to the last, 118 BPM, F major
- `copycat-sting.mp3` (seed 1022): Short dramatic reveal sting, goatskin drum roll, whistle blast, bright brass fanfare hit, final cowbell crash. Instrumental, no vocals, immediate start, clear final ending, 118 BPM, F major

### RuleBreakers (`rules`), 100 BPM, A minor

- `rules-main.mp3` (seed 1050): neon synthwave gateway, pulsing arpeggio, deep sub bass, mysterious glowing pads. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 100 BPM, A minor
- `rules-peak.mp3` (seed 1051): intense synthwave, driving gated drums, soaring lead synth, fast arpeggios, powerful sub bass. More intense version of: neon synthwave gateway, pulsing arpeggio, deep sub bass, mysterious glowing pads. Instrumental, no vocals, full energy from the first bar to the last, 100 BPM, A minor
- `rules-sting.mp3` (seed 1052): Short dramatic reveal sting, rising synth sweep, massive gated drum hit, neon chord, deep sub drop. Instrumental, no vocals, immediate start, clear final ending, 100 BPM, A minor

### Taboo (`taboo`), 104 BPM, G minor

- `taboo-main.mp3` (seed 1060): hype Memphis club beat, punchy horns, handclaps, bouncing 808 bass, crowd energy, fun party. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 104 BPM, G minor
- `taboo-peak.mp3` (seed 1061): maximum hype Memphis club anthem, blaring horns, stomps and claps, heavy 808, rapid hi-hats. More intense version of: hype Memphis club beat, punchy horns, handclaps, bouncing 808 bass, crowd energy, fun party. Instrumental, no vocals, full energy from the first bar to the last, 104 BPM, G minor
- `taboo-sting.mp3` (seed 1062): Short dramatic reveal sting, club horn blast, big clap, 808 slam, final hit. Instrumental, no vocals, immediate start, clear final ending, 104 BPM, G minor

### Wave (`wave`), 80 BPM, D major

- `wave-main.mp3` (seed 1070): cosmic psychedelic soul, warm analog pads, wah guitar, lazy laid-back drums, round bass, dreamy. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 80 BPM, D major
- `wave-peak.mp3` (seed 1071): soaring psychedelic soul, fuzz wah guitar lead, big drums, swirling organ, cosmic climax. More intense version of: cosmic psychedelic soul, warm analog pads, wah guitar, lazy laid-back drums, round bass, dreamy. Instrumental, no vocals, full energy from the first bar to the last, 80 BPM, D major
- `wave-sting.mp3` (seed 1072): Short dramatic reveal sting, cosmic synth swell, wah guitar chord, shimmering chimes, big soft landing. Instrumental, no vocals, immediate start, clear final ending, 80 BPM, D major

### Spades (`spades`), 92 BPM, A minor

- `spades-main.mp3` (seed 1080): juke joint soul blues, Hammond organ, brushed drums, walking bass, clean electric guitar licks, warm and cool. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 92 BPM, A minor
- `spades-peak.mp3` (seed 1081): rowdy juke joint blues shuffle, screaming Hammond organ, biting guitar solo, hard-driving drums. More intense version of: juke joint soul blues, Hammond organ, brushed drums, walking bass, clean electric guitar licks, warm and cool. Instrumental, no vocals, full energy from the first bar to the last, 92 BPM, A minor
- `spades-sting.mp3` (seed 1082): Short dramatic reveal sting, Hammond organ slide, blues guitar bend, big ending chord with cymbal crash. Instrumental, no vocals, immediate start, clear final ending, 92 BPM, A minor

### Stack (`uno`), 108 BPM, E minor

- `uno-main.mp3` (seed 1090): block party funk, talkbox-style synthesizer lead, slap bass, handclaps, funky rhythm guitar, sunny. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 108 BPM, E minor
- `uno-peak.mp3` (seed 1091): explosive block party funk, slap bass solo, synth lead riffs, horn hits, cowbell, big drums. More intense version of: block party funk, talkbox-style synthesizer lead, slap bass, handclaps, funky rhythm guitar, sunny. Instrumental, no vocals, full energy from the first bar to the last, 108 BPM, E minor
- `uno-sting.mp3` (seed 1092): Short dramatic reveal sting, funk horn stab, slap bass pop, synth lead zap, tight final hit. Instrumental, no vocals, immediate start, clear final ending, 108 BPM, E minor

### Run the Block (`floor`), 128 BPM, D minor

- `floor-main.mp3` (seed 1110): arena game show, big drums, brass hits, electronic risers, steady driving pulse, anticipation. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 128 BPM, D minor
- `floor-peak.mp3` (seed 1111): arena game show final round, huge drums, triumphant brass, electronic risers, maximum energy. More intense version of: arena game show, big drums, brass hits, electronic risers, steady driving pulse, anticipation. Instrumental, no vocals, full energy from the first bar to the last, 128 BPM, D minor
- `floor-sting.mp3` (seed 1112): Short dramatic reveal sting, electronic riser, colossal drum hit, brass chord, crash ending. Instrumental, no vocals, immediate start, clear final ending, 128 BPM, D minor

### Switch It (`ladder`), 110 BPM, F major

- `ladder-main.mp3` (seed 1120): playful jazz-hop race, bouncy piano, upright bass, shuffling drums, light and quick. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 110 BPM, F major
- `ladder-peak.mp3` (seed 1121): fast frantic jazz-hop race, virtuosic piano runs, busy upright bass, energetic drums, horn riffs. More intense version of: playful jazz-hop race, bouncy piano, upright bass, shuffling drums, light and quick. Instrumental, no vocals, full energy from the first bar to the last, 110 BPM, F major
- `ladder-sting.mp3` (seed 1122): Short dramatic reveal sting, fast piano run upward, cymbal crash, cheerful jazz chord ending. Instrumental, no vocals, immediate start, clear final ending, 110 BPM, F major

### Home screen and show opening (`home`), 86 BPM, D minor

- `home-theme.mp3` (seed 1159): grand space adventure show opening, starship engines rise from silence, awe-filled synth chords, then a confident head-nodding beat and a memorable heroic synth and brass theme, triumphant finish. Afrofuturist cosmic soul and cinematic hip-hop, warm analog synths, deep sub bass, Rhodes piano, soaring synth lead, crisp boom bap drums, starship atmosphere. Immediate start, clear ending. Instrumental, no vocals, 86 BPM, D minor
- `home-main.mp3` (seed 1150): cruising through deep space, relaxed floating groove, shimmering stars, warm and full of wonder, gentle and unobtrusive. Afrofuturist cosmic soul and cinematic hip-hop, warm analog synths, deep sub bass, Rhodes piano, soaring synth lead, crisp boom bap drums, starship atmosphere. The full groove plays from the first bar and repeats at a steady, even level to the last bar, with no intro, no breakdown, no build and no ending. Instrumental, no vocals, 86 BPM, D minor
- `home-transition.mp3` (seed 1154): hyperspace warp jump, rising synth whoosh, engine surge into a deep soft boom. Afrofuturist cosmic soul and cinematic hip-hop, warm analog synths, deep sub bass, Rhodes piano, soaring synth lead, crisp boom bap drums, starship atmosphere. Immediate start, clear ending. Instrumental, no vocals, 86 BPM, D minor
- `home-sting.mp3` (seed 1152): title reveal, sudden bright cosmic chord, heroic brass and synth hit, deep sub boom, shimmering tail. Afrofuturist cosmic soul and cinematic hip-hop, warm analog synths, deep sub bass, Rhodes piano, soaring synth lead, crisp boom bap drums, starship atmosphere. Immediate start, clear ending. Instrumental, no vocals, 86 BPM, D minor
