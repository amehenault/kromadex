'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Plus, Palette, BookOpen } from 'lucide-react';
import Feuille from '@/components/Feuille';
import { nbCouleurs } from '@/components/Personnage';
import VignetteTag from '@/components/VignetteTag';
import CarteCollection, { LegendeRaretes } from '@/components/CarteCollection';

const hexDe = (codes) => [...new Set((Array.isArray(codes) ? codes : []).flatMap((g) => (g.rows || []).map((r) => r.hex)).filter((h) => /^#[0-9a-f]{6}$/i.test(h || '')))];
import { Semblables, chercherSemblables } from '@/components/LierPersonnages';
import RechercherPersonnage from './rechercherPersonnage';
import Retour from '@/components/Retour';

export default function MesPersonnages() {
  const router = useRouter();
  const [liste, setListe] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [creation, setCreation] = useState(null);
  const [erreur, setErreur] = useState('');
  const [busy, setBusy] = useState(false);
  const [semblables, setSemblables] = useState(null);
  const [rechercheGlobale, setRechercheGlobale] = useState(false);
  const [onglet, setOnglet] = useState('mes');

  const charger = () => fetch('/api/personnages?vue=mes').then((r) => (r.ok ? r.json() : {})).then((d) => setListe(d.personnages || [])).catch(() => setListe([]));
  useEffect(() => { charger(); }, []);

  async function verifier(e) {
    e.preventDefault();
    if (!creation.nom.trim()) return;
    setBusy(true); setErreur('');
    const liste = await chercherSemblables(creation.nom.trim());
    if (liste.length) { setSemblables(liste); setBusy(false); } else creer();
  }

  // Un personnage qui existe déjà : il s'ajoute à mes personnages.
  async function adopter(p) {
    setBusy(true); setErreur('');
    const r = await fetch('/api/personnages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adopter: p.id }) });
    if (r.ok) router.push(`/profil/personnages/${p.id}`);
    else { setErreur('Ajout impossible.'); setBusy(false); }
  }

  async function creer() {
    setBusy(true); setErreur('');
    const r = await fetch('/api/personnages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(creation) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) router.push(`/profil/personnages/${d.id}`);
    else { setErreur(d.error || 'Création impossible.'); setBusy(false); }
  }

  const q = recherche.trim().toLowerCase();
  // Mes personnages : ceux que j'ai coloriés ou dont j'ai noté des couleurs. Tous : tout le catalogue commun.
  const mes = (liste || []).filter((p) => p.nb_coloriages > 0 || nbCouleurs(p.codes) > 0);
  const courante = onglet === 'mes' ? mes : (liste || []);
  // Numéro de carte : dans l'ordre où les fiches ont été créées (Mes), ou de création des personnages (Tous).
  const numeros = new Map([...courante].sort((a, b) => (onglet === 'mes' ? a.fiche_id - b.fiche_id : a.id - b.id)).map((p, i) => [p.id, i + 1]));
  const visibles = courante.filter((p) => !q || `${p.nom} ${p.univers}`.toLowerCase().includes(q));
  const nbColo = (p) => (onglet === 'mes' ? p.nb_coloriages : p.nb_total);

  return (
    <div style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Retour href="/profil/collection" className="btn alt" aria-label="Retour aux collections" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Retour>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Personnages</h2>
      </div>
      <small style={{ color: 'var(--texte-secondaire)' }}>Note les couleurs de tes personnages pour les retrouver d’un coloriage à l’autre.</small>

      <button type="button" className="btn" onClick={() => { setCreation({ nom: '', univers: '' }); setErreur(''); setSemblables(null); }}
        style={{ minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}>
        <Plus size={18} aria-hidden="true" /> Nouveau personnage
      </button>
      <button type="button" className="btn alt" onClick={() => setRechercheGlobale(true)}
        style={{ minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}>
        <Search size={18} aria-hidden="true" /> Rechercher un personnage
      </button>

      {liste?.length > 0 && (
        <nav style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {[['mes', 'Mes personnages', mes.length], ['tous', 'Tous les personnages', liste.length]].map(([cle, nom, n]) => (
            <button key={cle} type="button" aria-pressed={onglet === cle} onClick={() => setOnglet(cle)}
              className={`btn${onglet === cle ? ' contour-actif' : ''}`} style={{ minHeight: '44px', padding: '8px 6px', fontWeight: 700 }}>
              {nom} ({n})
            </button>
          ))}
        </nav>
      )}
      {liste?.length > 0 && (
        <div style={{ position: 'relative' }}>
          <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--texte-secondaire)' }} />
          <input placeholder={onglet === 'mes' ? 'Chercher dans mes personnages' : 'Chercher un personnage'} aria-label="Chercher un personnage" value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ width: '100%', paddingLeft: '36px' }} />
        </div>
      )}

      {liste === null && <p>Chargement…</p>}
      {liste && onglet === 'mes' && !mes.length && <p style={{ color: 'var(--texte-secondaire)', textAlign: 'center' }}>Aucun personnage pour l’instant. Crée-en un ici ou depuis la fiche d’un coloriage.</p>}

      {liste?.length > 0 && <LegendeRaretes regles={{ commune: 'moins de 3 coloriages', rare: '3 coloriages ou plus', precieuse: '10 coloriages ou plus' }} />}
      <div className="grille-personnages grille-cartes">
        {visibles.map((p) => (
          <CarteCollection key={p.id} href={`/profil/personnages/${p.id}`} serie="personnage" numero={p.page_no || numeros.get(p.id)} total={p.page_no ? p.nb_pages : courante.length}
            rarete={nbColo(p) >= 10 ? 'precieuse' : nbColo(p) >= 3 ? 'rare' : 'commune'}
            nom={p.nom} stat={<><Palette aria-label="Couleurs" /> {nbCouleurs(p.codes)}</>}
            visuel={<VignetteTag tag={p} ratio="4 / 3" style={{ borderRadius: 0 }} />}
            bandeau={p.univers || 'Univers inconnu'}
            lignes={[
              hexDe(p.codes).length ? { icone: <Palette aria-hidden="true" />, titre: <span className="cc-energies">{hexDe(p.codes).slice(0, 8).map((h) => <i key={h} style={{ background: h }} />)}</span> } : null,
              { icone: <BookOpen aria-hidden="true" />, titre: 'Coloriages', valeur: nbColo(p) },
            ].filter(Boolean)}
            texte={p.partagee && nbCouleurs(p.codes) > 0 ? 'Fiche partagée' : null} />
        ))}
      </div>
      {courante.length > 0 && !visibles.length && <p style={{ color: 'var(--texte-secondaire)' }}>Aucun personnage ne correspond.</p>}

      {rechercheGlobale && <RechercherPersonnage onFermer={() => setRechercheGlobale(false)} onAjoute={charger} />}

      {creation && (
        <Feuille titre="Nouveau personnage" onFermer={() => setCreation(null)}>
          {semblables ? (
            <>
              <Semblables nom={creation.nom.trim()} liste={semblables} busy={busy} onChoisir={adopter} onCreer={creer} />
              {erreur && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}
            </>
          ) : (
          <form onSubmit={verifier} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label>Nom du personnage *
              <input autoFocus required maxLength={80} placeholder="ex. Dragon rouge" value={creation.nom} onChange={(e) => setCreation({ ...creation, nom: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label>Univers ou série
              <input maxLength={80} placeholder="ex. Contes de fées" value={creation.univers} onChange={(e) => setCreation({ ...creation, univers: e.target.value })} style={{ width: '100%' }} />
            </label>
            {erreur && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}
            <button type="submit" className="btn" disabled={busy || !creation.nom.trim()} style={{ minHeight: '44px' }}>{busy ? 'Vérification…' : 'Créer'}</button>
          </form>
          )}
        </Feuille>
      )}
    </div>
  );
}
