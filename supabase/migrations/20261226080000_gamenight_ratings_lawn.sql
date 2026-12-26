-- Let Get Off My Lawn be rated. Apply when it goes live.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer','sort','ride','court','heist','rush','chairs','lawn']));
