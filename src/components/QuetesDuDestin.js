'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, CalendarPlus, CalendarDays } from 'lucide-react';
import Dices from '@/components/DesLances';
import { TempsRestant, useFuseau } from '@/components/Fuseau';
import { jourQuebec } from '@/lib/temps';
import { XP_QUETE_DESTIN, JOURS_PROLONGATION, JOURS_PLANIF_MAX, xpQueteDestin, peutProlonger } from '@/lib/destin';

// « 5 février », « 1er mars »
export function jourEtMois(instant, fuseau) {
  const p = new Intl.DateTimeFormat('fr-CA', { timeZone: fuseau, day: 'numeric', month: 'long' }).formatToParts(new Date(instant));
  const jour = p.find((x) => x.type === 'day')?.value, mois = p.find((x) => x.type === 'month')?.value;
  return `${jour === '1' ? '1er' : jour} ${mois}`;
}
export const bornesPlanif = () => ({ min: jourQuebec(new Date(Date.now() + 86400000)), max: jourQuebec(new Date(Date.now() + JOURS_PLANIF_MAX * 86400000)) });

// Date affichée d'une quête : son début si elle est planifiée plus tard, sinon sa fin. La plus proche en premier.
const dateQuete = (q) => {
  const debut = q.debut ? new Date(q.debut).getTime() : 0;
  return debut > Date.now() ? debut : new Date(q.fin || 0).getTime() || Infinity;
};

export default function QuetesDuDestin({ quetes: initiales, titre = 'Quêtes du Destin', sansTitre = false }) {
  const router = useRouter();
  const [quetes, setQuetes] = useState(initiales);
  const fuseau = useFuseau();
  const [planif, setPlanif] = useState(null); // id de la quête dont on choisit la date
  const [date, setDate] = useState('');

  async function planifier(q) {
    if (!date) return;
    const r = await fetch('/api/roue', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quete: q.id, debut: date }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { alert(d.error || 'Erreur, réessaie.'); return; }
    setQuetes((l) => l.map((x) => (x.id === q.id ? { ...x, planifiee: true, debut: d.debut, fin: d.fin } : x)));
    setPlanif(null); setDate('');
  }

  async function abandonner(q) {
    if (!confirm(`Abandonner la quête ${q.tome}, page ${q.page_no} ? Elle disparaîtra sans donner d’XP.`)) return;
    const r = await fetch('/api/roue', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quete: q.id }) });
    if (r.ok) { setQuetes((l) => l.filter((x) => x.id !== q.id)); router.refresh(); }
  }

  async function prolonger(q) {
    const n = q.prolongations || 0;
    const apres = xpQueteDestin(n + 1), avant = xpQueteDestin(n);
    const xp = !avant ? 'Elle ne rapportera pas d’XP.'
      : apres ? `Elle rapportera ${apres} XP au lieu de ${avant}.` : `Elle ne rapportera plus d’XP (au lieu de ${avant}).`;
    if (!confirm(`Rajouter ${JOURS_PROLONGATION} jours à la quête ${q.tome}, page ${q.page_no} ? ${xp}`)) return;
    const r = await fetch('/api/roue', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quete: q.id }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { alert(d.error || 'Erreur, réessaie.'); return; }
    setQuetes((l) => l.map((x) => (x.id === q.id ? { ...x, prolongations: d.prolongations, fin: d.fin } : x)));
  }

  return (
    <section className="carte" style={{ marginBottom: sansTitre ? 0 : 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {!sansTitre && (
        <b style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
          <Dices size={20} aria-hidden="true" style={{ color: 'var(--btn)' }} /> {titre}
        </b>
      )}
      {!quetes.length && (
        <small style={{ color: 'var(--texte-secondaire)' }}>
          Fais tourner la <Link href="/roue" style={{ color: 'inherit', fontWeight: 700 }}>Roue du Destin</Link> et ajoute la page tirée à tes quêtes :
          tu as 14 jours pour la colorier et gagner {XP_QUETE_DESTIN} XP.
        </small>
      )}
      {[...quetes].sort((a, b) => dateQuete(a) - dateQuete(b)).map((q, i) => (
        <div key={q.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', ...(i > 0 ? { paddingTop: '12px', boxShadow: 'inset 0 1.5px 0 rgb(11 31 42 / 0.25)' } : {}) }}>
          <span style={{ flex: '0 0 auto', width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--bordure-carte)' }} aria-hidden="true" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <b style={{ fontSize: '0.92rem', overflowWrap: 'anywhere' }}>{q.tome}, page {q.page_no}</b>
              <small style={{ flex: '0 0 auto', fontWeight: 700, color: 'var(--btn)' }}>{xpQueteDestin(q.prolongations) ? `+${xpQueteDestin(q.prolongations)} XP` : 'Sans XP'}</small>
            </div>
            {q.debut && new Date(q.debut) > new Date()
              ? <small style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--texte-secondaire)' }}>
                  <CalendarDays size={14} aria-hidden="true" /> Commence le {jourEtMois(q.debut, fuseau)}, fin le {jourEtMois(q.fin, fuseau)}
                </small>
              : <TempsRestant fin={q.fin} />}
            {/* Une seule rangée d'actions ; le calendrier ouvre le choix : +5 jours (XP ÷ 2) ou une date ultérieure (une fois, sans perdre d'XP). */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 16px' }}>
              <button type="button" onClick={() => { setPlanif(planif === q.id ? null : q.id); setDate(''); }} aria-expanded={planif === q.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'inherit', lineHeight: 1.2, color: 'inherit', border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, textDecoration: 'none' }}>
                <CalendarDays size={20} aria-hidden="true" /> Repousser l’échéance
              </button>
              <Link href={q.page_id ? `/pages/${q.page_id}` : `/pages/new?tome=${encodeURIComponent(q.tome)}&page=${q.page_no}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'inherit', lineHeight: 1.2, color: 'inherit', border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, textDecoration: 'none' }}>
                <Pencil size={18} aria-hidden="true" /> Ajouter ce coloriage
              </Link>
              <button type="button" onClick={() => abandonner(q)} style={{ ...{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'inherit', lineHeight: 1.2, color: 'inherit', border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, textDecoration: 'none' }, color: 'var(--texte-secondaire)' }}>
                <Trash2 size={18} aria-hidden="true" /> Abandonner
              </button>
            </div>
            {planif === q.id && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px', borderRadius: 'var(--rayon-m)', background: 'var(--accent-doux)', marginTop: '4px' }}>
                {peutProlonger(q.prolongations) && (
                  <button type="button" className="btn alt" onClick={async () => { await prolonger(q); setPlanif(null); }}
                    style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700, textAlign: 'center', whiteSpace: 'normal' }}>
                    <CalendarPlus size={18} aria-hidden="true" /> Repousser de {JOURS_PROLONGATION} jours et diviser le nombre d’XP par deux
                  </button>
                )}
                <b style={{ fontSize: '0.85rem', marginTop: '4px' }}>Ou repousser à une date ultérieure</b>
                {q.planifiee && <small style={{ color: 'var(--texte-secondaire)' }}>Déjà fait pour cette quête : possible une seule fois.</small>}
                {!q.planifiee && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                    <input type="date" aria-label="Nouvelle date de début" value={date} {...bornesPlanif()} onChange={(e) => setDate(e.target.value)} style={{ minHeight: '44px', flex: '1 1 140px', minWidth: 0 }} />
                    <button type="button" className="btn" disabled={!date} onClick={() => planifier(q)}
                      style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
                      <CalendarDays size={18} aria-hidden="true" /> Planifier
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
