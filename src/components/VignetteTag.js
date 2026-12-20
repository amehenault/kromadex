'use client';
import { useEffect, useState } from 'react';
import { couleurTag } from '@/lib/tags';

// Vignette d'un tag : la dernière photo de coloriage publiée avec ce tag. Sans photo : un carré de couleur vide.
// La version change quand la vignette est recadrée : le navigateur ne garde pas l'ancienne image.
// Préfixe « c » : jamais la même adresse que les anciennes images gardées en cache par le navigateur.
const versionVignette = (tag) => `c${tag.vignette_v || (tag.maj_le ? new Date(tag.maj_le).getTime() : '')}`;

export default function VignetteTag({ tag, ratio = '4 / 3', petit = false, style }) {
  const [sansPhoto, setSansPhoto] = useState(!tag?.a_image);
  useEffect(() => { setSansPhoto(!tag?.a_image); }, [tag?.id, tag?.a_image]);

  const cadre = {
    position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    aspectRatio: ratio, width: '100%', borderRadius: petit ? '6px' : 'var(--rayon-m)', flex: '0 0 auto', ...style,
  };

  // Sans coloriage publié : un carré de couleur vide (avec la phrase quand il y a la place).
  if (sansPhoto) {
    return (
      <span style={{ ...cadre, background: couleurTag(tag?.nom), color: 'var(--noir)', padding: petit ? 0 : '8px', boxSizing: 'border-box' }}>
        {!petit && (
          <small style={{ textAlign: 'center', fontSize: 'clamp(0.6rem, 2.6vw, 0.8rem)', lineHeight: 1.25, opacity: 0.75 }}>
            Aucun coloriage de ce personnage n’a été réalisé
          </small>
        )}
      </span>
    );
  }

  return (
    <span style={{ ...cadre, background: couleurTag(tag?.nom) }}>
      <img src={`/api/personnages/${tag.id}/image?v=${versionVignette(tag)}`} alt="" loading="lazy" decoding="async"
        onError={() => setSansPhoto(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </span>
  );
}
