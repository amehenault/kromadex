'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, ArrowLeft, Pipette as IconePipette, Check, AlertTriangle, ChevronRight } from 'lucide-react';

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
        </span>
      </span>
      <ChevronRight size={20} aria-hidden="true" style={{ flex: '0 0 auto' }} />
    </button>
  );
}

// Pipette : toucher (ou glisser sur) l'image prend la couleur moyenne d'un petit carré sous le doigt.
function Pipette({ src, onCouleur }) {
  const toile = useRef(null);
  const [point, setPoint] = useState(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    setPret(false); setPoint(null);
    const img = new Image();
    img.onload = () => {
      const c = toile.current;
      if (!c) return;
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
      setPret(true);
    };
    img.src = src;
  }, [src]);

  function prendre(e) {
    const c = toile.current;
    if (!c || !pret) return;
    const r = c.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    const x = Math.min(c.width - 5, Math.max(0, Math.floor(fx * c.width) - 2));
    const y = Math.min(c.height - 5, Math.max(0, Math.floor(fy * c.height) - 2));
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, 5, 5).data;
    let rr = 0; let gg = 0; let bb = 0;
    for (let i = 0; i < d.length; i += 4) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; }
    const n = d.length / 4;
    onCouleur(versHex(rr / n, gg / n, bb / n));
    setPoint({ x: fx, y: fy });
  }

  return (
    <div style={{ position: 'relative', alignSelf: 'center', maxWidth: '100%', lineHeight: 0 }}>
      <canvas ref={toile} aria-label="Toucher l’image pour prendre la couleur"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); prendre(e); }}
        onPointerMove={(e) => { if (e.buttons) prendre(e); }}
        style={{ display: 'block', maxWidth: '100%', maxHeight: '65vh', width: 'auto', height: 'auto', borderRadius: 'var(--rayon-m)', touchAction: 'none', cursor: 'crosshair', background: 'var(--carte)' }} />
      {point && (
        <span aria-hidden="true" className="garde-contour" style={{
          position: 'absolute', left: `${point.x * 100}%`, top: `${point.y * 100}%`, width: 22, height: 22, marginLeft: -11, marginTop: -11,
          borderRadius: '50%', border: '2px solid #fff', boxShadow: '0 0 0 2px #000', pointerEvents: 'none',
        }} />
      )}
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

  const chargerDouteuses = () => fetch('/api/markers/admin?douteuses=1').then((r) => (r.ok ? r.json() : {})).then((d) => setDouteuses(d.crayons || [])).catch(() => setDouteuses([]));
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

  const liste = vue === 'recherche' ? resultats : (douteuses || []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
        <button type="button" className={`btn${vue === 'recherche' ? ' contour-actif' : ''}`} onClick={() => setVue('recherche')} style={{ minHeight: '44px' }}>Rechercher</button>
        <button type="button" className={`btn${vue === 'douteuses' ? ' contour-actif' : ''}`} onClick={() => setVue('douteuses')} style={{ minHeight: '44px' }}>
          Douteuses{douteuses ? ` (${douteuses.length})` : ''}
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
      {vue === 'douteuses' && douteuses === null && <small>Chargement…</small>}
      {liste.map((c) => <LigneCrayon key={c.cle} c={c} onClick={() => { setFait(''); setCrayon(c); }} />)}
    </div>
  );
}
