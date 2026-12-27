-- Flysea Pro 0,7 mm : 15 boîtes de 22 (couleurs mesurées sur les nuanciers) et le coffret de 330 qui les réunit.
-- Les boîtes Gris et Tons de peau n'ont pas de numéros : codes « Gris 01 » et « Peau 01 », dans l'ordre du nuancier.
-- Dans le 330, un numéro présent dans plusieurs boîtes n'apparaît qu'une fois.
INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Essentiels (ZX-1904-001)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Essentiels (ZX-1904-001)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('561', 'Green', '#0CAC74'),
  ('241', 'Leaf Buds', '#DCED8A'),
  ('115', 'Yellow', '#FFFF25'),
  ('475', 'Yellowish', '#FFDE9E'),
  ('604', 'Orange', '#FE9857'),
  ('605', 'Red', '#E9011F'),
  ('352', 'Burgundy', '#C2156E'),
  ('110', 'Pink', '#FB96B8'),
  ('655', 'Light Pink', '#F698C4'),
  ('623', 'Light Purple', '#A680BE'),
  ('607', 'Iris Orchid', '#5356B0'),
  ('601', 'Sapphire Blue', '#0081D5'),
  ('628', 'Sky Blue', '#83CBDE'),
  ('298', 'Milky Blue', '#5AC7E7'),
  ('012', 'Pool', '#94DADE'),
  ('333', 'Dark Gray', '#615F60'),
  ('711', 'Tan', '#D6BA95'),
  ('770', 'Sage', '#237778'),
  ('943', 'Chesnut Brown', '#796654'),
  ('200', 'Velvet Yellow', '#FFFECA'),
  ('285', 'Ivory White', '#F4EBDA'),
  ('189', 'Blue-black', '#021E42')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Essentiels (ZX-1904-001)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Dopamine (ZX-1904-002)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Dopamine (ZX-1904-002)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('222', 'Crystal Blue', '#4FC6D7'),
  ('601', 'Sapphire Blue', '#0081D5'),
  ('602', 'Pale Green', '#34C0B5'),
  ('902', 'F-Green', '#A1D789'),
  ('916', 'Vibrant Green', '#C0E57E'),
  ('923', 'F-Yellow', '#FBF855'),
  ('102', 'Pure Yellow', '#FEFF54'),
  ('040', 'F-Orange', '#FFA070'),
  ('802', 'F-Red', '#FB6C6B'),
  ('912', 'Dreamy Pink', '#FF9D93'),
  ('615', 'Lemon', '#FFD902'),
  ('933', 'F-Pink', '#FDB1D4'),
  ('803', 'F-Magenta', '#EA6AAA'),
  ('251', 'F-Violet', '#C29BD0'),
  ('258', 'Amethyst', '#60278E'),
  ('746', 'Rattan', '#7796D4'),
  ('208', 'Lavender Purple', '#5F4DA5'),
  ('212', 'Lotus Red', '#F23D68'),
  ('589', 'BV Green', '#0CA16F'),
  ('220', 'Peacock Blue', '#01A1C8'),
  ('650', 'Navy', '#0081D5'),
  ('156', 'Dreamy Orange', '#FE9982')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Dopamine (ZX-1904-002)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Macaron (ZX-1904-003)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Macaron (ZX-1904-003)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('298', 'Milky Blue', '#5AC7E7'),
  ('317', 'Glacial Stream', '#9FDFEB'),
  ('331', 'Faint Green', '#A2DDDE'),
  ('012', 'Pool', '#94DADE'),
  ('574', 'Milky Cyan', '#DCF8F4'),
  ('627', 'Mint Green', '#BCE7D1'),
  ('744', 'Jade White', '#DEF3C7'),
  ('614', 'Emerald Green', '#87C57E'),
  ('424', 'Willow Green', '#D1E65E'),
  ('930', 'Vibrant Yellow', '#FFFF97'),
  ('740', 'Sunny Yellow', '#FFFEBE'),
  ('506', 'Natural Pink', '#FFF2C5'),
  ('159', 'Pale Apricot', '#FFDFC3'),
  ('555', 'Nude Orange', '#FEC1BF'),
  ('168', 'Rouge Powder', '#FEDDDA'),
  ('940', 'Vibrant Pink', '#FEA6CB'),
  ('206', 'Ivory Pink', '#FFE8F6'),
  ('085', 'Pale Purple', '#E3CEEA'),
  ('746', 'Rattan', '#7796D4'),
  ('651', 'Lilac Purple', '#7779C3'),
  ('006', 'Bluish White', '#EDF6F7'),
  ('626', 'Sweet Lemon', '#FFFFE6')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Macaron (ZX-1904-003)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Bleus (ZX-1904-004)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Bleus (ZX-1904-004)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('387', 'Persian Blue', '#0C3D8D'),
  ('673', 'Klein Blue', '#153097'),
  ('608', 'Blue', '#145CAA'),
  ('106', 'Cobalt Blue', '#0C48A5'),
  ('601', 'Sapphire Blue', '#0081D5'),
  ('801', 'F-Blue', '#00A7F5'),
  ('650', 'Navy', '#0081D5'),
  ('119', 'Azure Blue', '#0979CA'),
  ('302', 'Midnight Blue', '#015390'),
  ('238', 'Celestial Cyan', '#206B90'),
  ('190', 'Lake Blue', '#277CB1'),
  ('194', 'Cerulean', '#004C81'),
  ('025', 'Light Blue', '#4488CB'),
  ('214', 'Ceramic Blue', '#5F9FD0'),
  ('616', 'Soft Blue', '#0286B6'),
  ('313', 'Cyan', '#025A85'),
  ('220', 'Peacock Blue', '#01A1C8'),
  ('628', 'Sky Blue', '#83CBDE'),
  ('298', 'Milky Blue', '#5AC7E7'),
  ('279', 'Autumn Blue', '#72A8C7'),
  ('537', 'Blue Grey', '#A4D9E8'),
  ('006', 'Bluish White', '#EDF6F7')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Bleus (ZX-1904-004)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Verts (ZX-1904-005)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Verts (ZX-1904-005)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('609', 'Peacock Green', '#007D72'),
  ('572', 'Coral Cyan', '#56C6BE'),
  ('602', 'Pale Green', '#34C0B5'),
  ('351', 'Gemstone Green', '#0DB795'),
  ('627', 'Mint Green', '#BCE7D2'),
  ('255', 'Light Green', '#6DC08B'),
  ('589', 'BV Green', '#0EAF63'),
  ('346', 'Beryl Blue', '#13B66A'),
  ('747', 'Spring Onion', '#019F43'),
  ('578', 'Bluish Green', '#0D8E2B'),
  ('353', 'Rapeseed Green', '#14A038'),
  ('293', 'Bright Green', '#88C839'),
  ('228', 'Pistachio', '#B8CB50'),
  ('585', 'Yellowish Green', '#FAFB89'),
  ('576', 'Chartreuse', '#888038'),
  ('575', 'Olive Green', '#37651E'),
  ('634', 'Avocado', '#5A8055'),
  ('632', 'Green Grey', '#648765'),
  ('362', 'Forest Green', '#447953'),
  ('622', 'Light Turquoise', '#699584'),
  ('227', 'Seafoam Green', '#D5E3C3'),
  ('744', 'Jade White', '#DDF3C7')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Verts (ZX-1904-005)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Jaunes (ZX-1904-006)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Jaunes (ZX-1904-006)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('102', 'Pure Yellow', '#F7F74F'),
  ('101', 'Joyful Yellow', '#F7F783'),
  ('740', 'Sunny Yellow', '#F7F6B7'),
  ('626', 'Sweet Lemon', '#F7F7E0'),
  ('152', 'Bright Yellow', '#F3EF20'),
  ('385', 'Mustard Yellow', '#F2F390'),
  ('087', 'Jasmine', '#F6F7AB'),
  ('930', 'Vibrant Yellow', '#F7F790'),
  ('200', 'Velvet Yellow', '#F7F5C4'),
  ('922', 'Light Beige', '#F7F1BE'),
  ('652', 'Military Yellow', '#DEC969'),
  ('506', 'Natural Pink', '#F7EABF'),
  ('475', 'Yellowish', '#F7ECC0'),
  ('003', 'Beige', '#F6F6D3'),
  ('199', 'Sunflower Yellow', '#F6C71A'),
  ('615', 'Lemon', '#F7D101'),
  ('155', 'Naples Yellow', '#F6D8AA'),
  ('122', 'Mango Yellow', '#F7BF57'),
  ('597', 'Amber', '#F5BF65'),
  ('129', 'Medium Yellow', '#F7BF46'),
  ('357', 'Muddy Yellow', '#C59B4E'),
  ('451', 'Yellowish Brown', '#99743B')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Jaunes (ZX-1904-006)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Oranges (ZX-1904-007)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Oranges (ZX-1904-007)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('932', 'Vibrant Orange', '#FD8857'),
  ('604', 'Orange', '#FE9857'),
  ('151', 'Fresh Orange', '#FE7F3C'),
  ('112', 'Pineapple Red', '#F9682E'),
  ('165', 'Persimmon', '#FF9730'),
  ('105', 'Caramel Orange', '#FFA83D'),
  ('140', 'Apricot Orange', '#FFB681'),
  ('786', 'Yellow Orange', '#FFB246'),
  ('148', 'Light Yellow', '#FFC65A'),
  ('618', 'Mustard', '#F0A155'),
  ('127', 'Bubble Orange', '#FE9952'),
  ('912', 'Dreamy Pink', '#FF9D93'),
  ('156', 'Dreamy Orange', '#FE9A82'),
  ('040', 'F-Orange', '#FEA384'),
  ('485', 'Reddish Orange', '#FD8A6C'),
  ('144', 'Sweet Tangerine', '#C47255'),
  ('075', 'Gouache Pink', '#FFF0E0'),
  ('320', 'Rose Quartz', '#FEF1EE'),
  ('713', 'Ivory Orange', '#FFF2D8'),
  ('159', 'Pale Apricot', '#FFDFC3'),
  ('202', 'Coral', '#FFBF9C'),
  ('649', 'Light Orange', '#FECAA2')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Oranges (ZX-1904-007)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Rouges (ZX-1904-008)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Rouges (ZX-1904-008)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('605', 'Red', '#E9011F'),
  ('523', 'Chili Red', '#F40103'),
  ('347', 'Flame Red', '#DD0101'),
  ('525', 'Cherry Red', '#B5050C'),
  ('757', 'Agate Orange', '#B5281E'),
  ('519', 'Deep Crimson', '#97050E'),
  ('664', 'Rosy Red', '#A4050D'),
  ('160', 'Brick Red', '#952728'),
  ('781', 'Maroon', '#862729'),
  ('518', 'Deep Red', '#740503'),
  ('753', 'Pomegranate', '#9B3030'),
  ('760', 'Mocha', '#A94A4B'),
  ('759', 'Barn Red', '#9B3442'),
  ('762', 'Chestnut', '#7C3831'),
  ('620', 'Brown', '#895043'),
  ('179', 'Orange Red', '#F63900'),
  ('355', 'Tomato', '#DE5E32'),
  ('417', 'Vermilion', '#EC5343'),
  ('377', 'Camellia Red', '#D04468'),
  ('185', 'Raspberry', '#F27395'),
  ('031', 'Carmine', '#E57B6A'),
  ('493', 'Sandalwood', '#BD585B')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Rouges (ZX-1904-008)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Roses (ZX-1904-009)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Roses (ZX-1904-009)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('624', 'Grapefruit Pink', '#FDDBD8'),
  ('928', 'Peach Blossom', '#FECFCA'),
  ('168', 'Rouge Powder', '#FEDDDA'),
  ('704', 'Soft Pink', '#FFF6F7'),
  ('206', 'Ivory Pink', '#FEE7F6'),
  ('408', 'Pink Purple', '#FAD4EC'),
  ('658', 'Rouge-Pink', '#FEC9E2'),
  ('933', 'F-Pink', '#FDB0D3'),
  ('655', 'Light Pink', '#F797C6'),
  ('940', 'Vibrant Pink', '#FEA6CB'),
  ('036', 'Ballet Pink', '#FEC9DC'),
  ('612', 'Pale Pink', '#F394AF'),
  ('004', 'Berry', '#E7759D'),
  ('110', 'Pink', '#FC96B9'),
  ('183', 'Sakura Pink', '#F8779C'),
  ('212', 'Lotus Red', '#F13D68'),
  ('014', 'Pitaya Color', '#D72B64'),
  ('069', 'Rouge Purple', '#AB2367'),
  ('803', 'F-Magenta', '#D63B96'),
  ('606', 'Hibiscus Pink', '#D66BAE'),
  ('240', 'Rose Purple', '#B02B90'),
  ('261', 'Mulberry', '#A60184')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Roses (ZX-1904-009)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Mauves (ZX-1904-010)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Mauves (ZX-1904-010)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('678', 'Dark Purple', '#27178A'),
  ('607', 'Iris Orchid', '#5356B0'),
  ('273', 'Flower Purple', '#6C60B0'),
  ('706', 'Purple', '#413D9C'),
  ('532', 'Blue Lotus', '#55499F'),
  ('208', 'Lavender Purple', '#5F4DA4'),
  ('258', 'Amethyst', '#5F278E'),
  ('613', 'Grayish Purple', '#643093'),
  ('068', 'Hyacinth Purple', '#7257AA'),
  ('623', 'Light Purple', '#A481C1'),
  ('251', 'F-Violet', '#C69CD1'),
  ('643', 'Dreamy Purple', '#AE6EB4'),
  ('766', 'Eggplant', '#88468A'),
  ('804', 'Violet', '#AD2D7F'),
  ('249', 'Gentain Violet', '#6A0884'),
  ('530', 'Wisteria', '#8756A7'),
  ('207', 'Vintage Purple', '#B893BE'),
  ('085', 'Pale Purple', '#E3CEEB'),
  ('263', 'Taro Purple', '#E8D8F2'),
  ('936', 'Purple Mist', '#D6D4E6'),
  ('063', 'Aurora Violet', '#AD96CB'),
  ('344', 'Misty Mauve Glow', '#D4C3E7')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Mauves (ZX-1904-010)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Bruns (ZX-1904-011)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Bruns (ZX-1904-011)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('451', 'Yellowish Brown', '#9D7840'),
  ('775', 'Tea Brown', '#967E3B'),
  ('464', 'Russet', '#826752'),
  ('161', 'Chocolate', '#5F462C'),
  ('750', 'Wheat', '#B7885F'),
  ('466', 'Clay Colour', '#C88F60'),
  ('426', 'Earth Red', '#A67659'),
  ('232', 'Tawny', '#88655C'),
  ('765', 'Sandstone', '#6E5854'),
  ('943', 'Chesnut Brown', '#7A6654'),
  ('751', 'Agarwood Brown', '#BB9689'),
  ('480', 'Spiced Sand', '#CFA696'),
  ('501', 'Rose Brown', '#C9948F'),
  ('724', 'Raw Umber', '#B46E5D'),
  ('061', 'Cinnamon', '#CE7867'),
  ('620', 'Brown', '#895043'),
  ('619', 'Rouge', '#BA6B68'),
  ('493', 'Sandalwood', '#BD585B'),
  ('760', 'Mocha', '#A84A4A'),
  ('762', 'Chestnut', '#7C3830'),
  ('761', 'Terra Rossa', '#7B221B'),
  ('781', 'Maroon', '#852828')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Bruns (ZX-1904-011)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Métallisés (ZX-1904-012)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Métallisés (ZX-1904-012)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('987', 'M-Amber', '#E9752A'),
  ('996', 'M-Rose', '#CD406A'),
  ('985', 'M-Radiant Red', '#CF4049'),
  ('961', 'M-Red-brown', '#79331F'),
  ('981', 'M-Gold', '#C79B0D'),
  ('965', 'M-Champagne Gold', '#F3DF83'),
  ('960', 'M-Lilac', '#802E83'),
  ('978', 'M-Rose Gray', '#A46284'),
  ('993', 'M-Blue-purple', '#61428B'),
  ('983', 'M-Violet', '#744D9A'),
  ('998', 'M-Royal Blue', '#0742A4'),
  ('952', 'M-Prussian Blue', '#19378D'),
  ('984', 'M-Maui Blue', '#0280D0'),
  ('991', 'M-Cerulean Blue', '#02748A'),
  ('951', 'M-Green', '#16A290'),
  ('992', 'M-Mint', '#6DAFB1'),
  ('968', 'M-Lime Green', '#9ABB85'),
  ('990', 'M-Olive', '#6DAF41'),
  ('986', 'M-Forest Green', '#1B7771'),
  ('989', 'M-Gunmetal', '#2B2828'),
  ('988', 'M-Silver', '#8C8D8C'),
  ('963', 'M-Taupe', '#5E413C')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Métallisés (ZX-1904-012)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Pailletés (ZX-1904-013)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Pailletés (ZX-1904-013)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('G07', 'G-Red', '#C15247'),
  ('G18', 'G-Orange Red', '#D55146'),
  ('G01', 'G-Orange', '#ECAC74'),
  ('G10', 'G-Brown', '#EDCB94'),
  ('G04', 'G-Chesnut Brown', '#C09A78'),
  ('G16', 'G-Auratus', '#EEC449'),
  ('G02', 'G-Gold', '#D7C46B'),
  ('G05', 'G-Yellow', '#ECEB74'),
  ('G13', 'G-Leaf Buds', '#D0D84B'),
  ('G21', 'G-Fluorescent Yellow', '#CDDE8F'),
  ('G20', 'G-Grass Green', '#3A9A52'),
  ('G03', 'G-Green', '#249B73'),
  ('G14', 'G-Cyan Blue', '#11624F'),
  ('G22', 'G-Sapphire Blue', '#335DA8'),
  ('G11', 'G-Blue', '#3499CD'),
  ('G19', 'G-Light Blue', '#85BFDA'),
  ('G12', 'G-Purple', '#5E4B9D'),
  ('G17', 'G-Amaranth Red', '#7C4291'),
  ('G15', 'G-Peach', '#ECADCA'),
  ('G08', 'G-Pink', '#D989B5'),
  ('G09', 'G-Silver', '#E5E5E5'),
  ('G06', 'G-Black', '#101010')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Pailletés (ZX-1904-013)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Tons de peau (ZX-1902)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Tons de peau (ZX-1902)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('Peau 01', 'Grapefruit pink', '#F9D4DA'),
  ('Peau 02', 'Nude sunshine', '#E9B6B3'),
  ('Peau 03', 'Coral pink', '#DF8886'),
  ('Peau 04', 'Blush powder', '#D9B2B5'),
  ('Peau 05', 'Mocha color', '#92565D'),
  ('Peau 06', 'Light Rose', '#CCB3A9'),
  ('Peau 07', 'Lotus color', '#D5A897'),
  ('Peau 08', 'Brown', '#87655F'),
  ('Peau 09', 'Spiced sand', '#BB9F94'),
  ('Peau 10', 'Rose Brown', '#AC9087'),
  ('Peau 11', 'Soft light powder', '#FFF6F8'),
  ('Peau 12', 'Cream yellow', '#FBD8B2'),
  ('Peau 13', 'Pottery', '#C7A38E'),
  ('Peau 14', 'Warm Sun', '#D7B394'),
  ('Peau 15', 'Wheat color', '#BC8A5F'),
  ('Peau 16', 'Ivory Orange', '#FAD3B7'),
  ('Peau 17', 'Raw Brown', '#A2714F'),
  ('Peau 18', 'Brown', '#8C6E63'),
  ('Peau 19', 'Cedar', '#775B50'),
  ('Peau 20', 'Brown red', '#975956'),
  ('Peau 21', 'Brown Black', '#614D4B'),
  ('Peau 22', 'Earth red', '#593C3D')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Tons de peau (ZX-1902)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 22 Gris (ZX-1903)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 22 Gris (ZX-1903)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('Gris 01', 'Pigeon blue', '#394D60'),
  ('Gris 02', 'Cold Gray', '#798289'),
  ('Gris 03', 'Gray', '#A8AAB1'),
  ('Gris 04', 'Light gray', '#BBBFC4'),
  ('Gris 05', 'Moon White', '#E5EBF3'),
  ('Gris 06', 'Twilight', '#51656F'),
  ('Gris 07', 'Lime', '#5E6766'),
  ('Gris 08', 'Mysterious gray', '#626978'),
  ('Gris 09', 'Haiyan', '#939EAA'),
  ('Gris 10', 'White Green', '#CCDFD9'),
  ('Gris 11', 'White', '#FFFFFF'),
  ('Gris 12', 'Black', '#20221F'),
  ('Gris 13', 'Brown Black', '#634C4A'),
  ('Gris 14', 'Brown', '#83625C'),
  ('Gris 15', 'Limestone', '#6D6467'),
  ('Gris 16', 'Blush powder', '#D3ADB0'),
  ('Gris 17', 'Soft light powder', '#F6EBEF'),
  ('Gris 18', 'Toner Gray', '#4A5658'),
  ('Gris 19', 'Chocolate', '#5F4E3F'),
  ('Gris 20', 'Rose Brown', '#A98C85'),
  ('Gris 21', 'Light Rose', '#C6ACA3'),
  ('Gris 22', 'Mousse color', '#D1C8BE')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 22 Gris (ZX-1903)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Set de 330 (15 boîtes de 22)', 'feutre', 'Acrylique Pro pointe 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Set de 330 (15 boîtes de 22)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('561', 'Green', '#0CAC74'),
  ('241', 'Leaf Buds', '#DCED8A'),
  ('115', 'Yellow', '#FFFF25'),
  ('475', 'Yellowish', '#FFDE9E'),
  ('604', 'Orange', '#FE9857'),
  ('605', 'Red', '#E9011F'),
  ('352', 'Burgundy', '#C2156E'),
  ('110', 'Pink', '#FB96B8'),
  ('655', 'Light Pink', '#F698C4'),
  ('623', 'Light Purple', '#A680BE'),
  ('607', 'Iris Orchid', '#5356B0'),
  ('601', 'Sapphire Blue', '#0081D5'),
  ('628', 'Sky Blue', '#83CBDE'),
  ('298', 'Milky Blue', '#5AC7E7'),
  ('012', 'Pool', '#94DADE'),
  ('333', 'Dark Gray', '#615F60'),
  ('711', 'Tan', '#D6BA95'),
  ('770', 'Sage', '#237778'),
  ('943', 'Chesnut Brown', '#796654'),
  ('200', 'Velvet Yellow', '#FFFECA'),
  ('285', 'Ivory White', '#F4EBDA'),
  ('189', 'Blue-black', '#021E42'),
  ('222', 'Crystal Blue', '#4FC6D7'),
  ('602', 'Pale Green', '#34C0B5'),
  ('902', 'F-Green', '#A1D789'),
  ('916', 'Vibrant Green', '#C0E57E'),
  ('923', 'F-Yellow', '#FBF855'),
  ('102', 'Pure Yellow', '#FEFF54'),
  ('040', 'F-Orange', '#FFA070'),
  ('802', 'F-Red', '#FB6C6B'),
  ('912', 'Dreamy Pink', '#FF9D93'),
  ('615', 'Lemon', '#FFD902'),
  ('933', 'F-Pink', '#FDB1D4'),
  ('803', 'F-Magenta', '#EA6AAA'),
  ('251', 'F-Violet', '#C29BD0'),
  ('258', 'Amethyst', '#60278E'),
  ('746', 'Rattan', '#7796D4'),
  ('208', 'Lavender Purple', '#5F4DA5'),
  ('212', 'Lotus Red', '#F23D68'),
  ('589', 'BV Green', '#0CA16F'),
  ('220', 'Peacock Blue', '#01A1C8'),
  ('650', 'Navy', '#0081D5'),
  ('156', 'Dreamy Orange', '#FE9982'),
  ('317', 'Glacial Stream', '#9FDFEB'),
  ('331', 'Faint Green', '#A2DDDE'),
  ('574', 'Milky Cyan', '#DCF8F4'),
  ('627', 'Mint Green', '#BCE7D1'),
  ('744', 'Jade White', '#DEF3C7'),
  ('614', 'Emerald Green', '#87C57E'),
  ('424', 'Willow Green', '#D1E65E'),
  ('930', 'Vibrant Yellow', '#FFFF97'),
  ('740', 'Sunny Yellow', '#FFFEBE'),
  ('506', 'Natural Pink', '#FFF2C5'),
  ('159', 'Pale Apricot', '#FFDFC3'),
  ('555', 'Nude Orange', '#FEC1BF'),
  ('168', 'Rouge Powder', '#FEDDDA'),
  ('940', 'Vibrant Pink', '#FEA6CB'),
  ('206', 'Ivory Pink', '#FFE8F6'),
  ('085', 'Pale Purple', '#E3CEEA'),
  ('651', 'Lilac Purple', '#7779C3'),
  ('006', 'Bluish White', '#EDF6F7'),
  ('626', 'Sweet Lemon', '#FFFFE6'),
  ('387', 'Persian Blue', '#0C3D8D'),
  ('673', 'Klein Blue', '#153097'),
  ('608', 'Blue', '#145CAA'),
  ('106', 'Cobalt Blue', '#0C48A5'),
  ('801', 'F-Blue', '#00A7F5'),
  ('119', 'Azure Blue', '#0979CA'),
  ('302', 'Midnight Blue', '#015390'),
  ('238', 'Celestial Cyan', '#206B90'),
  ('190', 'Lake Blue', '#277CB1'),
  ('194', 'Cerulean', '#004C81'),
  ('025', 'Light Blue', '#4488CB'),
  ('214', 'Ceramic Blue', '#5F9FD0'),
  ('616', 'Soft Blue', '#0286B6'),
  ('313', 'Cyan', '#025A85'),
  ('279', 'Autumn Blue', '#72A8C7'),
  ('537', 'Blue Grey', '#A4D9E8'),
  ('609', 'Peacock Green', '#007D72'),
  ('572', 'Coral Cyan', '#56C6BE'),
  ('351', 'Gemstone Green', '#0DB795'),
  ('255', 'Light Green', '#6DC08B'),
  ('346', 'Beryl Blue', '#13B66A'),
  ('747', 'Spring Onion', '#019F43'),
  ('578', 'Bluish Green', '#0D8E2B'),
  ('353', 'Rapeseed Green', '#14A038'),
  ('293', 'Bright Green', '#88C839'),
  ('228', 'Pistachio', '#B8CB50'),
  ('585', 'Yellowish Green', '#FAFB89'),
  ('576', 'Chartreuse', '#888038'),
  ('575', 'Olive Green', '#37651E'),
  ('634', 'Avocado', '#5A8055'),
  ('632', 'Green Grey', '#648765'),
  ('362', 'Forest Green', '#447953'),
  ('622', 'Light Turquoise', '#699584'),
  ('227', 'Seafoam Green', '#D5E3C3'),
  ('101', 'Joyful Yellow', '#F7F783'),
  ('152', 'Bright Yellow', '#F3EF20'),
  ('385', 'Mustard Yellow', '#F2F390'),
  ('087', 'Jasmine', '#F6F7AB'),
  ('922', 'Light Beige', '#F7F1BE'),
  ('652', 'Military Yellow', '#DEC969'),
  ('003', 'Beige', '#F6F6D3'),
  ('199', 'Sunflower Yellow', '#F6C71A'),
  ('155', 'Naples Yellow', '#F6D8AA'),
  ('122', 'Mango Yellow', '#F7BF57'),
  ('597', 'Amber', '#F5BF65'),
  ('129', 'Medium Yellow', '#F7BF46'),
  ('357', 'Muddy Yellow', '#C59B4E'),
  ('451', 'Yellowish Brown', '#99743B'),
  ('932', 'Vibrant Orange', '#FD8857'),
  ('151', 'Fresh Orange', '#FE7F3C'),
  ('112', 'Pineapple Red', '#F9682E'),
  ('165', 'Persimmon', '#FF9730'),
  ('105', 'Caramel Orange', '#FFA83D'),
  ('140', 'Apricot Orange', '#FFB681'),
  ('786', 'Yellow Orange', '#FFB246'),
  ('148', 'Light Yellow', '#FFC65A'),
  ('618', 'Mustard', '#F0A155'),
  ('127', 'Bubble Orange', '#FE9952'),
  ('485', 'Reddish Orange', '#FD8A6C'),
  ('144', 'Sweet Tangerine', '#C47255'),
  ('075', 'Gouache Pink', '#FFF0E0'),
  ('320', 'Rose Quartz', '#FEF1EE'),
  ('713', 'Ivory Orange', '#FFF2D8'),
  ('202', 'Coral', '#FFBF9C'),
  ('649', 'Light Orange', '#FECAA2'),
  ('523', 'Chili Red', '#F40103'),
  ('347', 'Flame Red', '#DD0101'),
  ('525', 'Cherry Red', '#B5050C'),
  ('757', 'Agate Orange', '#B5281E'),
  ('519', 'Deep Crimson', '#97050E'),
  ('664', 'Rosy Red', '#A4050D'),
  ('160', 'Brick Red', '#952728'),
  ('781', 'Maroon', '#862729'),
  ('518', 'Deep Red', '#740503'),
  ('753', 'Pomegranate', '#9B3030'),
  ('760', 'Mocha', '#A94A4B'),
  ('759', 'Barn Red', '#9B3442'),
  ('762', 'Chestnut', '#7C3831'),
  ('620', 'Brown', '#895043'),
  ('179', 'Orange Red', '#F63900'),
  ('355', 'Tomato', '#DE5E32'),
  ('417', 'Vermilion', '#EC5343'),
  ('377', 'Camellia Red', '#D04468'),
  ('185', 'Raspberry', '#F27395'),
  ('031', 'Carmine', '#E57B6A'),
  ('493', 'Sandalwood', '#BD585B'),
  ('624', 'Grapefruit Pink', '#FDDBD8'),
  ('928', 'Peach Blossom', '#FECFCA'),
  ('704', 'Soft Pink', '#FFF6F7'),
  ('408', 'Pink Purple', '#FAD4EC'),
  ('658', 'Rouge-Pink', '#FEC9E2'),
  ('036', 'Ballet Pink', '#FEC9DC'),
  ('612', 'Pale Pink', '#F394AF'),
  ('004', 'Berry', '#E7759D'),
  ('183', 'Sakura Pink', '#F8779C'),
  ('014', 'Pitaya Color', '#D72B64'),
  ('069', 'Rouge Purple', '#AB2367'),
  ('606', 'Hibiscus Pink', '#D66BAE'),
  ('240', 'Rose Purple', '#B02B90'),
  ('261', 'Mulberry', '#A60184'),
  ('678', 'Dark Purple', '#27178A'),
  ('273', 'Flower Purple', '#6C60B0'),
  ('706', 'Purple', '#413D9C'),
  ('532', 'Blue Lotus', '#55499F'),
  ('613', 'Grayish Purple', '#643093'),
  ('068', 'Hyacinth Purple', '#7257AA'),
  ('643', 'Dreamy Purple', '#AE6EB4'),
  ('766', 'Eggplant', '#88468A'),
  ('804', 'Violet', '#AD2D7F'),
  ('249', 'Gentain Violet', '#6A0884'),
  ('530', 'Wisteria', '#8756A7'),
  ('207', 'Vintage Purple', '#B893BE'),
  ('263', 'Taro Purple', '#E8D8F2'),
  ('936', 'Purple Mist', '#D6D4E6'),
  ('063', 'Aurora Violet', '#AD96CB'),
  ('344', 'Misty Mauve Glow', '#D4C3E7'),
  ('775', 'Tea Brown', '#967E3B'),
  ('464', 'Russet', '#826752'),
  ('161', 'Chocolate', '#5F462C'),
  ('750', 'Wheat', '#B7885F'),
  ('466', 'Clay Colour', '#C88F60'),
  ('426', 'Earth Red', '#A67659'),
  ('232', 'Tawny', '#88655C'),
  ('765', 'Sandstone', '#6E5854'),
  ('751', 'Agarwood Brown', '#BB9689'),
  ('480', 'Spiced Sand', '#CFA696'),
  ('501', 'Rose Brown', '#C9948F'),
  ('724', 'Raw Umber', '#B46E5D'),
  ('061', 'Cinnamon', '#CE7867'),
  ('619', 'Rouge', '#BA6B68'),
  ('761', 'Terra Rossa', '#7B221B'),
  ('987', 'M-Amber', '#E9752A'),
  ('996', 'M-Rose', '#CD406A'),
  ('985', 'M-Radiant Red', '#CF4049'),
  ('961', 'M-Red-brown', '#79331F'),
  ('981', 'M-Gold', '#C79B0D'),
  ('965', 'M-Champagne Gold', '#F3DF83'),
  ('960', 'M-Lilac', '#802E83'),
  ('978', 'M-Rose Gray', '#A46284'),
  ('993', 'M-Blue-purple', '#61428B'),
  ('983', 'M-Violet', '#744D9A'),
  ('998', 'M-Royal Blue', '#0742A4'),
  ('952', 'M-Prussian Blue', '#19378D'),
  ('984', 'M-Maui Blue', '#0280D0'),
  ('991', 'M-Cerulean Blue', '#02748A'),
  ('951', 'M-Green', '#16A290'),
  ('992', 'M-Mint', '#6DAFB1'),
  ('968', 'M-Lime Green', '#9ABB85'),
  ('990', 'M-Olive', '#6DAF41'),
  ('986', 'M-Forest Green', '#1B7771'),
  ('989', 'M-Gunmetal', '#2B2828'),
  ('988', 'M-Silver', '#8C8D8C'),
  ('963', 'M-Taupe', '#5E413C'),
  ('G07', 'G-Red', '#C15247'),
  ('G18', 'G-Orange Red', '#D55146'),
  ('G01', 'G-Orange', '#ECAC74'),
  ('G10', 'G-Brown', '#EDCB94'),
  ('G04', 'G-Chesnut Brown', '#C09A78'),
  ('G16', 'G-Auratus', '#EEC449'),
  ('G02', 'G-Gold', '#D7C46B'),
  ('G05', 'G-Yellow', '#ECEB74'),
  ('G13', 'G-Leaf Buds', '#D0D84B'),
  ('G21', 'G-Fluorescent Yellow', '#CDDE8F'),
  ('G20', 'G-Grass Green', '#3A9A52'),
  ('G03', 'G-Green', '#249B73'),
  ('G14', 'G-Cyan Blue', '#11624F'),
  ('G22', 'G-Sapphire Blue', '#335DA8'),
  ('G11', 'G-Blue', '#3499CD'),
  ('G19', 'G-Light Blue', '#85BFDA'),
  ('G12', 'G-Purple', '#5E4B9D'),
  ('G17', 'G-Amaranth Red', '#7C4291'),
  ('G15', 'G-Peach', '#ECADCA'),
  ('G08', 'G-Pink', '#D989B5'),
  ('G09', 'G-Silver', '#E5E5E5'),
  ('G06', 'G-Black', '#101010'),
  ('Peau 01', 'Grapefruit pink', '#F9D4DA'),
  ('Peau 02', 'Nude sunshine', '#E9B6B3'),
  ('Peau 03', 'Coral pink', '#DF8886'),
  ('Peau 04', 'Blush powder', '#D9B2B5'),
  ('Peau 05', 'Mocha color', '#92565D'),
  ('Peau 06', 'Light Rose', '#CCB3A9'),
  ('Peau 07', 'Lotus color', '#D5A897'),
  ('Peau 08', 'Brown', '#87655F'),
  ('Peau 09', 'Spiced sand', '#BB9F94'),
  ('Peau 10', 'Rose Brown', '#AC9087'),
  ('Peau 11', 'Soft light powder', '#FFF6F8'),
  ('Peau 12', 'Cream yellow', '#FBD8B2'),
  ('Peau 13', 'Pottery', '#C7A38E'),
  ('Peau 14', 'Warm Sun', '#D7B394'),
  ('Peau 15', 'Wheat color', '#BC8A5F'),
  ('Peau 16', 'Ivory Orange', '#FAD3B7'),
  ('Peau 17', 'Raw Brown', '#A2714F'),
  ('Peau 18', 'Brown', '#8C6E63'),
  ('Peau 19', 'Cedar', '#775B50'),
  ('Peau 20', 'Brown red', '#975956'),
  ('Peau 21', 'Brown Black', '#614D4B'),
  ('Peau 22', 'Earth red', '#593C3D'),
  ('Gris 01', 'Pigeon blue', '#394D60'),
  ('Gris 02', 'Cold Gray', '#798289'),
  ('Gris 03', 'Gray', '#A8AAB1'),
  ('Gris 04', 'Light gray', '#BBBFC4'),
  ('Gris 05', 'Moon White', '#E5EBF3'),
  ('Gris 06', 'Twilight', '#51656F'),
  ('Gris 07', 'Lime', '#5E6766'),
  ('Gris 08', 'Mysterious gray', '#626978'),
  ('Gris 09', 'Haiyan', '#939EAA'),
  ('Gris 10', 'White Green', '#CCDFD9'),
  ('Gris 11', 'White', '#FFFFFF'),
  ('Gris 12', 'Black', '#20221F'),
  ('Gris 13', 'Brown Black', '#634C4A'),
  ('Gris 14', 'Brown', '#83625C'),
  ('Gris 15', 'Limestone', '#6D6467'),
  ('Gris 16', 'Blush powder', '#D3ADB0'),
  ('Gris 17', 'Soft light powder', '#F6EBEF'),
  ('Gris 18', 'Toner Gray', '#4A5658'),
  ('Gris 19', 'Chocolate', '#5F4E3F'),
  ('Gris 20', 'Rose Brown', '#A98C85'),
  ('Gris 21', 'Light Rose', '#C6ACA3'),
  ('Gris 22', 'Mousse color', '#D1C8BE')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Set de 330 (15 boîtes de 22)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);
