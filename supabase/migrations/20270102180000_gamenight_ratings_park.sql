-- Let Front Seat (park) be rated. Apply when it goes live, not before. The list holds every other game too, so it must be the last one applied:
-- if another new game's file is applied after this one, add 'park' to it.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','brawl','rent','lawn','page','think','front','capcity','pot','aintme','says','goods','park']));
