import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { getUserProfile } from '@/lib/user';
import { progressionNiveau } from '@/lib/niveaux';
import { titreNiveau, titreAffiche } from '@/lib/titres';
import { typesVisibles, faitCozy, nomCollections } from '@/lib/typesColoriage';
import { couleurPoste, nomPoste } from '@/lib/postes';
import { aLire } from '@/lib/notifications';
import { parcheminDuMois, offertActif } from '@/lib/abonnement';
import { CADRES, cadresDebloques, cadreAffiche, nomPionnier } from '@/lib/cadres';
import PhotoCadre from '@/components/PhotoCadre';
import { badgePionnier, OBJETS } from '@/lib/recompenses';
import ModifierPseudo from './modifierPseudo';
import Link from 'next/link';
import { listerMesTomes } from '@/lib/mesTomes';
import {
  BadgeCheck,
  Settings,
  User,
  BookOpen,
  Sparkles,
  Gem,
  BookMarked,
  Palette,
  ArrowLeft,
  Shield,
  Trophy,
  HelpCircle,
  BarChart3,
  ScrollText,
  Images,
  Map,
  Swords,
  ChevronRight,
  Eye,
  Pencil,
  Paintbrush,
  Compass,
  Hourglass,
  AlertTriangle,
  MessageCircle,
} from 'lucide-react';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import { recompensesDe } from '@/lib/recompensesServeur';
import { rappelsDuJour } from '@/lib/planification';
import MesRecompenses from '@/components/MesRecompenses';
import Inventaire from '@/components/Inventaire';
import BoutonDeconnexion from './boutonDeconnexion';
import TexteAjuste from '@/components/TexteAjuste';
import { memeQuePseudo } from '@/lib/memePseudo';
import PhotoEtCadre from './photoEtCadre';
import { verifierQuetes } from '@/lib/quetes';
import { accord } from '@/lib/genre';
import { quetesDestin } from '@/lib/quetesDestin';
import QuetesDuDestin from '@/components/QuetesDuDestin';
import OngletsQuetesObjectifs from '@/components/OngletsQuetesObjectifs';
import Jalons from '@/components/Jalons';
import Parrainage from '@/components/Parrainage';
import { codeParrainage, filleules } from '@/lib/parrainage';
import { lireReglage } from '@/lib/reglages';
import { activitesNonVues } from '@/lib/activitesVues';
import { listerObjectifs } from '@/lib/objectifs';
import Retour from '@/components/Retour';

export const dynamic = 'force-dynamic';

export default async function ProfilPage() {
  const authUser = await getUser();

  if (!authUser) redirect('/login');

  // Les requêtes indépendantes partent en même temps (sinon la page attend chacune à tour de rôle).
  // Les quêtes passent d'abord : elles peuvent donner de l'XP, que le profil doit ensuite afficher.
  const destin = await quetesDestin(authUser.id);
  const [{ liste: quetes }, objectifs, parrainageActif, activitesNouvelles, nonLus, recompenses, mesTomes] = await Promise.all([
    verifierQuetes(authUser.id),
    listerObjectifs(authUser.id),
    lireReglage('parrainage_actif'),
    activitesNonVues(authUser.id),
    aLire(authUser.id),
    parcheminDuMois(authUser.id).then(() => recompensesDe(authUser.id)),
    listerMesTomes(authUser.id),
  ]);
  const [[codeInvitation, mesInvitees], profile] = await Promise.all([
    parrainageActif ? Promise.all([codeParrainage(authUser.id), filleules(authUser.id)]) : [null, []],
    getUserProfile(authUser.id),
  ]);
  const debloques = cadresDebloques({ relique: recompenses.some((r) => r.genre === 'relique'), parrainage: recompenses.some((r) => r.genre === 'parrainage'), pionnier: profile?.pionnier, role: profile?.role });
  const cadre = cadreAffiche(profile?.cadre, debloques);
  const rappels = profile?.role === 'admin' ? await rappelsDuJour() : [];

  const visibles = typesVisibles(profile?.types_pratiques, profile?.types_vus);
  const voitMystere = visibles.includes('mystere');
  const voitCozy = visibles.includes('cozy');
  const prochesQuetes = quetes
    .filter((q) => !q.terminee)
    .sort((a, b) => b.valeur / b.objectif - a.valeur / a.objectif || (a.objectif - a.valeur) - (b.objectif - b.valeur))
    .slice(0, 1);

  const xpActuel = profile?.xp || 0;
  const niv = progressionNiveau(xpActuel);
  const nomAffiche = profile?.name || '';
  const pseudoAffiche = profile?.pseudo;
  const role = profile?.role || 'coloriste';

  const stat = {
    background: 'var(--fond-carte)',
    borderRadius: 'var(--rayon-m)',
    padding: '10px 8px',
    textAlign: 'center',
    border: '1px solid var(--bordure-carte)',
    minWidth: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
  };

  return (
    <div className="contenu">
      <div
        style={{
          marginBottom: 'var(--espace-3)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <Retour
          href="/"
          className="btn alt"
          aria-label="Retour à l'accueil"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            flex: '0 0 auto',
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </Retour>

        <h2
          style={{
            margin: 0,
            fontSize: '1.2rem',
            flex: 1,
            minWidth: 0,
          }}
        >
          Mon profil
        </h2>

        <Link
          href="/parametres"
          className="btn alt"
          aria-label="Paramètres"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            flex: '0 0 auto',
          }}
        >
          <Settings size={16} aria-hidden="true" />
        </Link>
      </div>

      {rappels.length > 0 && (
        <Link href="/activites-a-venir" className="carte"
          style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: 'var(--espace-3)', border: '2px solid var(--danger)', color: 'inherit', textDecoration: 'none' }}>
          {rappels.map((r) => (
            <span key={r.cle} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', color: 'var(--danger)', fontWeight: 700, fontSize: '0.92rem' }}>
              <AlertTriangle size={18} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '1px' }} /> <span>{r.texte}</span>
            </span>
          ))}
        </Link>
      )}

      <div
        className="carte profil-identite"
        style={{ marginBottom: 'var(--espace-3)' }}
      >
        <div style={{ minWidth: 0, marginBottom: '6px' }}>
          {nomAffiche && !memeQuePseudo(nomAffiche, pseudoAffiche) && (
            <b style={{ display: 'block' }}>
              <TexteAjuste taille={1.15}>{nomAffiche}</TexteAjuste>
            </b>
          )}

          <ModifierPseudo pseudo={pseudoAffiche || ''} role={role} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div
          className={CADRES[cadre] ? undefined : 'avatar-medaillon'}
          style={{
            position: 'relative',
            flex: '0 0 auto',
          }}
        >
          <PhotoEtCadre cadres={debloques} cadre={profile?.cadre} genre={profile?.genre}>
          <PhotoCadre cadre={cadre} taille={72}>
            {(t) => (
              <div
                style={{
                  width: t,
                  height: t,
                  borderRadius: '50%',
                  background: 'var(--carte)',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--texte-secondaire)',
                }}
              >
                {profile?.a_avatar ? (
                  <img
                    src={`/api/user/avatar?v=${new Date(
                      profile.avatar_maj
                    ).getTime()}`}
                    alt=""
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <User size={Math.round(t * 0.53)} aria-hidden="true" />
                )}
              </div>
            )}
          </PhotoCadre>
          </PhotoEtCadre>

          <span
            className="ecusson-niveau"
            style={{
              position: 'absolute',
              bottom: CADRES[cadre]?.image ? '-18px' : '-14px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--accent-primaire)',
              color: 'var(--noir)',
              fontSize: '0.7rem',
              fontWeight: 'bold',
              padding: '2px 8px',
              borderRadius: 'var(--rayon-s)',
              whiteSpace: 'nowrap',
            }}
          >
            NIV. {niv.niveau}
          </span>
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <small
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: couleurPoste(role),
              fontWeight: 'bold',
            }}
          >
            <BadgeCheck size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span style={{ minWidth: 0 }}>
              Rôle :
              {profile?.pionnier && role !== 'admin' && <>{nomPionnier(profile?.genre)}, </>}
              {nomPoste(role, profile?.genre)}
            </span>
          </small>

          <Link
            href="/titres"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              minHeight: '44px',
              fontWeight: 600,
              fontSize: '0.85rem',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            <span className="ruban-titre">
              <Sparkles size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
              {titreAffiche(profile?.title, niv.niveau, profile?.genre)}
            </span>
          </Link>

          {role !== 'admin' && offertActif(profile) && (
            <small style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px', fontWeight: 600 }}>
              <img src="/kromadex-plus.svg" alt="Kromadex+" style={{ height: '14px', width: 'auto' }} />
              <span>
                offert par l’Invocatrice des couleurs, {profile.plus_offert_jusqu
                  ? `valable jusqu’au ${new Date(new Date(profile.plus_offert_jusqu) - 1).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Toronto' })}`
                  : 'sans date de fin'}
              </span>
            </small>
          )}

          <Link href={`/membre/${authUser.id}`} className="btn alt"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', marginTop: '6px', fontWeight: 700, fontSize: '0.85rem' }}>
            <Eye size={16} aria-hidden="true" /> Voir mon profil
          </Link>
        </div>
        </div>
      </div>

      <div
        className="carte profil-niveau"
        style={{ marginBottom: 'var(--espace-3)' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <b>Niveau {niv.niveau}</b>

          <small
            style={{
              color: 'var(--texte-secondaire)',
              fontWeight: 600,
            }}
          >
            {niv.max ? `${xpActuel} XP` : `${xpActuel} / ${niv.suivant} XP`}
          </small>
        </div>

        <div
          className="profil-xp-barre"
          role="progressbar"
          aria-label={niv.max ? 'Niveau maximum atteint' : 'Progression vers le niveau suivant'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={niv.pct}
        >
          <div
            className="profil-xp-remplissage"
            style={{ width: `${niv.pct}%` }}
          />
        </div>

        <small className="profil-xp-restant">
          {niv.max
            ? 'Niveau maximum atteint'
            : `Encore ${niv.reste} XP avant le niveau ${niv.niveau + 1}`}
        </small>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '8px',
            marginTop: 'var(--espace-3)',
          }}
        >
          <div style={stat}>
            <Gem size={18} aria-hidden="true" className="stat-icone" />
            <div className="stat-medaillon">
              {xpActuel}
            </div>

            <small
              style={{
                color: 'var(--texte-secondaire)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
              }}
            >
              XP total
            </small>
          </div>

          <Link href="/profil/progression" style={{ ...stat, color: 'inherit', textDecoration: 'none' }}>
            <BookMarked size={18} aria-hidden="true" className="stat-icone" />
            <div className="stat-medaillon">
              {mesTomes.length}
            </div>

            <small
              style={{
                color: 'var(--texte-secondaire)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
              }}
            >
              {voitMystere && voitCozy ? 'Tomes et livres' : voitCozy ? 'Livres' : 'Tomes'}
            </small>
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', marginBottom: 'var(--espace-3)', alignItems: 'stretch' }}>
        <MesRecompenses recompenses={[...badgePionnier(profile), ...recompenses.filter((r) => !OBJETS.includes(r.genre))]}
          epingles={profile?.badges_epingles || []} modifiable compact
          vide="Tes badges, reliques et sceaux d’épreuves, de combats et d’aventures apparaîtront ici." />
        <Inventaire objets={recompenses.filter((r) => OBJETS.includes(r.genre) && !r.utilise)} compact />
      </div>

      {prochesQuetes.length > 0 && (
        // Même couleur que la tuile Quêtes (vert).
        <div className="carte zone-c-lime" style={{ marginBottom: 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>Mes quêtes</h3>
            <Link href="/quetes" aria-label="Voir toutes les quêtes"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', minHeight: '44px', fontWeight: 700, fontSize: '0.85rem', color: 'inherit' }}>
              Toutes <ChevronRight size={20} aria-hidden="true" />
            </Link>
          </div>
          {prochesQuetes.map((q) => (
            <div key={q.id} className="fiche-parchemin" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <b style={{ fontSize: '0.92rem' }}>{q.titre}</b>
                <span className="gemme-xp">+{q.xp} XP</span>
              </div>
              <small style={{ color: 'var(--texte-secondaire)' }}>{q.description}</small>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Jalons valeur={q.valeur} objectif={q.objectif} />
                <small style={{ flex: '0 0 auto', fontWeight: 700 }}>{q.valeur} / {q.objectif}</small>
              </div>
            </div>
          ))}
          <Link href="/quetes" className="btn" style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700, textDecoration: 'none' }}>
            Voir le tableau des quêtes <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </div>
      )}

      <OngletsQuetesObjectifs destin={JSON.parse(JSON.stringify(destin))} objectifs={JSON.parse(JSON.stringify(objectifs))}
        bibliotheque={mesTomes.map((t) => ({ nom: t.nom, autreNom: t.autreNom, type: t.type, total: t.total || null }))} />

      {parrainageActif && <Parrainage code={codeInvitation} filleules={JSON.parse(JSON.stringify(mesInvitees))} />}

      <div className="profil-acces">

        {['admin', 'modo', 'menestrel'].includes(role) && (
          <Link
            href="/profil/admin"
            className="btn profil-acces-admin"
          >
            <Shield size={22} aria-hidden="true" />
            <span>
              {role === 'admin' ? 'Espace de l’Invocatrice' : role === 'modo' ? 'Espace sentinelle' : `Espace ${accord(profile?.genre, 'ménestrelle', 'ménestrel')}`}
              {nonLus.espace > 0 && `, ${nonLus.espace} notification${nonLus.espace > 1 ? 's' : ''}`}
            </span>
            {(nonLus.espace > 0 || (role === 'admin' && nonLus.sondages > 0)) && <span className="pastille" aria-hidden="true" />}
          </Link>
        )}

        {role === 'cheffe' && (
          <Link
            href="/profil/admin"
            className="btn profil-acces-admin"
          >
            <Trophy size={22} aria-hidden="true" />
            <span>
              Créer l’épreuve de {accord(profile?.genre, 'cheffe', 'chef')}
              {profile?.cheffe_expires_at && (
                <small style={{ display: 'block', fontWeight: 400, fontSize: '0.75rem' }}>
                  {accord(profile?.genre, 'Cheffe', 'Chef')} jusqu&apos;au {new Date(profile.cheffe_expires_at).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })}
                </small>
              )}
            </span>
          </Link>
        )}

        {role === 'admin' && (
          <Link href="/activites-a-venir" className="btn profil-acces-plein">
            <Hourglass size={22} aria-hidden="true" />
            <span>Activités à venir</span>
            {nonLus.rappels > 0 && <span className="pastille" aria-hidden="true" />}
          </Link>
        )}


        {role !== 'admin' && <Link
          href="/kromadex-plus"
          className="btn profil-acces-lien teinte-corail profil-acces-plus tuile-framboise"
          aria-label="Kromadex+ : gérer l’abonnement"
        >
          <img src="/kromadex-plus.svg" alt="" style={{ height: '22px', width: 'auto', maxWidth: '100%' }} />
          <span>Gérer l’abonnement</span>
        </Link>}

        {role !== 'admin' && (
          <Link
            href="/aide"
            className="btn profil-acces-lien teinte-coloriages tuile-lime"
          >
            <HelpCircle size={22} aria-hidden="true" />
            <span>Aide</span>
            {nonLus.reponses > 0 && <span className="pastille" aria-hidden="true" />}
          </Link>
        )}

        <Link href="/statistiques" className="btn profil-acces-lien teinte-coloriages tuile-violet">
          <BarChart3 size={22} aria-hidden="true" />
          <span>Statistiques</span>
        </Link>

        {role === 'admin' && (
          <Link href="/quetes" className="btn profil-acces-lien teinte-aventures tuile-lime">
            <Map size={22} aria-hidden="true" />
            <span>Quêtes</span>
          </Link>
        )}

        {role !== 'admin' && <Link
          href="/missives"
          className="btn profil-acces-lien teinte-communaute tuile-turquoise"
          aria-label={nonLus.missives ? `Missives, ${nonLus.missives} non lue${nonLus.missives > 1 ? 's' : ''}` : undefined}
        >
          <ScrollText size={22} aria-hidden="true" />
          <span>Missives</span>
          {nonLus.missives + nonLus.sondages > 0 && <span className="pastille" aria-hidden="true" />}
        </Link>}

        <Link href="/profil/collection" className="btn profil-acces-lien teinte-coloriages tuile-mauve">
          <span className="profil-acces-icones" aria-hidden="true">
            <BookOpen size={22} />
            <Pencil size={22} />
          </span>
          <span>{nomCollections(visibles)}</span>
        </Link>

        <Link href="/coloriages" className="btn profil-acces-lien teinte-coloriages tuile-framboise">
          <Images size={22} aria-hidden="true" />
          <span>Coloriages</span>
        </Link>

        <Link href="/profil/personnages" className="btn profil-acces-lien teinte-personnages tuile-turquoise">
          <IconePersonnage size={22} aria-hidden="true" />
          <span>Personnages</span>
        </Link>

        {faitCozy(profile?.types_pratiques) && (
          <Link href="/palettes" className="btn profil-acces-lien teinte-defis tuile-lime">
            <Paintbrush size={22} aria-hidden="true" />
            <span>Palettes de couleurs</span>
          </Link>
        )}

        <Link href="/aventures" className="btn profil-acces-lien teinte-aventures tuile-violet">
          <Compass size={22} aria-hidden="true" />
          <span>Aventures</span>
          {activitesNouvelles.aventures > 0 && <span className="pastille" aria-hidden="true" />}
        </Link>

        <Link href="/combats" className="btn profil-acces-lien teinte-communaute tuile-mauve">
          <Swords size={22} aria-hidden="true" />
          <span>Combats</span>
          {nonLus.combats.total > 0 && <span className="pastille" aria-hidden="true" />}
        </Link>

        <Link href="/commentaires" className="btn profil-acces-lien teinte-communaute tuile-lime"
          aria-label={nonLus.commentaires ? `Commentaires reçus, ${nonLus.commentaires} nouveau${nonLus.commentaires > 1 ? 'x' : ''}` : undefined}>
          <MessageCircle size={22} aria-hidden="true" />
          <span>Commentaires reçus</span>
          {nonLus.commentaires > 0 && <span className="pastille" aria-hidden="true" />}
        </Link>

        {role !== 'admin' && (
          <Link href="/quetes" className="btn profil-acces-lien teinte-aventures tuile-lime">
            <Map size={22} aria-hidden="true" />
            <span>Quêtes</span>
          </Link>
        )}

      </div>

      <BoutonDeconnexion />
    </div>
  );
}