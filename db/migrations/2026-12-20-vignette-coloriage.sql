-- Deux photos par coloriage : image_b64 = la photo originale (Communauté, deuxième image de la fiche),
-- vignette_b64 = la version recadrée au format des cartes (Coloriages, première image de la fiche).
ALTER TABLE pages ADD COLUMN IF NOT EXISTS vignette_b64 text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS vignette_type text;
