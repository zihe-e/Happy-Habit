-- profiles (links to auth.users)
create table profiles (
  id uuid references auth.users(id) primary key,
  email text,
  created_at timestamptz default now()
);

-- todos
create table todos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  completed boolean default false,
  due_date date,
  created_at timestamptz default now()
);

-- habits
create table habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  color text default '#2563eb',
  created_at timestamptz default now()
);

-- habit_logs
create table habit_logs (
  id uuid default gen_random_uuid() primary key,
  habit_id uuid references habits(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  completed_date date not null,
  unique(habit_id, completed_date)
);

-- budget_transactions
create table budget_transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  amount numeric(10,2) not null,
  category text not null,
  description text,
  type text check(type in ('income','expense')) not null,
  date date not null,
  created_at timestamptz default now()
);

-- calendar_events
create table calendar_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  date date not null,
  time text,
  color text default '#2563eb',
  created_at timestamptz default now()
);

-- RLS
alter table profiles enable row level security;
alter table todos enable row level security;
alter table habits enable row level security;
alter table habit_logs enable row level security;
alter table budget_transactions enable row level security;
alter table calendar_events enable row level security;

create policy "Users own their profiles" on profiles for all using (auth.uid() = id);
create policy "Users own their todos" on todos for all using (auth.uid() = user_id);
create policy "Users own their habits" on habits for all using (auth.uid() = user_id);
create policy "Users own their habit_logs" on habit_logs for all using (auth.uid() = user_id);
create policy "Users own their transactions" on budget_transactions for all using (auth.uid() = user_id);
create policy "Users own their events" on calendar_events for all using (auth.uid() = user_id);
