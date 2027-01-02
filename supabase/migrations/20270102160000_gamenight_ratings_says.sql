-- Let Says Who? (says) be rated. Apply when it goes live.
-- It names every game that was live when this was written. Read the live list first: if it holds a newer game, add that here before applying.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','brawl','rent','lawn','page','think','front','capcity','pot','aintme','says']));
