-- Let Cut It Out! (cake) be rated. Apply when it goes live. It lists every game, the ones still waiting for their go-live too, so it can't shut another one out.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','brawl','rent','lawn','page','think',
  'bingo','says','arcade','park','capcity','pot','aintme','front','cake']));
