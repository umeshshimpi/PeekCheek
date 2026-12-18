import type { SceneDef } from '../types/game'

type Props = {
  background: SceneDef['background']
}

export function SceneBackground({ background }: Props) {
  switch (background) {
    case 'sunny-farm':
      return <SunnyFarmBg />
    case 'cozy-bedroom':
      return <CozyBedroomBg />
    case 'ocean-reef':
      return <OceanReefBg />
  }
}

function SunnyFarmBg() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="farm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="70%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#86efac" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#farm-sky)" />
      <circle cx="82" cy="16" r="10" fill="#fde047" />
      <ellipse cx="20" cy="18" rx="12" ry="6" fill="#fff" opacity="0.85" />
      <ellipse cx="50" cy="12" rx="10" ry="5" fill="#fff" opacity="0.7" />
      <rect y="62" width="100" height="38" fill="#86efac" />
      <path d="M0 62 Q25 54 50 62 T100 58 L100 62 Z" fill="#4ade80" />
      {/* Barn */}
      <rect x="4" y="30" width="22" height="28" fill="#ef4444" stroke="#991b1b" strokeWidth="0.6" />
      <path d="M2 30 L15 18 L28 30 Z" fill="#b91c1c" />
      <rect x="10" y="40" width="10" height="18" fill="#78350f" />
      {/* Hay */}
      <ellipse cx="31" cy="68" rx="8" ry="6" fill="#fbbf24" />
      <ellipse cx="31" cy="64" rx="7" ry="4" fill="#f59e0b" />
      {/* Tree */}
      <rect x="48" y="42" width="4" height="18" fill="#92400e" />
      <circle cx="50" cy="36" r="12" fill="#16a34a" />
      <circle cx="44" cy="40" r="7" fill="#22c55e" />
      <circle cx="56" cy="40" r="7" fill="#22c55e" />
      <circle cx="46" cy="34" r="2" fill="#ef4444" />
      <circle cx="54" cy="32" r="2" fill="#ef4444" />
      {/* Tractor */}
      <rect x="62" y="52" width="16" height="10" fill="#2563eb" rx="1" />
      <rect x="72" y="46" width="8" height="8" fill="#1d4ed8" rx="1" />
      <circle cx="66" cy="64" r="5" fill="#1f2937" />
      <circle cx="78" cy="64" r="6" fill="#1f2937" />
      {/* Coop */}
      <rect x="80" y="32" width="14" height="16" fill="#fef3c7" stroke="#d97706" strokeWidth="0.5" />
      <path d="M79 32 L87 24 L95 32 Z" fill="#f59e0b" />
      {/* Fence */}
      <path d="M40 72 H70" stroke="#a16207" strokeWidth="1.2" />
      <path d="M42 68 V76 M50 68 V76 M58 68 V76 M66 68 V76" stroke="#a16207" strokeWidth="1" />
      {/* Flowers */}
      <circle cx="40" cy="76" r="2.5" fill="#f472b6" />
      <circle cx="36" cy="74" r="2" fill="#a78bfa" />
      <circle cx="88" cy="72" r="2.5" fill="#fb7185" />
      {/* Watering can */}
      <ellipse cx="84" cy="70" rx="5" ry="4" fill="#38bdf8" />
      <rect x="88" y="68" width="5" height="2" fill="#0ea5e9" />
      {/* Milk pail */}
      <ellipse cx="18" cy="74" rx="4" ry="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" />
    </svg>
  )
}

function CozyBedroomBg() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="bed-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#ddd6fe" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#bed-wall)" />
      <rect y="78" width="100" height="22" fill="#f5d0a9" />
      {/* Window + curtain */}
      <rect x="42" y="10" width="22" height="26" fill="#93c5fd" stroke="#6366f1" strokeWidth="1" />
      <line x1="53" y1="10" x2="53" y2="36" stroke="#6366f1" strokeWidth="0.6" />
      <line x1="42" y1="23" x2="64" y2="23" stroke="#6366f1" strokeWidth="0.6" />
      <path d="M42 10 Q48 22 42 36" fill="#a78bfa" opacity="0.85" />
      <path d="M64 10 Q58 22 64 36" fill="#a78bfa" opacity="0.85" />
      {/* Moon */}
      <circle cx="54" cy="20" r="4" fill="#fef9c3" />
      {/* Bookshelf */}
      <rect x="3" y="16" width="16" height="30" fill="#92400e" />
      <rect x="4" y="18" width="14" height="5" fill="#f87171" />
      <rect x="4" y="25" width="14" height="5" fill="#60a5fa" />
      <rect x="4" y="32" width="14" height="5" fill="#34d399" />
      <rect x="4" y="39" width="14" height="5" fill="#fbbf24" />
      {/* Bed */}
      <rect x="16" y="48" width="48" height="28" rx="3" fill="#f9a8d4" stroke="#db2777" strokeWidth="0.6" />
      <rect x="18" y="42" width="18" height="12" rx="3" fill="#fce7f3" stroke="#f472b6" strokeWidth="0.5" />
      <rect x="20" y="58" width="40" height="14" rx="2" fill="#fda4af" />
      {/* Nightstand */}
      <rect x="6" y="56" width="12" height="16" fill="#b45309" rx="1" />
      <circle cx="12" cy="52" r="3" fill="#fde68a" />
      {/* Wardrobe */}
      <rect x="78" y="20" width="18" height="40" fill="#7c3aed" stroke="#5b21b6" strokeWidth="0.6" />
      <line x1="87" y1="20" x2="87" y2="60" stroke="#5b21b6" strokeWidth="0.5" />
      <circle cx="85" cy="40" r="1.2" fill="#fbbf24" />
      <circle cx="89" cy="40" r="1.2" fill="#fbbf24" />
      {/* Toy chest */}
      <rect x="68" y="62" width="20" height="14" fill="#f59e0b" rx="1" />
      <rect x="68" y="58" width="20" height="5" fill="#d97706" rx="1" />
      {/* Laundry */}
      <ellipse cx="62" cy="72" rx="7" ry="6" fill="#e0e7ff" stroke="#818cf8" strokeWidth="0.5" />
      {/* Rug */}
      <ellipse cx="36" cy="82" rx="14" ry="5" fill="#f472b6" opacity="0.7" />
      {/* Stars */}
      <circle cx="12" cy="10" r="1" fill="#fff" />
      <circle cx="88" cy="14" r="1.2" fill="#fff" />
      <circle cx="72" cy="8" r="0.8" fill="#fff" />
    </svg>
  )
}

function OceanReefBg() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ocean)" />
      {/* Light rays */}
      <path d="M20 0 L30 40 L35 0 Z" fill="#7dd3fc" opacity="0.25" />
      <path d="M55 0 L62 50 L70 0 Z" fill="#7dd3fc" opacity="0.2" />
      {/* Sand */}
      <ellipse cx="50" cy="92" rx="60" ry="16" fill="#fcd34d" />
      {/* Coral */}
      <path d="M12 80 Q8 60 16 55 Q20 70 18 80" fill="#f472b6" />
      <path d="M18 80 Q22 58 28 62 Q24 72 22 80" fill="#fb7185" />
      <path d="M8 82 Q4 65 10 60 Q14 72 12 82" fill="#c084fc" />
      {/* Shell */}
      <path d="M30 70 Q38 55 46 70 Q38 78 30 70" fill="#fdba74" stroke="#ea580c" strokeWidth="0.5" />
      {/* Seaweed */}
      <path d="M54 80 Q50 60 56 50 Q58 65 54 80" fill="#16a34a" />
      <path d="M58 82 Q62 58 56 48 Q60 68 58 82" fill="#22c55e" />
      {/* Treasure */}
      <rect x="70" y="62" width="18" height="12" fill="#b45309" rx="1" />
      <rect x="70" y="58" width="18" height="5" fill="#f59e0b" rx="1" />
      <circle cx="79" cy="64" r="1.5" fill="#fbbf24" />
      {/* Rocks */}
      <ellipse cx="84" cy="42" rx="10" ry="8" fill="#64748b" />
      <ellipse cx="78" cy="48" rx="8" ry="6" fill="#475569" />
      {/* Ship wheel */}
      <circle cx="52" cy="28" r="7" fill="none" stroke="#92400e" strokeWidth="1.5" />
      <circle cx="52" cy="28" r="2" fill="#92400e" />
      <line x1="52" y1="20" x2="52" y2="36" stroke="#92400e" strokeWidth="1.2" />
      <line x1="44" y1="28" x2="60" y2="28" stroke="#92400e" strokeWidth="1.2" />
      {/* Bubbles */}
      <circle cx="40" cy="40" r="2" fill="#e0f2fe" opacity="0.7" />
      <circle cx="66" cy="50" r="1.5" fill="#e0f2fe" opacity="0.7" />
      <circle cx="25" cy="35" r="1.2" fill="#e0f2fe" opacity="0.6" />
      <circle cx="88" cy="55" r="2.2" fill="#e0f2fe" opacity="0.5" />
      {/* Anemone */}
      <ellipse cx="26" cy="78" rx="5" ry="4" fill="#f472b6" />
      <path d="M24 74 Q22 66 26 70" stroke="#fb7185" strokeWidth="1.5" fill="none" />
      <path d="M28 74 Q30 66 26 70" stroke="#fb7185" strokeWidth="1.5" fill="none" />
    </svg>
  )
}
