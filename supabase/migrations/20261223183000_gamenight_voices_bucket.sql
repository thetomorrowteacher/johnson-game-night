-- Private bucket for the family's voice recordings (voice booth). No storage policies: only the gamenight-voices edge function can reach it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gamenight-voices', 'gamenight-voices', false, 3145728, array['audio/mpeg','application/json'])
on conflict (id) do nothing;
