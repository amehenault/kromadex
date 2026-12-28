-- Objectifs mesurés : N coloriages dans une année, N par mois, un tome à N pour cent
alter table objectifs_perso add column if not exists genre text not null default 'libre';
alter table objectifs_perso add column if not exists cible int;
alter table objectifs_perso add column if not exists annee int;
