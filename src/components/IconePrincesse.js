// Icône des personnages : une princesse en robe à crinoline, dessinée dans le style des icônes Lucide.
export default function IconePrincesse({ size = 24, strokeWidth = 2, color = 'currentColor', ...autres }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...autres}>
      <path d="M8.6 3.6 8.4 1l2.2 1.6L12 .9l1.4 1.7L15.6 1l-.2 2.6" />
      <circle cx="12" cy="7.1" r="2.4" />
      <path d="M9.3 11.6h5.4l-1.3 2.8h-2.8z" />
      <path d="M10.6 14.4C7.8 15.8 5 18.7 3.5 22h17c-1.5-3.3-4.3-6.2-7.1-7.6" />
      <path d="M12 18.2V22" />
    </svg>
  );
}
