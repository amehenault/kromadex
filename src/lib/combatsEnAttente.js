import { sql } from '@/lib/db';

// Points roses des combats.
// Duels et joutes : invitation reçue, coloriage pas encore soumis, ou joute ouverte pas encore vue.
// Tournois : match en cours sans mon coloriage, ou tournoi ouvert aux inscriptions pas encore vu.
export async function combatsEnAttente(moi) {
  const [r] = await sql`
    SELECT
      (SELECT count(*)::int FROM combats c WHERE c.genre IN ('duel', 'joute') AND c.statut = 'invitation' AND c.invite = ${moi})
    + (SELECT count(*)::int FROM combats c JOIN combat_participants p ON p.combat_id = c.id AND p.user_id = ${moi}
        WHERE c.genre IN ('duel', 'joute') AND c.statut IN ('soumission', 'ouvert') AND p.page_id IS NULL
          AND (c.soumission_fin IS NULL OR c.soumission_fin > now()))
    + (SELECT count(*)::int FROM combats c
        WHERE c.genre = 'joute' AND c.statut = 'ouvert' AND c.createur <> ${moi}
          AND NOT EXISTS (SELECT 1 FROM combat_participants p WHERE p.combat_id = c.id AND p.user_id = ${moi})
          AND NOT EXISTS (SELECT 1 FROM vues v WHERE v.user_id = ${moi} AND v.genre = 'joute' AND v.cible = c.id::text)) AS duels,
      (SELECT count(*)::int FROM tournoi_matchs m JOIN tournois t ON t.id = m.tournoi_id AND m.ronde = t.ronde
        WHERE t.statut = 'en_cours' AND m.gagnant IS NULL AND m.soumission_fin > now()
          AND ((m.joueur_a = ${moi} AND m.page_a IS NULL) OR (m.joueur_b = ${moi} AND m.page_b IS NULL)))
    + (SELECT count(*)::int FROM tournois t
        WHERE t.statut = 'inscriptions'
          AND NOT EXISTS (SELECT 1 FROM tournoi_inscrits i WHERE i.tournoi_id = t.id AND i.user_id = ${moi})
          AND NOT EXISTS (SELECT 1 FROM vues v WHERE v.user_id = ${moi} AND v.genre = 'tournoi' AND v.cible = t.id::text)) AS tournois`;
  const duels = r?.duels || 0;
  const tournois = r?.tournois || 0;
  return { duels, tournois, total: duels + tournois };
}

// Ouvrir l'onglet marque comme vues les joutes ouvertes ou les tournois en inscription.
export async function marquerCombatsVus(moi, sorte) {
  if (sorte === 'joutes') {
    await sql`INSERT INTO vues (user_id, genre, cible)
      SELECT ${moi}, 'joute', c.id::text FROM combats c WHERE c.genre = 'joute' AND c.statut = 'ouvert' ON CONFLICT DO NOTHING`;
  } else if (sorte === 'tournois') {
    await sql`INSERT INTO vues (user_id, genre, cible)
      SELECT ${moi}, 'tournoi', t.id::text FROM tournois t WHERE t.statut = 'inscriptions' ON CONFLICT DO NOTHING`;
  }
}
