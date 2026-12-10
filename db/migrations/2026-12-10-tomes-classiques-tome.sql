-- Tomes classiques : « Tome x » devant le numéro, pour les retrouver en cherchant « Tome x ».
-- Les coloriages, tirages, objectifs, couvertures et tomes masqués suivent le nouveau nom.

-- Grands classiques 2 (au numéro) → Grands classiques Tome 2 (au numéro)
update tome_catalog set nom = 'Grands classiques Tome 2 (au numéro)' where lower(nom) = lower('Grands classiques 2 (au numéro)');
update pages set tome = 'Grands classiques Tome 2 (au numéro)' where lower(tome) = lower('Grands classiques 2 (au numéro)');
update roue_tirages set tome = 'Grands classiques Tome 2 (au numéro)' where lower(tome) = lower('Grands classiques 2 (au numéro)');
update objectifs_perso set tome = 'Grands classiques Tome 2 (au numéro)' where lower(tome) = lower('Grands classiques 2 (au numéro)');
update user_tomes_masques set nom = 'Grands classiques Tome 2 (au numéro)' where lower(nom) = lower('Grands classiques 2 (au numéro)');
update tome_covers set tome_name = 'Grands classiques Tome 2 (au numéro)' where lower(tome_name) = lower('Grands classiques 2 (au numéro)');

-- Grands classiques spécial débutants 2 → Grands classiques spécial débutants Tome 2
update tome_catalog set nom = 'Grands classiques spécial débutants Tome 2' where lower(nom) = lower('Grands classiques spécial débutants 2');
update pages set tome = 'Grands classiques spécial débutants Tome 2' where lower(tome) = lower('Grands classiques spécial débutants 2');
update roue_tirages set tome = 'Grands classiques spécial débutants Tome 2' where lower(tome) = lower('Grands classiques spécial débutants 2');
update objectifs_perso set tome = 'Grands classiques spécial débutants Tome 2' where lower(tome) = lower('Grands classiques spécial débutants 2');
update user_tomes_masques set nom = 'Grands classiques spécial débutants Tome 2' where lower(nom) = lower('Grands classiques spécial débutants 2');
update tome_covers set tome_name = 'Grands classiques spécial débutants Tome 2' where lower(tome_name) = lower('Grands classiques spécial débutants 2');

-- Les Grands classiques 1 → Les Grands classiques Tome 1
update tome_catalog set nom = 'Les Grands classiques Tome 1' where lower(nom) = lower('Les Grands classiques 1');
update pages set tome = 'Les Grands classiques Tome 1' where lower(tome) = lower('Les Grands classiques 1');
update roue_tirages set tome = 'Les Grands classiques Tome 1' where lower(tome) = lower('Les Grands classiques 1');
update objectifs_perso set tome = 'Les Grands classiques Tome 1' where lower(tome) = lower('Les Grands classiques 1');
update user_tomes_masques set nom = 'Les Grands classiques Tome 1' where lower(nom) = lower('Les Grands classiques 1');
update tome_covers set tome_name = 'Les Grands classiques Tome 1' where lower(tome_name) = lower('Les Grands classiques 1');

-- Les Grands classiques 2 → Les Grands classiques Tome 2
update tome_catalog set nom = 'Les Grands classiques Tome 2' where lower(nom) = lower('Les Grands classiques 2');
update pages set tome = 'Les Grands classiques Tome 2' where lower(tome) = lower('Les Grands classiques 2');
update roue_tirages set tome = 'Les Grands classiques Tome 2' where lower(tome) = lower('Les Grands classiques 2');
update objectifs_perso set tome = 'Les Grands classiques Tome 2' where lower(tome) = lower('Les Grands classiques 2');
update user_tomes_masques set nom = 'Les Grands classiques Tome 2' where lower(nom) = lower('Les Grands classiques 2');
update tome_covers set tome_name = 'Les Grands classiques Tome 2' where lower(tome_name) = lower('Les Grands classiques 2');

-- Les Grands classiques 3 → Les Grands classiques Tome 3
update tome_catalog set nom = 'Les Grands classiques Tome 3' where lower(nom) = lower('Les Grands classiques 3');
update pages set tome = 'Les Grands classiques Tome 3' where lower(tome) = lower('Les Grands classiques 3');
update roue_tirages set tome = 'Les Grands classiques Tome 3' where lower(tome) = lower('Les Grands classiques 3');
update objectifs_perso set tome = 'Les Grands classiques Tome 3' where lower(tome) = lower('Les Grands classiques 3');
update user_tomes_masques set nom = 'Les Grands classiques Tome 3' where lower(nom) = lower('Les Grands classiques 3');
update tome_covers set tome_name = 'Les Grands classiques Tome 3' where lower(tome_name) = lower('Les Grands classiques 3');

-- Les Grands classiques 4 → Les Grands classiques Tome 4
update tome_catalog set nom = 'Les Grands classiques Tome 4' where lower(nom) = lower('Les Grands classiques 4');
update pages set tome = 'Les Grands classiques Tome 4' where lower(tome) = lower('Les Grands classiques 4');
update roue_tirages set tome = 'Les Grands classiques Tome 4' where lower(tome) = lower('Les Grands classiques 4');
update objectifs_perso set tome = 'Les Grands classiques Tome 4' where lower(tome) = lower('Les Grands classiques 4');
update user_tomes_masques set nom = 'Les Grands classiques Tome 4' where lower(nom) = lower('Les Grands classiques 4');
update tome_covers set tome_name = 'Les Grands classiques Tome 4' where lower(tome_name) = lower('Les Grands classiques 4');

-- Les Grands classiques 5 → Les Grands classiques Tome 5
update tome_catalog set nom = 'Les Grands classiques Tome 5' where lower(nom) = lower('Les Grands classiques 5');
update pages set tome = 'Les Grands classiques Tome 5' where lower(tome) = lower('Les Grands classiques 5');
update roue_tirages set tome = 'Les Grands classiques Tome 5' where lower(tome) = lower('Les Grands classiques 5');
update objectifs_perso set tome = 'Les Grands classiques Tome 5' where lower(tome) = lower('Les Grands classiques 5');
update user_tomes_masques set nom = 'Les Grands classiques Tome 5' where lower(nom) = lower('Les Grands classiques 5');
update tome_covers set tome_name = 'Les Grands classiques Tome 5' where lower(tome_name) = lower('Les Grands classiques 5');

-- Les Grands classiques 6 → Les Grands classiques Tome 6
update tome_catalog set nom = 'Les Grands classiques Tome 6' where lower(nom) = lower('Les Grands classiques 6');
update pages set tome = 'Les Grands classiques Tome 6' where lower(tome) = lower('Les Grands classiques 6');
update roue_tirages set tome = 'Les Grands classiques Tome 6' where lower(tome) = lower('Les Grands classiques 6');
update objectifs_perso set tome = 'Les Grands classiques Tome 6' where lower(tome) = lower('Les Grands classiques 6');
update user_tomes_masques set nom = 'Les Grands classiques Tome 6' where lower(nom) = lower('Les Grands classiques 6');
update tome_covers set tome_name = 'Les Grands classiques Tome 6' where lower(tome_name) = lower('Les Grands classiques 6');

-- Les Grands classiques 7 → Les Grands classiques Tome 7
update tome_catalog set nom = 'Les Grands classiques Tome 7' where lower(nom) = lower('Les Grands classiques 7');
update pages set tome = 'Les Grands classiques Tome 7' where lower(tome) = lower('Les Grands classiques 7');
update roue_tirages set tome = 'Les Grands classiques Tome 7' where lower(tome) = lower('Les Grands classiques 7');
update objectifs_perso set tome = 'Les Grands classiques Tome 7' where lower(tome) = lower('Les Grands classiques 7');
update user_tomes_masques set nom = 'Les Grands classiques Tome 7' where lower(nom) = lower('Les Grands classiques 7');
update tome_covers set tome_name = 'Les Grands classiques Tome 7' where lower(tome_name) = lower('Les Grands classiques 7');

-- Les Grands classiques 8 → Les Grands classiques Tome 8
update tome_catalog set nom = 'Les Grands classiques Tome 8' where lower(nom) = lower('Les Grands classiques 8');
update pages set tome = 'Les Grands classiques Tome 8' where lower(tome) = lower('Les Grands classiques 8');
update roue_tirages set tome = 'Les Grands classiques Tome 8' where lower(tome) = lower('Les Grands classiques 8');
update objectifs_perso set tome = 'Les Grands classiques Tome 8' where lower(tome) = lower('Les Grands classiques 8');
update user_tomes_masques set nom = 'Les Grands classiques Tome 8' where lower(nom) = lower('Les Grands classiques 8');
update tome_covers set tome_name = 'Les Grands classiques Tome 8' where lower(tome_name) = lower('Les Grands classiques 8');

-- Les Grands classiques 9 → Les Grands classiques Tome 9
update tome_catalog set nom = 'Les Grands classiques Tome 9' where lower(nom) = lower('Les Grands classiques 9');
update pages set tome = 'Les Grands classiques Tome 9' where lower(tome) = lower('Les Grands classiques 9');
update roue_tirages set tome = 'Les Grands classiques Tome 9' where lower(tome) = lower('Les Grands classiques 9');
update objectifs_perso set tome = 'Les Grands classiques Tome 9' where lower(tome) = lower('Les Grands classiques 9');
update user_tomes_masques set nom = 'Les Grands classiques Tome 9' where lower(nom) = lower('Les Grands classiques 9');
update tome_covers set tome_name = 'Les Grands classiques Tome 9' where lower(tome_name) = lower('Les Grands classiques 9');

-- Les Grands classiques 10 → Les Grands classiques Tome 10
update tome_catalog set nom = 'Les Grands classiques Tome 10' where lower(nom) = lower('Les Grands classiques 10');
update pages set tome = 'Les Grands classiques Tome 10' where lower(tome) = lower('Les Grands classiques 10');
update roue_tirages set tome = 'Les Grands classiques Tome 10' where lower(tome) = lower('Les Grands classiques 10');
update objectifs_perso set tome = 'Les Grands classiques Tome 10' where lower(tome) = lower('Les Grands classiques 10');
update user_tomes_masques set nom = 'Les Grands classiques Tome 10' where lower(nom) = lower('Les Grands classiques 10');
update tome_covers set tome_name = 'Les Grands classiques Tome 10' where lower(tome_name) = lower('Les Grands classiques 10');

-- Les Grands classiques 11 → Les Grands classiques Tome 11
update tome_catalog set nom = 'Les Grands classiques Tome 11' where lower(nom) = lower('Les Grands classiques 11');
update pages set tome = 'Les Grands classiques Tome 11' where lower(tome) = lower('Les Grands classiques 11');
update roue_tirages set tome = 'Les Grands classiques Tome 11' where lower(tome) = lower('Les Grands classiques 11');
update objectifs_perso set tome = 'Les Grands classiques Tome 11' where lower(tome) = lower('Les Grands classiques 11');
update user_tomes_masques set nom = 'Les Grands classiques Tome 11' where lower(nom) = lower('Les Grands classiques 11');
update tome_covers set tome_name = 'Les Grands classiques Tome 11' where lower(tome_name) = lower('Les Grands classiques 11');

-- Les Grands classiques 12 → Les Grands classiques Tome 12
update tome_catalog set nom = 'Les Grands classiques Tome 12' where lower(nom) = lower('Les Grands classiques 12');
update pages set tome = 'Les Grands classiques Tome 12' where lower(tome) = lower('Les Grands classiques 12');
update roue_tirages set tome = 'Les Grands classiques Tome 12' where lower(tome) = lower('Les Grands classiques 12');
update objectifs_perso set tome = 'Les Grands classiques Tome 12' where lower(tome) = lower('Les Grands classiques 12');
update user_tomes_masques set nom = 'Les Grands classiques Tome 12' where lower(nom) = lower('Les Grands classiques 12');
update tome_covers set tome_name = 'Les Grands classiques Tome 12' where lower(tome_name) = lower('Les Grands classiques 12');

-- Les Grands classiques 13 → Les Grands classiques Tome 13
update tome_catalog set nom = 'Les Grands classiques Tome 13' where lower(nom) = lower('Les Grands classiques 13');
update pages set tome = 'Les Grands classiques Tome 13' where lower(tome) = lower('Les Grands classiques 13');
update roue_tirages set tome = 'Les Grands classiques Tome 13' where lower(tome) = lower('Les Grands classiques 13');
update objectifs_perso set tome = 'Les Grands classiques Tome 13' where lower(tome) = lower('Les Grands classiques 13');
update user_tomes_masques set nom = 'Les Grands classiques Tome 13' where lower(nom) = lower('Les Grands classiques 13');
update tome_covers set tome_name = 'Les Grands classiques Tome 13' where lower(tome_name) = lower('Les Grands classiques 13');

-- Les Grands classiques 2 - Collector → Les Grands classiques Tome 2 - Collector
update tome_catalog set nom = 'Les Grands classiques Tome 2 - Collector' where lower(nom) = lower('Les Grands classiques 2 - Collector');
update pages set tome = 'Les Grands classiques Tome 2 - Collector' where lower(tome) = lower('Les Grands classiques 2 - Collector');
update roue_tirages set tome = 'Les Grands classiques Tome 2 - Collector' where lower(tome) = lower('Les Grands classiques 2 - Collector');
update objectifs_perso set tome = 'Les Grands classiques Tome 2 - Collector' where lower(tome) = lower('Les Grands classiques 2 - Collector');
update user_tomes_masques set nom = 'Les Grands classiques Tome 2 - Collector' where lower(nom) = lower('Les Grands classiques 2 - Collector');
update tome_covers set tome_name = 'Les Grands classiques Tome 2 - Collector' where lower(tome_name) = lower('Les Grands classiques 2 - Collector');

-- Très grands classiques 2 → Très grands classiques Tome 2
update tome_catalog set nom = 'Très grands classiques Tome 2' where lower(nom) = lower('Très grands classiques 2');
update pages set tome = 'Très grands classiques Tome 2' where lower(tome) = lower('Très grands classiques 2');
update roue_tirages set tome = 'Très grands classiques Tome 2' where lower(tome) = lower('Très grands classiques 2');
update objectifs_perso set tome = 'Très grands classiques Tome 2' where lower(tome) = lower('Très grands classiques 2');
update user_tomes_masques set nom = 'Très grands classiques Tome 2' where lower(nom) = lower('Très grands classiques 2');
update tome_covers set tome_name = 'Très grands classiques Tome 2' where lower(tome_name) = lower('Très grands classiques 2');
