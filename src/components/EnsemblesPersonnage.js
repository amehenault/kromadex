'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Pseudo from './Pseudo';
import { Pastille } from './Personnage';
import { Avatar } from '@/app/communaute/outils';
import { lignesDe, GROUPES } from '@/lib/couleursPersonnage';

// Une combinaison d'une personne pour une catégorie : ses couleurs, puis « Réalisé par… » vers son profil.
export function Combinaison({ e, lignes }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 10px', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', background: 'var(--fond-carte)', minWidth: 0 }}>
      {lignes.map((r, j) => (
        <div key={r.id || j} style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <Pastille hex={r.hex} taille={22} />
          <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            {r.label && <span style={{ display: 'block', fontSize: '0.9rem' }}>{r.label}</span>}
            <small style={{ color: 'var(--texte-secondaire)' }}>{r.num || '?'}</small>
          </span>
        </div>
      ))}
      <Link href={`/membre/${e.auteur_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'inherit', minWidth: 0, minHeight: '40px', borderTop: '1px solid var(--bordure-carte)', paddingTop: '6px' }}>
        <Avatar x={e} taille={24} />
        <small style={{ overflowWrap: 'anywhere' }}>Réalisé par <b><Pseudo x={e} /></b></small>
      </Link>
    </div>
  );
}

// Les combinaisons des autres, classées par catégorie (Peau ou Pelage, Cheveux, Vêtements…).
export function CombinaisonsParCategorie({ ensembles }) {
  const avecLignes = ensembles.map((e) => ({ e, lignes: lignesDe(e.codes).filter((r) => r.num || r.label) }));
  const categories = GROUPES.filter((g) => avecLignes.some((x) => x.lignes.some((r) => r.groupe === g)));
  if (!categories.length) return <p style={{ color: 'var(--texte-secondaire)', margin: 0 }}>Personne d’autre n’a encore partagé ses couleurs pour ce personnage.</p>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {categories.map((groupe) => (
        <section key={groupe} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <b style={{ fontSize: '1rem', color: 'var(--btn)', borderBottom: '1px solid var(--bordure-carte)', paddingBottom: '2px' }}>{groupe}</b>
          {avecLignes.filter((x) => x.lignes.some((r) => r.groupe === groupe)).map(({ e, lignes }) => (
            <Combinaison key={e.fiche_id} e={e} lignes={lignes.filter((r) => r.groupe === groupe)} />
          ))}
        </section>
      ))}
    </div>
  );
}

// Bouton « Voir le code des autres utilisateurs » : affiche, sur la même page, les combinaisons des autres par catégorie.
export default function BoutonEnsembles({ personnage, apercu }) {
  const [ouvert, setOuvert] = useState(Boolean(apercu));
  const [ensembles, setEnsembles] = useState(apercu || null);

  useEffect(() => {
    if (!ouvert || ensembles) return;
    fetch(`/api/personnages?vue=ensembles&personnage=${personnage.id}`).then((r) => (r.ok ? r.json() : {}))
      .then((d) => setEnsembles(d.ensembles || [])).catch(() => setEnsembles([]));
  }, [ouvert, ensembles, personnage.id]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <button type="button" className="btn alt" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert}
        style={{ minHeight: '44px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        {ouvert ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        {ouvert ? 'Cacher le code des autres utilisateurs' : 'Voir le code des autres utilisateurs'}
      </button>
      {ouvert && (ensembles === null ? <p style={{ margin: 0 }}>Chargement…</p> : <CombinaisonsParCategorie ensembles={ensembles} />)}
    </div>
  );
}
