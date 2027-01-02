-- Let Put It Back! (goods) be rated. Apply when it goes live.
-- Several new games go live on the same day. Whichever goes next must list every game that is here too.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','brawl','rent','lawn','page','think','front','capcity','pot','aintme','says','goods']));
