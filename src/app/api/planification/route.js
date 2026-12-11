import { NextResponse } from 'next/server';
import { exigerPoste } from '@/lib/roles';
import { activitesAVenir, texteRappel } from '@/lib/planification';
import { pushActif } from '@/lib/push';
import { lireReglage, ecrireReglage } from '@/lib/reglages';

export async function GET() {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const activites = (await activitesAVenir()).map((a) => ({ ...a, texte: a.rappel ? texteRappel(a) : '' }));
  return NextResponse.json({ activites, push: pushActif() });
}

// Ne pas planifier une activité (ex. une épreuve de décembre) ou la remettre dans les rappels.
export async function PATCH(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const { cle, ignorer } = await req.json().catch(() => ({}));
  const c = String(cle || '').trim().slice(0, 80);
  if (!c) return NextResponse.json({ error: 'Activité invalide' }, { status: 400 });
  const actuelles = await lireReglage('activites_ignorees');
  const liste = new Set(Array.isArray(actuelles) ? actuelles : []);
  if (ignorer) liste.add(c); else liste.delete(c);
  // On garde seulement les activités récentes ou à venir (la clé contient l'année).
  const annee = Number(new Date().getFullYear());
  await ecrireReglage('activites_ignorees', [...liste].filter((k) => { const a = Number((k.match(/\d{4}/) || [])[0]); return !a || a >= annee - 1; }));
  const activites = (await activitesAVenir()).map((a) => ({ ...a, texte: a.rappel ? texteRappel(a) : '' }));
  return NextResponse.json({ activites });
}
