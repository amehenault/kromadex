'use client';
import Link from 'next/link';
import { compresserImage } from '@/lib/compressionImage';
import { useState, useMemo, useEffect, useRef } from 'react';
import { ImagePlus, BookOpen, ArrowLeft, Star, Heart } from 'lucide-react';
import Deroulant from './Deroulant';
import CarteCollection, { LegendeRaretes } from './CarteCollection';

// Difficulté d'une page : moyenne des étoiles de tous les membres qui l'ont coloriée, sinon la mienne.
const difficulte = (p) => Number(p.difficulte_moyenne ?? p.difficulty) || 0;
const rareteColoriage = (p) => (difficulte(p) >= 4.5 ? 'precieuse' : difficulte(p) >= 3.5 ? 'rare' : 'commune');

export default function Library({ pages = [] }) {
  const [q, setQ] = useState('');
  const [modeVue, setModeVue] = useState('toutes');
  const [tomeSelectionne, setTomeSelectionne] = useState(null);
  const [version, setVersion] = useState('');
  const [menuOuvert, setMenuOuvert] = useState(null);
  const fileInputRef = useRef(null);
  const [tomeEnEdition, setTomeEnEdition] = useState(null);

  useEffect(() => {
    setVersion(Date.now().toString());
  }, []);

  const elements = Array.isArray(pages) ? pages : [];
  // Numéro de carte : 1 pour le premier coloriage ajouté (la liste arrive du plus récent au plus ancien).
  const numeros = useMemo(() => new Map(elements.map((p, i) => [p.id, elements.length - i])), [elements]);

  const dossiersTomes = useMemo(() => {
    const mapTomes = new Map();

    elements.forEach((p) => {
      const nomTome = (p.tome || 'Sans tome').trim();
      if (!mapTomes.has(nomTome)) {
        mapTomes.set(nomTome, {
          nom: nomTome,
          nbPages: 0,
          premierePageId: p.has_image ? p.id : null,
          imgSize: p.img_size || 0,
        });
      }

      const t = mapTomes.get(nomTome);
      t.nbPages += 1;
      if (!t.premierePageId && p.has_image) {
        t.premierePageId = p.id;
        t.imgSize = p.img_size || 0;
      }
    });

    return Array.from(mapTomes.values()).sort((a, b) => a.nom.localeCompare(b.nom));
  }, [elements]);

  const listePropre = useMemo(() => {
    const terme = q.trim().toLowerCase();

    return elements.filter((p) => {
      if (modeVue === 'tomes' && tomeSelectionne) {
        const nomTome = (p.tome || 'Sans tome').trim();
        if (nomTome !== tomeSelectionne) return false;
      }

      if (!terme) return true;

      const titreMatch = (p.title || p.titre || '').toString().toLowerCase().includes(terme);
      if (titreMatch) return true;
      if ((p.memo || '').toLowerCase().includes(terme)) return true;
      if ((p.mots || []).some((m) => m.toLowerCase().includes(terme))) return true;
      if ((p.tome || '').toLowerCase().includes(terme)) return true;

      if (Array.isArray(p.codes)) {
        return p.codes.some((groupe) => {
          if (groupe?.rows && Array.isArray(groupe.rows)) {
            return groupe.rows.some((row) => (row.label || '').toLowerCase().includes(terme));
          }
          return false;
        });
      }

      return false;
    });
  }, [elements, q, modeVue, tomeSelectionne]);

  async function changerCouvertureTome(e) {
    const file = e.target.files[0];
    if (!file || !tomeEnEdition) return;

    const fd = new FormData();
    fd.append('tome', tomeEnEdition);
    fd.append('image', await compresserImage(file, 1200), 'couverture.jpg');

    const res = await fetch('/api/tomes/cover', {
      method: 'POST',
      body: fd,
    });

    if (res.ok) {
      setVersion(Date.now().toString());
    } else {
      const d = await res.json().catch(() => ({}));
      alert(d.error || 'Erreur lors du changement de couverture.');
    }

    setMenuOuvert(null);
    setTomeEnEdition(null);
  }

  return (
    <>
      <input 
        type="file" 
        accept="image/*" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        onChange={changerCouvertureTome} 
      />

      <div className="barre" style={{ gap: '10px', flexWrap: 'wrap' }}>
        <input 
          placeholder="Rechercher par titre, tome, mot-clef ou label (ex. lapin, Cheveux…)" 
          value={q} 
          onChange={(e) => setQ(e.target.value)} 
          style={{ flex: 1, minWidth: '220px' }}
        />

        <Deroulant titre="Affichage" value={modeVue} onChange={(v) => { setModeVue(v); setTomeSelectionne(null); }}
          style={{ flex: '1 1 200px', width: 'auto', margin: 0 }}
          options={[{ valeur: 'toutes', label: 'Voir toutes les pages' }, { valeur: 'tomes', label: 'Voir les tomes' }]} />
      </div>

      {modeVue === 'tomes' && !tomeSelectionne && (
        <div className="grille" style={{ marginTop: '16px' }}>
          {dossiersTomes.map((t) => (
            <div 
              key={t.nom} 
              className="tuile" 
              style={{ position: 'relative', cursor: 'pointer', border: '2px solid var(--turquoise)' }}
            >
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOuvert(menuOuvert === t.nom ? null : t.nom);
                }}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  zIndex: 10,
                  background: 'rgb(11 31 42 / 0.6)',
                  color: 'var(--blanc)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '28px',
                  height: '28px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ...
              </button>

              {menuOuvert === t.nom && (
                <div 
                  style={{
                    position: 'absolute',
                    top: '40px',
                    right: '8px',
                    zIndex: 20,
                    background: 'var(--blanc)',
                    border: '1px solid var(--bordure)',
                    borderRadius: '6px',
                    boxShadow: '0 4px 12px rgb(11 31 42 / 0.15)',
                    padding: '6px'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '8px 12px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      whiteSpace: 'nowrap',
                      width: '100%',
                      textAlign: 'left'
                    }}
                    onClick={() => {
                      setTomeEnEdition(t.nom);
                      fileInputRef.current?.click();
                    }}
                  >
                    <ImagePlus size={16} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                    Changer l&apos;image de couverture
                  </button>
                </div>
              )}

              <div onClick={() => setTomeSelectionne(t.nom)}>
                <img 
                  src={`/api/tomes/cover?name=${encodeURIComponent(t.nom)}&format=img&v=${version}`}
                  alt={t.nom}
                  onError={(e) => {
                    if (t.premierePageId) {
                      e.target.src = `/api/pages/${t.premierePageId}/image?s=${t.imgSize}`;
                    } else {
                      e.target.style.display = 'none';
                    }
                  }}
                />
                <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={16} aria-hidden="true" /> {t.nom}</b>
                <small>{t.nbPages} page{t.nbPages > 1 ? 's' : ''}</small>
              </div>
            </div>
          ))}
        </div>
      )}

      {modeVue === 'tomes' && tomeSelectionne && (
        <div style={{ margin: '16px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            className="btn alt" 
            onClick={() => setTomeSelectionne(null)}
          >
            <ArrowLeft size={16} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            Retour aux tomes
          </button>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Tome : <b>{tomeSelectionne}</b></h2>
        </div>
      )}

      {(modeVue === 'toutes' || (modeVue === 'tomes' && tomeSelectionne)) && (
        <>
        <LegendeRaretes regles={{ commune: 'difficulté moyenne sous 3,5', rare: 'de 3,5 à 4,4', precieuse: '4,5 et plus' }} />
        <div className="grille grille-cartes">
          {listePropre.map((p) => (
            <CarteCollection key={p.id} href={`/pages/${p.id}`} serie="coloriage" numero={p.page_no || numeros.get(p.id)} total={p.page_no ? p.nb_pages : elements.length}
              rarete={rareteColoriage(p)}
              nom={p.title || p.titre || 'Sans titre'}
              stat={difficulte(p) > 0 ? <><Star aria-label="Difficulté moyenne" fill="currentColor" /> {String(Math.round(difficulte(p) * 10) / 10).replace('.', ',')}</> : null}
              image={p.has_image ? `/api/pages/${p.id}/image?vignette=1&s=${p.img_size || 0}-${p.vign_size || 0}` : '/couverture-par-defaut.jpg'}
              bandeau={p.tome || 'Sans tome'}
              lignes={[
                p.page_no ? { icone: <BookOpen aria-hidden="true" />, titre: 'Page', valeur: p.page_no } : null,
                p.rating > 0 ? { icone: <Heart aria-hidden="true" />, titre: 'Ma note', valeur: '★'.repeat(p.rating) } : null,
              ].filter(Boolean)}
              texte={p.memo} />
          ))}
        </div>
        </>
      )}

      {!listePropre.length && (modeVue === 'toutes' || tomeSelectionne) && (
        <p style={{ marginTop: '20px', textAlign: 'center' }}>
          Aucun coloriage ne correspond à votre recherche.
        </p>
      )}

    </>
  );
}