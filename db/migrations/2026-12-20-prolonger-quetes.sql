-- Quêtes du Destin : chaque prolongation ajoute 5 jours et divise l'XP par 2.
alter table roue_tirages add column if not exists prolongations int not null default 0;
