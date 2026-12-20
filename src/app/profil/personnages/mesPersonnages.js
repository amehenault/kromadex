'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Plus, Share2 } from 'lucide-react';
import Feuille from '@/components/Feuille';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import { BandeCouleurs, nbCouleurs, imagePersonnage } from '@/components/Personnage';
import CarteCollection from '@/components/CarteCollection';
import { Semblables, chercherSemblables } from '@/components/LierPersonnages';
import RechercherPersonnage from './rechercherPersonnage';

export default function MesPersonnages() {
  const router = useRouter();
  const [liste, setListe] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [creation, setCreation] = useState(null);
  const [erreur, setErreur] = useState('');
  const [busy, setBusy] = useState(false);
  const [semblables, setSemblables] = useState(null);
  const [rechercheGlobale, setRechercheGlobale] = useState(false);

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
  // Numéro de carte : dans l'ordre où les fiches ont été créées.
  const numeros = new Map([...(liste || [])].sort((a, b) => a.fiche_id - b.fiche_id).map((p, i) => [p.id, i + 1]));
  const visibles = (liste || []).filter((p) => !q || `${p.nom} ${p.univers}`.toLowerCase().includes(q));

  return (
    <div style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Link href="/profil/collection" className="btn alt" aria-label="Retour aux collections" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Mes personnages</h2>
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
        <div style={{ position: 'relative' }}>
          <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--texte-secondaire)' }} />
          <input placeholder="Chercher dans mes personnages" aria-label="Chercher dans mes personnages" value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ width: '100%', paddingLeft: '36px' }} />
        </div>
      )}

      {liste === null && <p>Chargement…</p>}
      {liste && !liste.length && <p style={{ color: 'var(--texte-secondaire)', textAlign: 'center' }}>Aucun personnage pour l’instant. Crée-en un ici ou depuis la fiche d’un coloriage.</p>}

      <div className="grille-personnages">
        {visibles.map((p) => (
          <CarteCollection key={p.id} href={`/profil/personnages/${p.id}`} numero={numeros.get(p.id)} couleur="#6CACE0"
            rarete={p.nb_coloriages >= 10 ? 'precieuse' : p.nb_coloriages >= 3 ? 'rare' : null}
            image={p.a_image ? imagePersonnage(p) : null} icone={<IconePersonnage size={40} aria-hidden="true" />}
            titre={p.nom} details={p.univers}>
            <BandeCouleurs codes={p.codes} hauteur={10} />
            <small style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
              {nbCouleurs(p.codes)} couleur{nbCouleurs(p.codes) > 1 ? 's' : ''} · {p.nb_coloriages} coloriage{p.nb_coloriages > 1 ? 's' : ''}
              {p.partagee && <Share2 size={12} aria-label="Partagé" />}
            </small>
          </CarteCollection>
        ))}
      </div>
      {liste?.length > 0 && !visibles.length && <p style={{ color: 'var(--texte-secondaire)' }}>Aucun personnage ne correspond.</p>}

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
              <input autoFocus required maxLength={80} placeholder="ex: Grincheux" value={creation.nom} onChange={(e) => setCreation({ ...creation, nom: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label>Univers ou série
              <input maxLength={80} placeholder="ex: Blanche-Neige et les sept nains" value={creation.univers} onChange={(e) => setCreation({ ...creation, univers: e.target.value })} style={{ width: '100%' }} />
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
