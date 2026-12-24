import { sql } from '@/lib/db';

// Commentaires laissés par les autres sur mes coloriages et mes publications, et réponses à mes commentaires.
// Le moment de la dernière visite est gardé dans « vues » (genre commentaires, cible recus).
const vuLe = (moi) => sql`
  SELECT COALESCE((SELECT cree_le FROM vues WHERE user_id = ${moi} AND genre = 'commentaires' AND cible = 'recus'), now() - interval '7 days') AS t`;

export async function nbCommentairesNonVus(moi) {
  const [{ t }] = await vuLe(moi);
  const [{ n }] = await sql`
    SELECT
      (SELECT count(*)::int FROM page_commentaires c JOIN pages p ON p.id = c.page_id LEFT JOIN page_commentaires pa ON pa.id = c.parent_id
        WHERE c.user_id <> ${moi} AND c.cree_le > ${t} AND (p.user_id = ${moi} OR pa.user_id = ${moi}))
    + (SELECT count(*)::int FROM publication_commentaires c JOIN publications pb ON pb.id = c.publication_id LEFT JOIN publication_commentaires pa ON pa.id = c.parent_id
        WHERE c.user_id <> ${moi} AND c.cree_le > ${t} AND (pb.user_id = ${moi} OR pa.user_id = ${moi})) AS n`;
  return n;
}

export async function commentairesRecus(moi) {
  const [{ t }] = await vuLe(moi);
  return sql`
    SELECT x.*, x.cree_le > ${t} AS nouveau,
           u.id AS auteur_id, u.pseudo, u.name, u.role, (u.avatar_b64 IS NOT NULL) AS a_avatar, u.avatar_maj
    FROM (
      SELECT 'coloriage' AS sorte, c.id, c.texte, c.cree_le, c.user_id, p.id::text AS cible,
             COALESCE(NULLIF(p.title, ''), p.tome, '') AS titre, (p.user_id = ${moi}) AS sur_le_mien
      FROM page_commentaires c JOIN pages p ON p.id = c.page_id LEFT JOIN page_commentaires pa ON pa.id = c.parent_id
      WHERE c.user_id <> ${moi} AND (p.user_id = ${moi} OR pa.user_id = ${moi})
      UNION ALL
      SELECT 'publication', c.id, c.texte, c.cree_le, c.user_id, pb.id::text,
             left(pb.texte, 80), (pb.user_id = ${moi})
      FROM publication_commentaires c JOIN publications pb ON pb.id = c.publication_id LEFT JOIN publication_commentaires pa ON pa.id = c.parent_id
      WHERE c.user_id <> ${moi} AND (pb.user_id = ${moi} OR pa.user_id = ${moi})
    ) x JOIN users u ON u.id = x.user_id
    ORDER BY x.cree_le DESC LIMIT 60`;
}

export async function marquerCommentairesVus(moi) {
  await sql`INSERT INTO vues (user_id, genre, cible) VALUES (${moi}, 'commentaires', 'recus')
    ON CONFLICT (user_id, genre, cible) DO UPDATE SET cree_le = now()`;
}
