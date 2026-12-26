-- Let Same Page be rated. Apply when it goes live. The other waiting games are on the list too: Square Up (brawl), Rent's Due (rent) and Get Off My Lawn (lawn).
-- Their own files leave this one out, so if one of them is applied after this, apply this again.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','brawl','rent','lawn','page']));
