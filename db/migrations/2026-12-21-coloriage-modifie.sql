-- Coloriage modifié par son autrice ou son auteur (couleurs changées, éléments ajoutés…) : les codes partagés le signalent.
ALTER TABLE pages ADD COLUMN IF NOT EXISTS modifie boolean NOT NULL DEFAULT false;
