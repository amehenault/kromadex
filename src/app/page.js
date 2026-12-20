import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { sql } from '@/lib/db';
import Annonces from '@/components/Annonces';
import AccueilOnglets from '@/components/AccueilOnglets';
import MissivesEpinglees from '@/app/communaute/missivesEpinglees';
import Tutoriel from '@/components/Tutoriel';
import InviteNotifications from '@/components/InviteNotifications';
import { pushActif } from '@/lib/push';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Accueil({ searchParams }) {
  const user = await getUser();
  if (!user) redirect('/login');
  const q = await searchParams;
  const [u] = await sql`SELECT tutoriel_vu, invite_notifs_fermee FROM users WHERE id = ${user.id}`;

  return (
    <>
      <Tutoriel ouvertAuDepart={!u?.tutoriel_vu || q?.tutoriel === '1'} clePublique={pushActif() ? process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY : null} />
      {pushActif() && !u?.invite_notifs_fermee && <InviteNotifications clePublique={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} />}
      <Annonces />
      <MissivesEpinglees monId={String(user.id)} seulementEpinglees />
      <AccueilOnglets monId={String(user.id)} />
    </>
  );
}
