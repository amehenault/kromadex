'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, Tag } from 'lucide-react';
import BoutonSignaler from '@/components/BoutonSignaler';
import FicheDetail from '@/app/communaute/ficheDetail';

// Une publication de la galerie : floutée tant qu'on ne la révèle pas, pour ne rien gâcher du mystère.
function Publication({ p, onOuvrir }) {
  const [revele, setRevele] = useState(false);
  return (
    <div className="carte" style={{ margin: 0, padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
      <button type="button" onClick={() => (revele ? onOuvrir(p.id) : setRevele(true))}
        aria-label={revele ? `Ouvrir ${p.title || 'ce coloriage'}` : `Révéler ${p.title || 'ce coloriage'}`}
        style={{ all: 'unset', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', aspectRatio: '3 / 4', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--bordure)' }}>
        <img src={`/api/pages/${p.id}/image?s=${p.img_size || 0}`} alt="" loading="lazy" decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'filter 300ms ease', filter: revele ? 'none' : 'blur(12px)', transform: revele ? 'none' : 'scale(1.12)' }} />
        {!revele && (
          <span style={{ position: 'absolute', display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '8px 12px', borderRadius: '999px', background: 'rgb(251 251 251 / 0.9)', fontWeight: 700, fontSize: '0.8rem' }}>
            <Eye size={15} aria-hidden="true" /> Révéler
          </span>
        )}
      </button>
      <b style={{ fontSize: '0.85rem', overflowWrap: 'anywhere', lineHeight: 1.2 }}>{p.title || 'Coloriage'}</b>
      <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{p.pseudo || p.name}</small>
      {!p.mienne && <BoutonSignaler genre="coloriage" cible={p.id} petit libelle="Signaler ce contenu" />}
    </div>
  );
}

export default function GalerieTag({ tag, publications }) {
  const router = useRouter();
  const [fiche, setFiche] = useState(null);
  return (
    <div style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button type="button" className="btn alt" aria-label="Retour" onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </button>
        <h2 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, overflowWrap: 'anywhere' }}>
          <Tag size={18} aria-hidden="true" style={{ flex: '0 0 auto', color: '#6CACE0' }} /> {tag.nom}
        </h2>
      </div>
      <small style={{ color: 'var(--texte-secondaire)' }}>
        {tag.univers ? `${tag.univers} · ` : ''}{tag.usage_count} coloriage{tag.usage_count > 1 ? 's' : ''}
      </small>
      {!publications.length && <p style={{ color: 'var(--texte-secondaire)' }}>Aucun coloriage publié avec ce tag pour l’instant.</p>}
      <div className="grille">
        {publications.map((p) => <Publication key={p.id} p={p} onOuvrir={setFiche} />)}
      </div>
      {fiche && <FicheDetail id={fiche} onFermer={() => setFiche(null)} onLike={() => {}} />}
    </div>
  );
}
