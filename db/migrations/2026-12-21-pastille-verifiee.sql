-- Pastille corrigée par l'admin : le crayon sort des couleurs douteuses (même un High Gloss).
ALTER TABLE marker_colors ADD COLUMN IF NOT EXISTS pastille_verifiee boolean NOT NULL DEFAULT false;
