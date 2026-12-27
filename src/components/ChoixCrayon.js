'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, ChevronRight } from 'lucide-react';
import Feuille from './Feuille';
import { libelleMarque } from '@/lib/libelleCrayon';
import { reunirCoffretsPro } from '@/lib/coffretsPro';
import { styleCorps } from './CarteCode';

const UNITE = 'unite';
const lire = (url) => fetch(url).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
const charger = () => (Promise.all([lire('/api/palettes?vue=crayons'), lire('/api/crayons-unite')]).then(([d, u]) => {
  const unite = (u.crayons || []).map((c) => ({ id: `u${c.id}`, code: c.code, nom: '', hex: c.hex || '', pack: UNITE, marque: c.marque }));
  return reunirCoffretsPro({
    crayons: [...unite, ...(d.crayons || [])],
    packs: [...(unite.length ? [{ id: UNITE, marque: 'Crayons à l’unité' }] : []), ...(d.packs || [])],
  });
}));

const nomPack = (p) => [p.marque, p.sorte, p.gamme].filter(Boolean).join(' - ');

// Dernier coffret utilisé : il s'ouvre tout de suite au prochain choix de crayon.
const CLE_DERNIER = 'kromadex:dernier-coffret';
const lireDernier = () => { try { return localStorage.getItem(CLE_DERNIER); } catch { return null; } };
const garderDernier = (id) => { try { localStorage.setItem(CLE_DERNIER, String(id)); } catch {} };
const nomMarque = (p) => p.marque || 'Autres';
// Sur la page d'une marque : ce qui distingue ses coffrets (ex. « Acrylique brush 408 », « High Gloss 168 »).
const nomCoffret = (p) => [p.sorte, p.gamme].filter(Boolean).join(' - ') || nomPack(p);

export default function ChoixCrayon({ onChoisir, onFermer, onManuel, rappel }) {
  const [donnees, setDonnees] = useState(null);
  const [marque, setMarque] = useState(null);
  const [pack, setPack] = useState(null);
  const [recherche, setRecherche] = useState('');

  useEffect(() => {
    charger().then((d) => {
      setDonnees(d);
      const dernier = d.packs.find((p) => String(p.id) === lireDernier());
      if (dernier) { setMarque(nomMarque(dernier)); setPack(dernier); }
    });
  }, []);

  const q = recherche.trim().toLowerCase();
  const marqueDe = (c) => (pack?.id === UNITE ? c.marque : (pack?.marque ? libelleMarque(pack.marque, pack.sorte) : nomPack(pack || {})));
  const packsDe = (m) => (donnees?.packs || []).filter((p) => nomMarque(p) === m);
  const marques = useMemo(() => [...new Set((donnees?.packs || []).filter((p) => !q || nomPack(p).toLowerCase().includes(q)).map(nomMarque))], [donnees, q]);
  const packs = useMemo(() => packsDe(marque).filter((p) => !q || nomPack(p).toLowerCase().includes(q)), [donnees, marque, q]);
  const crayons = useMemo(() => (donnees?.crayons || [])
    .filter((c) => c.pack === pack?.id)
    .filter((c) => !q || `${c.code || ''} ${c.nom || ''} ${pack?.id === UNITE ? c.marque : ''}`.toLowerCase().includes(q))
    .sort((a, b) => String(a.code).localeCompare(String(b.code), 'fr', { numeric: true })), [donnees, pack, q]);
  const nbCouleurs = (ids) => (donnees?.crayons || []).filter((c) => ids.includes(c.pack)).length;

  const ouvrirMarque = (m) => {
    setRecherche('');
    const liste = packsDe(m);
    setMarque(m);
    if (liste.length === 1) setPack(liste[0]);
  };
  const retour = () => {
    setRecherche('');
    if (pack && packsDe(marque).length > 1) setPack(null);
    else { setPack(null); setMarque(null); }
  };
  const choisir = (c) => {
    garderDernier(pack.id);
    const gamme = pack.id === UNITE ? '' : (pack.gamme || c.gamme || '');
    onChoisir({ code: c.code || c.nom || '', marque: marqueDe(c), hex: c.hex, nom: c.code ? (c.nom || '') : '', gamme });
  };

  const barre = (
    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
      <Search size={16} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--texte-secondaire)' }} />
      <input value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ margin: 0, flex: 1, minWidth: 0 }}
        placeholder={pack ? 'Numéro de la couleur' : 'Rechercher un coffret'}
        aria-label={pack ? 'Rechercher un numéro de couleur' : 'Rechercher un coffret'} />
    </label>
  );
  // Les lignes sont dans un seul cadre, séparées par un trait fin (pas un cadre épais par ligne).
  const ligne = (cle, libelle, nb, onClick, i) => (
    <button key={cle} type="button" onClick={onClick}
      style={{ all: 'unset', boxSizing: 'border-box', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', minHeight: '48px', padding: '6px 12px',
        boxShadow: i ? 'inset 0 1px 0 var(--ligne, rgb(11 31 42 / 0.14))' : 'none' }}>
      <span style={{ flex: 1, minWidth: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{libelle}</span>
      <small style={{ color: 'var(--texte-secondaire)', flex: '0 0 auto' }}>{nb} couleurs</small>
      <ChevronRight size={18} aria-hidden="true" style={{ flex: '0 0 auto' }} />
    </button>
  );
  const cadreListe = { display: 'flex', flexDirection: 'column', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', overflow: 'hidden', background: 'var(--surface, var(--blanc))' };
  const boutonRetour = (texte) => (
    <button type="button" className="btn alt" onClick={retour}
      style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px', alignSelf: 'flex-start' }}>
      <ArrowLeft size={16} aria-hidden="true" /> {texte}
    </button>
  );

  return (
    <Feuille haute titre={pack ? nomPack(pack) : marque || 'Mes packs de couleurs'} onFermer={onFermer}>
      {rappel && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: 'var(--rayon-m)', background: 'var(--accent-doux)', fontWeight: 700 }}>
          {rappel}
        </div>
      )}
      {!donnees &&<small style={{ color: 'var(--texte-secondaire)' }}>Chargement…</small>}

      {donnees && !donnees.packs.length && (
        <>
          <small style={{ color: 'var(--texte-secondaire)' }}>
            Tu n’as encore aucun coffret ni crayon à l’unité. Ajoute tes crayons dans tes <Link href="/profil/collection">Collections (onglet Crayons)</Link>, ou écris le code toi-même.
          </small>
          <button type="button" className="btn" onClick={onManuel} style={{ minHeight: '48px', fontWeight: 700 }}>Écrire manuellement</button>
        </>
      )}

      {donnees && donnees.packs.length > 0 && !marque && (
        <>
          {barre}
          {marques.length ? (
            <div style={cadreListe}>
              {marques.map((m, i) => ligne(m, m, nbCouleurs(packsDe(m).map((p) => p.id)), () => ouvrirMarque(m), i))}
            </div>
          ) : <small style={{ color: 'var(--texte-secondaire)', padding: '8px 0' }}>Aucun coffret trouvé.</small>}
        </>
      )}

      {marque && !pack && (
        <>
          {boutonRetour('Changer de marque')}
          {barre}
          {packs.length ? (
            <div style={cadreListe}>
              {packs.map((p, i) => ligne(p.id, nomCoffret(p), nbCouleurs([p.id]), () => { setPack(p); setRecherche(''); }, i))}
            </div>
          ) : <small style={{ color: 'var(--texte-secondaire)', padding: '8px 0' }}>Aucun coffret trouvé.</small>}
        </>
      )}

      {pack && (
        <>
          {boutonRetour(packsDe(marque).length > 1 ? 'Changer de coffret' : 'Changer de marque')}
          {barre}
          <div className="grille-choix-crayons">
            {crayons.map((c) => (
              <button key={c.id} type="button" className="choix-crayon" style={styleCorps(c.hex)} onClick={() => choisir(c)}
                aria-label={`${c.code || ''} ${c.nom || ''} ${marqueDe(c)}`.trim()}>
                <b className="code">{c.code || c.nom}</b>
                {c.nom && c.code && <b className="nom">{c.nom}</b>}
                <small>{c.boites ? c.boites.join(', ') : marqueDe(c)}</small>
              </button>
            ))}
          </div>
          {!crayons.length && <small style={{ color: 'var(--texte-secondaire)' }}>Aucune couleur trouvée avec ce numéro.</small>}
        </>
      )}

      {donnees && donnees.packs.length > 0 && onManuel && (
        <button type="button" className="btn alt" onClick={onManuel} style={{ minHeight: '44px', flex: '0 0 auto' }}>Écrire le code manuellement</button>
      )}
    </Feuille>
  );
}
