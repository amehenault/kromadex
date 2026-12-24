import { sql } from '@/lib/db';

// Ce qui attend une action de ma part dans les combats :
// duels et joutes : invitation reçue, ou coloriage pas encore soumis ;
// tournois : match en cours où mon coloriage n'est pas encore soumis.
export async function combatsEnAttente(moi) {
  const [r] = await sql`
    SELECT
      (SELECT count(*)::int FROM combats c WHERE c.genre IN ('duel', 'joute') AND c.statut = 'invitation' AND c.invite = ${moi})
    + (SELECT count(*)::int FROM combats c JOIN combat_participants p ON p.combat_id = c.id AND p.user_id = ${moi}
        WHERE c.genre IN ('duel', 'joute') AND c.statut IN ('soumission', 'ouvert') AND p.page_id IS NULL
          AND (c.soumission_fin IS NULL OR c.soumission_fin > now())) AS duels,
      (SELECT count(*)::int FROM tournoi_matchs m JOIN tournois t ON t.id = m.tournoi_id AND m.ronde = t.ronde
        WHERE t.statut = 'en_cours' AND m.gagnant IS NULL AND m.soumission_fin > now()
          AND ((m.joueur_a = ${moi} AND m.page_a IS NULL) OR (m.joueur_b = ${moi} AND m.page_b IS NULL))) AS tournois`;
  const duels = r?.duels || 0;
  const tournois = r?.tournois || 0;
  return { duels, tournois, total: duels + tournois };
}
