import '@/styles/root.css';
import '@/styles/base.css';
import '@/styles/components.css';
import '@/styles/pro.css';
import { Nunito, Cinzel } from 'next/font/google';
import Header from '@/components/Header';
import MentionLegale from '@/components/MentionLegale';
import MenuBas from '@/components/MenuBas';
import SondagesTermines from '@/components/SondagesTermines';
import XPGagnes from '@/components/XPGagnes';
import ReabonnementNotifications from '@/components/ReabonnementNotifications';
import { pushActif } from '@/lib/push';
import SansZoom from '@/components/SansZoom';
import { Suspense } from 'react';
import { SuiviNavigation } from '@/components/Retour';
import { FuseauProvider } from '@/components/Fuseau';
import { GenreProvider } from '@/components/Genre';
import { fuseauDuPays } from '@/lib/pays';
import { getUser } from '@/lib/auth';
import { sql } from '@/lib/db';
import { noterConnexion } from '@/lib/series';

const policePro = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--police-pro', display: 'swap' });
const policeTitre = Cinzel({ subsets: ['latin'], weight: ['600', '700'], variable: '--police-titre', display: 'swap' });

export const metadata = { 
  title: 'Kromadex', 
  manifest: '/manifest.webmanifest', 
  appleWebApp: { capable: true, title: 'Kromadex' },
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport = { 
  themeColor: '#339D85',
  viewportFit: 'cover', 
  width: 'device-width', 
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default async function Layout({ children }) {
  const user = await getUser();
  if (user) await noterConnexion(user.id).catch(() => {});
  const [a] = user ? await sql`SELECT avatar_maj, avatar_b64 IS NOT NULL AS a_avatar, pays, genre FROM users WHERE id = ${user.id}` : [];
  const avatar = a?.a_avatar ? `/api/user/avatar?v=${new Date(a.avatar_maj).getTime()}` : null;
  return (
    <html lang="fr" className={`${policePro.variable} ${policeTitre.variable}`}>
      <body>
        <FuseauProvider fuseau={fuseauDuPays(a?.pays)}>
          <GenreProvider genre={a?.genre}>
            <SansZoom />
            <Suspense fallback={null}><SuiviNavigation /></Suspense>
            <Header />
            <main className={user ? 'contenu avec-menu-bas' : 'contenu'}>{children}<MentionLegale /></main>
            {user && <MenuBas avatar={avatar} />}
            {user && <SondagesTermines />}
            {user && <XPGagnes />}
            {user && pushActif() && <ReabonnementNotifications clePublique={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} />}
          </GenreProvider>
        </FuseauProvider>
      </body>
    </html>
  );
}