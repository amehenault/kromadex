'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Feuille from './Feuille';
import Pseudo from './Pseudo';
import { BandeCouleurs, CouleursLecture, nbCouleurs } from './Personnage';
import { Avatar, BoutonJaime, poster } from '@/app/communaute/outils';

// Un ensemble : la combinaison de couleurs d'une personne pour ce personnage.
export function Ensemble({ e, onLike }) {
  const [ouvert, setOuvert] = useState(false);
  const n = nbCouleurs(e.codes);
  return (
    <div className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
      <BandeCouleurs codes={e.codes} hauteur={18} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        <Link href={`/membre/${e.auteur_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'inherit', minWidth: 0, flex: 1, minHeight: '44px' }}>
          <Avatar x={e} taille={28} />
          <small style={{ overflowWrap: 'anywhere' }}>Réalisé par <b><Pseudo x={e} /></b></small>
        </Link>
        {onLike && <BoutonJaime aime={e.aime} likes={e.likes} onClick={() => onLike(e)} petit />}
      </div>
      <button type="button" className="btn alt" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert}
        style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.9rem' }}>
        {ouvert ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        {ouvert ? 'Cacher les couleurs' : `Voir les ${n} couleur${n > 1 ? 's' : ''}`}
      </button>
      {ouvert && <CouleursLecture codes={e.codes} />}
    </div>
  );
}

export function ListeEnsembles({ ensembles, onLike }) {
  if (!ensembles.length) return <p style={{ color: 'var(--texte-secondaire)', margin: 0 }}>Personne d’autre n’a encore partagé ses couleurs pour ce personnage.</p>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {ensembles.map((e) => <Ensemble key={e.fiche_id} e={e} onLike={onLike} />)}
    </div>
  );
}

// Bouton « Voir le code des autres utilisateurs » : les ensembles partagés par les autres pour ce personnage.
export default function BoutonEnsembles({ personnage }) {
  const [ouvert, setOuvert] = useState(false);
  const [ensembles, setEnsembles] = useState(null);

  useEffect(() => {
    if (!ouvert || ensembles) return;
    fetch(`/api/personnages?vue=ensembles&personnage=${personnage.id}`).then((r) => (r.ok ? r.json() : {}))
      .then((d) => setEnsembles(d.ensembles || [])).catch(() => setEnsembles([]));
  }, [ouvert, ensembles, personnage.id]);

  async function aimer(e) {
    const r = await poster('/api/personnages', { like: e.fiche_id });
    if (r) setEnsembles((l) => l.map((x) => (x.fiche_id === e.fiche_id ? { ...x, ...r } : x)));
  }

  return (
    <>
      <button type="button" className="btn alt" onClick={() => setOuvert(true)} style={{ minHeight: '44px', fontWeight: 700 }}>
        Voir le code des autres utilisateurs
      </button>
      {ouvert && (
        <Feuille titre={`${personnage.nom} : les ensembles des autres`} onFermer={() => setOuvert(false)} haute>
          <div style={{ overflowY: 'auto', minHeight: 0 }}>
            {ensembles === null ? <p>Chargement…</p> : <ListeEnsembles ensembles={ensembles} onLike={aimer} />}
          </div>
        </Feuille>
      )}
    </>
  );
}
