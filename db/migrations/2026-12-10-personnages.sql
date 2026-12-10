create table if not exists personnages (
  id serial primary key,
  user_id uuid not null references users(id) on delete cascade,
  nom text not null,
  univers text not null default '',
  codes jsonb not null default '[]',
  image_b64 text,
  image_type text,
  partagee boolean not null default true,
  publie_le timestamptz,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
create index if not exists personnages_user on personnages (user_id);
create index if not exists personnages_partages on personnages (partagee, publie_le desc);
create table if not exists page_personnages (
  page_id uuid not null references pages(id) on delete cascade,
  personnage_id int not null references personnages(id) on delete cascade,
  primary key (page_id, personnage_id)
);
create index if not exists page_personnages_perso on page_personnages (personnage_id);
create table if not exists personnage_likes (
  user_id uuid not null references users(id) on delete cascade,
  personnage_id int not null references personnages(id) on delete cascade,
  primary key (user_id, personnage_id)
);
