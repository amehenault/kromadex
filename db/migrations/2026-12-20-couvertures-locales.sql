-- À appliquer au moment de publier : les couvertures du dossier public/tomes n'existent plus.
update tome_catalog set couverture = null where couverture like '/tomes/%';
