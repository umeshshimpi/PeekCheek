/** Prop-themed flap faces so each peek spot feels like the object, not a generic button. */

type Tint = 'wood' | 'fabric' | 'leaf' | 'stone' | 'soft' | 'warm' | 'water' | 'night' | 'reef'

const TINTS: Record<Tint, { from: string; to: string }> = {
  wood: { from: '#c48a4e', to: '#7a4420' },
  fabric: { from: '#c4b5fd', to: '#7c3aed' },
  leaf: { from: '#86efac', to: '#16a34a' },
  stone: { from: '#94a3b8', to: '#475569' },
  soft: { from: '#f8fafc', to: '#cbd5e1' },
  warm: { from: '#fdba74', to: '#ea580c' },
  water: { from: '#7dd3fc', to: '#0284c7' },
  night: { from: '#818cf8', to: '#3730a3' },
  reef: { from: '#f9a8d4', to: '#db2777' },
}

/** Icons must never be one of the hideable animals, or the flap would give the answer away. */
const SPOT_FACES: Record<string, { icon: string; tint: Tint }> = {
  // Sunny Farm
  'barn-door': { icon: '🚪', tint: 'wood' },
  'hay-bale': { icon: '🌾', tint: 'warm' },
  'apple-tree': { icon: '🍎', tint: 'leaf' },
  'tractor-wheel': { icon: '🚜', tint: 'water' },
  'watering-can': { icon: '💧', tint: 'water' },
  'chicken-coop': { icon: '🏠', tint: 'wood' },
  'flower-pot': { icon: '🌷', tint: 'reef' },
  'fence-gate': { icon: '🪵', tint: 'wood' },
  'milk-pail': { icon: '🥛', tint: 'soft' },
  // Cozy Bedroom
  pillow: { icon: '💤', tint: 'soft' },
  blanket: { icon: '🛏️', tint: 'fabric' },
  'toy-chest': { icon: '🎁', tint: 'wood' },
  wardrobe: { icon: '🚪', tint: 'wood' },
  nightstand: { icon: '💡', tint: 'night' },
  'laundry-basket': { icon: '🧺', tint: 'warm' },
  curtain: { icon: '🪟', tint: 'fabric' },
  bookshelf: { icon: '📚', tint: 'wood' },
  'rug-corner': { icon: '🧶', tint: 'reef' },
  'under-bed': { icon: '🔦', tint: 'night' },
  // Mountain Meadow
  'pine-tree': { icon: '🌲', tint: 'leaf' },
  'cabin-door': { icon: '🏡', tint: 'wood' },
  'tent-flap': { icon: '⛺', tint: 'warm' },
  'lake-rock': { icon: '🪨', tint: 'stone' },
  boulder: { icon: '🪨', tint: 'stone' },
  'sheep-flock': { icon: '☁️', tint: 'soft' },
  campfire: { icon: '🔥', tint: 'warm' },
  'berry-bush': { icon: '🫐', tint: 'leaf' },
  'fallen-log': { icon: '🪵', tint: 'wood' },
  // Ocean Reef
  'coral-cave': { icon: '🪸', tint: 'reef' },
  'giant-shell': { icon: '🐚', tint: 'reef' },
  seaweed: { icon: '🌿', tint: 'leaf' },
  'treasure-chest': { icon: '💎', tint: 'wood' },
  'rock-arch': { icon: '🪨', tint: 'stone' },
  anemone: { icon: '🌸', tint: 'reef' },
  'ship-wheel': { icon: '⚓', tint: 'water' },
  'bubble-rock': { icon: '🫧', tint: 'water' },
}

const DEFAULT_FACE = { icon: '👀', tint: 'warm' as Tint }

type Props = {
  spotId: string
}

export function FlapCover({ spotId }: Props) {
  const face = SPOT_FACES[spotId] ?? DEFAULT_FACE
  const tint = TINTS[face.tint]

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit] [container-type:size]"
      style={{
        background: `linear-gradient(145deg, ${tint.from}e6, ${tint.to}e6)`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -6px 12px rgba(0,0,0,0.18)',
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            'radial-gradient(circle at 28% 22%, rgba(255,255,255,0.7), transparent 48%)',
        }}
      />
      <span
        className="relative leading-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]"
        style={{ fontSize: 'clamp(14px, 52cqmin, 44px)' }}
        aria-hidden
      >
        {face.icon}
      </span>
    </div>
  )
}
