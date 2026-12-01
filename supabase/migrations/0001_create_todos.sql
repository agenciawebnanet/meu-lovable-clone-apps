create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.todos enable row level security;

create policy "Usuarios leem apenas seus todos"
  on public.todos for select
  using (auth.uid() = user_id);

create policy "Usuarios criam apenas seus todos"
  on public.todos for insert
  with check (auth.uid() = user_id);

create policy "Usuarios atualizam apenas seus todos"
  on public.todos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios excluem apenas seus todos"
  on public.todos for delete
  using (auth.uid() = user_id);
