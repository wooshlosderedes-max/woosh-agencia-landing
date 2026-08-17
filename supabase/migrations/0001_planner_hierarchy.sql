-- Planificador tipo Notion — v2: jerarquía Grupo → Página → Base de datos → Ítem,
-- roles admin/cliente con RLS real, y propiedades configurables por base de datos.
-- Ver plan: C:\Users\rodri\.claude\plans\concurrent-gathering-walrus.md
-- Reemplaza la v1 (planner_items plana, sin roles) — esa migración nunca se corrió
-- contra un proyecto real, así que no hace falta migrar datos existentes.

-- ---------------------------------------------------------------------------
-- Grupos (clientes). Auto-referenciado para sub-grupos: marcas/cuentas de un
-- mismo cliente (ej. "Grupo MAS" → "MAS Mayorista", "MAS Clean").
-- ---------------------------------------------------------------------------
create table groups (
  id uuid primary key default gen_random_uuid(),
  parent_group_id uuid references groups(id) on delete cascade,
  name text not null,
  slug text not null unique,
  icon text,
  icon_url text,
  created_at timestamptz not null default now()
);

create index groups_parent_idx on groups (parent_group_id);

-- ---------------------------------------------------------------------------
-- Perfiles. role='admin' (group_id nulo) ve todo. role='cliente' ve su grupo
-- y los descendientes de ese grupo (sus sub-cuentas/marcas).
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'cliente' check (role in ('admin', 'cliente')),
  group_id uuid references groups(id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Páginas: nodo de árbol tipo Notion, dentro de un grupo.
-- type='page'     → contenido en bloques (documento BlockNote en `content`).
-- type='database' → contenedor de ítems. No hay config explícita de qué
--                    propiedad maneja Kanban/Calendario: se derivan del tipo
--                    de cada propiedad (`status` habilita Kanban, `date` con
--                    config.is_calendar_source habilita Calendario) — ver
--                    tabla `database_properties`. `color_by_property_id` sí
--                    es una elección explícita (tinte de filas/tarjetas),
--                    se agrega como FK más abajo porque apunta a
--                    `database_properties`, definida después.
-- type='board'    → canvas de notas conectadas (mapa conceptual), documento
--                    de React Flow (nodes/edges) en `board_data`.
-- ---------------------------------------------------------------------------
create table pages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  parent_page_id uuid references pages(id) on delete cascade,
  type text not null check (type in ('page', 'database', 'board')),
  title text not null,
  icon text,
  icon_url text,
  content jsonb default '[]'::jsonb,
  board_data jsonb not null default '{"nodes":[],"edges":[]}'::jsonb,
  position integer not null default 0,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pages_group_parent_idx on pages (group_id, parent_page_id);

-- ---------------------------------------------------------------------------
-- Propiedades configurables de una base de datos (una fila por "columna").
-- config según type:
--   select/multi_select/status → {"options": [{"id","label","color"}, ...]}
--   date                        → {"is_calendar_source"?: boolean}
--   drive                       → {"folder_name"?, "folder_link"?, "auto_subfolders"?: 'none'|'weekly'|'monthly'}
--   text/long_text/url/checkbox/number/person → {}
-- ---------------------------------------------------------------------------
create table database_properties (
  id uuid primary key default gen_random_uuid(),
  database_id uuid not null references pages(id) on delete cascade,
  group_id uuid not null references groups(id) on delete cascade,
  name text not null,
  type text not null check (type in (
    'text', 'long_text', 'select', 'multi_select', 'date', 'checkbox',
    'number', 'url', 'drive', 'status', 'person'
  )),
  config jsonb not null default '{}'::jsonb,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index database_properties_database_idx on database_properties (database_id);

alter table pages
  add column color_by_property_id uuid references database_properties(id) on delete set null;

-- ---------------------------------------------------------------------------
-- Ítems: filas de una base de datos. `properties` guarda {property_id: valor}
-- según el tipo de esa propiedad (select→optionId string, multi_select→
-- string[] de optionId, date→"yyyy-mm-dd", checkbox→bool, number→number,
-- person→profiles.id, text→string). `content` es el documento BlockNote de
-- la página de detalle del ítem.
-- ---------------------------------------------------------------------------
create table items (
  id uuid primary key default gen_random_uuid(),
  database_id uuid not null references pages(id) on delete cascade,
  group_id uuid not null references groups(id) on delete cascade,
  title text not null,
  properties jsonb not null default '{}'::jsonb,
  content jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index items_database_idx on items (database_id);
create index items_group_idx on items (group_id);

create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger pages_updated_at before update on pages
  for each row execute function set_updated_at();
create trigger items_updated_at before update on items
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table groups enable row level security;
alter table profiles enable row level security;
alter table pages enable row level security;
alter table database_properties enable row level security;
alter table items enable row level security;

create or replace function auth_profile() returns profiles as $$
  select * from profiles where id = auth.uid();
$$ language sql stable security definer;

-- true si `target` es el grupo `scoped` o un descendiente de `scoped`.
create or replace function group_is_accessible(target uuid, scoped uuid) returns boolean as $$
  with recursive descendants as (
    select id from groups where id = scoped
    union all
    select g.id from groups g join descendants d on g.parent_group_id = d.id
  )
  select target in (select id from descendants);
$$ language sql stable;

create policy "profiles_select_self" on profiles for select
  using (id = auth.uid() or (select role from auth_profile()) = 'admin');
create policy "profiles_admin_write" on profiles for all
  using ((select role from auth_profile()) = 'admin');

create policy "groups_read_own_scope" on groups for select
  using (
    (select role from auth_profile()) = 'admin'
    or group_is_accessible(id, (select group_id from auth_profile()))
  );
create policy "groups_admin_write" on groups for all
  using ((select role from auth_profile()) = 'admin');

create policy "pages_read_own_scope" on pages for select
  using (
    (select role from auth_profile()) = 'admin'
    or group_is_accessible(group_id, (select group_id from auth_profile()))
  );
create policy "pages_admin_write" on pages for all
  using ((select role from auth_profile()) = 'admin');

create policy "database_properties_read_own_scope" on database_properties for select
  using (
    (select role from auth_profile()) = 'admin'
    or group_is_accessible(group_id, (select group_id from auth_profile()))
  );
create policy "database_properties_admin_write" on database_properties for all
  using ((select role from auth_profile()) = 'admin');

create policy "items_read_own_scope" on items for select
  using (
    (select role from auth_profile()) = 'admin'
    or group_is_accessible(group_id, (select group_id from auth_profile()))
  );
create policy "items_admin_write" on items for all
  using ((select role from auth_profile()) = 'admin');

-- ---------------------------------------------------------------------------
-- Storage: adjuntos del editor de bloques. Solo admin sube en esta etapa.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('planner-uploads', 'planner-uploads', true)
on conflict (id) do nothing;

create policy "planner_uploads_read_public" on storage.objects
  for select
  using (bucket_id = 'planner-uploads');

create policy "planner_uploads_write_admin" on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'planner-uploads'
    and (select role from auth_profile()) = 'admin'
  );
