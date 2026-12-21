'use client';
import { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Camera } from 'lucide-react';
import { lignesDe, GROUPES } from '@/lib/couleursPersonnage';
import { couleurTag } from '@/lib/tags';
import { Pastille, BandeCouleurs, imagePersonnage } from './Personnage';

// Logo des exports, lu à jour (jamais l'ancienne version gardée par le navigateur) et intégré à l'image.
export function useLogoExport() {
  const [logo, setLogo] = useState('/logo.svg');
  useEffect(() => {
    fetch(`/logo.svg?v=${Date.now()}`, { cache: 'no-store' }).then((r) => r.text())
      .then((svg) => setLogo(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`))
      .catch(() => {});
  }, []);
  return logo;
}

// Bouton « Exporter en image » d'un personnage : sa photo, son nom et toutes ses combinaisons de couleurs par groupe.
export default function ExportPersonnage({ personnage, nom, univers, codes, apercu }) {
  const logo = useLogoExport();
  const [enExport, setEnExport] = useState(false);
  const cadre = useRef(null);
  const lignes = lignesDe(codes).filter((r) => r.num || r.label);
  const photo = apercu || (personnage.a_image ? imagePersonnage(personnage) : null);

  async function exporter() {
    setEnExport(true);
    await new Promise((ok) => setTimeout(ok, 200));
    try {
      await Promise.all([...cadre.current.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
      const dataUrl = await toPng(cadre.current, { cacheBust: true, pixelRatio: 2 });
      const lien = document.createElement('a');
      lien.download = `${nom || 'personnage'}-kromadex.png`;
      lien.href = dataUrl;
      lien.click();
    } catch (err) {
      console.error('Erreur lors de l’export :', err);
      alert('Impossible d’exporter l’image.');
    } finally {
      setEnExport(false);
    }
  }

  return (
    <>
      <button type="button" className="btn alt" onClick={exporter} disabled={enExport || !lignes.length}
        style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        <Camera size={16} aria-hidden="true" /> {enExport ? 'Export…' : 'Exporter en image'}
      </button>
      {enExport && (
        <div aria-hidden="true" style={{ position: 'fixed', left: '-10000px', top: 0, pointerEvents: 'none' }}>
          <div ref={cadre} style={{ width: '540px', boxSizing: 'border-box', padding: '20px', background: 'var(--turquoise-pale)', color: 'var(--texte-principal)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <span style={{ width: '42%', flex: '0 0 auto', aspectRatio: '4 / 3', borderRadius: 'var(--rayon-m)', overflow: 'hidden', background: couleurTag(nom), display: 'block' }}>
                {photo && <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: '1.4rem', overflowWrap: 'anywhere' }}>{nom || 'Personnage'}</h2>
                {univers && <div style={{ color: 'var(--texte-secondaire)', marginTop: '4px', overflowWrap: 'anywhere' }}>{univers}</div>}
              </div>
            </div>
            <BandeCouleurs codes={codes} />
            {GROUPES.filter((g) => lignes.some((r) => r.groupe === g)).map((groupe) => (
              <section key={groupe} style={{ background: 'var(--blanc)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <b style={{ color: 'var(--btn)', fontSize: '1rem' }}>{groupe}</b>
                <div className="grille-couleurs" style={{ gap: '10px 8px' }}>
                  {lignes.filter((r) => r.groupe === groupe).map((r, j) => (
                    <div key={r.id || j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 0, textAlign: 'center', lineHeight: 1.2 }}>
                      <Pastille hex={r.hex} taille={28} />
                      {r.label && <span style={{ fontSize: '0.85rem', fontWeight: 700, overflowWrap: 'anywhere' }}>{r.label}</span>}
                      <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{r.num || '?'}</small>
                    </div>
                  ))}
                </div>
              </section>
            ))}
            <div className="pied-export" style={{ marginTop: '4px' }}>
              <img src={logo} alt="Kromadex" width={162} height={28} style={{ width: '162px', height: '28px' }} />
              <span>app.kromadex.com</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
