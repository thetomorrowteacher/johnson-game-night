-- Let Cut It Out! (cake) be rated. Apply when it goes live. It lists every game, the ones still waiting too (bingo, says, and the arcade and park games), so the order they go live in doesn't matter.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','brawl','rent','lawn','page','bingo','says','arcade','park','cake']));
