export const JOURS_QUETE_DESTIN = 14;
export const XP_QUETE_DESTIN = 10;
export const JOURS_PROLONGATION = 5;
// Chaque prolongation de 5 jours divise l'XP par 2 (10, 5, 2, 1, puis 0) ; on peut toujours repousser, quitte à ne plus rien gagner.
export const xpQueteDestin = (prolongations = 0) => Math.floor(XP_QUETE_DESTIN / 2 ** (prolongations || 0));
export const peutProlonger = () => true;
