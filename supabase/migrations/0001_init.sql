-- Minerva schema. Run in the Supabase SQL editor or via `supabase db push`.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- Create an empty profile on sign-up; the user picks a username during onboarding.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.books (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('openlibrary', 'google', 'goodreads')),
  source_id text not null,
  title text not null,
  authors text[] not null default '{}',
  cover_url text,
  isbn text,
  page_count int,
  published_year int,
  created_at timestamptz not null default now(),
  unique (source, source_id)
);
create index books_isbn_idx on public.books (isbn);
create index books_title_idx on public.books (lower(title));

create table public.shelf_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  status text not null default 'want' check (status in ('want', 'reading', 'read')),
  rating int check (rating between 1 and 5),
  note text,
  started_at date,
  finished_at date,
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);
create index shelf_items_user_idx on public.shelf_items (user_id, status);

-- Per-user daily suggestion counter.
create table public.suggestion_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

-- Optional user-supplied Anthropic key. RLS is on with NO policies, so only the
-- service role (server code) can read or write it. It never reaches the browser.
create table public.user_secrets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  anthropic_api_key text
);

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.shelf_items enable row level security;
alter table public.suggestion_usage enable row level security;
alter table public.user_secrets enable row level security;

-- profiles: own row always; anyone can read public profiles that have a username.
create policy "profiles read" on public.profiles for select
  using (id = auth.uid() or (is_public and username is not null));
create policy "profiles update own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- books: world-readable snapshots; signed-in users may add new ones.
create policy "books read" on public.books for select using (true);
create policy "books insert" on public.books for insert to authenticated with check (true);

-- shelf_items: owner full access; public read when the owner's profile is public.
create policy "shelf own all" on public.shelf_items for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "shelf public read" on public.shelf_items for select
  using (exists (select 1 from public.profiles p
                 where p.id = shelf_items.user_id and p.is_public and p.username is not null));

-- Atomically consume one daily suggestion. Returns false when over the limit.
create function public.consume_suggestion(max_per_day int) returns boolean
language plpgsql security definer set search_path = public as $$
declare used int;
begin
  if auth.uid() is null then return false; end if;
  insert into public.suggestion_usage (user_id, day, count)
  values (auth.uid(), current_date, 0) on conflict do nothing;
  update public.suggestion_usage set count = count + 1
  where user_id = auth.uid() and day = current_date and count < max_per_day
  returning count into used;
  return used is not null;
end $$;
grant execute on function public.consume_suggestion(int) to authenticated;

create function public.username_available(name text) returns boolean
language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.profiles where username = lower(name));
$$;
grant execute on function public.username_available(text) to authenticated;
