-- Image d'un personnage : toujours le dernier coloriage publié. Un membre peut seulement le recadrer ;
-- le recadrage est gardé avec le coloriage d'où il vient et ne sert plus dès qu'un nouveau coloriage est publié.
alter table personnages add column if not exists image_page_id uuid;
