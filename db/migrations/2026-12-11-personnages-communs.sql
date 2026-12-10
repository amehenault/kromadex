-- Les personnages (nom, univers, image) sont communs à tout le monde ; user_id est la personne qui l'a créé.
-- Chaque personne a sa propre fiche de couleurs pour un personnage.
create table if not exists personnage_fiches (
  id serial primary key,
  user_id uuid not null references users(id) on delete cascade,
  personnage_id int not null references personnages(id) on delete cascade,
  codes jsonb not null default '[]',
  partagee boolean not null default true,
  publie_le timestamptz,
  maj_le timestamptz not null default now(),
  unique (user_id, personnage_id)
);
create index if not exists personnage_fiches_perso on personnage_fiches (personnage_id);
create index if not exists personnage_fiches_partagees on personnage_fiches (partagee, publie_le desc);
insert into personnage_fiches (user_id, personnage_id, codes, partagee, publie_le, maj_le)
  select user_id, id, codes, partagee, publie_le, maj_le from personnages
  on conflict (user_id, personnage_id) do nothing;
create table if not exists personnage_fiche_likes (
  user_id uuid not null references users(id) on delete cascade,
  fiche_id int not null references personnage_fiches(id) on delete cascade,
  primary key (user_id, fiche_id)
);
insert into personnage_fiche_likes (user_id, fiche_id)
  select l.user_id, f.id from personnage_likes l
  join personnages p on p.id = l.personnage_id
  join personnage_fiches f on f.personnage_id = p.id and f.user_id = p.user_id
  on conflict do nothing;
create table if not exists personnage_signalements (
  id serial primary key,
  personnage_id int not null references personnages(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  raison text not null check (raison in ('double', 'inapproprie')),
  doublon_de int references personnages(id) on delete set null,
  details text not null default '',
  cree_le timestamptz not null default now(),
  traite boolean not null default false,
  unique (personnage_id, user_id)
);
create index if not exists personnage_signalements_a_traiter on personnage_signalements (personnage_id) where not traite;
-- Un personnage commun reste même si la personne qui l'a créé supprime son compte.
alter table personnages alter column user_id drop not null;
alter table personnages drop constraint if exists personnages_user_id_fkey;
alter table personnages add constraint personnages_user_id_fkey foreign key (user_id) references users(id) on delete set null;
