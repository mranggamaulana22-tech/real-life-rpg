alter table public.projects
  add column if not exists langkah jsonb not null default '[]'::jsonb;
