-- Couleur choisie pour chaque aventure (fond de l'annonce, de la carte et de la page).
alter table aventures add column if not exists couleur text;
