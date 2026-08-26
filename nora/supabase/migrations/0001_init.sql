-- NORA — schema inicial do MVP
-- profiles, messages, events, tasks, transactions, recurring_bills,
-- reminders, memory_facts, daily_briefings — todas isoladas por
-- user_id = auth.uid() via RLS, igual ao padrão do CRM Veliora.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  timezone text not null default 'America/Sao_Paulo',
  locale text not null default 'pt-BR',
  onboarding_goals text[] not null default '{}',
  tracks_finance boolean not null default true,
  onboarded_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  tool_calls jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  notes text,
  recurrence_rule text,
  reminder_offsets int[] not null default '{}',
  source text not null default 'manual' check (source in ('chat', 'manual')),
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_at timestamptz,
  category text,
  recurrence_rule text,
  status text not null default 'pending' check (status in ('pending', 'done', 'postponed')),
  completed_at timestamptz,
  source text not null default 'manual' check (source in ('chat', 'manual')),
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('expense', 'income')),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null default 'outros',
  description text,
  occurred_at timestamptz not null default now(),
  source text not null default 'manual' check (source in ('chat', 'manual')),
  created_at timestamptz not null default now()
);

create table public.recurring_bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  amount numeric(12, 2) not null check (amount > 0),
  due_day smallint not null check (due_day between 1 and 31),
  category text,
  active boolean not null default true,
  last_paid_at date,
  created_at timestamptz not null default now()
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  remind_at timestamptz not null,
  recurrence_rule text,
  status text not null default 'pending' check (status in ('pending', 'sent', 'dismissed')),
  created_at timestamptz not null default now()
);

create table public.memory_facts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  fact text not null,
  category text,
  source_message_id uuid references public.messages (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.daily_briefings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  briefing_date date not null,
  period text not null check (period in ('morning', 'evening')),
  content text not null,
  data_snapshot jsonb not null default '{}',
  viewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, briefing_date, period)
);

-- Perfil criado automaticamente no signup, igual ao trigger do CRM
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS: cada usuário só enxerga o próprio dado
alter table public.profiles enable row level security;
alter table public.messages enable row level security;
alter table public.events enable row level security;
alter table public.tasks enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_bills enable row level security;
alter table public.reminders enable row level security;
alter table public.memory_facts enable row level security;
alter table public.daily_briefings enable row level security;

create policy "profiles: dono lê e edita" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "messages: dono gerencia" on public.messages
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "events: dono gerencia" on public.events
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "tasks: dono gerencia" on public.tasks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "transactions: dono gerencia" on public.transactions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "recurring_bills: dono gerencia" on public.recurring_bills
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reminders: dono gerencia" on public.reminders
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "memory_facts: dono gerencia" on public.memory_facts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "daily_briefings: dono gerencia" on public.daily_briefings
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Índices para as consultas do dashboard "Meu Dia" e do chat
create index events_user_starts_idx on public.events (user_id, starts_at);
create index tasks_user_due_idx on public.tasks (user_id, due_at);
create index transactions_user_occurred_idx on public.transactions (user_id, occurred_at);
create index reminders_user_remind_idx on public.reminders (user_id, remind_at);
create index messages_user_created_idx on public.messages (user_id, created_at);
