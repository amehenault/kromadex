'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, ArrowLeft, Pipette as IconePipette, Check, AlertTriangle, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';

const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
const versHex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

function Pastille({ hex, taille = 28 }) {
  return (
    <span aria-hidden="true" style={{
      width: taille, height: taille, flex: '0 0 auto', borderRadius: '50%', border: '1px solid var(--bordure-carte)',
      background: estHex(hex) ? hex : 'repeating-linear-gradient(45deg, var(--carte), var(--carte) 4px, transparent 4px, transparent 8px)',
    }} />
  );
}

const sousTitre = (c) => [c.brand_name, c.sub_type].filter(Boolean).join(', ');

function LigneCrayon({ c, onClick }) {
  return (
    <button type="button" className="deroulant-choix" onClick={onClick}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <Pastille hex={c.hex} />
        <span style={{ minWidth: 0, textAlign: 'left' }}>
          <b style={{ display: 'block', overflowWrap: 'anywhere' }}>{c.color_code}{c.color_name ? `, ${c.color_name}` : ''}</b>
          <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{sousTitre(c)} ({c.coffrets.length} coffret{c.coffrets.length > 1 ? 's' : ''})</small>
          {c.noms?.length > 0 && <small style={{ display: 'block', overflowWrap: 'anywhere' }}>{c.noms.join(', ')}</small>}
        </span>
      </span>
      <ChevronRight size={20} aria-hidden="true" style={{ flex: '0 0 auto' }} />
    </button>
  );
}

// Pipette : toucher l'image prend la couleur moyenne d'un petit carré sous le doigt.
// Zoom avec deux doigts, la molette ou les boutons ; une fois zoomé, glisser déplace l'image.
const ZOOM_MAX = 8;
// Correction d'éclairage : chaque canal est ramené comme si le blanc du papier était vraiment blanc.
const corriger = (rvb, blanc) => (blanc ? rvb.map((v, k) => Math.min(255, v * 255 / Math.max(1, blanc[k]))) : rvb);
function Pipette({ src, onCouleur }) {
  const cadre = useRef(null);
  const toile = useRef(null);
  const pointeurs = useRef(new Map());
  const geste = useRef(null);
  const [nat, setNat] = useState(null);
  const [largeurDispo, setLargeurDispo] = useState(0);
  const [vue, setVue] = useState({ z: 1, tx: 0, ty: 0 });
  const [point, setPoint] = useState(null);
  // Blanc du papier touché : les couleurs prises sont corrigées pour que ce papier devienne blanc (éclairage de la photo).
  const [blanc, setBlanc] = useState(null);
  const [attendBlanc, setAttendBlanc] = useState(false);
  const dernier = useRef(null);
  // Couleur détectée, montrée dans le rond sur l'image pour la comparer à ce qui l'entoure.
  const [teinte, setTeinte] = useState(null);
  const envoyer = (h) => { setTeinte(h); onCouleur(h); };

  useEffect(() => {
    setNat(null); setPoint(null); setTeinte(null); setVue({ z: 1, tx: 0, ty: 0 }); setBlanc(null); setAttendBlanc(false); dernier.current = null;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
      toile.current = c;
      setNat({ w: c.width, h: c.height });
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    const el = cadre.current?.parentElement;
    if (!el) return undefined;
    const mesurer = () => setLargeurDispo(el.clientWidth);
    mesurer();
    const o = new ResizeObserver(mesurer);
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // Taille affichée : toute la largeur, sans dépasser 65 % de la hauteur de l'écran, proportions gardées.
  const H = nat && largeurDispo ? Math.min(largeurDispo * nat.h / nat.w, window.innerHeight * 0.65) : 0;
  const W = nat && H ? H * nat.w / nat.h : 0;

  const borner = (z, tx, ty) => {
    const zz = Math.min(ZOOM_MAX, Math.max(1, z));
    return { z: zz, tx: Math.min(0, Math.max(W - W * zz, tx)), ty: Math.min(0, Math.max(H - H * zz, ty)) };
  };
  // Zoom autour d'un point du cadre (le point reste sous le doigt).
  const zoomerVers = (v, z, px, py) => {
    const zz = Math.min(ZOOM_MAX, Math.max(1, z));
    return borner(zz, px - (px - v.tx) * zz / v.z, py - (py - v.ty) * zz / v.z);
  };
  const local = (e) => { const r = cadre.current.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  function prendre(px, py, v = vue) {
    const c = toile.current;
    if (!c || !W) return;
    const fx = Math.min(1, Math.max(0, (px - v.tx) / (W * v.z)));
    const fy = Math.min(1, Math.max(0, (py - v.ty) / (H * v.z)));
    // Un carré d'environ 8 points d'écran sous le doigt (plus petit dans l'image quand on zoome).
    const cote = Math.max(1, Math.min(15, Math.round(8 * c.width / (W * v.z))));
    const x = Math.min(c.width - cote, Math.max(0, Math.floor(fx * c.width) - Math.floor(cote / 2)));
    const y = Math.min(c.height - cote, Math.max(0, Math.floor(fy * c.height) - Math.floor(cote / 2)));
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, cote, cote).data;
    // Les pixels du milieu (par clarté) seulement : un trait de contour ou un grain du papier ne fausse pas la couleur.
    const px3 = [];
    for (let i = 0; i < d.length; i += 4) px3.push([d[i], d[i + 1], d[i + 2]]);
    px3.sort((a, b) => (a[0] * 0.299 + a[1] * 0.587 + a[2] * 0.114) - (b[0] * 0.299 + b[1] * 0.587 + b[2] * 0.114));
    const milieu = px3.length >= 4 ? px3.slice(Math.floor(px3.length / 4), Math.ceil(px3.length * 3 / 4)) : px3;
    const brut = [0, 1, 2].map((k) => milieu.reduce((s, p) => s + p[k], 0) / milieu.length);
    setPoint({ x: fx, y: fy });
    if (attendBlanc) {
      setBlanc(brut); setAttendBlanc(false);
      if (dernier.current) envoyer(versHex(...corriger(dernier.current, brut)));
      return;
    }
    dernier.current = brut;
    envoyer(versHex(...corriger(brut, blanc)));
  }

  useEffect(() => {
    const el = cadre.current;
    if (!el) return undefined;
    const molette = (e) => {
      e.preventDefault();
      const p = local(e);
      setVue((v) => zoomerVers(v, v.z * (e.deltaY < 0 ? 1.25 : 0.8), p.x, p.y));
    };
    el.addEventListener('wheel', molette, { passive: false });
    return () => el.removeEventListener('wheel', molette);
  });

  function bas(e) {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointeurs.current.set(e.pointerId, local(e));
    const liste = [...pointeurs.current.values()];
    if (liste.length === 2) {
      const [a, b] = liste;
      geste.current = { pince: true, d: Math.hypot(a.x - b.x, a.y - b.y), v: vue, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    } else {
      const p = liste[0];
      geste.current = { depart: p, v: vue, bouge: false };
    }
  }
  function bouge(e) {
    if (!pointeurs.current.has(e.pointerId)) return;
    pointeurs.current.set(e.pointerId, local(e));
    const g = geste.current;
    if (!g) return;
    const liste = [...pointeurs.current.values()];
    if (g.pince && liste.length >= 2) {
      const [a, b] = liste;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
      const z = zoomerVers(g.v, g.v.z * d / g.d, g.mx, g.my);
      setVue(borner(z.z, z.tx + mx - g.mx, z.ty + my - g.my));
      return;
    }
    if (g.pince) return;
    const p = liste[0];
    const dx = p.x - g.depart.x; const dy = p.y - g.depart.y;
    if (!g.bouge && Math.hypot(dx, dy) < 6) return;
    g.bouge = true;
    // Sans zoom, glisser prend la couleur en continu ; avec zoom, glisser déplace l'image.
    if (g.v.z > 1) setVue(borner(g.v.z, g.v.tx + dx, g.v.ty + dy));
    else prendre(p.x, p.y);
  }
  function haut(e) {
    const g = geste.current;
    const p = pointeurs.current.get(e.pointerId);
    pointeurs.current.delete(e.pointerId);
    if (g && !g.pince && !g.bouge && p) prendre(p.x, p.y);
    if (!pointeurs.current.size) geste.current = null;
    else if (g?.pince) geste.current = { pince: true, fini: true };
  }

  const zoomBouton = (f) => setVue((v) => zoomerVers(v, v.z * f, W / 2, H / 2));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <div ref={cadre} role="img" aria-label="Toucher l’image pour prendre la couleur"
        onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut}
        style={{ position: 'relative', overflow: 'hidden', width: W || '100%', height: H || 120, borderRadius: 'var(--rayon-m)', background: 'var(--carte)',
          touchAction: 'none', cursor: vue.z > 1 ? 'grab' : 'crosshair', userSelect: 'none' }}>
        {nat && W > 0 && (
          <img src={src} alt="" draggable={false} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, maxWidth: 'none',
            transformOrigin: '0 0', transform: `translate(${vue.tx}px, ${vue.ty}px) scale(${vue.z})`, pointerEvents: 'none' }} />
        )}
        {point && W > 0 && (
          <span aria-hidden="true" style={{
            position: 'absolute', left: vue.tx + point.x * W * vue.z, top: vue.ty + point.y * H * vue.z, width: 22, height: 22, marginLeft: -11, marginTop: -11,
            borderRadius: '50%', border: '2px solid #fff', outline: '2px solid #000', pointerEvents: 'none', background: teinte || 'transparent',
          }} />
        )}
        {!nat && <small style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>Chargement…</small>}
      </div>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className={`btn alt${attendBlanc ? ' contour-actif' : ''}`} onClick={() => setAttendBlanc((x) => !x)} style={{ minHeight: '44px' }}>
          {attendBlanc ? 'Touche le papier blanc…' : 'Corriger avec le blanc du papier'}
        </button>
        {blanc && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Pastille hex={versHex(...blanc)} taille={24} />
            <button type="button" className="btn alt" onClick={() => { setBlanc(null); if (dernier.current) envoyer(versHex(...dernier.current)); }} style={{ minHeight: '44px' }}>Sans correction</button>
          </span>
        )}
      </div>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <button type="button" className="btn alt" aria-label="Dézoomer" onClick={() => zoomBouton(0.8)} disabled={vue.z <= 1} style={{ minHeight: '44px', minWidth: '44px' }}><ZoomOut size={18} aria-hidden="true" /></button>
        <small style={{ minWidth: '48px', textAlign: 'center', fontWeight: 700 }}>{Math.round(vue.z * 100)} %</small>
        <button type="button" className="btn alt" aria-label="Zoomer" onClick={() => zoomBouton(1.25)} disabled={vue.z >= ZOOM_MAX} style={{ minHeight: '44px', minWidth: '44px' }}><ZoomIn size={18} aria-hidden="true" /></button>
        <button type="button" className="btn alt" onClick={() => setVue({ z: 1, tx: 0, ty: 0 })} disabled={vue.z === 1} style={{ minHeight: '44px' }}>Image entière</button>
      </div>
    </div>
  );
}

function Editeur({ crayon, onRetour, onEnregistre }) {
  const [copies, setCopies] = useState(null);
  const [cochees, setCochees] = useState(new Set());
  const [images, setImages] = useState([]);
  const [image, setImage] = useState(null);
  const [hex, setHex] = useState(crayon.hex || '#000000');
  const [texteHex, setTexteHex] = useState(crayon.hex || '');
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetch(`/api/markers/admin?code=${encodeURIComponent(crayon.color_code)}&marque=${encodeURIComponent(crayon.brand_name)}`)
      .then((r) => (r.ok ? r.json() : {})).then((d) => {
        const liste = d.crayons || [];
        setCopies(liste);
        setCochees(new Set(liste.filter((c) => c.cle === crayon.cle || (c.hex && c.hex === crayon.hex)).map((c) => c.cle)));
        setImages(d.images || []);
      }).catch(() => setCopies([]));
  }, [crayon]);

  const choisir = (h) => { setHex(h); setTexteHex(h); };
  const nomsDonnes = [...new Map([...(crayon.noms || []), ...images.flatMap((p) => p.noms || [])].map((n) => [n.toLowerCase(), n])).values()];
  const basculer = (cle) => setCochees((s) => { const n = new Set(s); if (n.has(cle)) n.delete(cle); else n.add(cle); return n; });

  async function enregistrer() {
    const ids = (copies || []).filter((c) => cochees.has(c.cle)).flatMap((c) => c.ids);
    if (!ids.length || !estHex(hex)) return;
    setOccupe(true); setErreur('');
    const r = await fetch('/api/markers/admin', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, hex }) });
    const d = await r.json().catch(() => ({}));
    setOccupe(false);
    if (!r.ok) { setErreur(d.error || `Erreur ${r.status}`); return; }
    onEnregistre(hex);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <button type="button" className="btn alt" onClick={onRetour} style={{ alignSelf: 'flex-start', minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <ArrowLeft size={16} aria-hidden="true" /> Retour
      </button>

      <div className="carte" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '0 0 auto' }}>
          <Pastille hex={crayon.hex} taille={44} />
          <ChevronRight size={18} aria-hidden="true" />
          <Pastille hex={hex} taille={44} />
        </div>
        <div style={{ minWidth: 0 }}>
          <b style={{ display: 'block', fontSize: '1.05rem', overflowWrap: 'anywhere' }}>{crayon.color_code}{crayon.color_name ? `, ${crayon.color_name}` : ''}</b>
          <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{sousTitre(crayon)}</small>
          {nomsDonnes.length > 0 && <small style={{ display: 'block', fontWeight: 700, overflowWrap: 'anywhere' }}>{nomsDonnes.join(', ')}</small>}
        </div>
      </div>

      <section className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><IconePipette size={16} aria-hidden="true" /> Mes coloriages</b>
        {!images.length && <small style={{ color: 'var(--texte-secondaire)' }}>Aucun coloriage avec image et ce code.</small>}
        {images.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: '6px' }}>
            {images.map((p) => (
              <button key={p.id} type="button" onClick={() => setImage(p.id)} aria-pressed={image === p.id} aria-label={p.title || `${p.tome} page ${p.page_no}`}
                style={{ padding: 0, aspectRatio: '3 / 4', borderRadius: 'var(--rayon-s)', overflow: 'hidden', cursor: 'pointer', background: 'var(--carte)',
                  border: image === p.id ? '3px solid var(--btn)' : '1px solid var(--bordure-carte)' }}>
                <img src={`/api/pages/${p.id}/image`} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </button>
            ))}
          </div>
        )}
        {image && images.find((p) => p.id === image)?.noms?.length > 0 && (
          <b style={{ overflowWrap: 'anywhere' }}>{images.find((p) => p.id === image).noms.join(', ')}</b>
        )}
        {image && <Pipette src={`/api/pages/${image}/image`} onCouleur={choisir} />}
      </section>

      <section className="carte" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <input type="color" aria-label="Ajuster la couleur" value={estHex(hex) ? hex.toLowerCase() : '#000000'} onChange={(e) => choisir(e.target.value.toUpperCase())}
          style={{ width: 56, height: 48, padding: 0, border: 'none', background: 'none', cursor: 'pointer', margin: 0 }} />
        <input aria-label="Code hexadécimal" value={texteHex} maxLength={7} placeholder="#RRGGBB"
          onChange={(e) => { const v = e.target.value.trim().toUpperCase(); setTexteHex(v); const h = v.startsWith('#') ? v : `#${v}`; if (estHex(h)) setHex(h); }}
          style={{ width: '120px', margin: 0, fontFamily: 'var(--typo-code)' }} />
      </section>

      <section className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <b>Appliquer à</b>
        {copies === null && <small>Chargement…</small>}
        {(copies || []).map((c) => (
          <label key={c.cle} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', minHeight: '44px' }}>
            <input type="checkbox" checked={cochees.has(c.cle)} onChange={() => basculer(c.cle)} style={{ width: 22, height: 22, margin: 0, flex: '0 0 auto' }} />
            <Pastille hex={c.hex} />
            <span style={{ minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: '0.9rem', overflowWrap: 'anywhere' }}>{sousTitre(c)}</b>
              <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{c.coffrets.join(', ')}</small>
            </span>
          </label>
        ))}
      </section>

      {erreur && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 'var(--rayon-m)', fontWeight: 700 }}>
          <AlertTriangle size={16} aria-hidden="true" /> {erreur}
        </div>
      )}
      <button type="button" className="btn btn-save" onClick={enregistrer} disabled={occupe || !cochees.size || !estHex(hex) || hex === crayon.hex}
        style={{ minHeight: '48px', fontWeight: 700 }}>
        {occupe ? 'Enregistrement…' : 'Enregistrer la couleur'}
      </button>
    </div>
  );
}

export default function CouleursCrayons() {
  const [vue, setVue] = useState('recherche');
  const [q, setQ] = useState('');
  const [resultats, setResultats] = useState([]);
  const [douteuses, setDouteuses] = useState(null);
  // Douteuses : celles qui ont un coloriage réalisé (à corriger à la pipette), puis les autres.
  const [sousVue, setSousVue] = useState('avec');
  const [crayon, setCrayon] = useState(null);
  const [fait, setFait] = useState('');

  useEffect(() => {
    const t = q.trim();
    if (!t) { setResultats([]); return undefined; }
    const minuterie = setTimeout(() => {
      fetch(`/api/markers/admin?q=${encodeURIComponent(t)}`).then((r) => (r.ok ? r.json() : {})).then((d) => setResultats(d.crayons || [])).catch(() => {});
    }, 300);
    return () => clearTimeout(minuterie);
  }, [q]);

  const chargerDouteuses = () => fetch('/api/markers/admin?douteuses=1').then((r) => (r.ok ? r.json() : {}))
    .then((d) => { setDouteuses({ avec: d.avec || [], sans: d.sans || [] }); window.dispatchEvent(new Event('kromadex-lu')); })
    .catch(() => setDouteuses({ avec: [], sans: [] }));
  useEffect(() => { chargerDouteuses(); }, []);

  if (crayon) {
    return (
      <Editeur crayon={crayon} onRetour={() => setCrayon(null)}
        onEnregistre={(hex) => {
          setFait(`${crayon.color_code} corrigé`);
          setResultats((l) => l.map((c) => (c.cle === crayon.cle ? { ...c, hex } : c)));
          setCrayon(null);
          chargerDouteuses();
        }} />
    );
  }

  const liste = vue === 'recherche' ? resultats : (douteuses?.[sousVue] || []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
        <button type="button" className={`btn${vue === 'recherche' ? ' contour-actif' : ''}`} onClick={() => setVue('recherche')} style={{ minHeight: '44px' }}>Rechercher</button>
        <button type="button" className={`btn${vue === 'douteuses' ? ' contour-actif' : ''}`} onClick={() => setVue('douteuses')} style={{ minHeight: '44px' }}>
          Douteuses{douteuses ? ` (${douteuses.avec.length + douteuses.sans.length})` : ''}
        </button>
      </div>
      {fait && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--accent-doux)', padding: '10px 14px', borderRadius: 'var(--rayon-m)', fontWeight: 700 }}>
          <Check size={18} aria-hidden="true" /> {fait}
        </div>
      )}
      {vue === 'recherche' && (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '10px', color: 'var(--texte-secondaire)' }} />
          <input type="search" placeholder="Code ou nom (ex. BG-265)" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', margin: 0, paddingLeft: '34px' }} />
        </div>
      )}
      {vue === 'douteuses' && douteuses && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
          <button type="button" className={`btn alt${sousVue === 'avec' ? ' contour-actif' : ''}`} onClick={() => setSousVue('avec')} style={{ minHeight: '44px', position: 'relative' }}>
            Coloriage réalisé ({douteuses.avec.length})
            {douteuses.avec.length > 0 && <span className="pastille" aria-hidden="true" style={{ position: 'absolute', top: 6, right: 6 }} />}
          </button>
          <button type="button" className={`btn alt${sousVue === 'sans' ? ' contour-actif' : ''}`} onClick={() => setSousVue('sans')} style={{ minHeight: '44px' }}>
            Aucun coloriage ({douteuses.sans.length})
          </button>
        </div>
      )}
      {vue === 'douteuses' && douteuses === null && <small>Chargement…</small>}
      {vue === 'recherche'
        ? liste.map((c) => <LigneCrayon key={c.cle} c={c} onClick={() => { setFait(''); setCrayon(c); }} />)
        : [...new Set(liste.map((c) => c.brand_name))].map((marque) => (
          <div key={marque} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ margin: '8px 0 0', fontSize: '1rem' }}>{marque} ({liste.filter((c) => c.brand_name === marque).length})</h3>
            {liste.filter((c) => c.brand_name === marque).map((c) => <LigneCrayon key={c.cle} c={c} onClick={() => { setFait(''); setCrayon(c); }} />)}
          </div>
        ))}
    </div>
  );
}
