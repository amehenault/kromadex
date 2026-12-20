'use client';
import { useEffect, useState } from 'react';
import { couleurTag, initialesTag } from '@/lib/tags';

// Vignette d'un tag : la dernière photo de coloriage publiée avec ce tag. Sans photo : un avatar pâle avec les initiales.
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

  if (sansPhoto) {
    return (
      <span aria-hidden="true" style={{ ...cadre, background: couleurTag(tag?.nom), color: 'var(--noir)' }}>
        <b style={{ fontFamily: 'var(--typo-code)', fontWeight: 400, fontSize: petit ? '0.85rem' : 'clamp(1.4rem, 9vw, 2.6rem)', letterSpacing: '0.04em' }}>
          {initialesTag(tag?.nom)}
        </b>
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
