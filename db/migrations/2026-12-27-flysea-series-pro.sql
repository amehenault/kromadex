-- Flysea : le 504 rejoint les autres Acrylique Brush, et la Série Pro est séparée en paquets de 22 et de 36.
UPDATE marker_brands SET sub_type = 'Acrylique Brush'
WHERE brand_name = 'Flysea' AND created_by IS NULL AND range_name LIKE 'Set de 504%';

UPDATE marker_brands SET sub_type = 'Série Pro paquet de 22 (0,7 mm)'
WHERE brand_name = 'Flysea' AND created_by IS NULL AND (range_name LIKE 'Pro 22 %' OR range_name LIKE 'Set de 330 %');

UPDATE marker_brands SET sub_type = 'Série Pro paquet de 36 (0,7 mm)'
WHERE brand_name = 'Flysea' AND created_by IS NULL AND range_name LIKE 'Pro 36 %';
