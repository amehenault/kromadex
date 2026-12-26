-- Quêtes du Destin : on peut planifier une fois la date de début (quete_le) sans perdre d'XP.
alter table roue_tirages add column if not exists planifiee boolean not null default false;
