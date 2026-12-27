-- Tous les coffrets s'écrivent pareil : « Set de [nombre] [nom] », avec les noms de teintes en français.
UPDATE marker_brands b SET range_name = 'Set de ' || substring(b.range_name FROM '^Pro (22|36) ') || ' ' || v.apres
FROM (VALUES
  ('Essentiels', 'Essentiel'),
  ('Dopamine', 'Dopamine'),
  ('Macaron', 'Macaron'),
  ('Bleus', 'Bleu'),
  ('Verts', 'Vert'),
  ('Jaunes', 'Jaune'),
  ('Oranges', 'Orange'),
  ('Rouges', 'Rouge'),
  ('Roses', 'Rose'),
  ('Mauves', 'Mauve'),
  ('Bruns', 'Brun'),
  ('Métallisés', 'Métallisé'),
  ('Pailletés', 'Pailleté'),
  ('Tons de peau', 'Tons de peau'),
  ('Gris', 'Gris')
) AS v(avant, apres)
WHERE b.brand_name = 'Flysea' AND b.created_by IS NULL AND b.range_name ~ ('^Pro (22|36) ' || v.avant || ' [(]');

UPDATE marker_brands b SET range_name = substring(b.range_name FROM '^(Set de [0-9]+[A-Z]? )') || v.apres || coalesce(substring(b.range_name FROM '( [(].*)$'), '')
FROM (VALUES
  ('Skin Tone', 'Tons de peau'),
  ('Skin', 'Tons de peau'),
  ('Gray', 'Gris'),
  ('Green', 'Vert'),
  ('Blue & Purple', 'Bleu & Mauve'),
  ('Red & Pink', 'Rouge & Rose'),
  ('Yellow & Brown', 'Jaune & Brun'),
  ('Brown', 'Brun'),
  ('Pink', 'Rose'),
  ('Purple', 'Mauve'),
  ('Yellow', 'Jaune'),
  ('Blue', 'Bleu'),
  ('Red', 'Rouge'),
  ('Neon', 'Néon'),
  ('Essential', 'Essentiel'),
  ('Earth Tones', 'Tons de terre'),
  ('Warm', 'Tons chauds'),
  ('Cool', 'Tons froids')
) AS v(avant, apres)
WHERE b.created_by IS NULL AND b.range_name ~ ('^Set de [0-9]+[A-Z]? ' || v.avant || '( [(].*)?$');

UPDATE marker_brands SET range_name = regexp_replace(range_name, ' [(]([AB])[)]$', '\1')
WHERE brand_name = 'Arrtx' AND created_by IS NULL AND range_name ~ ' [(][AB][)]$';

UPDATE marker_brands SET sub_type = 'Acrylique Brush'
WHERE brand_name = 'Guangna' AND created_by IS NULL AND sub_type = 'Brush acrylique';
