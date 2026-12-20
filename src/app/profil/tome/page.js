import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CouvertureTome, { AjoutCouverture } from '@/components/CouvertureTome';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { pagesFaites } from '@/lib/mesTomes';
import { pagesDuNumero, debutDoublePage } from '@/lib/doublePage';
import NbPagesCozy from './nbPagesCozy';
import MotsCles from './motsCles';
import ActionsTome from './actionsTome';
import Retour from '@/components/Retour';

export const dynamic = 'force-dynamic';

export default async function TomePage({ searchParams }) {
  const user = await getUser();
  if (!user) redirect('/login');
  const nom = String((await searchParams)?.nom || '').trim();
  if (!nom) redirect('/profil');

  const uid = String(user.id);
  const [[cat], [perso], [couv], pages] = await Promise.all([
    sql`SELECT id, nom, couverture, nb_pages, type FROM tome_catalog WHERE lower(nom) = lower(${nom}) LIMIT 1`,
    sql`SELECT nb_pages FROM tomes_perso WHERE user_id = ${uid} AND lower(nom) = lower(${nom})`,
    sql`SELECT updated_at FROM tome_covers WHERE user_id = ${uid} AND lower(tome_name) = lower(${nom})`,
    sql`SELECT id, title, page_no, image_type IS NOT NULL AS has_image, OCTET_LENGTH(image_b64) AS img_size, created_at
        FROM pages WHERE user_id = ${user.id} AND lower(tome) = lower(${nom}) ORDER BY created_at DESC`,
  ]);

  const titre = cat?.nom || nom;
  const [avis] = cat ? await sql`SELECT round(avg(note)::numeric, 1)::float AS moyenne, count(*)::int AS nb FROM avis_tomes WHERE tome_id = ${cat.id}` : [];
  const possede = cat ? (await sql`SELECT 1 FROM user_tomes WHERE user_id = ${uid} AND tome_id = ${cat.id}`).length > 0 : false;
  const couverture = couv
    ? `/api/tomes/cover?name=${encodeURIComponent(nom)}&format=img&v=${new Date(couv.updated_at).getTime()}`
    : cat?.couverture || null;

  const parPage = new Map();
  for (const p of pages) {
    for (const n of pagesDuNumero(p.page_no)) if (!parPage.has(n)) parPage.set(n, p);
  }
  const faites = pagesFaites(pages).size;
  const total = cat ? cat.nb_pages : perso?.nb_pages ?? null;
  const maxFaite = Math.max(0, ...parPage.keys());
  const nbCases = total || Math.max(20, Math.ceil((maxFaite + 4) / 4) * 4);
  const pct = total ? Math.min(100, Math.round((faites / total) * 100)) : 0;
  const sansNumero = pages.filter((p) => !pagesDuNumero(p.page_no).length);

  return (
    <div className="contenu" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>
      <div className="barre" style={{ marginBottom: 'var(--espace-3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Retour href="/profil" className="btn alt" aria-label="Retour au profil" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} />
        </Retour>
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{titre}</h2>
      </div>

      <div className="carte" style={{ display: 'grid', gridTemplateColumns: '110px minmax(0, 1fr)', columnGap: '14px', rowGap: '10px', alignItems: 'center', marginBottom: 'var(--espace-3)' }}>
        <div style={{ gridRow: 'span 2', alignSelf: 'stretch', width: '110px', minHeight: '147px', aspectRatio: '3 / 4', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CouvertureTome src={couverture} titre={titre} style={{ height: '100%', borderRadius: 0 }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: '1.4rem' }}>{faites}{total ? ` / ${total}` : ''}</b>
          <span style={{ color: 'var(--texte-secondaire)' }}>{cat?.type === 'mystere' ? ' coloriages faits' : ' pages coloriées'}</span>
          {total ? (
            <div style={{ height: '10px', borderRadius: '999px', background: 'rgb(11 31 42 / 0.15)', overflow: 'hidden', marginTop: '8px' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: pct >= 100 ? 'var(--btn-save)' : 'var(--btn)' }} />
            </div>
          ) : (
            <small style={{ display: 'block', color: 'var(--texte-secondaire)', marginTop: '6px' }}>
              Nombre de coloriages du livre inconnu.
            </small>
          )}
          {cat && cat.type === 'cozy' && !cat.nb_pages && <NbPagesCozy tomeId={cat.id} />}
          {cat && <MotsCles tomeId={cat.id} possede={possede} />}
          {cat && !couverture && <AjoutCouverture tomeId={cat.id} style={{ marginTop: '8px' }} />}
        </div>
        <ActionsTome tome={{ id: cat?.id || null, nom: titre, type: cat?.type || null }} moyenne={avis?.moyenne ?? null} nbAvis={avis?.nb || 0} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}>
        {Array.from({ length: nbCases }, (_, i) => i + 1).map((n) => {
          const p = parPage.get(n);
          const fond = p?.has_image ? `url(/api/pages/${p.id}/image?s=${p.img_size || 0})` : null;
          const debut = p ? debutDoublePage(p.page_no) : null;
          const etiquette = debut ? p.page_no.trim() : n;
          const posFond = debut ? `${n === debut ? 'left' : 'right'} center / 200% auto` : 'center / cover';
          return (
            <Link
              key={n}
              href={p ? `/pages/${p.id}` : `/pages/new?tome=${encodeURIComponent(titre)}&page=${n}`}
              aria-label={p ? `Page ${etiquette} : ${p.title || 'coloriée'}` : `Page ${n} : ajouter un coloriage`}
              style={{
                aspectRatio: '1 / 1', borderRadius: 'var(--rayon-m)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                textDecoration: 'none', fontWeight: 800, fontSize: debut ? '0.95rem' : '1.15rem', position: 'relative', overflow: 'hidden',
                border: '2px solid var(--couleur-secondaire)',
                background: fond
                  ? `${fond} ${posFond} no-repeat`
                  : 'var(--couleur-secondaire)',
                color: fond ? 'var(--blanc)' : 'var(--noir)',
                textShadow: fond ? '0 1px 3px rgb(11 31 42 / 0.85)' : 'none',
              }}
            >
              {etiquette}
            </Link>
          );
        })}
      </div>

      {sansNumero.length > 0 && (
        <div className="carte" style={{ marginTop: 'var(--espace-3)' }}>
          <b>Coloriages sans numéro de page</b>
          <small style={{ display: 'block', color: 'var(--texte-secondaire)', margin: '4px 0 8px' }}>
            Ajoute-leur un numéro de page pour qu'ils comptent dans ta progression.
          </small>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {sansNumero.map((p) => <Link key={p.id} href={`/pages/${p.id}`}>{p.title || 'Sans titre'}</Link>)}
          </div>
        </div>
      )}
    </div>
  );
}
