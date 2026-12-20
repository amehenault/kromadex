-- Catalogue commun : qui a ajouté un livre, et la vue « books » (id, isbn, title, publisher, cover_url, page_count).
-- Sans danger pour la version en ligne : peut être appliquée tout de suite.
alter table tome_catalog add column if not exists ajoute_par uuid references users(id) on delete set null;
alter table tome_catalog add column if not exists ajoute_le timestamptz;
create or replace view books as
  select id, ean as isbn, nom as title, editeur as publisher, couverture as cover_url, nb_pages as page_count, type
  from tome_catalog;
