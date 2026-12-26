import { sql } from '@/lib/db';
import { accorderXP } from '@/lib/series';

import { JOURS_QUETE_DESTIN, XP_QUETE_DESTIN, JOURS_PROLONGATION, xpQueteDestin } from '@/lib/destin';
export { JOURS_QUETE_DESTIN, XP_QUETE_DESTIN };

export async function quetesDestin(userId) {
  await sql`
    UPDATE roue_tirages r SET page_no = x.total::text
    FROM (SELECT lower(nom) AS n, nb_pages AS total FROM tome_catalog WHERE nb_pages > 0 AND nom IS NOT NULL
          UNION ALL
          SELECT lower(nom), nb_pages FROM tomes_perso WHERE user_id = ${String(userId)} AND nb_pages > 0) x
    WHERE r.user_id = ${userId} AND r.quete_le IS NOT NULL AND r.termine_le IS NULL
      AND lower(r.tome) = x.n AND r.page_no ~ '^[0-9]+$' AND r.page_no::int > x.total`;
  await sql`DELETE FROM roue_tirages WHERE user_id = ${userId} AND quete_le IS NOT NULL AND termine_le IS NULL
    AND quete_le + make_interval(days => ${JOURS_QUETE_DESTIN} + ${JOURS_PROLONGATION} * prolongations) < now()`;
  const finies = await sql`
    UPDATE roue_tirages r SET termine_le = now()
    WHERE r.user_id = ${userId} AND r.quete_le IS NOT NULL AND r.termine_le IS NULL
      AND EXISTS (SELECT 1 FROM pages p WHERE p.user_id = ${userId} AND lower(trim(p.tome)) = lower(trim(r.tome))
                    AND trim(r.page_no) = ANY(string_to_array(trim(p.page_no), '-')) AND p.image_b64 IS NOT NULL)
    RETURNING r.id, r.prolongations`;
  for (const f of finies) await accorderXP(userId, `destin:${f.id}`, xpQueteDestin(f.prolongations));
  return sql`
    SELECT r.id, r.tome, r.page_no, r.prolongations, r.planifiee, r.quete_le AS debut, r.quete_le + make_interval(days => ${JOURS_QUETE_DESTIN} + ${JOURS_PROLONGATION} * r.prolongations) AS fin,
      -- Coloriage déjà commencé (dans sa liste, encore privé ou sans image) : on l'ouvre au lieu d'en créer un autre.
      (SELECT p.id FROM pages p WHERE p.user_id = ${userId} AND lower(trim(p.tome)) = lower(trim(r.tome))
         AND trim(r.page_no) = ANY(string_to_array(trim(p.page_no), '-'))
       ORDER BY p.id DESC LIMIT 1) AS page_id
    FROM roue_tirages r
    WHERE r.user_id = ${userId} AND r.quete_le IS NOT NULL AND r.termine_le IS NULL
    ORDER BY r.quete_le DESC`;
}
