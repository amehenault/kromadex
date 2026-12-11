-- Kalour : coffret Set de 300, fait à partir du Set de 520 déjà au catalogue.
-- Le Set de 300 contient les crayons numérotés 001 à 300 du Set de 520 (mêmes codes, noms et couleurs).
-- Sans risque si on la relance : rien n'est ajouté en double. Si le Set de 520 est introuvable, rien n'est ajouté.

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT s.brand_name, 'Set de 300', s.category, s.sub_type, NULL
FROM marker_brands s
WHERE lower(s.brand_name) LIKE 'kalour%' AND s.range_name LIKE '%520%' AND s.created_by IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM marker_brands x
    WHERE lower(x.brand_name) LIKE 'kalour%' AND x.range_name = 'Set de 300' AND x.created_by IS NULL
  )
ORDER BY s.id
LIMIT 1;

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT n.id, c.color_code, c.color_name, c.hex_value
FROM marker_brands n
JOIN marker_brands s ON s.id = (
  SELECT min(y.id) FROM marker_brands y
  WHERE lower(y.brand_name) LIKE 'kalour%' AND y.range_name LIKE '%520%' AND y.created_by IS NULL
)
JOIN marker_colors c ON c.brand_id = s.id
WHERE lower(n.brand_name) LIKE 'kalour%' AND n.range_name = 'Set de 300' AND n.created_by IS NULL
  AND substring(c.color_code from '([0-9]+)[^0-9]*$')::int BETWEEN 1 AND 300
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = n.id)
ORDER BY c.color_code;
