'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Avatar } from '@/app/communaute/outils';
import FicheDetail from '@/app/communaute/ficheDetail';
import { PublicationDetail } from '@/app/communaute/publications';
import Pseudo from '@/components/Pseudo';
import Retour from '@/components/Retour';

const quand = (d) => {
  const t = new Date(d);
  const jour = t.getDate() === 1 ? '1er' : String(t.getDate());
  return `${jour} ${t.toLocaleDateString('fr-CA', { month: 'long' })}`;
};

export default function CommentairesRecus() {
  const [liste, setListe] = useState(null);
  const [fiche, setFiche] = useState(null);
  const [publication, setPublication] = useState(null);

  useEffect(() => {
    fetch('/api/commentaires-recus').then((r) => (r.ok ? r.json() : null)).then((d) => {
      setListe(d?.commentaires || []);
      fetch('/api/commentaires-recus', { method: 'POST' }).then(() => window.dispatchEvent(new Event('kromadex-lu'))).catch(() => {});
    }).catch(() => setListe([]));
  }, []);

  const ouvrir = (c) => (c.sorte === 'coloriage' ? setFiche(c.cible) : setPublication(Number(c.cible)));
  const sur = (c) => {
    if (!c.sur_le_mien) return 'A répondu à ton commentaire';
    return c.sorte === 'coloriage' ? 'Sur ton coloriage' : 'Sur ta publication';
  };

  return (
    <div className="zone-communaute" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--espace-3)' }}>
        <Retour href="/profil" className="btn alt teinte-communaute" aria-label="Retour" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Retour>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Commentaires reçus</h2>
      </div>

      {liste === null && <p>Chargement…</p>}
      {liste?.length === 0 && <p style={{ color: 'var(--texte-secondaire)', textAlign: 'center' }}>Aucun commentaire reçu pour l’instant.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {(liste || []).map((c) => (
          <div key={`${c.sorte}${c.id}`} role="button" tabIndex={0} onClick={() => ouvrir(c)} onKeyDown={(e) => e.key === 'Enter' && ouvrir(c)}
            style={{ position: 'relative', cursor: 'pointer', background: 'var(--fond-carte)', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', gap: '10px', alignItems: 'flex-start', minWidth: 0 }}>
            <Link href={`/membre/${c.auteur_id}`} onClick={(e) => e.stopPropagation()} aria-label="Voir le profil"><Avatar x={c} taille={32} /></Link>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <small><Pseudo x={c} /></small>
              <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>
                {sur(c)}{c.titre ? ` : ${c.titre}` : ''}, {quand(c.cree_le)}
              </small>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.texte}</p>
            </div>
            {c.nouveau && <span className="pastille" aria-label="Nouveau" style={{ flex: '0 0 auto' }} />}
          </div>
        ))}
      </div>

      {fiche && <FicheDetail id={fiche} onFermer={() => setFiche(null)} onLike={() => {}} />}
      {publication && <PublicationDetail id={publication} onFermer={() => setPublication(null)} onMaj={() => {}} onRetiree={() => setPublication(null)} />}
    </div>
  );
}
