import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getUser } from '@/lib/auth';
import ListeAventures from './liste';
import Retour from '@/components/Retour';

export const dynamic = 'force-dynamic';

export default async function AventuresPage() {
  if (!(await getUser())) redirect('/login');
  return (
    <div className="zone-activites" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--espace-3)' }}>
        <Retour href="/profil" className="btn alt teinte-activites" aria-label="Retour au profil" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Retour>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Aventures</h2>
      </div>
      <ListeAventures />
    </div>
  );
}
