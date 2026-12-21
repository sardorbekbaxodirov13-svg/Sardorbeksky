create table if not exists public.skies (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  owner_name text not null,
  unlock_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists public.lanterns (
  id uuid primary key default gen_random_uuid(),
  sky_id uuid references public.skies(id) on delete cascade not null,
  sender_name text not null,
  relationship_label text,
  years_known int default 1 check (years_known >= 0),
  avatar_url text,
  pos_x float not null,
  color_variant text default 'amber',
  created_at timestamptz default now()
);

create table if not exists public.lantern_messages (
  lantern_id uuid primary key references public.lanterns(id) on delete cascade,
  sky_id uuid references public.skies(id) on delete cascade not null,
  body text not null
);

alter table public.skies enable row level security;
alter table public.lanterns enable row level security;
alter table public.lantern_messages enable row level security;

create policy "Public read skies" on public.skies for select using (true);
create policy "Public create skies" on public.skies for insert with check (true);
create policy "Public read lanterns" on public.lanterns for select using (true);
create policy "Public create lanterns" on public.lanterns for insert with check (true);
create policy "Public insert message" on public.lantern_messages for insert with check (true);
create policy "Read message only after unlock" on public.lantern_messages
  for select using (
    exists (
      select 1 from public.skies s
      where s.id = lantern_messages.sky_id
        and now() >= s.unlock_at
    )
  );
