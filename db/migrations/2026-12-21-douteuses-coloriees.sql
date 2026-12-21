-- Couleurs douteuses (pastille qui ne correspond pas au nom) qui ont déjà un coloriage avec photo :
-- l'admin est prévenue une seule fois, quand le premier coloriage apparaît.
CREATE TABLE IF NOT EXISTS crayons_douteux_colories (
  marker_id int PRIMARY KEY REFERENCES marker_colors(id) ON DELETE CASCADE,
  depuis timestamptz NOT NULL DEFAULT now()
);
