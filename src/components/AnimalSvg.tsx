import type { AnimalId } from '../types/game'

type Props = {
  id: AnimalId
  className?: string
  silhouette?: boolean
  smiling?: boolean
}

function HappyEyes({ smiling }: { smiling?: boolean }) {
  if (!smiling) return null
  return (
    <>
      {/* Crescent happy eyes overlay sparkle */}
      <circle cx="36" cy="44" r="2" fill="#fbbf24" opacity="0.9" />
      <circle cx="64" cy="44" r="2" fill="#fbbf24" opacity="0.9" />
    </>
  )
}

function SmileMouth({
  smiling,
  cx = 50,
  cy = 70,
  color = '#5b3418',
}: {
  smiling?: boolean
  cx?: number
  cy?: number
  color?: string
}) {
  if (smiling) {
    return (
      <>
        <path
          d={`M${cx - 12} ${cy - 2} Q${cx} ${cy + 14} ${cx + 12} ${cy - 2}`}
          fill="#fb7185"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={`M${cx - 8} ${cy + 1} Q${cx} ${cy + 9} ${cx + 8} ${cy + 1}`}
          fill="#fff"
          opacity="0.85"
        />
      </>
    )
  }
  return (
    <path
      d={`M${cx - 8} ${cy} Q${cx} ${cy + 6} ${cx + 8} ${cy}`}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  )
}

/** Cute face SVGs with cheek zones; `smiling` shows a big happy grin when found. */
export function AnimalSvg({ id, className, silhouette, smiling }: Props) {
  const fill = silhouette ? '#334155' : undefined
  const stroke = silhouette ? '#1e293b' : '#3f2a1d'

  switch (id) {
    case 'chipmunk':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <ellipse cx="50" cy="58" rx="28" ry="26" fill={fill ?? '#c47a3a'} stroke={stroke} strokeWidth="2" />
          <ellipse cx="28" cy="32" rx="10" ry="14" fill={fill ?? '#a8622e'} stroke={stroke} strokeWidth="2" />
          <ellipse cx="72" cy="32" rx="10" ry="14" fill={fill ?? '#a8622e'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              {smiling ? (
                <>
                  <path d="M34 52 Q40 48 46 52" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M54 52 Q60 48 66 52" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="40" cy="52" r="4" fill="#1f2937" />
                  <circle cx="60" cy="52" r="4" fill="#1f2937" />
                </>
              )}
              <ellipse cx="50" cy="62" rx="5" ry="3.5" fill="#5b3418" />
              <SmileMouth smiling={smiling} cy={72} />
              <HappyEyes smiling={smiling} />
              <ellipse cx="32" cy="64" rx="7" ry="6" fill="#e8a070" opacity="0.85" />
              <ellipse cx="68" cy="64" rx="7" ry="6" fill="#e8a070" opacity="0.85" />
              {!smiling && (
                <>
                  <path d="M35 48 L42 52" stroke="#5b3418" strokeWidth="1.5" />
                  <path d="M65 48 L58 52" stroke="#5b3418" strokeWidth="1.5" />
                </>
              )}
            </>
          )}
        </svg>
      )
    case 'puppy':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <ellipse cx="50" cy="55" rx="28" ry="27" fill={fill ?? '#d4a574'} stroke={stroke} strokeWidth="2" />
          <ellipse cx="22" cy="48" rx="12" ry="18" fill={fill ?? '#b8895a'} stroke={stroke} strokeWidth="2" transform="rotate(-15 22 48)" />
          <ellipse cx="78" cy="48" rx="12" ry="18" fill={fill ?? '#b8895a'} stroke={stroke} strokeWidth="2" transform="rotate(15 78 48)" />
          {!silhouette && (
            <>
              {smiling ? (
                <>
                  <path d="M34 52 Q40 47 46 52" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M54 52 Q60 47 66 52" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="40" cy="52" r="4.5" fill="#1f2937" />
                  <circle cx="60" cy="52" r="4.5" fill="#1f2937" />
                </>
              )}
              <ellipse cx="50" cy="64" rx="8" ry="6" fill="#5b3418" />
              <circle cx="50" cy="62" r="2" fill="#fbbf24" />
              <SmileMouth smiling={smiling} cy={74} />
              <ellipse cx="30" cy="66" rx="8" ry="7" fill="#f0c4a0" opacity="0.9" />
              <ellipse cx="70" cy="66" rx="8" ry="7" fill="#f0c4a0" opacity="0.9" />
            </>
          )}
        </svg>
      )
    case 'kitten':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <path d="M28 40 L38 18 L48 40 Z" fill={fill ?? '#f5c16c'} stroke={stroke} strokeWidth="2" />
          <path d="M52 40 L62 18 L72 40 Z" fill={fill ?? '#f5c16c'} stroke={stroke} strokeWidth="2" />
          <ellipse cx="50" cy="58" rx="28" ry="26" fill={fill ?? '#f5c16c'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              {smiling ? (
                <>
                  <path d="M34 54 Q40 49 46 54" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M54 54 Q60 49 66 54" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="40" cy="54" r="4" fill="#1f2937" />
                  <circle cx="60" cy="54" r="4" fill="#1f2937" />
                </>
              )}
              <path d="M50 58 L46 66 L54 66 Z" fill="#f472b6" />
              <SmileMouth smiling={smiling} cy={74} color="#d97706" />
              <path d="M36 62 Q30 64 36 66" fill="none" stroke="#d97706" strokeWidth="1.5" />
              <path d="M64 62 Q70 64 64 66" fill="none" stroke="#d97706" strokeWidth="1.5" />
              <ellipse cx="30" cy="66" rx="7" ry="6" fill="#fde68a" />
              <ellipse cx="70" cy="66" rx="7" ry="6" fill="#fde68a" />
            </>
          )}
        </svg>
      )
    case 'duckling':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <ellipse cx="50" cy="58" rx="26" ry="24" fill={fill ?? '#f6d860'} stroke={stroke} strokeWidth="2" />
          <circle cx="68" cy="42" r="16" fill={fill ?? '#f6d860'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              <path d="M78 42 L96 46 L78 52 Z" fill="#f97316" stroke={stroke} strokeWidth="1.5" />
              {smiling ? (
                <path d="M66 40 Q72 36 78 40" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <circle cx="72" cy="40" r="3.5" fill="#1f2937" />
              )}
              {smiling && (
                <path
                  d="M42 70 Q50 80 58 70"
                  fill="#fb7185"
                  stroke="#c2410c"
                  strokeWidth="1.5"
                />
              )}
              <ellipse cx="40" cy="66" rx="8" ry="7" fill="#fde68a" />
              <ellipse cx="58" cy="68" rx="7" ry="6" fill="#fde68a" />
            </>
          )}
        </svg>
      )
    case 'dino':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <ellipse cx="50" cy="58" rx="28" ry="26" fill={fill ?? '#7bc67e'} stroke={stroke} strokeWidth="2" />
          <path d="M30 34 L38 18 L46 36" fill={fill ?? '#5aad5e'} stroke={stroke} strokeWidth="2" />
          <path d="M46 32 L54 14 L60 34" fill={fill ?? '#5aad5e'} stroke={stroke} strokeWidth="2" />
          <path d="M60 34 L68 20 L74 38" fill={fill ?? '#5aad5e'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              {smiling ? (
                <>
                  <path d="M34 54 Q40 49 46 54" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M54 54 Q60 49 66 54" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="40" cy="54" r="4.5" fill="#1f2937" />
                  <circle cx="60" cy="54" r="4.5" fill="#1f2937" />
                </>
              )}
              {smiling ? (
                <SmileMouth smiling cy={72} color="#166534" />
              ) : (
                <ellipse cx="50" cy="66" rx="7" ry="4" fill="#166534" />
              )}
              <ellipse cx="30" cy="66" rx="8" ry="7" fill="#bbf7d0" />
              <ellipse cx="70" cy="66" rx="8" ry="7" fill="#bbf7d0" />
            </>
          )}
        </svg>
      )
    case 'teddy':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <circle cx="28" cy="30" r="14" fill={fill ?? '#b9896a'} stroke={stroke} strokeWidth="2" />
          <circle cx="72" cy="30" r="14" fill={fill ?? '#b9896a'} stroke={stroke} strokeWidth="2" />
          <ellipse cx="50" cy="56" rx="30" ry="28" fill={fill ?? '#b9896a'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              {smiling ? (
                <>
                  <path d="M34 52 Q40 47 46 52" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M54 52 Q60 47 66 52" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="40" cy="52" r="4" fill="#1f2937" />
                  <circle cx="60" cy="52" r="4" fill="#1f2937" />
                </>
              )}
              <ellipse cx="50" cy="62" rx="8" ry="6" fill="#8b5e3c" />
              <circle cx="50" cy="60" r="2.5" fill="#3f2a1d" />
              <SmileMouth smiling={smiling} cy={74} />
              <ellipse cx="30" cy="64" rx="8" ry="7" fill="#d4a574" />
              <ellipse cx="70" cy="64" rx="8" ry="7" fill="#d4a574" />
            </>
          )}
        </svg>
      )
    case 'bunny':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <ellipse cx="34" cy="24" rx="10" ry="22" fill={fill ?? '#f2d5d5'} stroke={stroke} strokeWidth="2" />
          <ellipse cx="66" cy="24" rx="10" ry="22" fill={fill ?? '#f2d5d5'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              <ellipse cx="34" cy="26" rx="5" ry="14" fill="#f9a8d4" />
              <ellipse cx="66" cy="26" rx="5" ry="14" fill="#f9a8d4" />
            </>
          )}
          <ellipse cx="50" cy="60" rx="28" ry="26" fill={fill ?? '#f2d5d5'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              {smiling ? (
                <>
                  <path d="M34 56 Q40 51 46 56" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M54 56 Q60 51 66 56" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="40" cy="56" r="4" fill="#1f2937" />
                  <circle cx="60" cy="56" r="4" fill="#1f2937" />
                </>
              )}
              <ellipse cx="50" cy="66" rx="5" ry="3.5" fill="#f472b6" />
              <SmileMouth smiling={smiling} cy={76} color="#be185d" />
              <ellipse cx="30" cy="68" rx="8" ry="7" fill="#fecdd3" />
              <ellipse cx="70" cy="68" rx="8" ry="7" fill="#fecdd3" />
            </>
          )}
        </svg>
      )
    case 'frog':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
          <ellipse cx="50" cy="60" rx="30" ry="24" fill={fill ?? '#6fbf73'} stroke={stroke} strokeWidth="2" />
          <circle cx="32" cy="40" r="14" fill={fill ?? '#6fbf73'} stroke={stroke} strokeWidth="2" />
          <circle cx="68" cy="40" r="14" fill={fill ?? '#6fbf73'} stroke={stroke} strokeWidth="2" />
          {!silhouette && (
            <>
              <circle cx="32" cy="40" r="6" fill="#fff" />
              <circle cx="68" cy="40" r="6" fill="#fff" />
              {smiling ? (
                <>
                  <path d="M26 40 Q32 36 38 40" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
                  <path d="M62 40 Q68 36 74 40" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="32" cy="40" r="3" fill="#1f2937" />
                  <circle cx="68" cy="40" r="3" fill="#1f2937" />
                </>
              )}
              {smiling ? (
                <SmileMouth smiling cy={74} color="#166534" />
              ) : (
                <path d="M40 68 Q50 76 60 68" fill="none" stroke="#166534" strokeWidth="2.5" />
              )}
              <ellipse cx="28" cy="68" rx="8" ry="6" fill="#bbf7d0" />
              <ellipse cx="72" cy="68" rx="8" ry="6" fill="#bbf7d0" />
            </>
          )}
        </svg>
      )
    default:
      return null
  }
}
