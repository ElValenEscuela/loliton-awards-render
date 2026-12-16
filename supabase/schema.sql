create table if not exists public.categories (
  id text primary key,
  name text not null,
  sort_order integer not null default 0
);
create table if not exists public.nominees (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.categories(id) on delete cascade,
  name text not null,
  image_url text,
  clip_url text,
  description text,
  created_at timestamptz not null default now()
);
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  discord_user_id text not null,
  category_id text not null references public.categories(id) on delete cascade,
  nominee_id uuid not null references public.nominees(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint one_vote_per_category unique (discord_user_id, category_id)
);
alter table public.categories enable row level security;
alter table public.nominees enable row level security;
alter table public.votes enable row level security;

insert into public.categories (id, name, sort_order) values
('mejor-jugador-cvcs','Mejor jugador de CVCs',1),
('mejor-streamer','Mejor streamer',2),
('mas-gracioso','Más gracioso de la comunidad',3),
('mejor-companero','Mejor compañero',4),
('mas-competitivo','Más competitivo',5),
('mayor-revelacion','Mayor revelación del año',6),
('mejor-momento','Mejor momento del año',7),
('idolo-comunidad','Ídolo de la comunidad',8)
on conflict (id) do update set name=excluded.name, sort_order=excluded.sort_order;

insert into public.nominees (category_id,name,clip_url) values
('mejor-jugador-cvcs','Edwin',null),
('mejor-jugador-cvcs','PequeMago',null),
('mejor-jugador-cvcs','Colly',null),
('mejor-jugador-cvcs','Checho',null),
('mejor-streamer','Loliton',null),
('mejor-streamer','PentyVMG',null),
('mejor-streamer','JoaccoCAVS',null),
('mas-gracioso','Ian',null),
('mas-gracioso','Budin',null),
('mas-gracioso','Czar',null),
('mas-gracioso','PentyVMG',null),
('mejor-companero','PequeMago',null),
('mejor-companero','Palmieri',null),
('mejor-companero','Casillas',null),
('mejor-companero','Checho',null),
('mas-competitivo','Colly',null),
('mas-competitivo','Lakka',null),
('mas-competitivo','PequeMago',null),
('mas-competitivo','Cawe',null),
('mayor-revelacion','Loliton',null),
('mayor-revelacion','Kiwis',null),
('mayor-revelacion','Casillas',null),
('mayor-revelacion','Tvz',null),
('mejor-momento','Sacalo a Mazzu','https://kick.com/loliton-vmg/clips/clip_01KPHHT71A68BB6JBSB5S1ZSY0'),
('mejor-momento','Entro Cawe','https://kick.com/loliton-vmg/clips/clip_01KPHKQRHVFT691ZKASJ8YB2CZ'),
('mejor-momento','Link Salvadoreño','https://kick.com/loliton-vmg/clips/clip_01KRA68653BHEQ0FP7CYKKWNEG'),
('mejor-momento','Ole de Penty','https://kick.com/loliton-vmg/clips/clip_01M9S35R8FAD3ABJV4MXKZ0C4G'),
('idolo-comunidad','Edwin',null),
('idolo-comunidad','ChechoPequeMago',null);
