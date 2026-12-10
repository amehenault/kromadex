'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lightbulb, Copy, BookOpen } from 'lucide-react';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import { Glyph } from './SymbolPicker';
import Deroulant from './Deroulant';
import Feuille from './Feuille';
import Pseudo from './Pseudo';
import AvecMesCrayons from './AvecMesCrayons';
import SignalerPersonnage from './SignalerPersonnage';
import { Avatar, BoutonJaime, imagePage, poster } from '@/app/communaute/outils';
import { normeCode } from '@/lib/possession';
import { lignesDe, GROUPES, ordonner } from '@/lib/couleursPersonnage';

const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');

export const imagePersonnage = (p) => `/api/personnages/${p.id}/image?v=${new Date(p.maj_le).getTime()}`;
export const nomColoriage = (c) => [c.tome, c.page_no ? `p. ${c.page_no}` : ''].filter(Boolean).join(' · ') || c.title || 'Coloriage';

export const nbCouleurs = (codes) => (Array.isArray(codes) ? codes : []).reduce((n, g) => n + (g.rows || []).filter((r) => r.num).length, 0);

export function Pastille({ hex, taille = 18 }) {
  return (
    <span aria-hidden="true" style={{
      width: taille, height: taille, flex: '0 0 auto', borderRadius: '50%',
      background: estHex(hex) ? hex : 'repeating-linear-gradient(45deg, var(--carte), var(--carte) 3px, transparent 3px, transparent 6px)',
      border: '1px solid rgba(0,0,0,0.15)',
    }} />
  );
}

export function PhotoPersonnage({ p, taille }) {
  return (
    <span style={{
      width: taille || '100%', aspectRatio: '3 / 4', borderRadius: 'var(--rayon-m)', overflow: 'hidden', background: 'var(--carte)',
      border: '1px solid var(--bordure-carte)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--texte-secondaire)', flex: '0 0 auto',
    }}>
      {p.a_image ? <img src={imagePersonnage(p)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <IconePersonnage size={32} aria-hidden="true" />}
    </span>
  );
}

export function BandeCouleurs({ codes, hauteur = 14 }) {
  const hex = [...new Set((Array.isArray(codes) ? codes : []).flatMap((g) => (g.rows || []).map((r) => r.hex)).filter(estHex))];
  if (!hex.length) return null;
  return (
    <div aria-hidden="true" style={{ display: 'flex', borderRadius: '999px', overflow: 'hidden', height: hauteur, border: '1px solid var(--bordure-carte)' }}>
      {hex.slice(0, 24).map((h) => <span key={h} style={{ flex: 1, background: h }} />)}
    </div>
  );
}

// Sous-catégories du coloriage liées à ce personnage ; s'il n'y en a aucune, tout le coloriage.
export function sectionsDuPersonnage(coloriage, personnageId) {
  const groupes = Array.isArray(coloriage?.codes) ? coloriage.codes : [];
  const liees = groupes.filter((g) => g?.personnage?.id && String(g.personnage.id) === String(personnageId));
  return liees.length ? liees : groupes;
}
export const pourPersonnage = (coloriage, personnageId) => (coloriage ? { ...coloriage, codes: sectionsDuPersonnage(coloriage, personnageId) } : null);

// Symbole attribué à une couleur dans un coloriage (le même code de couleur).
export function symboleDans(coloriage, num) {
  const n = normeCode(num);
  if (!coloriage || !n) return null;
  for (const g of Array.isArray(coloriage.codes) ? coloriage.codes : []) {
    for (const r of g.rows || []) if (r.sym && normeCode(r.num) === n) return r.sym;
  }
  return null;
}

// Mémo mis en évidence : choisir le tome et la page pour voir le numéro de chaque couleur.
export function MemoNumeros({ coloriages, valeur, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 12px', borderRadius: 'var(--rayon-m)', background: 'var(--accent-doux)', border: '1px solid var(--bordure-carte)' }}>
      <b style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
        <Lightbulb size={18} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '2px' }} />
        <span>Sélectionne le tome et la page pour voir quelle couleur est attribuée à quel numéro.</span>
      </b>
      {coloriages.length ? (
        <Deroulant titre="Tome et page" placeholder="Choisir le tome et la page" value={valeur || ''}
          onChange={(v) => onChange(v === '' ? null : v)}
          options={[{ valeur: '', label: 'Aucun (couleurs seulement)' }, ...coloriages.map((c) => ({ valeur: c.id, label: nomColoriage(c), aide: c.title }))]} />
      ) : (
        <small style={{ color: 'var(--texte-secondaire)' }}>Lie ce personnage à un coloriage (dans la fiche du coloriage) pour retrouver ses numéros.</small>
      )}
    </div>
  );
}

// Lecture des couleurs par groupe : utilisation, pastille et code ; le numéro du coloriage choisi devant.
export function CouleursLecture({ codes, coloriage }) {
  const lignes = lignesDe(codes).filter((r) => r.num || r.label);
  if (!lignes.length) return <small style={{ color: 'var(--texte-secondaire)' }}>Aucune couleur notée.</small>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {GROUPES.filter((g) => lignes.some((r) => r.groupe === g)).map((groupe) => (
        <section key={groupe} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <b style={{ fontSize: '1rem', color: 'var(--btn)', borderBottom: '1px solid var(--bordure-carte)', paddingBottom: '2px' }}>{groupe}</b>
      {ordonner(lignes.filter((r) => r.groupe === groupe)).map((r, j) => {
        const sym = coloriage ? symboleDans(coloriage, r.num) : null;
        return (
          <div key={r.id || j} style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            {coloriage && (
              <span title={sym ? 'Numéro dans ce coloriage' : 'Pas dans ce coloriage'} style={{
                flex: '0 0 auto', minWidth: '32px', height: '32px', borderRadius: 'var(--rayon-s)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: sym ? 'var(--fond-carte)' : 'transparent', border: sym ? '2px solid var(--btn)' : '1px solid var(--bordure-carte)',
                fontFamily: 'var(--typo-code)', fontWeight: 800, color: sym ? 'inherit' : 'var(--texte-secondaire)',
              }}>
                {sym ? <Glyph v={sym} /> : '–'}
              </span>
            )}
            <Pastille hex={r.hex} taille={24} />
            <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
              {r.label && <span style={{ display: 'block', fontSize: '0.92rem' }}>{r.label}</span>}
              <small style={{ color: 'var(--texte-secondaire)' }}>{r.num || '?'}</small>
            </span>
          </div>
        );
      })}
        </section>
      ))}
    </div>
  );
}

export function OuLeRetrouver({ coloriages, liens }) {
  if (!coloriages.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <b>Où le retrouver</b>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px' }}>
        {coloriages.map((c) => {
          const contenu = (
            <>
              <span style={{ aspectRatio: '1 / 1', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--texte-secondaire)' }}>
                {c.img_size ? <img src={imagePage(c)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <BookOpen size={22} aria-hidden="true" />}
              </span>
              <small style={{ fontWeight: 700, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{nomColoriage(c)}</small>
            </>
          );
          const style = { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, color: 'inherit', textDecoration: 'none' };
          return liens ? <Link key={c.id} href={`/pages/${c.id}`} style={style}>{contenu}</Link> : <div key={c.id} style={style}>{contenu}</div>;
        })}
      </div>
    </div>
  );
}

// Fiche d'un personnage partagé, en lecture (communauté et fil d'actualités).
export default function FichePersonnage({ id, onFermer, onLike }) {
  const [p, setP] = useState(null);
  const [erreur, setErreur] = useState('');
  const [coloriage, setColoriage] = useState(null);
  const [copie, setCopie] = useState('');

  useEffect(() => {
    fetch(`/api/personnages?fiche=${id}`).then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (r.ok) setP(d.personnage); else setErreur(d.error || 'Personnage introuvable.');
    }).catch(() => setErreur('Connexion impossible.'));
  }, [id]);

  async function aimer() {
    const r = await poster('/api/personnages', { like: p.fiche_id });
    if (r) { setP((x) => ({ ...x, ...r })); onLike?.(p.fiche_id, r); }
  }
  async function copier() {
    setCopie('…');
    const r = await poster('/api/personnages', { copier: p.fiche_id });
    setCopie(r?.id ? String(r.id) : '');
    if (!r) setErreur('Copie impossible.');
  }

  const choisi = pourPersonnage(p?.coloriages.find((c) => String(c.id) === String(coloriage)), p?.id);

  return (
    <Feuille titre={p?.nom || 'Personnage'} onFermer={onFermer} haute>
      <div style={{ overflowY: 'auto', minHeight: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {!p && !erreur && <p>Chargement…</p>}
        {erreur && <p style={{ color: 'var(--danger)' }}>{erreur}</p>}
        {p && (
          <>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <PhotoPersonnage p={p} taille="38%" />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h3 style={{ margin: 0, overflowWrap: 'anywhere' }}>{p.nom}</h3>
                {p.univers && <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{p.univers}</small>}
                <Link href={`/membre/${p.auteur_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'inherit', minWidth: 0 }}>
                  <Avatar x={p} taille={22} /> <small style={{ overflowWrap: 'anywhere' }}><Pseudo x={p} /></small>
                </Link>
                <small style={{ fontWeight: 700 }}>{nbCouleurs(p.codes)} couleur{nbCouleurs(p.codes) > 1 ? 's' : ''}</small>
                {p.partagee && <div><BoutonJaime aime={p.aime} likes={p.likes} onClick={aimer} petit /></div>}
              </div>
            </div>
            <BandeCouleurs codes={p.codes} />
            {p.coloriages.length > 0 && <MemoNumeros coloriages={p.coloriages} valeur={coloriage} onChange={setColoriage} />}
            <CouleursLecture codes={p.codes} coloriage={choisi} />
            <AvecMesCrayons codes={p.codes} />
            <OuLeRetrouver coloriages={p.coloriages} liens={p.mien} />
            {p.mien ? (
              <Link href={`/profil/personnages/${p.id}`} className="btn alt" style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Modifier mon personnage</Link>
            ) : copie && copie !== '…' ? (
              <Link href={`/profil/personnages/${copie}`} className="btn" style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Copié ! Voir dans mes personnages</Link>
            ) : (
              <button type="button" className="btn alt" onClick={copier} disabled={copie === '…'}
                style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <Copy size={16} aria-hidden="true" /> {copie === '…' ? 'Copie…' : 'Copier dans mes personnages'}
              </button>
            )}
            <SignalerPersonnage personnage={p} />
          </>
        )}
      </div>
    </Feuille>
  );
}
