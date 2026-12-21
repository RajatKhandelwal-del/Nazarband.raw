-- Nazarband v2 admin: lets each photo remember its size, orientation and where it appears.
-- Run once in Supabase → SQL Editor. Safe to run twice.

alter table public.photos
  add column if not exists orientation text check (orientation in ('portrait', 'landscape', 'square')),
  add column if not exists display_size text not null default 'medium' check (display_size in ('small', 'medium', 'large')),
  add column if not exists placements text[],
  add column if not exists width integer,
  add column if not exists height integer;

-- make the new columns visible to the API straight away
notify pgrst, 'reload schema';

-- placements: NULL = show everywhere (how existing photos behave), '{}' = hidden,
-- otherwise a list of: hero, strip, featured, grid, gallery, banner
