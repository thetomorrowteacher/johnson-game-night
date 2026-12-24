/* Recorded music for the story, one bed for each feeling, made with ACE Music. A feeling that isn't in the list gets the strings that saga-stage.js makes in code.
     name:{bars:16}   the file is music/story/<name>.mp3
   Names: calm, stress, suspense, surprise, joy, sadness, frustration, awe, relief, comedy.

   So that no two pieces ever clash, every bed follows the same plan as the ship's theme:
     key     D natural minor, or F major for the warm ones (the same seven notes). Tension comes from notes of the scale: D against E, B flat against E
     tempo   92.3 beats a minute, 4/4, starting on a downbeat. 8 bars are 20.802 seconds, 16 bars 41.603
     chords  Dm, B flat, F, C, one a bar, from bar 1. The dark ones may hold a low D under it. Any bed can then change into any other at a bar line
     tail    about 1.5 seconds after the last bar, for the crossfade
     leave out  heartbeats, big hits, lead tunes and voices: the game and the characters bring those */
window.GN_SAGA_BEDS={calm:{bars:16},stress:{bars:16},suspense:{bars:16},surprise:{bars:4},joy:{bars:16},sadness:{bars:16},frustration:{bars:16},awe:{bars:16},relief:{bars:16},comedy:{bars:16}};
