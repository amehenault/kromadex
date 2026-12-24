'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ScrollText, X, AlertTriangle, MessageCircle, Swords, Compass, Shield, Sparkles } from 'lucide-react';
import { TempsRestant } from '@/components/Fuseau';
import { NOMS_AVENTURES } from '@/lib/activites';
import { fondAventure, couleursPage } from '@/lib/fondAventure';

const ICONES_AVENTURES = { expedition: Compass, epopee: Shield, prophetie: Sparkles };
// Une couleur par sorte d'annonce : la carte pâle, l'étiquette et le bouton en couleur pleine.
const TEINTES_AVENTURES = { expedition: 'teinte-expedition', epopee: 'teinte-epopee', prophetie: 'teinte-prophetie' };

const json = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const poster = (url, corps) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });

export default function Annonces() {
  const [missives, setMissives] = useState([]);
  const [aventures, setAventures] = useState([]);
  const [avertissements, setAvertissements] = useState([]);
  const [reponses, setReponses] = useState(0);
  const [invitations, setInvitations] = useState(0);
  const [commentaires, setCommentaires] = useState(0);

  useEffect(() => {
    json('/api/missives').then((d) => d && setMissives((d.missives || []).filter((m) => !m.lue && !m.epinglee)));
    json('/api/aventures').then((d) => d && setAventures((d.aventures || []).filter((a) => !a.terminee)));
    json('/api/moderation?miens=1').then((d) => d && setAvertissements(d.avertissements || []));
    json('/api/notifications').then((d) => d && setCommentaires(d.commentaires || 0));
    json('/api/demandes').then((d) => d && setReponses((d.demandes || []).filter((x) => !x.reponse_vue).length));
    json('/api/combats').then((d) => d && setInvitations((d.combats || []).filter((c) => c.statut === 'ouvert' && String(c.invite) === d.moi).length));
  }, []);

  async function avertissementsLus() {
    setAvertissements([]);
    await poster('/api/moderation', { lus: true });
  }

  if (!aventures.length && !missives.length && !avertissements.length && !reponses && !invitations && !commentaires) return null;

  const carte = {
    background: 'var(--teinte-pale, var(--fond-carte))', border: 'none', borderRadius: 'var(--rayon-m)',
    padding: '10px 12px', display: 'flex', gap: '10px', alignItems: 'flex-start', minWidth: 0,
  };
  const fermer = {
    flex: '0 0 auto', width: '44px', height: '44px', border: 'none', borderRadius: '50%', background: 'var(--carte)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--texte-principal)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: 'var(--espace-3)' }}>
      {avertissements.length > 0 && (
        <div className="teinte-alerte" style={carte}>
          <AlertTriangle size={20} style={{ flex: '0 0 auto', color: 'var(--danger)', marginTop: '2px' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: 'block' }}>Avertissement de la modération</b>
            {avertissements.map((a) => (
              <p key={a.id} style={{ margin: '4px 0 0', fontSize: '0.9rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{a.motif}</p>
            ))}
            <small style={{ color: 'var(--texte-secondaire)' }}>Merci de garder Kromadex accueillant pour tout le monde.</small>
          </div>
          <button type="button" aria-label="J'ai lu" onClick={avertissementsLus} style={fermer}><X size={16} /></button>
        </div>
      )}
      {invitations > 0 && (
        <Link href="/combats" className="teinte-combats" style={{ ...carte, textDecoration: 'none', color: 'inherit' }}>
          <Swords size={20} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '2px' }} />
          <b>{invitations > 1 ? `${invitations} invitations` : 'Une invitation'} à un combat</b>
        </Link>
      )}
      {commentaires > 0 && (
        <Link href="/commentaires" className="teinte-communaute" style={{ ...carte, textDecoration: 'none', color: 'inherit' }}>
          <MessageCircle size={20} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '2px' }} />
          <b>{commentaires > 1 ? `${commentaires} nouveaux commentaires` : 'Un nouveau commentaire'} pour toi</b>
        </Link>
      )}
      {reponses > 0 && (
        <Link href="/aide" className="teinte-aide" style={{ ...carte, textDecoration: 'none', color: 'inherit' }}>
          <MessageCircle size={20} style={{ flex: '0 0 auto', marginTop: '2px' }} />
          <b>{reponses > 1 ? `${reponses} nouvelles réponses` : 'Nouvelle réponse'} à tes demandes d'aide</b>
        </Link>
      )}
      {aventures.map((a) => {
        const Icone = ICONES_AVENTURES[a.genre] || Compass;
        const type = NOMS_AVENTURES[a.genre]?.singulier || 'aventure';
        return (
          <Link key={a.id} href="/aventures" className={`${TEINTES_AVENTURES[a.genre] || 'teinte-epopee'}${a.couleur ? ' aventure-coloree' : ''}`} style={{ ...carte, ...couleursPage(a), background: fondAventure(a), textDecoration: 'none', color: 'inherit' }}>
            <Icone size={20} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '2px' }} />
            <div style={{ minWidth: 0 }}>
              <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px', marginBottom: '4px' }}>
                <small className="etiquette-teinte">{type}</small>
                <small style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{a.titre}</small>
              </span>
              <b style={{ display: 'block' }}>Une nouvelle aventure est disponible ! Vas-tu y participer pour gagner des XP et une récompense spéciale ?</b>
              <TempsRestant fin={a.fin_instant} style={{ display: 'flex', margin: '4px 0' }} />
              <span className="bouton-teinte">{a.inscrit ? 'Tu participes, voir l’aventure' : 'Voir l’aventure'}</span>
            </div>
          </Link>
        );
      })}
      {missives.length > 0 && (
        <Link href={`/missives#missive-${missives[0].id}`} className="parchemin" style={{ ...carte, background: undefined, padding: undefined, borderRadius: undefined, textDecoration: 'none', color: 'inherit' }}>
          <ScrollText size={20} style={{ flex: '0 0 auto', marginTop: '2px' }} />
          <div style={{ minWidth: 0 }}>
            <b style={{ display: 'block' }}>
              {missives.length > 1 ? `${missives.length} missives non lues` : 'Nouvelle missive'}
            </b>
            <small style={{ display: 'block', overflowWrap: 'anywhere' }}>{missives[0].titre}</small>
            <span className="bouton-teinte" style={{ '--teinte': 'var(--framboise)', '--teinte-texte': 'var(--blanc)' }}>Lire dans Missives</span>
          </div>
        </Link>
      )}
    </div>
  );
}
