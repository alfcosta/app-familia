-- Migration 0001: Schema inicial, RLS, funções RPC atômicas e medalhas iniciais

-- 1. Tabela de Perfis (estende auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'child')),
  display_name text not null,
  avatar_id text not null default 'avatar-star',
  points_balance integer not null default 0 check (points_balance >= 0),
  created_at timestamptz not null default now()
);

-- 2. Tabela de Tarefas
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  complexity text not null check (complexity in ('simple', 'moderate', 'complex')),
  points integer not null check (points > 0),
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. Tabela de Submissões / Entregas de Tarefas
create table if not exists public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  child_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending_review' check (status in ('pending_review', 'approved', 'partial', 'rejected')),
  photo_path text not null,
  points_awarded integer not null default 0 check (points_awarded >= 0),
  parent_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null
);

create index if not exists idx_task_submissions_child_status
  on public.task_submissions(child_id, status);
create index if not exists idx_task_submissions_submitted_at
  on public.task_submissions(submitted_at desc);

-- 4. Medalhas Virtuais
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null,
  icon text not null,
  criteria_points integer not null default 0
);

create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (child_id, badge_id)
);

-- 5. Inscrições Web Push (Notificações)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  endpoint text not null,
  subscription_json jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

-- 6. Função auxiliar para verificar papel de administrador sem recursão em RLS
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 7. Habilitar Row Level Security (RLS) em todas as tabelas
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.task_submissions enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.push_subscriptions enable row level security;

-- Políticas: profiles
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

-- Políticas: tasks
create policy "tasks_select_active_or_admin"
  on public.tasks for select
  to authenticated
  using (is_active = true or public.is_admin());

create policy "tasks_insert_admin"
  on public.tasks for insert
  to authenticated
  with check (public.is_admin());

create policy "tasks_update_admin"
  on public.tasks for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "tasks_delete_admin"
  on public.tasks for delete
  to authenticated
  using (public.is_admin());

-- Políticas: task_submissions
create policy "submissions_select_own_or_admin"
  on public.task_submissions for select
  to authenticated
  using (child_id = auth.uid() or public.is_admin());

create policy "submissions_insert_child_own"
  on public.task_submissions for insert
  to authenticated
  with check (
    child_id = auth.uid()
    and status = 'pending_review'
    and points_awarded = 0
    and reviewed_by is null
    and reviewed_at is null
  );

create policy "submissions_update_admin"
  on public.task_submissions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Políticas: badges e user_badges
create policy "badges_select_authenticated"
  on public.badges for select
  to authenticated
  using (true);

create policy "user_badges_select_own_or_admin"
  on public.user_badges for select
  to authenticated
  using (child_id = auth.uid() or public.is_admin());

-- Políticas: push_subscriptions
create policy "push_subscriptions_select_own"
  on public.push_subscriptions for select
  to authenticated
  using (user_id = auth.uid());

create policy "push_subscriptions_insert_own"
  on public.push_subscriptions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "push_subscriptions_delete_own"
  on public.push_subscriptions for delete
  to authenticated
  using (user_id = auth.uid());

-- 8. RPC Segura: Atualizar avatar do próprio usuário
create or replace function public.update_my_avatar(p_avatar_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  update public.profiles
  set avatar_id = p_avatar_id
  where id = auth.uid();
end;
$$;

-- 9. RPC Atômica: Revisão de tarefa pelos pais + crédito de pontos + desbloqueio de medalhas
create or replace function public.review_submission(
  p_submission_id uuid,
  p_status text,
  p_points_awarded integer,
  p_parent_note text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sub public.task_submissions%rowtype;
  v_awarded integer;
  v_new_balance integer;
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores podem revisar tarefas';
  end if;

  if p_status not in ('approved', 'partial', 'rejected') then
    raise exception 'Status de revisão inválido';
  end if;

  select *
  into v_sub
  from public.task_submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submissão não encontrada';
  end if;

  if v_sub.status <> 'pending_review' then
    raise exception 'Esta submissão já foi revisada';
  end if;

  v_awarded := case
    when p_status = 'rejected' then 0
    else greatest(0, coalesce(p_points_awarded, 0))
  end;

  update public.task_submissions
  set
    status = p_status,
    points_awarded = v_awarded,
    parent_note = nullif(trim(coalesce(p_parent_note, '')), ''),
    reviewed_at = now(),
    reviewed_by = auth.uid()
  where id = p_submission_id;

  update public.profiles
  set points_balance = points_balance + v_awarded
  where id = v_sub.child_id
  returning points_balance into v_new_balance;

  -- Desbloquear medalhas atingidas pelo novo saldo
  insert into public.user_badges (child_id, badge_id)
  select v_sub.child_id, b.id
  from public.badges b
  where b.criteria_points <= v_new_balance
  on conflict (child_id, badge_id) do nothing;

  return v_new_balance;
end;
$$;

-- 10. Seed inicial de Medalhas Virtuais
insert into public.badges (code, name, description, icon, criteria_points)
values
  ('first_steps', 'Primeiros Passos', 'Conquistou seus primeiros 10 pontos!', 'sparkles', 10),
  ('helper_50', 'Ajudante Dedicada', 'Alcançou 50 pontos em tarefas concluídas.', 'heart', 50),
  ('star_150', 'Estrela da Casa', 'Chegou a 150 pontos ajudando a família!', 'star', 150),
  ('organizer_300', 'Super Organizadora', 'Incríveis 300 pontos acumulados!', 'trophy', 300),
  ('master_500', 'Mestre das Tarefas', 'Conquista máxima de 500 pontos!', 'crown', 500)
on conflict (code) do nothing;
