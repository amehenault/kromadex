-- Fond de chaque aventure (cartes d'annonce, liste des aventures et page de l'aventure).
alter table aventures add column if not exists fond_b64 text;
alter table aventures add column if not exists fond_type text;
alter table aventures add column if not exists fond_maj timestamptz;
-- Les expéditions et prophéties utilisaient déjà l'illustration comme fond : on la recopie (l'illustration reste intacte).
update aventures set fond_b64 = illustration_b64, fond_type = illustration_type, fond_maj = now()
  where genre <> 'epopee' and illustration_b64 is not null and fond_b64 is null;
