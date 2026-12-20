'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Camera } from 'lucide-react';
import { compresserImage } from '@/lib/compressionImage';

// Couverture venue du catalogue commun ; sans image (ou si elle ne charge pas), une couverture générique avec le titre.
export default function CouvertureTome({ src, titre, style, taille = 28 }) {
  const [echec, setEchec] = useState(false);
  const cadre = { width: '100%', aspectRatio: '3 / 4', borderRadius: '8px', display: 'block', background: 'var(--carte)', ...style };
  if (src && !echec) {
    return <img src={src} alt={titre || ''} loading="lazy" decoding="async" onError={() => setEchec(true)} style={{ objectFit: 'contain', ...cadre }} />;
  }
  return (
    <div role="img" aria-label={titre || 'Couverture'} style={{
      ...cadre, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px',
      padding: '8px', boxSizing: 'border-box', background: 'var(--accent-doux)', color: 'var(--noir)', textAlign: 'center', overflow: 'hidden',
    }}>
      <BookOpen size={taille} aria-hidden="true" />
      {titre && taille > 20 && <small style={{ fontWeight: 700, fontSize: '0.72rem', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{titre}</small>}
    </div>
  );
}

// Bouton pour fournir la couverture d'un livre du catalogue qui n'en a pas.
export function AjoutCouverture({ tomeId, onAjoutee, style }) {
  const router = useRouter();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  async function choisir(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setEnvoi(true); setErreur('');
    try {
      const donnees = new FormData();
      donnees.append('action', 'couverture'); donnees.append('id', String(tomeId));
      donnees.append('image', await compresserImage(f, 900), 'couverture.jpg');
      const r = await fetch('/api/tomes/communaute', { method: 'POST', body: donnees });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErreur(d.error || 'Erreur, réessaie.'); return; }
      if (onAjoutee) onAjoutee(d.couverture); else router.refresh();
    } catch {
      setErreur('Connexion perdue, réessaie.');
    } finally {
      setEnvoi(false);
    }
  }
  return (
    <>
      <label className="btn alt" style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.75rem', ...style }}>
        <Camera size={14} aria-hidden="true" /> {envoi ? 'Envoi…' : 'Ajouter la couverture'}
        <input type="file" accept="image/*" capture="environment" onChange={choisir} disabled={envoi} style={{ display: 'none' }} />
      </label>
      {erreur && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}
    </>
  );
}
