-- Flysea Pro : paquets de 36 crayons acryliques pointe fine 0,7 mm (couleurs mesurées sur les photos des boîtes)

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Gris (ZX-1903-015)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Gris (ZX-1903-015)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('600', 'White', '#FEFBFE'),
  ('042', 'Silvery Gray', '#CED2CE'),
  ('113', 'Light Warm Gray', '#C5C4C4'),
  ('006', 'Bluish White', '#C5D6DD'),
  ('686', 'Light Gray', '#C5C6CB'),
  ('171', 'Coffee Gray', '#938A84'),
  ('428', 'Wind Chime Gray', '#A3ABAD'),
  ('015', 'Gray', '#747974'),
  ('754', 'Sea Stone Gray', '#848E9B'),
  ('542', 'Pigeon Blue', '#3B424C'),
  ('540', 'Twilight', '#3A4D53'),
  ('174', 'Eclipse Gray', '#222B2A'),
  ('237', 'Mystic Gray', '#636D75'),
  ('439', 'Limestone Brown', '#73656B'),
  ('244', 'Brownish Black', '#64514B'),
  ('620', 'Brown', '#5A4542'),
  ('161', 'Chocolate', '#3B3224'),
  ('175', 'Slate Gray', '#32494B'),
  ('176', 'Meteor Gray', '#636562'),
  ('430', 'Slate Gray', '#646564'),
  ('418', 'Toner Grey', '#4A5454'),
  ('574', 'Milky Cyan', '#B5DCD5'),
  ('611', 'Black', '#101111'),
  ('CG0', 'Neutral Gray', '#535452'),
  ('WG3', 'Warm Gray', '#D5CBCD'),
  ('610', 'Cool Gray', '#ADADB5'),
  ('114', 'Deeper Warm Gray', '#B4ADAD'),
  ('752', 'Mousse', '#D6CDC4'),
  ('938', 'Misty Cyan', '#BDC9D4'),
  ('CG4', 'Fossil', '#9B969C'),
  ('680', 'Stone Gray', '#63686B'),
  ('B08', 'Magpie Gray', '#52596A'),
  ('704', 'Soft Pink', '#FADBDE'),
  ('689', 'Blush', '#E5B9BC'),
  ('501', 'Rose Brown', '#AC8384'),
  ('474', 'Pale Rose', '#B59694')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Gris (ZX-1903-015)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Rouges (ZX-1904-008)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Rouges (ZX-1904-008)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('031', 'Carmine', '#AC6564'),
  ('493', 'Sandalwood', '#8C5C63'),
  ('760', 'Mocha', '#8C555A'),
  ('377', 'Camellia Red', '#A45B73'),
  ('R03', 'Crimson Red', '#D45C5B'),
  ('R09', 'Begonia Red', '#DC5563'),
  ('R20', 'Watermelon Red', '#EB7484'),
  ('R00', 'Plum Red', '#AD5463'),
  ('203', 'Coral Pink', '#CD6A64'),
  ('753', 'Pomegranate', '#93434A'),
  ('757', 'Agate Orange', '#94453B'),
  ('523', 'Chili Red', '#C34343'),
  ('759', 'Barn Red', '#7C444C'),
  ('160', 'Pale Apricot', '#733C3B'),
  ('525', 'Cherry Red', '#852B2A'),
  ('664', 'Rosy Red', '#842322'),
  ('519', 'Deep Crimson', '#732222'),
  ('518', 'Deep Red', '#541D1C'),
  ('H00', 'Cedar', '#836562'),
  ('620', 'Brown', '#5A4642'),
  ('762', 'Chestnut', '#5A413C'),
  ('781', 'Maroon', '#64393A'),
  ('R15', 'Bright Red', '#A5364B'),
  ('605', 'Red', '#A4243A'),
  ('485', 'Reddish Orange', '#CC725B'),
  ('417', 'Vermilion', '#E46454'),
  ('R11', 'Neon Red', '#DE5539'),
  ('R10', 'Blazing Red', '#E4553A'),
  ('355', 'Tomato', '#AD4D33'),
  ('179', 'Orange Red', '#D63A2A'),
  ('P16', 'Dogwood Purple', '#C44C63'),
  ('R05', 'Peony Red', '#C44A6C'),
  ('185', 'Raspberry', '#AD4453'),
  ('R04', 'Roselle Red', '#C43D53'),
  ('347', 'Flame Red', '#BB242B'),
  ('R06', 'Tulip Red', '#C41B1C')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Rouges (ZX-1904-008)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Bleus (ZX-1904-004)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Bleus (ZX-1904-004)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('006', 'Bluish White', '#C5D6DD'),
  ('B25', 'Cool Cyan', '#94BDCE'),
  ('B17', 'Stealing Blue', '#7CADD3'),
  ('B18', 'Misty Blue', '#9CBADD'),
  ('B00', 'Starlight Blue', '#94BCD5'),
  ('537', 'Blue Grey', '#8CC2CE'),
  ('B06', 'Baby Blue', '#C5D6ED'),
  ('279', 'Autumn Blue', '#6395AC'),
  ('298', 'Milky Blue', '#52B4D3'),
  ('B20', 'Light Cyan', '#3294AC'),
  ('220', 'Peacock Blue', '#1A9AB4'),
  ('190', 'Lake Blue', '#2375A3'),
  ('B03', 'Bright Blue', '#73BBDD'),
  ('801', 'F-Blue', '#1B8CC3'),
  ('B05', 'Teal Cyan', '#1B7C9C'),
  ('313', 'Cyan', '#0C627B'),
  ('238', 'Celestial Cyan', '#1C6584'),
  ('194', 'Cerulean', '#0A537A'),
  ('B14', 'Starlight Cyan', '#73C2CE'),
  ('601', 'Sapphire Blue', '#1A82C5'),
  ('025', 'Light Blue', '#4281B6'),
  ('B16', 'Blue Sky', '#427DB4'),
  ('608', 'Blue', '#33549B'),
  ('214', 'Ceramic Blue', '#224B8C'),
  ('119', 'Azure Blue', '#2B84C4'),
  ('650', 'Navy', '#0169B4'),
  ('106', 'Cobalt Blue', '#294D94'),
  ('B19', 'French Ultramarine', '#324D9B'),
  ('673', 'Klein Blue', '#29499C'),
  ('387', 'Persian Blue', '#224A8C'),
  ('B01', 'Ceramic Cyan', '#52ADCD'),
  ('628', 'Sky Blue', '#6AB6C4'),
  ('616', 'Soft Blue', '#027494'),
  ('B22', 'Jadeite Blue', '#016D83'),
  ('B09', 'Indigo Blue', '#225563'),
  ('302', 'Midnight Blue', '#115A84')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Bleus (ZX-1904-004)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Oranges (ZX-1904-007)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Oranges (ZX-1904-007)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('713', 'Ivory Orange', '#FFE6CC'),
  ('320', 'Rose Quartz', '#FEE3DB'),
  ('075', 'Gouache Pink', '#FFE2CD'),
  ('159', 'Cream Orange', '#FEDDC4'),
  ('144', 'Sweet Tangerine', '#FEB395'),
  ('E00', 'Peach Orange', '#FEB394'),
  ('140', 'Apricot Orange', '#FEA273'),
  ('649', 'Light Orange', '#FE9B6B'),
  ('156', 'Dreamy Orange', '#FE926C'),
  ('202', 'Coral', '#FE9D6C'),
  ('127', 'Bubble Orange', '#FE8D53'),
  ('932', 'Vibrant Orange', '#FB7D54'),
  ('148', 'Light Yellow', '#FFC685'),
  ('597', 'Amber', '#EC954B'),
  ('657', 'Desert Yellow', '#C48A5B'),
  ('E01', 'Apricot Yellow', '#E5925B'),
  ('Y03', 'Rutabaga Yellow', '#D59663'),
  ('618', 'Mustard', '#8B5D3B'),
  ('040', 'F-Orange', '#FF9E3C'),
  ('105', 'Caramel Orange', '#FE922A'),
  ('786', 'Yellow Orange', '#FB8D22'),
  ('Y06', 'Wisteria Yellow', '#FE8D1A'),
  ('129', 'Medium Yellow', '#E5941B'),
  ('Y12', 'Cork Yellow', '#C57222'),
  ('112', 'Pineapple Red', '#F67A3B'),
  ('E02', 'Memphis Orange', '#F96443'),
  ('604', 'Orange', '#EB6A3B'),
  ('151', 'Fresh Orange', '#F35A24'),
  ('Y11', 'Pumpkin Orange', '#C3552C'),
  ('Y07', 'Teak', '#AD4C11'),
  ('E04', 'Illusion Orange', '#FDB3AC'),
  ('912', 'Dreamy Pink', '#FD94A4'),
  ('485', 'Reddish Orange', '#C56153'),
  ('165', 'Persimmon', '#DC6A33'),
  ('615', 'Lemon', '#FEC51B'),
  ('Y02', 'Citrus', '#BC7D03')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Oranges (ZX-1904-007)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Bruns (ZX-1904-011)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Bruns (ZX-1904-011)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('751', 'Agarwood Brown', '#947164'),
  ('480', 'Spiced Sand', '#C5968C'),
  ('501', 'Rose Brown', '#BD8584'),
  ('061', 'Cinnamon', '#B5746B'),
  ('724', 'Raw Umber', '#9C6154'),
  ('619', 'Rouge', '#9C6A6A'),
  ('750', 'Wheat', '#A3755B'),
  ('426', 'Earth Red', '#93746B'),
  ('943', 'Chesnut Brown', '#83615C'),
  ('H00', 'Cedar', '#845B53'),
  ('232', 'Tawny', '#634642'),
  ('620', 'Brown', '#52322B'),
  ('Y13', 'Ocher Yellow', '#B39253'),
  ('648', 'Light Taupe', '#B58A63'),
  ('Y18', 'Fragrant Brown', '#946C53'),
  ('466', 'Clay Colour', '#9D7252'),
  ('Y10', 'Ebony', '#533219'),
  ('Y09', 'Camel', '#592D01'),
  ('493', 'Sandalwood', '#935153'),
  ('760', 'Mocha', '#8C494B'),
  ('647', 'Burgundy Red', '#632C3B'),
  ('762', 'Chestnut', '#522C2A'),
  ('781', 'Maroon', '#5B2429'),
  ('761', 'Terra Rossa', '#3A1412'),
  ('WG5', 'Reed Ash Grey', '#DDC5CD'),
  ('R17', 'Misty Brown', '#D6AEAE'),
  ('R16', 'Quartz', '#BD9AA4'),
  ('R18', 'Tundra Pink', '#B494A4'),
  ('M07', 'Plum Brown', '#AD829B'),
  ('765', 'Sandstone', '#4B4542'),
  ('925', 'Pale Amber Yellow', '#C49A5C'),
  ('451', 'Yellowish Brown', '#8C6629'),
  ('464', 'Russet', '#5A4A3A'),
  ('Y16', 'Burnt Umber', '#433D2A'),
  ('775', 'Tea Brown', '#635519'),
  ('161', 'Chocolate', '#291C0B')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Bruns (ZX-1904-011)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Verts (ZX-1904-005)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Verts (ZX-1904-005)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('627', 'Mint Green', '#BCDECD'),
  ('255', 'Light Green', '#74BD8D'),
  ('609', 'Peacock Green', '#02847A'),
  ('572', 'Coral Cyan', '#5CC4BC'),
  ('602', 'Pale Green', '#44BDB4'),
  ('351', 'Gemstone Green', '#24B495'),
  ('353', 'Rapeseed Green', '#2BA244'),
  ('293', 'Bright Green', '#8CC444'),
  ('589', 'BV Green', '#24AD6C'),
  ('346', 'Beryl Blue', '#2BB374'),
  ('747', 'Spring Onion', '#039D53'),
  ('578', 'Bluish Green', '#23943C'),
  ('634', 'Avocado', '#64835C'),
  ('632', 'Green Grey', '#6C8D6C'),
  ('228', 'Pistachio', '#B6C95C'),
  ('585', 'Yellowish Green', '#EEEE8C'),
  ('576', 'Chartreuse', '#8C864A'),
  ('575', 'Olive Green', '#447132'),
  ('G11', 'Bamboo Green', '#299A7C'),
  ('G18', 'Dark Bush Green', '#4A826B'),
  ('362', 'Forest Green', '#53815B'),
  ('622', 'Light Turquoise', '#72968C'),
  ('G04', 'Dark Olive', '#638584'),
  ('G16', 'Cardamom Green', '#728C7C'),
  ('227', 'Seafoam Green', '#CEDCC4'),
  ('744', 'Jade White', '#D6EAC5'),
  ('G19', 'Mid-summer Green', '#CDCBAC'),
  ('G35', 'Sage Green', '#95A684'),
  ('G17', 'Green Plum', '#8BA67C'),
  ('G21', 'Lawn Green', '#638A5B'),
  ('G28', 'Permanent Green', '#73AD52'),
  ('G25', 'Ink Green', '#4B634A'),
  ('G24', 'Deep Grass Green', '#127C3A'),
  ('G34', 'Menthol Wave', '#52AE94'),
  ('G02', 'Vivid Green', '#218A5B'),
  ('G26', 'Hunter Green', '#125543')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Verts (ZX-1904-005)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Jaunes (ZX-1904-006)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Jaunes (ZX-1904-006)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('752', 'Mousse', '#F9EFCE'),
  ('626', 'Sweet Lemon', '#FFFFE5'),
  ('200', 'Velvet Yellow', '#FEFEC3'),
  ('003', 'Beige', '#FFF3C5'),
  ('740', 'Sunny Yellow', '#FEFEBC'),
  ('922', 'Light Beige', '#FEEEBB'),
  ('Y14', 'Vanilla Yellow', '#FFFEC5'),
  ('101', 'Joyful Yellow', '#F6F585'),
  ('296', 'Matcha', '#CEDC74'),
  ('G22', 'White Grape', '#DCEB8D'),
  ('G33', 'Fluorescent Light Green', '#E4F29C'),
  ('930', 'Vibrant Yellow', '#E5EB84'),
  ('Y00', 'Pear Yellow', '#FFFEE5'),
  ('YG1', 'Misty Yellow', '#DDD4C3'),
  ('615', 'Lemon', '#FEC51C'),
  ('152', 'Bright Yellow', '#ECEA34'),
  ('102', 'Pure Yellow', '#FEF65B'),
  ('Y15', 'Neon Yellow', '#FDFA73'),
  ('925', 'Pale Amber Yellow', '#AC8B53'),
  ('Y13', 'Ocher Yellow', '#9C844B'),
  ('652', 'Military Yellow', '#BBA353'),
  ('357', 'Muddy Yellow', '#CEA244'),
  ('199', 'Sunflower Yellow', '#FDB62C'),
  ('129', 'Medium Yellow', '#EC9413'),
  ('475', 'Yellowish', '#FEE3AC'),
  ('506', 'Natural Pink', '#FEDDAC'),
  ('155', 'Naples Yellow', '#E5BA93'),
  ('122', 'Mango Yellow', '#FEB253'),
  ('597', 'Amber', '#E5954B'),
  ('Y02', 'Citrus', '#BC7D03'),
  ('087', 'Jasmine', '#F7FAAC'),
  ('385', 'Mustard Yellow', '#DEE383'),
  ('G14', 'Bean Green', '#C5DB8B'),
  ('Y01', 'Sallow', '#B59D02'),
  ('G32', 'Grass Ash Green', '#837213'),
  ('451', 'Yellowish Brown', '#7B5C23')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Jaunes (ZX-1904-006)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Essentiels (ZX-1904-001)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Essentiels (ZX-1904-001)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('604', 'Orange', '#EB6A3B'),
  ('711', 'Tan', '#AD967C'),
  ('200', 'Velvet Yellow', '#FEFEBC'),
  ('285', 'Ivory White', '#EFE9CD'),
  ('229', 'Pea Green', '#B3D28B'),
  ('241', 'Leaf Buds', '#BBCD6B'),
  ('012', 'Pool', '#5BADAD'),
  ('628', 'Sky Blue', '#5CB5CD'),
  ('298', 'Milky Blue', '#3CB5D3'),
  ('601', 'Sapphire Blue', '#0375C4'),
  ('351', 'Gemstone Green', '#0BAD8B'),
  ('561', 'Green', '#0C9C6B'),
  ('110', 'Pink', '#D56DAB'),
  ('655', 'Light Pink', '#CD739C'),
  ('352', 'Burgundy', '#9B225A'),
  ('623', 'Light Purple', '#8369AC'),
  ('607', 'Iris Orchid', '#494DA4'),
  ('673', 'Klein Blue', '#09248A'),
  ('475', 'Yellowish', '#FFF3B6'),
  ('115', 'Yellow', '#FEF63B'),
  ('605', 'Red', '#A20B23'),
  ('333', 'Dark Gray', '#636165'),
  ('943', 'Chesnut Brown', '#735652'),
  ('391', 'Navy Blue', '#014263'),
  ('R04', 'Roselle Red', '#BC243A'),
  ('075', 'Gouache Pink', '#FFF3E4'),
  ('043', 'Nut-brown', '#21180F'),
  ('M04', 'Cool Pink', '#FECDDE'),
  ('113', 'Light Warm Gray', '#CECAC6'),
  ('515', 'Ochre', '#9C8A43'),
  ('516', 'Hazy Red', '#944C4C'),
  ('657', 'Desert Yellow', '#C48353'),
  ('189', 'Blue-black', '#010D2A'),
  ('661', 'Cosmic Blue', '#192563'),
  ('770', 'Sage', '#195D62'),
  ('G00', 'Vivid Lime', '#94CA43')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Essentiels (ZX-1904-001)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Tons de peau (ZX-1902-014)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Tons de peau (ZX-1902-014)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('624', 'Grapefruit Pink', '#F5D2D6'),
  ('704', 'Soft Pink', '#FCDBDE'),
  ('689', 'Blush', '#E3B9BD'),
  ('203', 'Coral Pink', '#DB8384'),
  ('760', 'Mocha', '#8C555A'),
  ('781', 'Maroon', '#643A3B'),
  ('654', 'Sorbet Pop', '#CDAC9A'),
  ('466', 'Clay Colour', '#C5A28C'),
  ('657', 'Desert Yellow', '#C48E6A'),
  ('Y03', 'Rutabaga Yellow', '#CD9D73'),
  ('Y08', 'Yellow Ochre', '#BC7B5C'),
  ('925', 'Pale Amber Yellow', '#AD9264'),
  ('065', 'Bisque', '#D6B6AC'),
  ('480', 'Spiced Sand', '#AD9184'),
  ('750', 'Wheat', '#947A63'),
  ('943', 'Chesnut Brown', '#7C6A64'),
  ('469', 'Cedar', '#74594B'),
  ('244', 'Brownish Black', '#624D4B'),
  ('648', 'Light Taupe', '#AC866C'),
  ('R17', 'Misty Brown', '#BDA2A3'),
  ('474', 'Pale Rose', '#BC9593'),
  ('501', 'Rose Brown', '#AC8383'),
  ('724', 'Raw Umber', '#946963'),
  ('761', 'Terra Rossa', '#593B3B'),
  ('Y14', 'Vanilla Yellow', '#F6F3C3'),
  ('133', 'Pale Yellow', '#EFDFA4'),
  ('003', 'Beige', '#F6E3C5'),
  ('138', 'Warm Skin Tone', '#F9D3CD'),
  ('713', 'Ivory Orange', '#FED2B4'),
  ('488', 'Nude Pop', '#E5B69C'),
  ('WG5', 'Reed Ash Grey', '#C4B2B4'),
  ('WG4', 'Misty Grey', '#C5B6BC'),
  ('Y18', 'Fragrant Brown', '#8C715B'),
  ('Y09', 'Camel', '#63421A'),
  ('620', 'Brown', '#5A4542'),
  ('Y16', 'Burnt Umber', '#524D42')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Tons de peau (ZX-1902-014)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Mauves (ZX-1904-010)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Mauves (ZX-1904-010)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('263', 'Taro Purple', '#EEDEFD'),
  ('085', 'Pale Purple', '#E6D2F6'),
  ('P07', 'Neon Purple', '#C5B2EC'),
  ('344', 'Misty Mauve Glow', '#B5A6E3'),
  ('P13', 'Purple Reed', '#925BB4'),
  ('530', 'Wisteria', '#7C5AB4'),
  ('P18', 'Mallow Purple', '#E4B3E4'),
  ('207', 'Vintage Purple', '#9C81AB'),
  ('251', 'F-Violet', '#B58CCC'),
  ('P17', 'Platycodon Purple', '#C38ACD'),
  ('623', 'Light Purple', '#9373BD'),
  ('607', 'Iris Orchid', '#5255B3'),
  ('P01', 'Moonlight Purple', '#D4DBFB'),
  ('P02', 'Mistsy Purple', '#9C9ED5'),
  ('P03', 'Periwinkle Blue', '#7594DC'),
  ('532', 'Blue Lotus', '#5C4DAC'),
  ('208', 'Lavender Purple', '#6253AC'),
  ('P11', 'Gem Purple', '#73439C'),
  ('936', 'Purple Mist', '#D6D2F1'),
  ('063', 'Aurora Violet', '#858AD6'),
  ('273', 'Flower Purple', '#6359AD'),
  ('P14', 'New Violet', '#3A2A52'),
  ('766', 'Eggplant', '#63346B'),
  ('249', 'Gentain Violet', '#4A175A'),
  ('P12', 'Ultramarine Violet', '#9C72BC'),
  ('643', 'Dreamy Purple', '#8C61A3'),
  ('258', 'Amethyst', '#592894'),
  ('613', 'Grayish Purple', '#54357A'),
  ('P05', 'Nightfall Purple', '#31216B'),
  ('678', 'Dark Purple', '#291554'),
  ('068', 'Hyacinth Purple', '#72629C'),
  ('706', 'Purple', '#423C9C'),
  ('804', 'Violet', '#9A3375'),
  ('P08', 'Dazzling Purple', '#BB3594'),
  ('R02', 'Amaranth Purple', '#8C2E5A'),
  ('P04', 'Cardamom Purple', '#721D5B')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Mauves (ZX-1904-010)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Dopamine (ZX-1904-002)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Dopamine (ZX-1904-002)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('P03', 'Periwinkle Blue', '#7B8EC3'),
  ('746', 'Rattan', '#537DBB'),
  ('916', 'Vibrant Green', '#B5CC84'),
  ('902', 'F-Green', '#7ABA84'),
  ('589', 'BV Green', '#339B6B'),
  ('G01', 'Starlight Green', '#74B554'),
  ('251', 'F-Violet', '#A58ABB'),
  ('208', 'Lavender Purple', '#645BA3'),
  ('B16', 'Blue Sky', '#3B7EBB'),
  ('650', 'Navy', '#0B6AAC'),
  ('601', 'Sapphire Blue', '#1C82C3'),
  ('220', 'Peacock Blue', '#2493B3'),
  ('912', 'Dreamy Pink', '#EB9AA5'),
  ('933', 'F-Pink', '#E38BB5'),
  ('258', 'Amethyst', '#643B8B'),
  ('B14', 'Starlight Cyan', '#74C2CD'),
  ('222', 'Crystal Blue', '#4CB5C3'),
  ('602', 'Pale Green', '#3BB3AB'),
  ('156', 'Dreamy Orange', '#EC9A7C'),
  ('R10', 'Blazing Red', '#E3553B'),
  ('802', 'F-Red', '#E36B74'),
  ('P08', 'Dazzling Purple', '#AA468D'),
  ('212', 'Lotus Red', '#DC5372'),
  ('803', 'F-Magenta', '#DB4A94'),
  ('M03', 'Deep Purple', '#C32B72'),
  ('P09', 'Orchid Purple', '#BB6494'),
  ('P07', 'Neon Purple', '#B3A4CC'),
  ('R12', 'Fluorescent Light Red', '#F3ADAE'),
  ('R09', 'Begonia Red', '#DC5563'),
  ('M01', 'Magenta', '#DC85B3'),
  ('Y15', 'Neon Yellow', '#EEE77B'),
  ('923', 'F-Yellow', '#DEDD6C'),
  ('102', 'Pure Yellow', '#F4E56C'),
  ('615', 'Lemon', '#F4C233'),
  ('040', 'F-Orange', '#F3A353'),
  ('G13', 'Neon Green', '#A3CD9D')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Dopamine (ZX-1904-002)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Macaron (ZX-1904-003)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Macaron (ZX-1904-003)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('006', 'Bluish White', '#C5D6DD'),
  ('B13', 'Cloudy Blue', '#C4D2E5'),
  ('317', 'Glacial Stream', '#8CCBD5'),
  ('574', 'Milky Cyan', '#C4E3DE'),
  ('627', 'Mint Green', '#A4D2BD'),
  ('331', 'Faint Green', '#8DCAC5'),
  ('626', 'Sweet Lemon', '#F7F3D3'),
  ('Y14', 'Vanilla Yellow', '#F6F3C3'),
  ('740', 'Sunny Yellow', '#F5DEAC'),
  ('206', 'Ivory Pink', '#E5BCD5'),
  ('746', 'Rattan', '#537CBB'),
  ('651', 'Lilac Purple', '#6372AD'),
  ('744', 'Jade White', '#C5DBBD'),
  ('223', 'Mineral Green', '#8CC69C'),
  ('506', 'Natural Pink', '#F4D2AC'),
  ('159', 'Cream Orange', '#F7D2BD'),
  ('168', 'Rouge Powder', '#F1B6B5'),
  ('M02', 'Smoky Pink', '#CB7AAD'),
  ('G15', 'Sea Foam', '#D4DED6'),
  ('YG1', 'Misty Yellow', '#CECABD'),
  ('930', 'Vibrant Yellow', '#DDDD8B'),
  ('G22', 'White Grape', '#CEDB95'),
  ('424', 'Willow Green', '#ADC56B'),
  ('614', 'Emerald Green', '#7AB382'),
  ('P01', 'Moonlight Purple', '#BDBEDC'),
  ('B18', 'Misty Blue', '#A4BDDD'),
  ('B03', 'Bright Blue', '#7ABBDB'),
  ('298', 'Milky Blue', '#53B3CD'),
  ('012', 'Pool', '#6CAEAC'),
  ('G12', 'Stream Blue', '#94CED4'),
  ('085', 'Pale Purple', '#CCBBD5'),
  ('M09', 'Illusion Pink', '#F5C5DD'),
  ('P10', 'Pearl Pink', '#D4A5C4'),
  ('940', 'Vibrant Pink', '#EBAABD'),
  ('E03', 'Champagne Pink', '#F4ABA4'),
  ('555', 'Nude Orange', '#ED9A94')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Macaron (ZX-1904-003)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);

INSERT INTO marker_brands (brand_name, range_name, category, sub_type, created_by)
SELECT 'Flysea', 'Pro 36 Roses (ZX-1904-009)', 'feutre', 'Acrylique Pro pointe fine 0,7 mm', NULL
WHERE NOT EXISTS (SELECT 1 FROM marker_brands WHERE brand_name = 'Flysea' AND range_name = 'Pro 36 Roses (ZX-1904-009)' AND created_by IS NULL);

INSERT INTO marker_colors (brand_id, color_code, color_name, hex_value)
SELECT b.id, v.code, v.nom, v.hex
FROM marker_brands b, (VALUES
  ('704', 'Soft Pink', '#F3D6DB'),
  ('M10', 'Apricot Blossom Pink', '#EED3E4'),
  ('M09', 'Illusion Pink', '#F6C5DD'),
  ('M00', 'Pink Lotus', '#F5C2D5'),
  ('206', 'Ivory Pink', '#E5BCD5'),
  ('P10', 'Pearl Pink', '#D5A6C4'),
  ('624', 'Grapefruit Pink', '#F6D2D6'),
  ('M04', 'Cool Pink', '#F6CBDC'),
  ('036', 'Ballet Pink', '#ECABBD'),
  ('658', 'Rouge-Pink', '#EEAEC5'),
  ('940', 'Vibrant Pink', '#EBAABD'),
  ('933', 'F-Pink', '#E48AB4'),
  ('168', 'Rouge Powder', '#F3BABA'),
  ('928', 'Peach Blossom', '#EEA6AB'),
  ('408', 'Pink Purple', '#CEABC4'),
  ('M06', 'Peony Pink', '#C5A3BD'),
  ('M02', 'Smoky Pink', '#CB7DAC'),
  ('606', 'Hibiscus Pink', '#AD649C'),
  ('612', 'Pale Pink', '#CD7D93'),
  ('004', 'Berry', '#D57494'),
  ('M08', 'Lotus Bud Pink', '#D58AAD'),
  ('069', 'Rouge Purple', '#C481B5'),
  ('240', 'Rose Purple', '#934D8C'),
  ('261', 'Mulberry', '#7A286A'),
  ('M01', 'Magenta', '#DC86B4'),
  ('110', 'Pink', '#CC7AAC'),
  ('655', 'Light Pink', '#C57DA3'),
  ('P09', 'Orchid Purple', '#BC6595'),
  ('803', 'F-Magenta', '#DC4994'),
  ('014', 'Pitaya Color', '#A43D5B'),
  ('376', 'Fuchsia Pink', '#E3648B'),
  ('R20', 'Watermelon Red', '#E57583'),
  ('183', 'Sakura Pink', '#C46583'),
  ('R19', 'Strawberry Pink', '#DD6D8B'),
  ('R14', 'Madder Red', '#CC5D7B'),
  ('212', 'Lotus Red', '#DC526C')
) AS v(code, nom, hex)
WHERE b.brand_name = 'Flysea' AND b.range_name = 'Pro 36 Roses (ZX-1904-009)' AND b.created_by IS NULL
  AND NOT EXISTS (SELECT 1 FROM marker_colors m WHERE m.brand_id = b.id);
