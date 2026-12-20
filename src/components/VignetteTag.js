'use client';
import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { couleurTag, initialesTag } from '@/lib/tags';

// Vignette d'un tag : la dernière photo de coloriage publiée avec ce tag, floutée tant qu'on ne la révèle pas
// (anti-divulgâcheur). Sans photo : un avatar pâle avec les initiales.
export default function VignetteTag({ tag, ratio = '3 / 4', petit = false, style }) {
  const [revele, setRevele] = useState(false);
  const [sansPhoto, setSansPhoto] = useState(!tag?.a_image);
  useEffect(() => { setSansPhoto(!tag?.a_image); setRevele(false); }, [tag?.id, tag?.a_image]);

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
      <img src={`/api/personnages/${tag.id}/image${tag.vignette_v ? `?v=${tag.vignette_v}` : ''}`} alt="" loading="lazy" decoding="async"
        onError={() => setSansPhoto(true)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'filter 300ms ease', filter: revele ? 'none' : `blur(${petit ? 4 : 12}px)`, transform: revele ? 'none' : 'scale(1.12)' }} />
      {!revele && !petit && (
        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setRevele(true); }}
          aria-label={`Révéler le coloriage de ${tag?.nom || 'ce personnage'}`}
          style={{
            position: 'absolute', display: 'inline-flex', alignItems: 'center', gap: '5px', minHeight: '40px', padding: '6px 12px',
            border: 'none', borderRadius: '999px', background: 'rgb(251 251 251 / 0.9)', color: 'var(--noir)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
          }}>
          <Eye size={15} aria-hidden="true" /> Révéler
        </button>
      )}
    </span>
  );
}
