'use client';
import { useState, useEffect, useRef } from 'react';
import { toPng } from 'html-to-image';
import SymbolPicker, { Glyph } from './SymbolPicker';
import MotsClesColoriage from './MotsClesColoriage';
import ChoixTome from './ChoixTome';
import ChoixCrayon from './ChoixCrayon';
import Recadrage from './Recadrage';
import { useAccord } from '@/components/Genre';
import { useGardeQuitter } from '@/components/GardeQuitter';
import { LETTRES, SYMBOLES } from '@/lib/symboles';
import { TYPES_COLORIAGE } from '@/lib/typesColoriage';
import { compresserImage } from '@/lib/compressionImage';
import { appliquerCode, codeDuSymbole, appliquerCombinaison } from '@/lib/codesCouleurs';
import { debutDoublePage, estDoublePage, numeroDoublePage } from '@/lib/doublePage';
import { X, Camera, AlertTriangle, Check, Crop, Star, Link2, Unlink, Plus, ChevronLeft, ChevronRight, Trash2, GripVertical } from 'lucide-react';
import { CorpsCarteCode, styleCorps, styleTete } from './CarteCode';
import { foisDuCrayon } from '@/lib/couleurTexte';
import Deroulant from './Deroulant';
import { PersonnageSection } from './LierPersonnages';
import { ChessQueen as IconePersonnage } from 'lucide-react';

const uid = () => crypto.randomUUID();
const groupeVide = () => ({ id: uid(), name: '', rows: [{ id: uid(), label: '', sym: 'A', num: '' }] });

const ORDRE_CHIFFRES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const suivant = (v) => {
  if (!v) return 'A';

  if (LETTRES.includes(v)) {
    const idx = LETTRES.indexOf(v);
    return idx < LETTRES.length - 1 ? LETTRES[idx + 1] : LETTRES[0];
  }

  if (ORDRE_CHIFFRES.includes(v)) {
    const idx = ORDRE_CHIFFRES.indexOf(v);
    return idx < ORDRE_CHIFFRES.length - 1 ? ORDRE_CHIFFRES[idx + 1] : ORDRE_CHIFFRES[0];
  }

  if (v.startsWith('s:')) {
    const idActuel = v.slice(2);
    const idx = SYMBOLES.findIndex((s) => s.id === idActuel);
    if (idx !== -1) {
      const suivantSymbol = idx < SYMBOLES.length - 1 ? SYMBOLES[idx + 1] : SYMBOLES[0];
      return 's:' + suivantSymbol.id;
    }
  }

  return 'A';
};

function normaliser(codes) {
  if (!Array.isArray(codes) || !codes.length) return [groupeVide()];
  if (!codes[0].rows) {
    return [{ 
      id: uid(), 
      name: '', 
      rows: codes.map((c) => ({ 
        id: c.id || uid(), 
        label: c.label || '',
        sym: c.sym || '', 
        num: String(c.pencil || c.num || '') 
      })) 
    }];
  }
  return codes.map((g) => ({ 
    id: g.id || uid(), 
    name: g.name || '',
    personnage: g.personnage?.id ? { id: g.personnage.id, nom: g.personnage.nom || '' } : null,
    rows: (g.rows || []).map((r) => ({ 
      id: r.id || uid(), 
      label: r.label || '',
      sym: r.sym || '', 
      num: String(r.num || ''),
      hex: String(r.hex || ''),
      ...(r.nom ? { nom: String(r.nom) } : {}),
      ...(r.gamme ? { gamme: String(r.gamme) } : {}),
      ...(r.code ? { code: String(r.code) } : {}),
      ...(r.marque ? { marque: String(r.marque) } : {}),
      ...(r.desync ? { desync: true } : {}),
    }))
  }));
}

const reduire = (file) => compresserImage(file, 1400, 0.82);

function useHauteurAuto(deps) {
  const champ = useRef(null);
  useEffect(() => {
    const t = champ.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight + 2}px`;
  }, deps);
  return champ;
}

const Pastille = ({ hex }) => (hex ? (
  <span aria-hidden="true" style={{ width: 16, height: 16, flex: '0 0 auto', borderRadius: '50%', background: hex, border: '1px solid rgb(11 31 42 / 0.15)' }} />
) : null);

const LARGEUR_EXPORT = { 2: 390, 3: 560, 4: 740 };
// Image exportée au format vertical TikTok (9:16), pour l'utiliser dans une vidéo.
const EXPORT_L = 1080, EXPORT_H = 1920;

export function ChampCodeCouleur({ value, hex, onChange, enExport, sym, label }) {
  const [mode, setMode] = useState(value ? 'rempli' : 'choix');
  const [packs, setPacks] = useState(false);
  const champ = useHauteurAuto([value, mode, enExport]);
  useEffect(() => {
    setMode((m) => (value ? (m === 'choix' ? 'rempli' : m) : (m === 'rempli' ? 'choix' : m)));
  }, [value]);

  if (enExport) {
    return (
      <div className="valeur-export-code" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        <Pastille hex={hex} />{value || ''}
      </div>
    );
  }

  const choisirMode = (v) => {
    if (v === 'packs') setPacks(true);
    else if (v === 'manuel') { onChange(hex ? '' : value, ''); setMode('manuel'); }
    else if (v === 'garder') setMode('rempli');
  };

  return (
    <>
      {mode === 'rempli' && (
        <button type="button" className="code-rempli" aria-label={`Code de couleur : ${value}. Toucher pour le modifier`}
          onClick={() => { if (window.confirm('Voulez-vous modifier le code de couleur ?')) setMode('choix'); }}>
          <Pastille hex={hex} /><span>{value}</span>
        </button>
      )}
      {mode === 'choix' && (
        <Deroulant compact ariaLabel="Code de couleur" placeholder="Code…" value="" onChange={(v) => choisirMode(v)}
          options={[
            { valeur: 'packs', label: 'Choisir dans mes packs de couleurs' },
            { valeur: 'manuel', label: 'Écrire manuellement' },
            ...(value ? [{ valeur: 'garder', label: `Garder : ${value}` }] : []),
          ]} />
      )}
      {mode === 'manuel' && (
        <textarea
          ref={champ}
          rows={1}
          autoFocus
          maxLength={120}
          placeholder="ex: PC-242"
          aria-label="Code de couleur"
          value={value}
          onChange={(e) => onChange(e.target.value, '')}
          onBlur={() => value.trim() && setMode('rempli')}
        />
      )}
      {packs && (
        <ChoixCrayon
          rappel={sym === undefined
            ? <>Couleur{label?.trim() ? <span style={{ fontWeight: 400, overflowWrap: 'anywhere' }}> : {label}</span> : null}</>
            : <>Couleur pour <span style={{ fontSize: '1.4rem', fontFamily: 'var(--typo-code)', minWidth: '28px', textAlign: 'center', lineHeight: 1 }}><Glyph v={sym} /></span>{label?.trim() ? <span style={{ fontWeight: 400, overflowWrap: 'anywhere' }}>{label}</span> : null}</>}
          onFermer={() => setPacks(false)}
          onManuel={() => { setPacks(false); choisirMode('manuel'); }}
          onChoisir={(c) => { onChange(`${c.code} ${c.marque}`.trim(), c.hex || ''); setPacks(false); setMode('rempli'); }}
        />
      )}
    </>
  );
}

function ChampEtiquette({ value, onChange }) {
  const champ = useHauteurAuto([value]);
  return (
    <textarea ref={champ} rows={1} maxLength={100} className="champ-etiquette"
      placeholder="ex: Cheveux, Pelage..." aria-label="Nom de la couleur"
      value={value} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} />
  );
}

function Groupe({ g, maj, retirer, enExport, changerCode, codePour = () => null, foisDe = () => 0, couleursSym = {}, poignee = {}, glisse = false }) {
  const [glisserIndex, setGlisserIndex] = useState(null);

  const setRow = (id, k, v) => maj({ ...g, rows: g.rows.map((r) => {
    if (r.id !== id) return r;
    if (k !== 'sym' || r.desync) return { ...r, [k]: v };
    // Couleur sans lettre qui a déjà son crayon (importée d'un personnage) : elle le garde.
    if (!r.sym && r.num) return { ...r, sym: v };
    // Nouvelle lettre : elle prend le crayon déjà donné à cette lettre ailleurs dans le coloriage.
    // Sans crayon pour cette lettre, le crayon repris de l'ancienne lettre disparaît (celui choisi pour cette ligne seulement reste).
    const code = codePour(v, id);
    if (code) return { ...r, sym: v, ...code };
    const repris = !!r.num && codePour(r.sym, id)?.num === r.num;
    return repris ? { ...r, sym: v, num: '', hex: '' } : { ...r, sym: v };
  }) });

  // Lier un personnage : si la sous-catégorie est vide (ou n'a que des lettres/numéros), ses couleurs sont importées
  // depuis sa fiche, sans lettre ni numéro, à placer à la main.
  const lierPersonnage = async (p) => {
    const vierge = g.rows.every((r) => !String(r.label || '').trim() && !String(r.num || '').trim());
    if (!p || !vierge) { maj({ ...g, personnage: p }); return; }
    const d = await fetch(`/api/personnages?vue=fiche&personnage=${encodeURIComponent(p.id)}`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    const rows = (Array.isArray(d.codes) ? d.codes : []).flatMap((x) => x?.rows || [])
      .filter((r) => String(r.num || '').trim() || String(r.label || '').trim())
      .map((r) => ({ id: uid(), label: r.label || '', sym: '', num: r.num || '', hex: r.hex || '' }));
    maj({ ...g, personnage: p, rows: rows.length ? rows : g.rows });
  };

  const ajouter = () => {
    const sym = suivant(g.rows.at(-1)?.sym);
    const code = codePour(sym);
    maj({ ...g, rows: [...g.rows, { id: uid(), label: '', sym, num: '', hex: '', ...(code || {}) }] });
  };

  const deplacer = (from, to) => {
    if (to < 0 || to >= g.rows.length) return;
    const nvlRows = [...g.rows];
    const [element] = nvlRows.splice(from, 1);
    nvlRows.splice(to, 0, element);
    maj({ ...g, rows: nvlRows });
  };

  const retirerLigne = (rowId) => {
    if (window.confirm('Es-tu sûr de vouloir supprimer cette couleur ?')) {
      maj({ ...g, rows: g.rows.filter((x) => x.id !== rowId) });
    }
  };

  // Désynchroniser une ligne : son code ne suit plus les autres lignes de la même lettre (et inversement).
  const desynchroniser = (r) => {
    if (r.desync) { window.alert('Cette ligne est désynchronisée. Supprime-la pour la synchroniser automatiquement de nouveau.'); return; }
    if (window.confirm('Voulez-vous désynchroniser cette ligne ? Vous devrez la supprimer pour la synchroniser automatiquement de nouveau.')) {
      maj({ ...g, rows: g.rows.map((x) => (x.id === r.id ? { ...x, desync: true } : x)) });
    }
  };


  // Export : une tuile par code, la couleur et le symbole en haut, le code en bas.
  const RendreLigneExport = (r) => (
    <div key={r.id} className="tuile-code">
      <div className="tuile-code-haut" style={styleCorps(r.hex)}><Glyph v={r.sym} /></div>
      <div className="tuile-code-bas">
        {r.label?.trim() && <span className="tuile-code-utilisation">{r.label}</span>}
        {r.num || '?'}
      </div>
    </div>
  );

  const prochain = suivant(g.rows.at(-1)?.sym);

  return (
    <section className={`groupe${glisse ? ' groupe-glisse' : ''}`} data-groupe={g.id}>
      <div className={`groupe-tete${enExport ? '' : ' avec-poignee'}`}>
        {!enExport && (
          <button type="button" className="poignee-groupe" aria-label="Glisser pour déplacer la sous-catégorie" {...poignee}>
            <GripVertical size={20} aria-hidden="true" />
          </button>
        )}
        {enExport ? (
          <div className="valeur-export-titre-groupe">{g.name || 'Sans nom'}</div>
        ) : (
          <input placeholder="Sous-catégorie" aria-label="Nom de la sous-catégorie" value={g.name} onChange={(e) => maj({ ...g, name: e.target.value })} />
        )}
        <button type="button" className="retirer" aria-label="Retirer la sous-catégorie" onClick={retirer}><X size={14} aria-hidden="true" /></button>
      </div>
      {!enExport && <div style={{ display: 'flex', margin: '4px 0 6px' }}><PersonnageSection valeur={g.personnage || null} onChange={lierPersonnage} /></div>}

      {enExport ? (
        <div className="legende-codes">{g.rows.filter((r) => r.num || r.sym).map(RendreLigneExport)}</div>
      ) : (
        <div className="grille-cartes-codes">
          {g.rows.map((r, i) => (
            <CarteCodeEdition key={r.id} r={r} fois={foisDe(r.num)} couleursSym={couleursSym}
              glisse={glisserIndex === i}
              onDragStart={() => setGlisserIndex(i)}
              onDrop={() => { if (glisserIndex !== null && glisserIndex !== i) deplacer(glisserIndex, i); setGlisserIndex(null); }}
              premier={i === 0} dernier={i === g.rows.length - 1}
              onSym={(v) => setRow(r.id, 'sym', v)}
              onLabel={(v) => setRow(r.id, 'label', v)}
              onCode={(num, hex, extra) => changerCode(r.id, num, hex, extra)}
              onAvant={() => deplacer(i, i - 1)} onApres={() => deplacer(i, i + 1)}
              onRetirer={() => retirerLigne(r.id)} onDesync={() => desynchroniser(r)} />
          ))}
          <button type="button" className="carte-code-ajout" onClick={ajouter} aria-label="Ajouter une couleur">
            <span className="carte-code-ajout-sym"><Glyph v={prochain} /></span>
            <Plus size={22} aria-hidden="true" />
            <span>Ajouter</span>
          </button>
        </div>
      )}
    </section>
  );
}

// Une couleur du coloriage en carte : symbole en haut, crayon choisi en couleur, utilisation en bas.
function CarteCodeEdition({ r, fois, couleursSym, glisse, onDragStart, onDrop, premier, dernier, onSym, onLabel, onCode, onAvant, onApres, onRetirer, onDesync }) {
  const [packs, setPacks] = useState(false);
  const [manuel, setManuel] = useState(false);
  const champ = useHauteurAuto([r.num, manuel]);
  const rempli = Boolean(String(r.num || '').trim()) && !manuel;
  return (
    <div className={`carte-code${glisse ? ' glisser' : ''}`} draggable onDragStart={onDragStart} onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <div className="carte-code-tete" style={styleTete(r.hex)}>
        <SymbolPicker value={r.sym} onChange={onSym} couleurs={couleursSym} />
        <span style={{ flex: 1 }} />
        <button type="button" className="icone" disabled={premier} aria-label="Déplacer avant" onClick={onAvant}><ChevronLeft size={16} aria-hidden="true" /></button>
        <button type="button" className="icone" disabled={dernier} aria-label="Déplacer après" onClick={onApres}><ChevronRight size={16} aria-hidden="true" /></button>
        <button type="button" className={`icone${r.desync ? ' desync' : ''}`} onClick={onDesync}
          aria-label={r.desync ? 'Ligne désynchronisée' : 'Désynchroniser cette ligne'} title={r.desync ? 'Ligne désynchronisée' : 'Désynchroniser cette ligne'}>
          {r.desync ? <Unlink size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
        </button>
        <button type="button" className="icone" aria-label="Retirer la couleur" onClick={onRetirer}><Trash2 size={15} aria-hidden="true" /></button>
      </div>
      {manuel ? (
        <div className="carte-code-corps carte-code-manuel">
          <textarea ref={champ} rows={1} autoFocus maxLength={120} placeholder="ex: PC-242" aria-label="Code de couleur"
            value={r.num} onChange={(e) => onCode(e.target.value, '')} onBlur={() => r.num.trim() && setManuel(false)} />
        </div>
      ) : rempli ? (
        <button type="button" className="carte-code-corps" style={styleCorps(r.hex)} aria-label={`Code de couleur : ${r.num}. Toucher pour le modifier`}
          onClick={() => { if (window.confirm('Voulez-vous modifier le code de couleur ?')) setPacks(true); }}>
          <CorpsCarteCode r={r} fois={fois} />
        </button>
      ) : (
        <button type="button" className="carte-code-corps carte-code-vide" onClick={() => setPacks(true)}>
          Choisir un crayon <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}
      <ChampEtiquette value={r.label || ''} onChange={onLabel} />
      {packs && (
        <ChoixCrayon
          rappel={<>Couleur pour <span style={{ fontSize: '1.4rem', fontWeight: 800, minWidth: '28px', textAlign: 'center', lineHeight: 1 }}><Glyph v={r.sym} /></span>{r.label?.trim() ? <span style={{ fontWeight: 400, overflowWrap: 'anywhere' }}>{r.label}</span> : null}</>}
          onFermer={() => setPacks(false)}
          onManuel={() => { setPacks(false); onCode(r.hex ? '' : r.num, ''); setManuel(true); }}
          onChoisir={(c) => { onCode(`${c.code} ${c.marque}`.trim(), c.hex || '', { nom: c.nom, gamme: c.gamme, code: c.code, marque: c.marque }); setPacks(false); }}
        />
      )}
    </div>
  );
}

export default function Editor({ page, initial, bibliotheque = [], mesTypes = [], tomeCatalogue = null, palette: paletteInitiale = null, combinaison = null }) {
  const acc = useAccord();
  const [palette, setPalette] = useState(paletteInitiale);
  const pageRef = useRef(null);
  const cadreExportRef = useRef(null);

  const pageDepart = page?.page_no ?? initial?.page_no ?? '';
  const [f, setF] = useState({ title: page?.title ?? '', tome: page?.tome ?? initial?.tome ?? '', page_no: String(debutDoublePage(pageDepart) ?? pageDepart), memo: page?.memo ?? '', difficulty: String(page?.difficulty ?? 0) });
  const [double, setDouble] = useState(estDoublePage(pageDepart));
  const tomeChoisi = bibliotheque.find((t) => t.nom.toLowerCase() === (f.tome || '').toLowerCase());
  const typesProposes = TYPES_COLORIAGE.filter((t) => !mesTypes.length || mesTypes.includes(t.valeur));
  const [publiee, setPubliee] = useState(page ? Boolean(page.publiee) : true);
  const [modifie, setModifie] = useState(Boolean(page?.modifie));
  const [typeColo, setTypeColo] = useState(page?.type_coloriage || '');
  const typeDuTome = ['mystere', 'cozy', 'autre'].includes(tomeChoisi?.type) ? tomeChoisi.type : '';
  const typeFinal = typeColo || typeDuTome || (typesProposes.length === 1 ? typesProposes[0].valeur : '');
  const premiere = parseInt(f.page_no, 10);
  const doublePossible = typeFinal === 'mystere' && /^\d+$/.test(f.page_no.trim()) && premiere > 0
    && (!tomeChoisi?.total || premiere < tomeChoisi.total);
  const pageFinale = double && doublePossible ? numeroDoublePage(premiere) : f.page_no;
  const [groupes, setGroupes] = useState(() => normaliser(page?.codes));
  // Couleur déjà donnée à chaque symbole (lignes synchronisées), pour la montrer dans le choix des symboles.
  const couleursSym = {};
  for (const r of groupes.flatMap((g) => g.rows || [])) if (r.sym && !r.desync && r.hex && !couleursSym[r.sym]) couleursSym[r.sym] = r.hex;
  const [image, setImage] = useState(null);
  // Deux photos : la version recadrée (format des cartes, vue dans Coloriages) et l'originale (vue dans Communauté).
  const [apercu, setApercu] = useState(page?.has_image ? `/api/pages/${page.id}/image?vignette=1&s=${page.img_size || 0}-${page.vign_size || 0}` : null);
  const [apercuOriginal, setApercuOriginal] = useState(page?.has_image ? `/api/pages/${page.id}/image?s=${page.img_size || 0}` : null);
  const [vignette, setVignette] = useState(null);
  const [photoVue, setPhotoVue] = useState(0);
  const [photoGrande, setPhotoGrande] = useState(null);
  useEffect(() => {
    if (!photoGrande) return;
    const echap = (e) => { if (e.key === 'Escape') setPhotoGrande(null); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [photoGrande]);
  const [photoOrigine, setPhotoOrigine] = useState(null);
  const [aRecadrer, setARecadrer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');
  const [enExport, setEnExport] = useState(false);
  const [reglageExport, setReglageExport] = useState(null);
  const [motsAttente, setMotsAttente] = useState([]);
  const [enregistre, setEnregistre] = useState(false);
  // Combinaison d'un personnage choisie depuis sa fiche : ajoutée une fois, à enregistrer comme le reste.
  const combinaisonAppliquee = useRef(false);
  useEffect(() => {
    if (!combinaison || combinaisonAppliquee.current) return;
    combinaisonAppliquee.current = true;
    setGroupes((l) => appliquerCombinaison(l, combinaison, uid));
    window.history.replaceState(null, '', window.location.pathname);
  }, [combinaison]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('enregistre')) {
      setEnregistre(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);
  const etat = (idPalette) => JSON.stringify({ f, double, groupes, publiee, modifie, typeColo, palette: idPalette, image: Boolean(image) });
  const etatPage = etat(palette?.id || null);
  const etatDepart = useRef(page ? etat(page.palette_id || null) : etatPage);
  const { confirmer: confirmerQuitter, liberer: libererPage } = useGardeQuitter(etatPage !== etatDepart.current,
    `Es-tu ${acc('sûre', 'sûr')} de vouloir quitter cette page ? Tu perdras tout le contenu de cette page.`);
  const [logoExport, setLogoExport] = useState('/logo.svg');
  useEffect(() => {
    fetch(`/logo.svg?v=${Date.now()}`, { cache: 'no-store' }).then((r) => r.text())
      .then((svg) => setLogoExport(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`))
      .catch(() => {});
  }, []);

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  function choisirTome(nom) {
    const t = bibliotheque.find((x) => x.nom.toLowerCase() === nom.toLowerCase());
    setF((s) => ({ ...s, tome: nom, page_no: t?.total && Number(s.page_no) > t.total ? '' : s.page_no }));
  }

  const pagesFaites = new Set(tomeChoisi?.faites || []);
  function choisirPage(n) {
    const v = String(n).trim();
    if (v && pagesFaites.has(v) && !confirm(`Tu as déjà fait cette page, es-tu ${acc('sûre', 'sûr')} de vouloir créer un doublon ?`)) {
      if (!tomeChoisi?.total) set('page_no', '');
      return;
    }
    set('page_no', v);
  }
  function choisirDouble(oui) {
    if (oui && pagesFaites.has(String(premiere + 1))
      && !confirm(`Tu as déjà fait la page ${premiere + 1}, es-tu ${acc('sûre', 'sûr')} de vouloir créer un doublon ?`)) return;
    setDouble(oui);
  }

  async function choisir(e) {
    const x = e.target.files[0]; e.target.value = ''; if (!x) return;
    const b = await reduire(x);
    const url = URL.createObjectURL(b);
    setImage(b); setPhotoOrigine(b); setApercuOriginal(url); setApercu(url); setVignette(null);
    setARecadrer(b);
  }
  function recadree(b) {
    setARecadrer(null);
    setVignette(b); setApercu(URL.createObjectURL(b));
  }

  const majGroupe = (g) => setGroupes((l) => l.map((x) => (x.id === g.id ? g : x)));
  // Glisser une sous-catégorie par sa poignée (doigt ou souris) : elle prend la place de celle qu'elle survole.
  const [groupeGlisse, setGroupeGlisse] = useState(null);
  const poigneeGroupe = (id) => ({
    onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); setGroupeGlisse(id); },
    onPointerMove: (e) => {
      if (groupeGlisse !== id) return;
      const cible = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-groupe]')?.dataset.groupe;
      if (!cible || cible === id) return;
      setGroupes((l) => {
        const de = l.findIndex((x) => x.id === id);
        const vers = l.findIndex((x) => x.id === cible);
        if (de < 0 || vers < 0) return l;
        const n = [...l];
        n.splice(vers, 0, n.splice(de, 1)[0]);
        return n;
      });
    },
    onPointerUp: () => setGroupeGlisse(null),
    onPointerCancel: () => setGroupeGlisse(null),
  });
  const changerCode = (rowId, num, hex, extra) => setGroupes((l) => appliquerCode(l, rowId, num, hex, extra));
  const retirerGroupe = (g) => {
    if (g.rows.length && !confirm('Retirer cette sous-catégorie et ses codes?')) return;
    setGroupes((l) => l.filter((x) => x.id !== g.id));
  };

  const nbCodes = groupes.reduce((n, g) => n + (g.rows?.length || 0), 0);
  const colonnesBase = nbCodes <= 12 ? 2 : nbCodes <= 30 ? 3 : 4;
  const exportColonnes = reglageExport?.colonnes || colonnesBase;
  const largeurExport = reglageExport?.largeur || LARGEUR_EXPORT[exportColonnes];

  async function exporterEnImage() {
    setEnExport(true);
    await new Promise((resolve) => setTimeout(resolve, 200));
    try {
      if (!pageRef.current) throw new Error('Copie introuvable');
      await Promise.all([...pageRef.current.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
      // Format TikTok : on cherche le moins de colonnes et la largeur qui remplissent le mieux la hauteur 9:16.
      const cible = EXPORT_H / EXPORT_L;
      const attendre = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 40))));
      const mesurer = async (colonnes, largeur) => {
        setReglageExport({ colonnes, largeur: Math.round(largeur) });
        await attendre();
        return pageRef.current.offsetHeight / pageRef.current.offsetWidth;
      };
      let colonnes = colonnesBase;
      for (let c = 2; c < colonnesBase; c += 1) {
        if ((await mesurer(c, LARGEUR_EXPORT[c] * 1.25)) <= cible * 1.04) { colonnes = c; break; }
      }
      let bas = LARGEUR_EXPORT[colonnes] * 0.75, haut = LARGEUR_EXPORT[colonnes] * 1.25;
      for (let i = 0; i < 7; i += 1) {
        const milieu = (bas + haut) / 2;
        if ((await mesurer(colonnes, milieu)) > cible) bas = milieu; else haut = milieu;
      }
      await mesurer(colonnes, haut);
      await Promise.all([...pageRef.current.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
      const w = pageRef.current.offsetWidth, h = pageRef.current.offsetHeight;
      const l = Math.max(w, Math.ceil(h / cible));
      const hauteur = Math.round(l * cible);
      // pixelRatio calculé pour que le dessin se fasse directement en 1080 × 1920 : texte net.
      const dataUrl = await toPng(cadreExportRef.current, {
        cacheBust: true, pixelRatio: EXPORT_L / l, width: l, height: hauteur,
        style: { width: `${l}px`, height: `${hauteur}px`, display: 'flex', alignItems: 'center', justifyContent: 'center' },
      });
      const link = document.createElement('a');
      link.download = `${f.title || 'coloriage'}-kromadex.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Erreur lors de l’export :', err);
      alert('Impossible d’exporter l’image.');
    } finally {
      setEnExport(false);
      setReglageExport(null);
    }
  }

  async function enregistrer() {
    if (!f.title.trim()) return;
    setBusy(true); setErreur('');
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    fd.set('page_no', pageFinale);
    const groupesPropres = groupes.map((g) => ({
      ...g,
      rows: (g.rows || []).map((row) => ({ id: row.id || uid(), label: row.label || '', sym: row.sym || '', num: row.num || '', hex: /^#[0-9a-f]{6}$/i.test(row.hex || '') ? row.hex : '', ...(row.nom ? { nom: row.nom } : {}), ...(row.gamme ? { gamme: row.gamme } : {}), ...(row.code ? { code: row.code } : {}), ...(row.marque ? { marque: row.marque } : {}), ...(row.desync ? { desync: true } : {}) })),
    }));
    fd.append('codes', JSON.stringify(groupesPropres));
    fd.append('publiee', publiee ? '1' : '0');
    fd.append('modifie', modifie ? '1' : '0');
    fd.append('type_coloriage', typeFinal);
    fd.append('palette_id', palette ? String(palette.id) : '');
    fd.append('personnages', '[]');
    if (image) fd.append('image', image, 'image.jpg');
    if (vignette) fd.append('vignette', vignette, 'vignette.jpg');
    if (!page) fd.append('mots_cles_attente', JSON.stringify(motsAttente));

    const res = await fetch(page ? `/api/pages/${page.id}` : '/api/pages', { method: page ? 'PUT' : 'POST', body: fd, cache: 'no-store' });
    if (res.ok) {
      const d = await res.json().catch(() => ({}));
      libererPage();
      window.location.replace(`/pages/${page?.id || d.id}?enregistre=1`);
      return;
    }
    const reponseJson = await res.json().catch(() => ({}));
    const message = reponseJson.error || `Erreur ${res.status} ${res.statusText || 'API/PAGES'}`;
    setErreur(`Attention, l'application n'est pas en mesure de sauvegarder, ${message}`);
    setBusy(false);
  }

  async function supprimer() {
    if (!confirm('Supprimer ce coloriage pour toujours?')) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/pages/${page.id}`, { method: 'DELETE', cache: 'no-store' });
      if (res.ok) {
        libererPage();
        window.location.href = '/coloriages';
      } else {
        const json = await res.json().catch(() => ({}));
        alert(`Erreur de suppression : ${json.error || res.statusText}`);
        setBusy(false);
      }
    } catch {
      alert('Impossible de joindre le serveur pour supprimer.');
      setBusy(false);
    }
  }

  const contenu = (exp) => (
    <>
      <div className="haut">
        <div className="gauche">
          {exp || !apercu ? (
            <div className="cadre-image">
              {apercu ? <img key={apercu} src={exp ? (apercuOriginal || apercu) : apercu} alt="" /> : <span>Ajoute ton image</span>}
            </div>
          ) : (
            <>
              {/* Glisser vers la gauche : la photo originale. */}
              <div className="cadre-image carrousel-photos" aria-label="Photos du coloriage"
                onScroll={(e) => setPhotoVue(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
                <img key={apercu} src={apercu} alt="Photo recadrée" onClick={() => setPhotoGrande(apercuOriginal || apercu)} style={{ cursor: 'zoom-in' }}
                  onError={() => apercuOriginal && apercu !== apercuOriginal && setApercu(apercuOriginal)} />
                {apercuOriginal && apercuOriginal !== apercu && <img key={apercuOriginal} src={apercuOriginal} alt="Photo originale" className="originale"
                  onClick={() => setPhotoGrande(apercuOriginal)} style={{ cursor: 'zoom-in' }} />}
              </div>
              {apercuOriginal && apercuOriginal !== apercu && (
                <div className="points-photos" aria-hidden="true">
                  <i className={photoVue === 0 ? 'actif' : ''} /><i className={photoVue === 1 ? 'actif' : ''} />
                </div>
              )}
            </>
          )}
          {!exp && <label className="btn alt">Choisir une photo<input type="file" accept="image/*" hidden onChange={choisir} /></label>}
          {!exp && apercu && (
            <button type="button" className="btn alt" onClick={() => setARecadrer(photoOrigine || apercuOriginal || apercu)}>
              <Crop size={16} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />Recadrer
            </button>
          )}
        </div>
        <div className="droite">
          {exp ? (
            <div className="meta-export-compact">
              <h2 className="titre-export-page">{f.title || 'Coloriage'}</h2>
              <div className="sous-meta-export">
                {f.tome && <span>Tome : <b>{f.tome}</b></span>}
                {pageFinale && <span>{pageFinale.includes('-') ? 'Pages' : 'Page'} : <b>{pageFinale}</b></span>}
              </div>
            </div>
          ) : (
            <>
              <label>Titre de la page *
                <input placeholder="ex. Paysage" value={f.title} onChange={(e) => set('title', e.target.value)} required />
              </label>

              <div className="deux">
                <div style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: '0.8rem' }}>Tome ou livre</span>
                  <ChoixTome valeur={f.tome} bibliotheque={bibliotheque} onChange={choisirTome} />
                </div>
                <label>Page
                  {tomeChoisi?.total ? (
                    <Deroulant titre="Page" value={f.page_no} onChange={(v) => choisirPage(v)}
                      options={Array.from({ length: tomeChoisi.total }, (_, i) => String(i + 1)).map((n) => ({ valeur: n, label: pagesFaites.has(n) ? `${n} - Page déjà faite` : n }))} />
                  ) : (
                    <input inputMode="numeric" value={f.page_no} onChange={(e) => set('page_no', e.target.value)}
                      onBlur={(e) => e.target.value && choisirPage(e.target.value)} />
                  )}
                </label>
              </div>

              {doublePossible && (
                <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', cursor: 'pointer', textAlign: 'left' }}>
                  <input type="checkbox" checked={double} onChange={(e) => choisirDouble(e.target.checked)} style={{ width: '22px', height: '22px', margin: 0, flex: '0 0 auto' }} />
                  <span style={{ minWidth: 0 }}>
                    <b>Double page</b>
                    <small style={{ display: 'block', color: 'var(--texte-secondaire)' }}>Pages {premiere} et {premiere + 1} liées sur un seul coloriage</small>
                  </span>
                </label>
              )}

              {palette && (
                <div style={{ border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <small style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>Inspiré de la palette de couleurs : {palette.nom || 'Sans titre'}</small>
                    <button type="button" className="btn alt" aria-label="Retirer la palette" onClick={() => setPalette(null)} style={{ minWidth: '44px', minHeight: '44px', padding: 0, flex: '0 0 auto' }}>
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div style={{ display: 'flex', borderRadius: 'var(--rayon-s)', overflow: 'hidden', height: '28px', border: '1px solid var(--bordure-carte)' }}>
                    {palette.couleurs.map((c, i) => <span key={i} style={{ flex: 1, background: c }} />)}
                  </div>
                </div>
              )}

              <div>
                <span style={{ fontWeight: 700 }}>Difficulté</span>
                <small style={{ display: 'block', color: 'var(--texte-secondaire)' }}>1 étoile : la plus facile, 5 étoiles : la plus difficile</small>
                <div role="radiogroup" aria-label="Difficulté" style={{ display: 'flex', gap: '2px' }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={Number(f.difficulty) === n} aria-label={`${n} étoile${n > 1 ? 's' : ''}`}
                      onClick={() => set('difficulty', String(Number(f.difficulty) === n ? 0 : n))}
                      style={{ minWidth: '44px', minHeight: '44px', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: n <= Number(f.difficulty) ? 'var(--btn)' : 'var(--texte-secondaire)' }}>
                      <Star size={26} fill={n <= Number(f.difficulty) ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              <label>Mémo
                <textarea rows={3} maxLength={1000} placeholder="ex: fond fait au Ohuhu, reste les cheveux…" value={f.memo}
                  onChange={(e) => set('memo', e.target.value)} style={{ width: '100%', resize: 'vertical', font: 'inherit' }} />
              </label>

              <small style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: 'var(--texte-secondaire)' }}>
                <IconePersonnage size={16} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '2px' }} />
                <span>Pour lier un personnage, touche « Lier cette sous-catégorie à un personnage » dans les codes couleurs plus bas.</span>
              </small>

              <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', fontWeight: 700, cursor: 'pointer', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px' }}>
                <input type="checkbox" checked={modifie} onChange={(e) => setModifie(e.target.checked)} style={{ width: '22px', height: '22px', margin: 0, flex: '0 0 auto' }} />
                <span style={{ minWidth: 0, textAlign: 'left', lineHeight: 1.25 }}>J’ai modifié ce coloriage
                  <small style={{ display: 'block', margin: '2px 0 0', fontWeight: 400, color: 'var(--texte-secondaire)' }}>Changer les couleurs, ajouter des éléments, etc.</small>
                </span>
              </label>

              <div style={{ border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, cursor: 'pointer' }}>
                  <input type="checkbox" checked={publiee} onChange={(e) => setPubliee(e.target.checked)} style={{ width: '22px', height: '22px', margin: 0 }} />
                  Publier dans la communauté
                </label>
                {publiee && (
                  <>
                    {typesProposes.length > 1 && (
                      <>
                        <small style={{ color: 'var(--texte-secondaire)' }}>Type de coloriage</small>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {typesProposes.map((t) => (
                            <button key={t.valeur} type="button" onClick={() => setTypeColo(t.valeur)}
                              className={`btn${typeFinal === t.valeur ? ' contour-actif' : ''}`}
                              style={{ minHeight: '44px', borderRadius: '999px', fontSize: '0.85rem' }}>
                              {t.label}
                            </button>
                          ))}
                        </div>
                        {!typeFinal && <small style={{ color: 'var(--danger)' }}>Choisis le type pour publier.</small>}
                      </>
                    )}
                    <small style={{ color: 'var(--texte-secondaire)' }}>Ta photo, le titre, le tome, la page et tes codes couleurs seront visibles. Ton mémo reste privé.</small>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <h3 className="titre-codes">Codes couleurs</h3>

      <div className="liste-sous-categories">
        {groupes.map((g) => (
          <Groupe key={g.id} g={g} maj={majGroupe} retirer={() => retirerGroupe(g)} enExport={exp} changerCode={changerCode} codePour={(sym, saufId) => codeDuSymbole(groupes, sym, saufId)} foisDe={(num) => foisDuCrayon(groupes, num)} couleursSym={couleursSym} poignee={poigneeGroupe(g.id)} glisse={groupeGlisse === g.id} />
        ))}
        {!exp && (
          <button type="button" className="btn alt ajout-groupe ajout-groupe-bas" onClick={() => setGroupes((l) => { const g = groupeVide(); Object.assign(g.rows[0], codeDuSymbole(l, g.rows[0].sym) || {}); return [...l, g]; })}>
            + Sous-catégorie
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      <div className="barre">
        <button className="btn alt" onClick={() => { if (confirmerQuitter()) { libererPage(); window.location.href = '/coloriages'; } }}>Retour</button>
        <button type="button" className="btn alt" onClick={exporterEnImage} disabled={enExport}>
          <Camera size={16} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />{enExport ? 'Export…' : 'Exporter en image'}
        </button>
        {page && <button className="btn danger" onClick={supprimer}>Supprimer</button>}
        <button className="btn btn-save" onClick={enregistrer} disabled={busy || !f.title.trim() || (publiee && !typeFinal)}>{busy ? 'Enregistrement...' : 'Enregistrer'}</button>
      </div>

      {page
        ? <MotsClesColoriage pageId={page.id} tome={tomeCatalogue} pageNo={page.page_no} image={page.has_image ? `/api/pages/${page.id}/image?s=${page.img_size || 0}` : null} />
        : <MotsClesColoriage tomeNom={f.tome} pageNo={pageFinale} image={apercu} enAttente={motsAttente} onAttente={setMotsAttente} />}

      {enregistre && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--accent-doux)', padding: '4px 4px 4px 16px', borderRadius: '8px', margin: '12px 0', fontWeight: 'bold' }}>
          <Check size={18} aria-hidden="true" /> <span style={{ flex: 1 }}>Coloriage enregistré</span>
          <button type="button" aria-label="Fermer" onClick={() => setEnregistre(false)}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', minWidth: '44px', minHeight: '44px', color: 'inherit' }}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {erreur && (
        <div style={{ background: 'var(--framboise-pale)', color: 'var(--danger)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--framboise-clair)', margin: '12px 0', fontWeight: 'bold', textAlign: 'center' }}>
          <AlertTriangle size={16} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          {erreur}
        </div>
      )}

      <div className="zone-export-conteneur" style={{ background: 'var(--turquoise-pale)', padding: 'var(--espace-2)' }}>
        {contenu(false)}
      </div>

      {erreur && (
        <div role="alert" style={{ background: 'var(--framboise-pale)', color: 'var(--danger)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--framboise-clair)', margin: '12px 0 0', fontWeight: 'bold', textAlign: 'center' }}>
          <AlertTriangle size={16} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          {erreur}
        </div>
      )}
      <div className="barre" style={{ marginTop: 'var(--espace-2)' }}>
        <button className="btn btn-save" onClick={enregistrer} disabled={busy || !f.title.trim() || (publiee && !typeFinal)}
          style={{ flex: 1, minHeight: '48px' }}>{busy ? 'Enregistrement...' : 'Enregistrer'}</button>
      </div>

      {photoGrande && (
        <div className="photo-grande" role="dialog" aria-label="Photo du coloriage" onClick={() => setPhotoGrande(null)}>
          <img src={photoGrande} alt="Photo du coloriage" />
          <button type="button" className="fermer" aria-label="Fermer" onClick={() => setPhotoGrande(null)}><X size={24} aria-hidden="true" /></button>
        </div>
      )}

      {aRecadrer &&<Recadrage source={aRecadrer} ratio={4 / 3} onValider={recadree} onFermer={() => setARecadrer(null)} />}

      {enExport && (
        <div aria-hidden="true" style={{ position: 'fixed', left: '-10000px', top: 0, pointerEvents: 'none' }}>
          <div ref={cadreExportRef} style={{ display: 'inline-block', background: 'var(--turquoise-pale)' }}>
          <div ref={pageRef} className="zone-export-conteneur mode-export"
            style={{ background: 'var(--turquoise-pale)', '--largeur-export': `${largeurExport}px` }}>
            {contenu(true)}
            <div className="pied-export">
              <img src={logoExport} alt="Kromadex" width={162} height={28} style={{ width: '162px', height: '28px' }} />
              <span>app.kromadex.com</span>
            </div>
          </div>
          </div>
        </div>
      )}
    </>
  );
}
