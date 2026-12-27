-- Flysea : « pointe fine » devient « pointe 0,7 mm ».
UPDATE marker_colors c SET color_name = replace(c.color_name, 'Pointe fine', 'Pointe 0,7 mm')
FROM marker_brands b WHERE b.id = c.brand_id AND b.brand_name = 'Flysea' AND b.created_by IS NULL AND c.color_name LIKE '%Pointe fine%';

UPDATE marker_brands SET
  sub_type = replace(replace(sub_type, 'pointe fine 0,7 mm', 'pointe 0,7 mm'), 'pointe fine', 'pointe 0,7 mm'),
  range_name = replace(range_name, 'pointes fines', 'pointes 0,7 mm')
WHERE brand_name = 'Flysea' AND created_by IS NULL AND (sub_type LIKE '%pointe fine%' OR range_name LIKE '%pointes fines%');
