-- WalletBook Supabase Schema + Row Level Security
-- Applied to Supabase project via migration init_walletbook_schema

-- 1. Profiles table (Personal, Family, Business, etc.)
create table if not exists public.profiles (
  id uuid primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  emoji text not null default '👤',
  color text not null default '#BBFF3D',
  created_at timestamptz not null default now()
);

-- 2. Transactions table
create table if not exists public.transactions (
  id uuid primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  amount numeric not null,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  timestamp bigint not null,
  created_at timestamptz not null default now()
);

-- Indexes for fast per-user and per-profile queries
create index if not exists idx_profiles_user_id on public.profiles(user_id);
create index if not exists idx_transactions_user_id on public.transactions(user_id);
create index if not exists idx_transactions_profile_id on public.transactions(profile_id);

-- 3. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;

-- 4. RLS Policies: Authenticated users can only access their own rows
create policy "Users can view own profiles"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own profiles"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own profiles"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own profiles"
  on public.profiles for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can view own transactions"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);
