import { sql } from '@/lib/db';
import { COMBATS } from '@/lib/activites';

// Points roses des combats. Ils restent tant que la situation dure (cliquer ne les efface pas).
// Duels et joutes : invitation reçue, coloriage pas encore soumis (sauf ma propre joute qui attend encore des coloristes),
// ou joute lancée par quelqu'un d'autre qui n'a pas encore tous ses participants.
// Tournois : match en cours sans mon coloriage, ou tournoi ouvert aux inscriptions où je ne suis pas inscrite ou inscrit.
export async function combatsEnAttente(moi) {
  const [r] = await sql`
    SELECT
      (SELECT count(*)::int FROM combats c WHERE c.genre IN ('duel', 'joute') AND c.statut = 'invitation' AND c.invite = ${moi})
    + (SELECT count(*)::int FROM combats c JOIN combat_participants p ON p.combat_id = c.id AND p.user_id = ${moi}
        WHERE c.genre IN ('duel', 'joute') AND c.statut IN ('soumission', 'ouvert') AND p.page_id IS NULL
          AND (c.soumission_fin IS NULL OR c.soumission_fin > now())
          AND NOT (c.genre = 'joute' AND c.createur = ${moi}
                   AND (SELECT count(*) FROM combat_participants x WHERE x.combat_id = c.id) < COALESCE(c.places, ${COMBATS.maxJoute})))
    + (SELECT count(*)::int FROM combats c
        WHERE c.genre = 'joute' AND c.statut = 'ouvert' AND c.createur <> ${moi}
          AND NOT EXISTS (SELECT 1 FROM combat_participants p WHERE p.combat_id = c.id AND p.user_id = ${moi})
          AND (SELECT count(*) FROM combat_participants x WHERE x.combat_id = c.id) < COALESCE(c.places, ${COMBATS.maxJoute})) AS duels,
      (SELECT count(*)::int FROM tournoi_matchs m JOIN tournois t ON t.id = m.tournoi_id AND m.ronde = t.ronde
        WHERE t.statut = 'en_cours' AND m.gagnant IS NULL AND m.soumission_fin > now()
          AND ((m.joueur_a = ${moi} AND m.page_a IS NULL) OR (m.joueur_b = ${moi} AND m.page_b IS NULL)))
    + (SELECT count(*)::int FROM tournois t
        WHERE t.statut = 'inscriptions'
          AND NOT EXISTS (SELECT 1 FROM tournoi_inscrits i WHERE i.tournoi_id = t.id AND i.user_id = ${moi})) AS tournois`;
  const duels = r?.duels || 0;
  const tournois = r?.tournois || 0;
  return { duels, tournois, total: duels + tournois };
}
