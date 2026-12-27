-- Crayons à racheter : quantité (1 par défaut).
ALTER TABLE crayons_a_racheter ADD COLUMN IF NOT EXISTS quantite int NOT NULL DEFAULT 1;
