-- weight_logs: one entry per weigh-in
create table if not exists weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  weight_kg numeric(5,2) not null,
  date date not null default current_date,
  note text,
  created_at timestamptz default now()
);

-- meal_logs: each meal/snack entry
create table if not exists meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  calories integer,
  carbs_g numeric(6,1),
  protein_g numeric(6,1),
  fat_g numeric(6,1),
  date date not null default current_date,
  note text,
  created_at timestamptz default now()
);

-- workout_logs: each exercise session
create table if not exists workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  workout_type text not null check (workout_type in ('cardio','strength','flexibility','other')),
  duration_min integer,
  calories_burned integer,
  date date not null default current_date,
  note text,
  created_at timestamptz default now()
);

-- water_logs: one row per user per day (upsert pattern)
create table if not exists water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  date date not null default current_date,
  cups integer not null default 0,
  goal_cups integer not null default 8,
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- sleep_logs: one entry per night
create table if not exists sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  date date not null default current_date,
  hours numeric(4,1) not null,
  quality integer check (quality between 1 and 5),
  created_at timestamptz default now()
);

-- RLS for all tables
alter table weight_logs enable row level security;
alter table meal_logs enable row level security;
alter table workout_logs enable row level security;
alter table water_logs enable row level security;
alter table sleep_logs enable row level security;

-- Policies (drop first to avoid duplicate errors on re-run)
drop policy if exists "users manage own weight_logs" on weight_logs;
drop policy if exists "users manage own meal_logs" on meal_logs;
drop policy if exists "users manage own workout_logs" on workout_logs;
drop policy if exists "users manage own water_logs" on water_logs;
drop policy if exists "users manage own sleep_logs" on sleep_logs;

create policy "users manage own weight_logs" on weight_logs for all using (auth.uid() = user_id);
create policy "users manage own meal_logs" on meal_logs for all using (auth.uid() = user_id);
create policy "users manage own workout_logs" on workout_logs for all using (auth.uid() = user_id);
create policy "users manage own water_logs" on water_logs for all using (auth.uid() = user_id);
create policy "users manage own sleep_logs" on sleep_logs for all using (auth.uid() = user_id);
