-- Let I Got Next (arcade) be rated. Apply when it goes live, after reading the live list: it must keep every game that is there. Any game added to this check by another file must be on this list too, or that file has to be applied again.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess','buckets','runback','brawl','arcade','page','racer','ride','sort','court','heist','rent','pot','lawn','rush','chairs','think','front','capcity','aintme','says','goods']));
