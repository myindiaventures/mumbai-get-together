export default function MadeForGoodCompanyArtwork() {
  return (
    <svg viewBox="0 0 640 460" role="img" aria-labelledby="company-art-title company-art-description" className="h-auto w-full max-w-2xl drop-shadow-2xl">
      <title id="company-art-title">Meet good company</title>
      <desc id="company-art-description">A bold typographic composition inviting you to meet good company.</desc>

      <rect x="20" y="20" width="600" height="420" rx="42" fill="currentColor" className="text-surface-900" />
      <rect x="42" y="42" width="556" height="376" rx="30" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-surface-700" />

      <text x="72" y="92" className="font-rubik text-xs font-semibold uppercase tracking-[0.3em] text-surface-400">MGT  /  FIND YOUR PEOPLE</text>
      <path d="M72 112h496" fill="none" stroke="currentColor" strokeWidth="1" className="text-surface-700" />

      <path d="M472 145c31 17 51 43 58 77m-63 99c-12 18-31 33-56 43" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" className="text-success-green-500/50" />
      <circle cx="526" cy="172" r="5" fill="currentColor" className="text-warning-orange-300" />
      <circle cx="475" cy="368" r="4" fill="currentColor" className="text-success-green-300" />

      <text x="67" y="217" className="font-rubik text-[112px] font-bold tracking-[-0.075em] text-surface-50">meet</text>
      <text x="67" y="314" className="font-rubik text-[112px] font-bold italic tracking-[-0.075em] text-success-green-400">good</text>
      <path d="M72 330c89 13 184 13 287 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" className="text-success-green-700" />
      <text x="72" y="395" className="font-rubik text-[76px] font-semibold tracking-[-0.065em] text-surface-100">company</text>
      <text x="573" y="392" textAnchor="end" className="font-rubik text-xs font-semibold uppercase tracking-[0.2em] text-surface-500">TOGETHER</text>
    </svg>
  );
}
