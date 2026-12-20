'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

// Pile des pages visitées dans l'onglet, pour que la flèche de retour ramène d'où l'on vient
// (l'accueil, le profil, une autre page…), et non vers une adresse fixe.
const CLE = 'kx-pile';
const lirePile = () => { try { return JSON.parse(sessionStorage.getItem(CLE) || '[]'); } catch { return []; } };
const ecrirePile = (pile) => { try { sessionStorage.setItem(CLE, JSON.stringify(pile.slice(-30))); } catch {} };

// Placé une fois dans le layout : note chaque page visitée. L'accueil et le profil repartent à zéro.
export function SuiviNavigation() {
  const chemin = usePathname();
  const recherche = useSearchParams();
  useEffect(() => {
    const href = chemin + (recherche?.toString() ? `?${recherche}` : '');
    let pile = chemin === '/' || chemin === '/profil' ? [] : lirePile();
    const deja = pile.findIndex((x) => x.chemin === chemin);
    // Page déjà dans la pile (retour du navigateur, ou onglet de la même page) : on coupe la pile là.
    if (deja >= 0) { pile = pile.slice(0, deja + 1); pile[deja].href = href; }
    else pile.push({ chemin, href });
    ecrirePile(pile);
  }, [chemin, recherche]);
  return null;
}

// Flèche de retour : la page précédente si on vient d'une page de l'appli, sinon `href` (arrivée directe).
export default function Retour({ href, children, onClick, ...reste }) {
  const router = useRouter();
  function retour(e) {
    onClick?.(e);
    const pile = lirePile();
    if (pile.length < 2) return;
    e.preventDefault();
    const cible = pile[pile.length - 2];
    ecrirePile(pile.slice(0, -1));
    router.push(cible.href);
  }
  return <Link href={href} onClick={retour} {...reste}>{children}</Link>;
}
