-- Let Buckets, Run It Back and Space Racer be rated. Apply when Buckets goes live.
alter table public.gamenight_game_ratings drop constraint gamenight_game_ratings_game_check;
alter table public.gamenight_game_ratings add constraint gamenight_game_ratings_game_check check (game = any (array[
  'flaugin','copycat','glitch','agenda','rules','taboo','wave','mafia','spades','uno','escape','floor','ladder','dnd','chess',
  'buckets','runback','racer']));
