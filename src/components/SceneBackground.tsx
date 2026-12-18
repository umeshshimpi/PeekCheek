import { createContext, useContext, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import type { SceneDef } from '../types/game'

type Props = {
  background: SceneDef['background']
}

/**
 * Storybook diorama backgrounds.
 *
 * Art is authored in a 100 x 75 space (the play canvas is exactly 4:3), so
 * X = x% and Y = y% * 0.75 of the hiding-spot coordinates. Every prop below is
 * positioned directly under its hiding spot.
 *
 * Depth: far + mid + foreground layers drift with pointer / idle sway
 * (parallax); the main prop layer is static so flaps always line up.
 */
export function SceneBackground({ background }: Props) {
  switch (background) {
    case 'sunny-farm':
      return <SunnyFarmBg />
    case 'cozy-bedroom':
      return <CozyBedroomBg />
    case 'ocean-reef':
      return <OceanReefBg />
    case 'mountain-meadow':
      return <MountainMeadowBg />
  }
}

/* ------------------------------------------------------------------ */
/* Parallax plumbing                                                   */
/* ------------------------------------------------------------------ */

type Parallax = { x: MotionValue<number>; y: MotionValue<number> }
const ParallaxContext = createContext<Parallax | null>(null)

function Stage({ children, shade }: { children: ReactNode; shade: string }) {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 50, damping: 18 })
  const y = useSpring(rawY, { stiffness: 50, damping: 18 })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let lastMove = -Infinity
    let tx = 0
    let ty = 0

    const onMove = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
      lastMove = performance.now()
    }
    const tick = (t: number) => {
      if (t - lastMove > 2500) {
        // idle: gentle camera sway so depth reads even on touch screens
        rawX.set(Math.sin(t / 3200) * 0.7)
        rawY.set(Math.cos(t / 4100) * 0.4)
      } else {
        rawX.set(tx)
        rawY.set(ty)
      }
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [rawX, rawY])

  return (
    <ParallaxContext.Provider value={{ x, y }}>
      <div ref={ref} className="absolute inset-0 overflow-hidden">
        {children}
        {/* vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 48%, ${shade} 100%)` }}
        />
        {/* top-left key light */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            background:
              'linear-gradient(130deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 40%, rgba(0,0,0,0.18) 100%)',
          }}
        />
      </div>
    </ParallaxContext.Provider>
  )
}

/** depth > 0: far (moves with pointer). depth < 0: foreground (moves against it). */
function PLayer({ depth, children }: { depth: number; children: ReactNode }) {
  const p = useContext(ParallaxContext)
  const fallback = useMotionValue(0)
  const x = useTransform(p?.x ?? fallback, (v) => `${v * depth}%`)
  const y = useTransform(p?.y ?? fallback, (v) => `${v * depth * 0.6}%`)
  return (
    <motion.div className="absolute inset-0" style={{ x, y, scale: 1 + Math.abs(depth) * 0.025 }}>
      {children}
    </motion.div>
  )
}

function StaticLayer({ children }: { children: ReactNode }) {
  return <div className="absolute inset-0">{children}</div>
}

function Art({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 100 75"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      {children}
    </svg>
  )
}

const STAR_PATH = 'M0 -1 L.28 -.28 L1 0 L.28 .28 L0 1 L-.28 .28 L-1 0 L-.28 -.28Z'

/* ------------------------------------------------------------------ */
/* SUNNY FARM                                                          */
/* ------------------------------------------------------------------ */

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1.6" rx="9" ry="2.4" fill="#bcd9f2" opacity=".55" />
      <circle cx="-4" cy="0" r="3.4" fill="url(#fm-cloud)" />
      <circle cx="0" cy="-1.6" r="4.4" fill="url(#fm-cloud)" />
      <circle cx="4.2" cy="-.2" r="3.6" fill="url(#fm-cloud)" />
      <circle cx="7.4" cy="1" r="2.4" fill="url(#fm-cloud)" />
      <circle cx="-7" cy="1" r="2.4" fill="url(#fm-cloud)" />
    </g>
  )
}

function Bird({ y, dur, delay }: { y: number; dur: number; delay: number }) {
  return (
    <motion.g
      initial={{ x: -8 }}
      animate={{ x: 112, y: [0, -2, 1, -1, 0] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: 'linear' }}
    >
      <path
        d={`M0 ${y} q1.2 -1.3 2.4 0 q1.2 -1.3 2.4 0`}
        fill="none"
        stroke="#1f3a5f"
        strokeWidth=".4"
        strokeLinecap="round"
      />
    </motion.g>
  )
}

function SunnyFarmBg() {
  return (
    <Stage shade="rgba(20, 83, 45, 0.28)">
      {/* FAR: sky, sun, clouds, distant hills + windmill */}
      <PLayer depth={1.2}>
        <Art>
          <defs>
            <linearGradient id="fm-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3fb0f0" />
              <stop offset=".55" stopColor="#9bdcfa" />
              <stop offset="1" stopColor="#e9f8d6" />
            </linearGradient>
            <radialGradient id="fm-sun">
              <stop offset="0" stopColor="#fffbd0" stopOpacity="1" />
              <stop offset=".35" stopColor="#fde68a" stopOpacity=".85" />
              <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="fm-cloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e3eefc" />
            </linearGradient>
            <linearGradient id="fm-hill-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fd9a0" />
              <stop offset="1" stopColor="#5fbf7c" />
            </linearGradient>
          </defs>
          <rect width="100" height="75" fill="url(#fm-sky)" />
          <circle cx="85" cy="9" r="20" fill="url(#fm-sun)" />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="84.4"
                y="-4"
                width="1.2"
                height="6"
                rx=".6"
                fill="#fff6a8"
                opacity=".45"
                transform={`rotate(${i * 30} 85 9)`}
              />
            ))}
          </motion.g>
          <circle cx="85" cy="9" r="5.4" fill="#fff7b0" />

          <motion.g animate={{ x: [0, 7, 0] }} transition={{ duration: 46, repeat: Infinity, ease: 'easeInOut' }}>
            <Cloud x={20} y={10} s={1.1} />
            <Cloud x={52} y={6} s={0.8} />
          </motion.g>
          <motion.g animate={{ x: [0, -6, 0] }} transition={{ duration: 58, repeat: Infinity, ease: 'easeInOut' }}>
            <Cloud x={70} y={19} s={0.7} />
          </motion.g>

          {/* far hills with haze */}
          <path d="M-5 41 Q10 29 26 35 T54 33 T82 30 T105 36 V52 H-5Z" fill="url(#fm-hill-far)" opacity=".9" />
          {[
            [9, 33.5],
            [12.5, 34],
            [40, 33.6],
            [44, 33.2],
            [62, 32],
            [96, 33],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <rect x={cx - 0.25} y={cy} width=".5" height="1.4" fill="#6b4423" />
              <circle cx={cx} cy={cy - 0.4} r="1.5" fill="#3f9d5a" />
            </g>
          ))}

          {/* tiny windmill */}
          <path d="M66.7 36 L69.3 36 L68.6 29 L67.4 29 Z" fill="#f3e8d0" stroke="#b89968" strokeWidth=".2" />
          <motion.g animate={{ rotate: 360 }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}>
            <path d="M68 29 L68 23.6 M68 29 L68 34.4 M68 29 L62.6 29 M68 29 L73.4 29" stroke="#fff" strokeWidth=".7" strokeLinecap="round" />
            <path d="M68 29 L68 23.6 M68 29 L68 34.4 M68 29 L62.6 29 M68 29 L73.4 29" stroke="#c9a56b" strokeWidth=".25" strokeLinecap="round" />
          </motion.g>
          <circle cx="68" cy="29" r=".7" fill="#8b5a2b" />
        </Art>
      </PLayer>

      {/* MID: nearer hill, crop rows, birds */}
      <PLayer depth={0.6}>
        <Art>
          <defs>
            <linearGradient id="fm-hill-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9be07a" />
              <stop offset="1" stopColor="#5cc24d" />
            </linearGradient>
          </defs>
          <path d="M-5 44 Q18 35 40 40.5 T78 38.5 T105 41 V60 H-5Z" fill="url(#fm-hill-mid)" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${-5 + i * 2} ${46 + i * 2.6} Q30 ${40 + i * 2.2} 52 ${43.5 + i * 2.4} T105 ${43 + i * 2.5}`}
              fill="none"
              stroke="#4ba33f"
              strokeWidth=".35"
              opacity=".5"
            />
          ))}
          <Bird y={10} dur={26} delay={0} />
          <Bird y={13.5} dur={32} delay={7} />
          <Bird y={8} dur={38} delay={15} />
        </Art>
      </PLayer>

      {/* MAIN: ground + props, aligned to hiding spots */}
      <StaticLayer>
        <Art>
          <defs>
            <linearGradient id="fm-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#86dc5c" />
              <stop offset="1" stopColor="#3da83a" />
            </linearGradient>
            <linearGradient id="fm-path" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e9cf98" />
              <stop offset="1" stopColor="#c99d63" />
            </linearGradient>
            <linearGradient id="fm-barn-front" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f26457" />
              <stop offset="1" stopColor="#c62f2f" />
            </linearGradient>
            <linearGradient id="fm-barn-side" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#a52424" />
              <stop offset="1" stopColor="#6e1414" />
            </linearGradient>
            <linearGradient id="fm-roof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8a4a4a" />
              <stop offset="1" stopColor="#4d2323" />
            </linearGradient>
            <linearGradient id="fm-door" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7a4424" />
              <stop offset="1" stopColor="#4a2511" />
            </linearGradient>
            <radialGradient id="fm-leaf" cx=".35" cy=".3" r=".85">
              <stop offset="0" stopColor="#9af07a" />
              <stop offset=".6" stopColor="#3fb04c" />
              <stop offset="1" stopColor="#1f7a3a" />
            </radialGradient>
            <linearGradient id="fm-trunk" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#a8683a" />
              <stop offset="1" stopColor="#6b3d1e" />
            </linearGradient>
            <radialGradient id="fm-hay" cx=".35" cy=".3" r=".9">
              <stop offset="0" stopColor="#ffe68a" />
              <stop offset=".6" stopColor="#f5b83a" />
              <stop offset="1" stopColor="#c98412" />
            </radialGradient>
            <linearGradient id="fm-tractor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5aa0ff" />
              <stop offset="1" stopColor="#2858c9" />
            </linearGradient>
            <linearGradient id="fm-wood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#d9a468" />
              <stop offset="1" stopColor="#a8703a" />
            </linearGradient>
            <linearGradient id="fm-coop" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff4d0" />
              <stop offset="1" stopColor="#f2d794" />
            </linearGradient>
            <linearGradient id="fm-coop-roof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6a23a" />
              <stop offset="1" stopColor="#c76a14" />
            </linearGradient>
            <linearGradient id="fm-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f2f5f8" />
              <stop offset=".5" stopColor="#c4ccd6" />
              <stop offset="1" stopColor="#8d98a6" />
            </linearGradient>
            <linearGradient id="fm-can" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7fd3ff" />
              <stop offset="1" stopColor="#2c8fd6" />
            </linearGradient>
            <linearGradient id="fm-pot" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f08a58" />
              <stop offset="1" stopColor="#b9501f" />
            </linearGradient>
            <filter id="fm-blur" x="-30%" y="-100%" width="160%" height="300%">
              <feGaussianBlur stdDeviation=".8" />
            </filter>
            <filter id="fm-drop" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx=".5" dy=".8" stdDeviation=".55" floodColor="#14532d" floodOpacity=".35" />
            </filter>
            <clipPath id="fm-ground-clip">
              <path d="M0 41 Q25 38 50 40 T100 39 V75 H0Z" />
            </clipPath>
          </defs>

          {/* ground with mowed perspective stripes */}
          <path d="M0 41 Q25 38 50 40 T100 39 V75 H0Z" fill="url(#fm-ground)" />
          <g clipPath="url(#fm-ground-clip)">
            {Array.from({ length: 16 }).map((_, k) => {
              const i = k - 8
              if (i % 2 !== 0) return null
              return (
                <polygon
                  key={k}
                  points={`50,38 ${50 + i * 13},75 ${50 + (i + 1) * 13},75`}
                  fill="#fff"
                  opacity=".09"
                />
              )
            })}
            <ellipse cx="50" cy="75" rx="70" ry="14" fill="#1f7a2e" opacity=".12" />
          </g>
          {/* dirt path into the distance */}
          <polygon points="48.6,40 51.4,40 64,75 36,75" fill="url(#fm-path)" />
          <path d="M48.6 40 L36 75 M51.4 40 L64 75" stroke="#a87a45" strokeWidth=".3" opacity=".6" />

          {/* chicken coop (spot 78-94 / y22.5-39) */}
          <ellipse cx="89" cy="43.5" rx="11" ry="1.6" fill="#14532d" opacity=".4" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <path d="M93.4 27 L98 29.4 L98 42 L93.4 43.4 Z" fill="#d7b46a" />
            <path d="M86.2 20.4 L91 22.6 L99 29.6 L93.4 27.4 Z" fill="#b05a12" />
            <rect x="79.4" y="27" width="14" height="16.4" fill="url(#fm-coop)" />
            {[81.5, 83.6, 85.7, 87.8, 89.9, 92].map((lx) => (
              <line key={lx} x1={lx} y1="27.4" x2={lx} y2="43.2" stroke="#d1a85e" strokeWidth=".18" opacity=".7" />
            ))}
            <path d="M78 27.6 L86.4 19.8 L94.8 27.6 Z" fill="url(#fm-coop-roof)" />
            <path d="M78 27.6 L86.4 19.8 L94.8 27.6" fill="none" stroke="#fff3d6" strokeWidth=".5" strokeLinejoin="round" />
            <rect x="83.8" y="33.6" width="5" height="9.8" rx="2.5" fill="#6f3b19" />
            <path d="M84 43.4 L88.6 43.4 L90.8 45.6 L81.8 45.6 Z" fill="#b98a55" />
            <rect x="81" y="29.6" width="3" height="3" fill="#fde68a" stroke="#fff" strokeWidth=".35" />
            <circle cx="86.4" cy="24.4" r="1.2" fill="#fde68a" stroke="#fff" strokeWidth=".3" />
          </g>

          {/* barn (spot 6-22 / y21-45) */}
          <ellipse cx="17" cy="45.4" rx="19" ry="1.9" fill="#14532d" opacity=".42" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <path d="M25 19 L33 22 L33 43 L25 45 Z" fill="url(#fm-barn-side)" />
            <path d="M14 8 L22 10.5 L34.5 21.5 L26.5 19 Z" fill="url(#fm-roof)" />
            <path d="M14 8 L22 10.5" stroke="#3b1515" strokeWidth=".4" />
            <path d="M3 45 V19 L14 8 L25 19 V45 Z" fill="url(#fm-barn-front)" />
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1={5 + i * 2} y1="19.6" x2={5 + i * 2} y2="44.6" stroke="#7a1010" strokeWidth=".18" opacity=".35" />
            ))}
            <path d="M2.4 19.6 L14 7.2 L25.6 19.6" fill="none" stroke="#fff" strokeWidth="1.1" strokeLinejoin="round" />
            <rect x="11.4" y="11.4" width="5.2" height="5.2" rx=".4" fill="#ffe9a8" stroke="#fff" strokeWidth=".6" />
            <path d="M14 11.4 V16.6 M11.4 14 H16.6" stroke="#fff" strokeWidth=".35" />
            <rect x="3" y="43.6" width="22" height="1.4" fill="#d9d4cc" />
            <rect x="7" y="24" width="14" height="21" fill="url(#fm-door)" stroke="#fff" strokeWidth=".8" />
            <path d="M14 24 V45 M7 24 L14 45 M7 45 L14 24 M14 24 L21 45 M14 45 L21 24" stroke="#fff" strokeWidth=".6" opacity=".9" />
          </g>

          {/* apple tree (spot 42-58 / y16.5-33) */}
          <ellipse cx="51" cy="46.6" rx="12" ry="2" fill="#14532d" opacity=".4" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <path d="M48.2 46 Q49.2 42 48.6 30 H51.8 Q51.4 42 52.8 46 Q50.5 45.4 48.2 46Z" fill="url(#fm-trunk)" />
            <path d="M50.2 36 L47 32 M50.6 34 L54 30.4" stroke="#6b3d1e" strokeWidth=".9" strokeLinecap="round" />
            {[
              [44, 25, 7],
              [57, 25, 7],
              [50, 19, 8.2],
              [50, 26.6, 9.2],
              [45, 30, 5.6],
              [55.4, 30.2, 5.6],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill="url(#fm-leaf)" />
            ))}
            <ellipse cx="46" cy="19" rx="3.2" ry="1.6" fill="#caff9f" opacity=".5" transform="rotate(-20 46 19)" />
            {[
              [44.6, 22.6],
              [55.4, 21.6],
              [50, 28.4],
              [47, 29.6],
              [54.6, 27.2],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="1.35" fill="#e53935" />
                <circle cx={cx - 0.4} cy={cy - 0.4} r=".4" fill="#ff9e9a" />
              </g>
            ))}
          </g>

          {/* tractor (spot 62-76 / y39-54) */}
          <ellipse cx="69.5" cy="53.8" rx="10" ry="1.5" fill="#14532d" opacity=".42" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <rect x="74.4" y="38.6" width="1.3" height="5.4" rx=".5" fill="#555d6a" />
            <path d="M66 44.4 H76.2 Q77.8 44.4 77.8 46 V49.6 H66 Z" fill="url(#fm-tractor)" />
            <path d="M68 44.4 H76 M68 46 H77.6" stroke="#fff" strokeWidth=".25" opacity=".5" />
            <rect x="62.4" y="40.4" width="7" height="9.2" rx="1" fill="url(#fm-tractor)" />
            <rect x="63.4" y="41.4" width="5" height="4.6" rx=".6" fill="#bfe6ff" stroke="#1f3f8a" strokeWidth=".3" />
            <path d="M63.6 41.8 L65 41.6" stroke="#fff" strokeWidth=".5" opacity=".8" />
            <rect x="61.8" y="39.2" width="8.2" height="1.6" rx=".7" fill="#1f3f8a" />
            <circle cx="66.2" cy="48.4" r="5.6" fill="#1f242d" />
            <circle cx="66.2" cy="48.4" r="5.6" fill="none" stroke="#3a414d" strokeWidth=".8" strokeDasharray=".9 .9" />
            <circle cx="66.2" cy="48.4" r="3" fill="#ffd23f" />
            <circle cx="66.2" cy="48.4" r="1.1" fill="#9a7a0a" />
            <circle cx="75" cy="50.6" r="3.2" fill="#1f242d" />
            <circle cx="75" cy="50.6" r="1.7" fill="#ffd23f" />
          </g>
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx="75"
              cy="38.4"
              r="1"
              fill="#fff"
              initial={{ opacity: 0 }}
              animate={{ y: [0, -7], opacity: [0.7, 0], scale: [0.6, 2] }}
              transition={{ duration: 2.6, delay: i * 0.87, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}

          {/* fence + gate (spot 52-66 / y48-60) */}
          <ellipse cx="59" cy="60.4" rx="9" ry="1" fill="#14532d" opacity=".4" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            {[52.6, 65.4].map((px) => (
              <g key={px}>
                <rect x={px - 0.9} y="48.6" width="1.8" height="11.4" rx=".3" fill="url(#fm-wood)" />
                <path d={`M${px - 0.9} 48.6 L${px} 47.6 L${px + 0.9} 48.6Z`} fill="#c28a4e" />
              </g>
            ))}
            <rect x="53.6" y="51" width="11.8" height="1.4" rx=".3" fill="url(#fm-wood)" />
            <rect x="53.6" y="56" width="11.8" height="1.4" rx=".3" fill="url(#fm-wood)" />
            {[54.6, 57, 59.4, 61.8, 64.2].map((px) => (
              <g key={px}>
                <rect x={px - 0.55} y="49.6" width="1.1" height="9.6" fill="url(#fm-wood)" />
                <path d={`M${px - 0.55} 49.6 L${px} 48.7 L${px + 0.55} 49.6Z`} fill="#c28a4e" />
              </g>
            ))}
            <path d="M54 56.8 L64.8 51.6" stroke="#8a5a2b" strokeWidth=".7" />
          </g>

          {/* hay bales (spot 24-38 / y43.5-57) */}
          <ellipse cx="31" cy="57.2" rx="8.5" ry="1.4" fill="#14532d" opacity=".42" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <rect x="32.4" y="52.6" width="5.4" height="4.4" rx=".4" fill="#f0b43a" />
            <path d="M32.4 54 H37.8 M32.4 55.6 H37.8" stroke="#c98412" strokeWidth=".3" />
            <path d="M34.2 52.6 V57 M36 52.6 V57" stroke="#b9701a" strokeWidth=".35" />
            <circle cx="30.2" cy="50.4" r="6.4" fill="url(#fm-hay)" />
            {[1.6, 3, 4.4, 5.6].map((r) => (
              <circle key={r} cx="30.2" cy="50.4" r={r} fill="none" stroke="#c98412" strokeWidth=".3" opacity=".7" />
            ))}
            <circle cx="30.2" cy="50.4" r=".6" fill="#b9701a" />
          </g>

          {/* milk pail on stool (spot 14-24 / y49.5-60) */}
          <ellipse cx="19" cy="60.4" rx="5" ry=".9" fill="#14532d" opacity=".42" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <rect x="15.6" y="57.2" width="6.8" height="1.2" rx=".3" fill="url(#fm-wood)" />
            <rect x="16.2" y="58.2" width="1" height="2.2" fill="#a8703a" />
            <rect x="20.8" y="58.2" width="1" height="2.2" fill="#a8703a" />
            <path d="M15.4 51.4 L22.6 51.4 L21.4 57.2 L16.6 57.2 Z" fill="url(#fm-metal)" />
            <ellipse cx="19" cy="51.4" rx="3.6" ry=".95" fill="#fff" stroke="#9aa5b1" strokeWidth=".25" />
            <ellipse cx="19" cy="51.5" rx="3" ry=".6" fill="#fffdf5" />
            <path d="M15.6 51.4 Q19 46.2 22.4 51.4" fill="none" stroke="#8d98a6" strokeWidth=".5" />
            <path d="M16.4 53 L21.6 53 M16.8 55 L21.2 55" stroke="#8d98a6" strokeWidth=".25" opacity=".7" />
          </g>

          {/* watering can (spot 78-90 / y46.5-58.5) */}
          <ellipse cx="84.4" cy="58.6" rx="6.4" ry="1" fill="#14532d" opacity=".42" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <path d="M80.2 49 Q76.4 52.6 80.2 56.4" fill="none" stroke="#1f7cc4" strokeWidth=".9" strokeLinecap="round" />
            <path d="M87.4 54.4 L92.6 48.6" stroke="#2c8fd6" strokeWidth="1.1" strokeLinecap="round" />
            <ellipse cx="93.2" cy="48" rx="1.3" ry=".8" fill="#1f7cc4" transform="rotate(-48 93.2 48)" />
            <path d="M80.2 50.4 Q80.2 49.2 83.8 49.2 Q87.4 49.2 87.4 50.4 V56.4 Q87.4 58 83.8 58 Q80.2 58 80.2 56.4 Z" fill="url(#fm-can)" />
            <ellipse cx="83.8" cy="50.4" rx="3.6" ry="1" fill="#bfe8ff" />
            <path d="M81.2 52 V56.4" stroke="#fff" strokeWidth=".5" opacity=".6" />
          </g>

          {/* flower pot (spot 34-46 / y51-61.5) */}
          <ellipse cx="40" cy="61.7" rx="4.6" ry=".9" fill="#14532d" opacity=".42" filter="url(#fm-blur)" />
          <g filter="url(#fm-drop)">
            <path d="M40 57 V53 M38 57 Q36.6 54.6 37.2 52.8 M42 57 Q43.6 54.6 42.8 52.4" stroke="#2f9e44" strokeWidth=".55" strokeLinecap="round" fill="none" />
            <path d="M39.2 55.6 Q37.4 55 37.2 56.4 Q38.6 57 39.2 55.6Z M40.8 55 Q42.6 54.4 43 55.8 Q41.4 56.6 40.8 55Z" fill="#43b856" />
            {[
              [37.2, 52.4, '#ff6fa6'],
              [40, 52.2, '#ffd23f'],
              [42.8, 52, '#a78bfa'],
            ].map(([cx, cy, c], i) => (
              <g key={i}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse
                    key={a}
                    cx={cx as number}
                    cy={(cy as number) - 1.1}
                    rx=".7"
                    ry="1.1"
                    fill={c as string}
                    transform={`rotate(${a} ${cx} ${cy})`}
                  />
                ))}
                <circle cx={cx as number} cy={cy as number} r=".6" fill="#fff4b0" />
              </g>
            ))}
            <rect x="35.6" y="56.6" width="8.8" height="1.8" rx=".5" fill="#d86a35" />
            <path d="M36.4 58.4 H43.6 L42.4 61.6 H37.6 Z" fill="url(#fm-pot)" />
          </g>
        </Art>
      </StaticLayer>

      {/* FOREGROUND: grass blades, flowers, corner bushes (moves opposite) */}
      <PLayer depth={-1.4}>
        <Art>
          <defs>
            <radialGradient id="fm-bush" cx=".4" cy=".3" r=".9">
              <stop offset="0" stopColor="#7be060" />
              <stop offset="1" stopColor="#1f8a3a" />
            </radialGradient>
          </defs>
          <ellipse cx="3" cy="73" rx="11" ry="6" fill="url(#fm-bush)" />
          <ellipse cx="11" cy="75" rx="7" ry="4" fill="url(#fm-bush)" />
          <ellipse cx="98" cy="73" rx="11" ry="6" fill="url(#fm-bush)" />
          <ellipse cx="90" cy="75.5" rx="7" ry="4" fill="url(#fm-bush)" />
          {[
            [4, 69, '#ff6fa6'],
            [8, 71, '#ffd23f'],
            [96, 69.5, '#ffffff'],
            [92, 71.6, '#ff8a65'],
          ].map(([cx, cy, c], i) => (
            <circle key={i} cx={cx as number} cy={cy as number} r="1" fill={c as string} />
          ))}
          {Array.from({ length: 44 }).map((_, i) => {
            const x = i * 2.3 + (i % 3) * 0.4
            const h = 2.2 + (i % 4) * 0.9
            const lean = i % 2 ? 0.7 : -0.7
            return (
              <polygon
                key={i}
                points={`${x - 0.7},75 ${x + 0.7},75 ${x + lean},${75 - h}`}
                fill={i % 3 ? '#3aa63f' : '#58c24a'}
              />
            )
          })}
          {[
            [30, 71.8, '#ff6fa6'],
            [47, 72.6, '#ffd23f'],
            [64, 72, '#ffffff'],
            [76, 73, '#ff8a65'],
          ].map(([cx, cy, c], i) => (
            <g key={i}>
              <line x1={cx as number} y1="75" x2={cx as number} y2={cy as number} stroke="#2f9e44" strokeWidth=".4" />
              <circle cx={cx as number} cy={cy as number} r="1.1" fill={c as string} />
              <circle cx={cx as number} cy={cy as number} r=".4" fill="#fff4b0" />
            </g>
          ))}
          <motion.g
            animate={{ x: [0, 14, 4, 18, 0], y: [0, -3, -1, -4, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform="translate(36 66)">
              <ellipse cx="-.9" cy="0" rx=".9" ry="1.3" fill="#ff9ec7" />
              <ellipse cx=".9" cy="0" rx=".9" ry="1.3" fill="#ffb3d6" />
              <rect x="-.15" y="-.9" width=".3" height="1.8" rx=".15" fill="#4a2a1a" />
            </g>
          </motion.g>
        </Art>
      </PLayer>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* COZY BEDROOM                                                        */
/* ------------------------------------------------------------------ */

const BOOK_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316']

function Books({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) {
  const items: ReactNode[] = []
  let cx = x
  let i = seed
  while (cx < x + w - 0.8) {
    const bw = 0.9 + ((i * 7) % 5) * 0.28
    const bh = h * (0.62 + ((i * 5) % 4) * 0.12)
    if (cx + bw > x + w) break
    items.push(
      <g key={`${seed}-${i}`}>
        <rect x={cx} y={y + h - bh} width={bw} height={bh} rx=".15" fill={BOOK_COLORS[i % BOOK_COLORS.length]} />
        <rect x={cx + bw * 0.2} y={y + h - bh + 0.8} width={bw * 0.6} height=".25" fill="#fff" opacity=".6" />
      </g>,
    )
    cx += bw + 0.1
    i += 1
  }
  return <>{items}</>
}

function CozyBedroomBg() {
  const bulbs = Array.from({ length: 14 }).map((_, i) => {
    const t = i / 13
    return { x: t * 100, y: 3.2 + Math.sin(t * Math.PI * 3.5) * 1.4 + 1.2, c: ['#ff7a7a', '#ffd166', '#7ad7ff', '#b69cff', '#7affb0'][i % 5] }
  })
  const stars = Array.from({ length: 18 }).map((_, i) => ({
    x: 6 + ((i * 37) % 90),
    y: 5 + ((i * 23) % 26),
    s: 0.7 + (i % 3) * 0.35,
  }))

  return (
    <Stage shade="rgba(49, 27, 110, 0.38)">
      {/* FAR: wallpaper, wall trim, string lights */}
      <PLayer depth={0.7}>
        <Art>
          <defs>
            <linearGradient id="bd-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8f86e8" />
              <stop offset="1" stopColor="#c9b8fb" />
            </linearGradient>
          </defs>
          <rect width="100" height="75" fill="url(#bd-wall)" />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={i} x={i * 10} y="0" width="5" height="46" fill="#fff" opacity=".05" />
          ))}
          {stars.map((s, i) => (
            <path
              key={i}
              d={STAR_PATH}
              transform={`translate(${s.x} ${s.y}) scale(${s.s})`}
              fill="#fff7c2"
              opacity=".35"
            />
          ))}
          {/* chair rail + lower wall */}
          <rect y="34" width="100" height="12" fill="#a99af0" />
          <rect y="33.2" width="100" height="1.1" fill="#f5f0ff" />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={3 + i * 14.6} y="36" width="11" height="7.6" rx=".6" fill="none" stroke="#f5f0ff" strokeWidth=".3" opacity=".6" />
          ))}
          {/* string lights */}
          <path
            d={`M0 4.4 ${bulbs.map((b) => `L${b.x} ${b.y}`).join(' ')}`}
            fill="none"
            stroke="#2d2457"
            strokeWidth=".25"
          />
          {bulbs.map((b, i) => (
            <motion.g
              key={i}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 2.2, delay: i * 0.18, repeat: Infinity }}
            >
              <circle cx={b.x} cy={b.y + 0.9} r="1.5" fill={b.c} opacity=".3" />
              <circle cx={b.x} cy={b.y + 0.9} r=".8" fill={b.c} />
            </motion.g>
          ))}
        </Art>
      </PLayer>

      {/* MAIN: window, floor, furniture aligned to hiding spots */}
      <StaticLayer>
        <Art>
          <defs>
            <linearGradient id="bd-night" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#14123f" />
              <stop offset="1" stopColor="#3b3584" />
            </linearGradient>
            <radialGradient id="bd-moonglow">
              <stop offset="0" stopColor="#fff7c2" stopOpacity=".9" />
              <stop offset="1" stopColor="#fff7c2" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bd-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d49b62" />
              <stop offset="1" stopColor="#f0c690" />
            </linearGradient>
            <linearGradient id="bd-wood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c47a3a" />
              <stop offset="1" stopColor="#8a4f1f" />
            </linearGradient>
            <linearGradient id="bd-wardrobe" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#9b6bff" />
              <stop offset="1" stopColor="#6538d6" />
            </linearGradient>
            <linearGradient id="bd-blanket" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb3c6" />
              <stop offset="1" stopColor="#ff6f91" />
            </linearGradient>
            <linearGradient id="bd-curtain" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7c4dff" />
              <stop offset=".5" stopColor="#b79cff" />
              <stop offset="1" stopColor="#7c4dff" />
            </linearGradient>
            <radialGradient id="bd-glow" cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="#ffd98a" stopOpacity=".75" />
              <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bd-chest" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffb02e" />
              <stop offset="1" stopColor="#d9760b" />
            </linearGradient>
            <linearGradient id="bd-wicker" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f3d9a6" />
              <stop offset="1" stopColor="#c9a05c" />
            </linearGradient>
            <filter id="bd-blur" x="-30%" y="-100%" width="160%" height="300%">
              <feGaussianBlur stdDeviation=".9" />
            </filter>
            <filter id="bd-drop" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx=".5" dy=".8" stdDeviation=".6" floodColor="#2a1450" floodOpacity=".38" />
            </filter>
            <clipPath id="bd-floor-clip">
              <rect y="46" width="100" height="29" />
            </clipPath>
          </defs>

          {/* floor with perspective planks */}
          <rect y="46" width="100" height="29" fill="url(#bd-floor)" />
          <g clipPath="url(#bd-floor-clip)">
            {Array.from({ length: 21 }).map((_, k) => {
              const i = k - 10
              return (
                <line
                  key={k}
                  x1={50 + 5 * i}
                  y1="46"
                  x2={50 + 11 * i}
                  y2="75"
                  stroke="#a8693a"
                  strokeWidth=".18"
                  opacity=".4"
                />
              )
            })}
            {[52, 60, 70].map((y) => (
              <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#a8693a" strokeWidth=".15" opacity=".22" />
            ))}
            {/* moonlight window pane patch on the floor */}
            <polygon points="44,46 66,46 82,75 26,75" fill="#e8f0ff" opacity=".13" />
            <path d="M55 46 L54 75 M44 58 H70" stroke="#a8693a" strokeWidth=".4" opacity=".2" />
          </g>
          <rect y="44.4" width="100" height="2.2" fill="#fff" opacity=".92" />
          <rect y="46.4" width="100" height=".6" fill="#2a1450" opacity=".25" />

          {/* window (curtain spot 48-62 / y9-30) */}
          <g filter="url(#bd-drop)">
            <rect x="43" y="6.6" width="24" height="26.4" rx="1" fill="#fff" />
            <rect x="44.4" y="8" width="21.2" height="23.2" fill="url(#bd-night)" />
            <circle cx="56" cy="15" r="7" fill="url(#bd-moonglow)" />
            <circle cx="56" cy="15" r="3.6" fill="#fff7c2" />
            <circle cx="57.5" cy="14" r="3.2" fill="#2c2766" />
            {[
              [47, 11],
              [51, 17],
              [62, 11],
              [60, 21],
              [48, 24],
            ].map(([x, y], i) => (
              <motion.path
                key={i}
                d={STAR_PATH}
                transform={`translate(${x} ${y})`}
                fill="#fff"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.7, 1.1, 0.7] }}
                transition={{ duration: 2.4, delay: i * 0.5, repeat: Infinity }}
              />
            ))}
            <path d="M44.4 31.2 V26.6 Q49 23.4 54 26.4 T65.6 25.6 V31.2 Z" fill="#1d1a55" />
            <path d="M55 8 V31.2 M44.4 19.6 H65.6" stroke="#fff" strokeWidth=".9" />
            <rect x="41.6" y="32.6" width="26.8" height="1.8" rx=".5" fill="#fff" />
            {/* curtains */}
            <rect x="41" y="5.6" width="28" height="1.2" rx=".6" fill="#b5651d" />
            <circle cx="41" cy="6.2" r="1" fill="#f4b942" />
            <circle cx="69" cy="6.2" r="1" fill="#f4b942" />
            <path d="M43.6 6.8 H51.4 Q49.6 19 51.4 32.6 H43.6 Z" fill="url(#bd-curtain)" />
            <path d="M66.4 6.8 H58.6 Q60.4 19 58.6 32.6 H66.4 Z" fill="url(#bd-curtain)" />
            <path d="M46 8 Q47 20 46 32 M48.6 8 Q49.4 20 48.6 32 M64 8 Q63 20 64 32 M61.4 8 Q60.6 20 61.4 32" stroke="#5b2fd1" strokeWidth=".25" opacity=".45" fill="none" />
            <rect x="49.6" y="20" width="2.2" height="1.1" rx=".5" fill="#f4b942" />
            <rect x="58.2" y="20" width="2.2" height="1.1" rx=".5" fill="#f4b942" />
          </g>

          {/* bookshelf (spot 4-18 / y13.5-34.5) */}
          <ellipse cx="11" cy="46" rx="9" ry="1" fill="#2a1450" opacity=".35" filter="url(#bd-blur)" />
          <g filter="url(#bd-drop)">
            <rect x="3" y="11" width="16" height="34" rx=".8" fill="url(#bd-wood)" />
            <rect x="4.2" y="12.2" width="13.6" height="31.6" fill="#4a2a14" />
            {[19.6, 27.6, 35.6].map((y) => (
              <rect key={y} x="3.6" y={y} width="14.8" height=".9" fill="#d89455" />
            ))}
            <Books x={4.4} y={12.2} w={13.2} h={7.3} seed={1} />
            <Books x={4.4} y={20.5} w={13.2} h={7} seed={4} />
            <Books x={4.4} y={28.5} w={13.2} h={7} seed={9} />
            <Books x={4.4} y={36.5} w={13.2} h={7.2} seed={13} />
          </g>

          {/* wardrobe (spot 78-94 / y16.5-42) */}
          <ellipse cx="86" cy="46" rx="10.5" ry="1.2" fill="#2a1450" opacity=".38" filter="url(#bd-blur)" />
          <g filter="url(#bd-drop)">
            <rect x="76" y="13" width="20" height="2.6" rx="1" fill="#b69cff" />
            <rect x="77" y="15.4" width="18" height="30" rx=".6" fill="url(#bd-wardrobe)" />
            <rect x="78.4" y="17.2" width="7.4" height="24.6" rx=".6" fill="none" stroke="#d6c7ff" strokeWidth=".35" opacity=".7" />
            <rect x="86.2" y="17.2" width="7.4" height="24.6" rx=".6" fill="none" stroke="#d6c7ff" strokeWidth=".35" opacity=".7" />
            <path d="M86 15.4 V45.4" stroke="#3d1a9c" strokeWidth=".5" />
            <circle cx="84.6" cy="31.6" r="1" fill="#ffd166" />
            <circle cx="87.4" cy="31.6" r="1" fill="#ffd166" />
            <path d="M82 25 l.6 1.4 1.5 .1 -1.2 1 .4 1.5 -1.3 -.8 -1.3 .8 .4 -1.5 -1.2 -1 1.5 -.1z" fill="#ffe28a" />
            <path d="M90 23 a2.6 2.6 0 1 0 1.6 4.6 a2 2 0 1 1 -1.6 -4.6z" fill="#ffe28a" />
            <rect x="78" y="45.4" width="2" height="1.4" fill="#4b2a9c" />
            <rect x="92" y="45.4" width="2" height="1.4" fill="#4b2a9c" />
          </g>

          {/* nightstand + lamp (spot 8-20 / y39-52.5) */}
          <ellipse cx="14" cy="53.6" rx="7" ry="1.1" fill="#2a1450" opacity=".4" filter="url(#bd-blur)" />
          <g filter="url(#bd-drop)">
            <rect x="9" y="42" width="10" height="11" rx=".5" fill="url(#bd-wood)" />
            <rect x="8.2" y="41" width="11.6" height="1.5" rx=".5" fill="#e0a368" />
            <rect x="10" y="43.6" width="8" height="3.4" rx=".4" fill="none" stroke="#f0c690" strokeWidth=".3" />
            <rect x="10" y="47.8" width="8" height="4.4" rx=".4" fill="none" stroke="#f0c690" strokeWidth=".3" />
            <circle cx="14" cy="45.3" r=".6" fill="#ffd166" />
            <circle cx="14" cy="50" r=".6" fill="#ffd166" />
            <rect x="9.4" y="53" width="1" height="1.5" fill="#8a4f1f" />
            <rect x="17.6" y="53" width="1" height="1.5" fill="#8a4f1f" />
            <ellipse cx="14" cy="40.7" rx="2.2" ry=".6" fill="#7c4dff" />
            <rect x="13.6" y="35" width=".8" height="5.6" fill="#7c4dff" />
            <path d="M10.6 35.4 H17.4 L16 29.8 H12 Z" fill="#ffe9a8" stroke="#ffc65c" strokeWidth=".3" />
          </g>
          <motion.ellipse
            cx="14"
            cy="35"
            rx="17"
            ry="13"
            fill="url(#bd-glow)"
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 3.4, repeat: Infinity }}
          />

          {/* bed (pillow 18-34 / blanket 38-60 / under-bed 22-42) */}
          <ellipse cx="40" cy="56.6" rx="24" ry="2.4" fill="#2a1450" opacity=".5" filter="url(#bd-blur)" />
          <g filter="url(#bd-drop)">
            <rect x="17.6" y="51" width="2" height="5.6" rx=".4" fill="#8a4f1f" />
            <rect x="58.6" y="51" width="2" height="5.6" rx=".4" fill="#8a4f1f" />
            <rect x="16.4" y="48.4" width="46.4" height="3.2" rx=".7" fill="url(#bd-wood)" />
            <path d="M16 52 V30 Q16 26.4 18.5 26.4 Q21 26.4 21 30 V52 Z" fill="url(#bd-wood)" />
            <path d="M17.4 30 V50" stroke="#e0a368" strokeWidth=".3" opacity=".6" />
            <path d="M59 52 V39 Q59 36.4 61 36.4 Q63 36.4 63 39 V52 Z" fill="url(#bd-wood)" />
            <rect x="20" y="42" width="40" height="7" rx="1.6" fill="#fff6ea" />
            {/* pillow */}
            <ellipse cx="26.6" cy="39.8" rx="7.4" ry="4.4" fill="#fff" transform="rotate(-5 26.6 39.8)" />
            <ellipse cx="25.2" cy="38.4" rx="4.4" ry="1.7" fill="#e8f0ff" opacity=".8" transform="rotate(-5 26.6 39.8)" />
            <path d="M20.6 40.4 Q26.6 43.6 32.6 40.2" fill="none" stroke="#d9d0f0" strokeWidth=".3" />
            {/* blanket */}
            <path d="M31 40.6 Q40 38 49 39.4 Q56 38.4 60.6 40.4 V50.4 Q57.6 52.2 54.6 50.4 Q51.6 52.4 48.2 50.4 Q44.8 52.4 41.4 50.4 Q38 52.4 34.8 50.4 Q32.2 52 31 50.6 Z" fill="url(#bd-blanket)" />
            <path d="M31 40.6 Q40 38 49 39.4 Q56 38.4 60.6 40.4 V44 Q50 42 31 44.4 Z" fill="#ffe0e8" opacity=".85" />
            {[
              [36, 46.4],
              [42, 47.6],
              [48, 46.2],
              [54, 47.8],
              [39, 49],
              [51, 49.2],
            ].map(([x, y], i) => (
              <path key={i} d={STAR_PATH} transform={`translate(${x} ${y}) scale(.9)`} fill="#fff" opacity=".85" />
            ))}
          </g>

          {/* toy chest (spot 68-86 / y43.5-58.5) */}
          <ellipse cx="77" cy="58.8" rx="10.5" ry="1.3" fill="#2a1450" opacity=".42" filter="url(#bd-blur)" />
          <g filter="url(#bd-drop)">
            <rect x="68" y="49" width="18" height="9.4" rx=".8" fill="url(#bd-chest)" />
            <path d="M68 49.4 Q68 44.6 77 44.6 Q86 44.6 86 49.4 Z" fill="#ffc861" />
            <path d="M68 49.4 H86" stroke="#9a4d05" strokeWidth=".6" />
            <rect x="70.4" y="44.8" width="1.6" height="13.6" fill="#c46a0a" opacity=".6" />
            <rect x="82" y="44.8" width="1.6" height="13.6" fill="#c46a0a" opacity=".6" />
            <rect x="75.8" y="48" width="2.4" height="3" rx=".5" fill="#ffd166" stroke="#9a4d05" strokeWidth=".3" />
            <path d="M77 54 l.8 1.8 2 .2 -1.5 1.2 .5 1.9 -1.8 -1 -1.8 1 .5 -1.9 -1.5 -1.2 2 -.2z" fill="#fff4c2" opacity=".9" />
          </g>

          {/* laundry basket (spot 58-70 / y46.5-58.5) */}
          <ellipse cx="64" cy="58.8" rx="7" ry="1" fill="#2a1450" opacity=".42" filter="url(#bd-blur)" />
          <g filter="url(#bd-drop)">
            <path d="M58.6 51.4 L69.4 51.4 L68.2 58.4 L59.8 58.4 Z" fill="url(#bd-wicker)" />
            {[53.2, 55, 56.8].map((y) => (
              <path key={y} d={`M59 ${y} H69`} stroke="#a67c3a" strokeWidth=".3" opacity=".7" />
            ))}
            {[61, 63.4, 65.8, 67.8].map((x) => (
              <path key={x} d={`M${x} 51.6 V58.2`} stroke="#a67c3a" strokeWidth=".25" opacity=".6" />
            ))}
            <path d="M59.6 51.8 Q60.6 47 64 48 Q66 46.4 68.4 51.2 Z" fill="#7ad7ff" />
            <path d="M62.2 51.4 Q64 46.8 66 51.2 Z" fill="#ffd166" />
            <ellipse cx="64" cy="51.4" rx="5.6" ry=".9" fill="none" stroke="#a67c3a" strokeWidth=".5" />
          </g>

          {/* rug (spot 28-44 / y54-63) */}
          <ellipse cx="37" cy="60.4" rx="19" ry="6.4" fill="#d6336c" />
          <ellipse cx="37" cy="60.2" rx="16" ry="5.2" fill="#ffd6e7" />
          <ellipse cx="37" cy="60" rx="12.6" ry="4" fill="#ff8fb7" />
          <ellipse cx="37" cy="59.8" rx="8.4" ry="2.6" fill="#fff0f6" />
          <ellipse cx="37" cy="59.6" rx="4" ry="1.3" fill="#ff5c93" />
        </Art>
      </StaticLayer>

      {/* FOREGROUND: toy blocks, ball, plush star */}
      <PLayer depth={-1.4}>
        <Art>
          <defs>
            <radialGradient id="bd-ball" cx=".35" cy=".3" r=".8">
              <stop offset="0" stopColor="#ff9e9e" />
              <stop offset="1" stopColor="#d63030" />
            </radialGradient>
          </defs>
          <ellipse cx="11" cy="73" rx="10" ry="1.6" fill="#2a1450" opacity=".35" />
          {/* block 1 */}
          <polygon points="5,67.2 7,65.4 13,65.4 11,67.2" fill="#ff9a9a" />
          <polygon points="11,67.2 13,65.4 13,71.2 11,73" fill="#c43c3c" />
          <rect x="5" y="67.2" width="6" height="5.8" fill="#f25c5c" />
          <text x="8" y="71.6" fontSize="4.2" fontWeight="900" textAnchor="middle" fill="#fff" fontFamily="'Comic Sans MS', system-ui, sans-serif">A</text>
          {/* block 2 */}
          <polygon points="11.8,68.6 13.6,67 18.8,67 17,68.6" fill="#8ec5ff" />
          <polygon points="17,68.6 18.8,67 18.8,72.4 17,74" fill="#2f6fc4" />
          <rect x="11.8" y="68.6" width="5.2" height="5.4" fill="#4a90e2" />
          <text x="14.4" y="72.6" fontSize="3.8" fontWeight="900" textAnchor="middle" fill="#fff" fontFamily="'Comic Sans MS', system-ui, sans-serif">B</text>
          {/* block 3 on top */}
          <polygon points="6,61.8 7.8,60.2 12.8,60.2 11,61.8" fill="#fff0a0" />
          <polygon points="11,61.8 12.8,60.2 12.8,65 11,66.6" fill="#d9a21a" />
          <rect x="6" y="61.8" width="5" height="4.6" fill="#ffd23f" transform="translate(.4 -.2) rotate(-4 8.5 64)" />
          <text x="8.6" y="65.2" fontSize="3.4" fontWeight="900" textAnchor="middle" fill="#fff" fontFamily="'Comic Sans MS', system-ui, sans-serif">C</text>

          <ellipse cx="90" cy="72.6" rx="5.6" ry="1.2" fill="#2a1450" opacity=".35" />
          <circle cx="90" cy="68.4" r="4.6" fill="url(#bd-ball)" />
          <ellipse cx="90" cy="68.4" rx="4.6" ry="1.3" fill="#fff" opacity=".85" transform="rotate(-28 90 68.4)" />
          <ellipse cx="88.4" cy="66.4" rx="1.3" ry=".8" fill="#fff" opacity=".6" transform="rotate(-30 88.4 66.4)" />

          <path d="M78 70.4 l1.2 2.6 2.8 .3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3z" fill="#ffd23f" stroke="#e0a800" strokeWidth=".3" transform="translate(0 -3.4) scale(1)" />

          {Array.from({ length: 9 }).map((_, i) => (
            <motion.circle
              key={i}
              cx={46 + (i * 7) % 24}
              cy={50 + ((i * 11) % 20)}
              r=".35"
              fill="#fff7d0"
              animate={{ y: [0, -3, 0], opacity: [0.1, 0.8, 0.1] }}
              transition={{ duration: 3 + (i % 4), delay: i * 0.4, repeat: Infinity }}
            />
          ))}
        </Art>
      </PLayer>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* OCEAN REEF                                                          */
/* ------------------------------------------------------------------ */

function Fish({
  x,
  y,
  s = 1,
  color,
  flip,
  dur,
  delay = 0,
  range = 14,
}: {
  x: number
  y: number
  s?: number
  color: string
  flip?: boolean
  dur: number
  delay?: number
  range?: number
}) {
  return (
    <motion.g
      animate={{ x: flip ? [range, -range, range] : [-range, range, -range], y: [0, -1.2, 0.6, 0] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
        <path d="M-3 0 L-5.4 -1.8 L-5.4 1.8 Z" fill={color} />
        <ellipse cx="0" cy="0" rx="3.2" ry="1.9" fill={color} />
        <ellipse cx="-.4" cy=".7" rx="2.2" ry=".8" fill="#fff" opacity=".35" />
        <circle cx="1.8" cy="-.4" r=".5" fill="#fff" />
        <circle cx="1.9" cy="-.4" r=".25" fill="#111" />
      </g>
    </motion.g>
  )
}

function Kelp({ x, h, delay, color }: { x: number; h: number; delay: number; color: string }) {
  return (
    <motion.path
      d={`M${x} 0 Q${x - 2} ${-h * 0.3} ${x} ${-h * 0.55} Q${x + 2} ${-h * 0.8} ${x - 0.5} ${-h} Q${x + 2.6} ${-h * 0.8} ${x + 1.6} ${-h * 0.5} Q${x + 3.4} ${-h * 0.25} ${x + 2} 0 Z`}
      fill={color}
      style={{ originX: 0.5, originY: 1 }}
      animate={{ rotate: [-3, 3, -3] }}
      transition={{ duration: 4.2, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

function OceanReefBg() {
  return (
    <Stage shade="rgba(4, 47, 90, 0.5)">
      {/* FAR: water column, caustic rays, distant reef + fish + jellyfish */}
      <PLayer depth={1.2}>
        <Art>
          <defs>
            <linearGradient id="oc-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a6efff" />
              <stop offset=".3" stopColor="#38c0ee" />
              <stop offset=".65" stopColor="#0f7cc4" />
              <stop offset="1" stopColor="#09406f" />
            </linearGradient>
            <linearGradient id="oc-ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f0fcff" stopOpacity=".65" />
              <stop offset="1" stopColor="#7fdcff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="oc-far-reef" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2f86b8" />
              <stop offset="1" stopColor="#14609a" />
            </linearGradient>
          </defs>
          <rect width="100" height="75" fill="url(#oc-water)" />
          {[
            'M8 0 L22 0 L34 62 L18 62 Z',
            'M34 0 L44 0 L58 66 L44 66 Z',
            'M60 0 L68 0 L84 60 L72 60 Z',
            'M82 0 L92 0 L100 44 L92 44 Z',
          ].map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fill="url(#oc-ray)"
              animate={{ opacity: [0.35, 0.75, 0.35] }}
              transition={{ duration: 5 + i, delay: i * 0.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          <path d="M-2 3 Q10 0 20 3 T40 3 T60 3 T80 3 T102 3 V0 H-2Z" fill="#e6fbff" opacity=".7" />
          <path d="M-5 54 Q8 40 22 50 T46 46 T70 44 T105 50 V75 H-5Z" fill="url(#oc-far-reef)" opacity=".8" />
          {[
            [8, 44, 6],
            [30, 46, 4],
            [48, 44, 5],
            [94, 46, 6],
          ].map(([x, y, h], i) => (
            <g key={i} opacity=".55">
              <rect x={x - 0.6} y={y} width="1.2" height={h} rx=".6" fill="#2a7fb0" />
              <rect x={x - 2.4} y={y + 1.4} width="1" height={h * 0.5} rx=".5" fill="#2a7fb0" />
              <rect x={x + 1.4} y={y + 0.6} width="1" height={h * 0.6} rx=".5" fill="#2a7fb0" />
            </g>
          ))}
          <Fish x={30} y={22} s={0.9} color="#ffb347" dur={13} range={18} />
          <Fish x={36} y={25} s={0.7} color="#ffb347" dur={13} delay={0.3} range={18} />
          <Fish x={70} y={14} s={1} color="#ff7aa8" flip dur={17} range={16} />
          <Fish x={14} y={30} s={0.8} color="#ffe14d" flip dur={15} delay={2} range={12} />
          <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
            <path d="M19 12 Q19 6 24 6 Q29 6 29 12 Z" fill="#ff9be0" opacity=".85" />
            <path d="M20 12 Q21 9 24 9 Q27 9 28 12" fill="none" stroke="#fff" strokeWidth=".3" opacity=".6" />
            {[20.4, 22.4, 24.4, 26.4, 28].map((x, i) => (
              <motion.path
                key={x}
                d={`M${x} 12 q-1 2 0 4 t0 4`}
                fill="none"
                stroke="#ffb8ea"
                strokeWidth=".45"
                strokeLinecap="round"
                animate={{ d: [`M${x} 12 q-1 2 0 4 t0 4`, `M${x} 12 q1 2 0 4 t0 4`, `M${x} 12 q-1 2 0 4 t0 4`] }}
                transition={{ duration: 2.4, delay: i * 0.2, repeat: Infinity }}
              />
            ))}
          </motion.g>
        </Art>
      </PLayer>

      {/* MID: bubbles + swaying distant kelp */}
      <PLayer depth={0.6}>
        <Art>
          <g transform="translate(0 62)" opacity=".5">
            <Kelp x={3} h={20} delay={0} color="#1f9a8a" />
            <Kelp x={7} h={14} delay={0.6} color="#2bb39a" />
            <Kelp x={42} h={12} delay={1.2} color="#1f9a8a" />
            <Kelp x={94} h={18} delay={0.3} color="#2bb39a" />
            <Kelp x={97.5} h={13} delay={1} color="#1f9a8a" />
          </g>
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.circle
              key={i}
              cx={6 + ((i * 29) % 90)}
              cy="60"
              r={0.5 + (i % 3) * 0.4}
              fill="#e6fbff"
              fillOpacity=".25"
              stroke="#fff"
              strokeWidth=".15"
              animate={{ cy: [62, 6], x: [0, (i % 2 ? 2 : -2), 0], opacity: [0, 0.9, 0] }}
              transition={{ duration: 7 + (i % 5), delay: i * 0.9, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        </Art>
      </PLayer>

      {/* MAIN: seabed + props aligned to hiding spots */}
      <StaticLayer>
        <Art>
          <defs>
            <linearGradient id="oc-sand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6dc8e" />
              <stop offset="1" stopColor="#d9a850" />
            </linearGradient>
            <linearGradient id="oc-rock" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8c8fb8" />
              <stop offset="1" stopColor="#4b4e7a" />
            </linearGradient>
            <linearGradient id="oc-rock2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7d93a8" />
              <stop offset="1" stopColor="#3f566d" />
            </linearGradient>
            <radialGradient id="oc-cave" cx=".5" cy=".6" r=".6">
              <stop offset="0" stopColor="#031d3a" />
              <stop offset="1" stopColor="#0a4a6e" />
            </radialGradient>
            <linearGradient id="oc-shell" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffb08a" />
              <stop offset="1" stopColor="#ff7aa8" />
            </linearGradient>
            <linearGradient id="oc-wreck" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6e4a2a" />
              <stop offset="1" stopColor="#3b2614" />
            </linearGradient>
            <linearGradient id="oc-chest" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c97a2a" />
              <stop offset="1" stopColor="#7a4210" />
            </linearGradient>
            <radialGradient id="oc-gold">
              <stop offset="0" stopColor="#fff3a8" stopOpacity=".95" />
              <stop offset="1" stopColor="#ffd23f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="oc-anemone" cx=".5" cy=".3" r=".8">
              <stop offset="0" stopColor="#ff9ed1" />
              <stop offset="1" stopColor="#c2368d" />
            </radialGradient>
            <filter id="oc-blur" x="-30%" y="-100%" width="160%" height="300%">
              <feGaussianBlur stdDeviation=".9" />
            </filter>
            <filter id="oc-drop" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx=".4" dy=".8" stdDeviation=".6" floodColor="#032b4a" floodOpacity=".5" />
            </filter>
          </defs>

          {/* seabed with perspective ripples */}
          <path d="M0 55 Q20 52 40 55 T80 54 T100 55 V75 H0Z" fill="url(#oc-sand)" />
          {[58, 63, 69].map((y, i) => (
            <path
              key={y}
              d={`M-2 ${y} Q16 ${y - 1.6} 32 ${y} T64 ${y} T102 ${y}`}
              fill="none"
              stroke="#b98532"
              strokeWidth={0.2 + i * 0.1}
              opacity=".35"
            />
          ))}
          <ellipse cx="50" cy="75" rx="70" ry="12" fill="#8a5a14" opacity=".14" />

          {/* sunken wreck + wheel (spot 46-60 / y16.5-30) */}
          <ellipse cx="53.5" cy="50" rx="15" ry="1.8" fill="#032b4a" opacity=".45" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <path d="M39.6 50 L40.4 25 Q53 11.6 67 22 L68 50 Z" fill="url(#oc-wreck)" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M${41 + i * 4.6} 50 L${41.4 + i * 4.6} ${22 + (i % 2)}`} stroke="#2a1a0c" strokeWidth=".25" opacity=".6" />
            ))}
            <circle cx="60.6" cy="34" r="2.6" fill="#0a3a5c" stroke="#d9a441" strokeWidth=".7" />
            <circle cx="60.6" cy="34" r="1.6" fill="#7fdcff" opacity=".4" />
            <path d="M40 31 Q47 34 55 31" stroke="#2f7d5a" strokeWidth="1" opacity=".6" fill="none" />
            <path d="M41 40 Q46 42 52 40" stroke="#3a9a6a" strokeWidth=".8" opacity=".5" fill="none" />
            <rect x="52.4" y="27" width="1.4" height="9" fill="#5a3a1c" />
            <circle cx="53" cy="23" r="6.6" fill="none" stroke="#8a5a22" strokeWidth="1.5" />
            <circle cx="53" cy="23" r="4.6" fill="none" stroke="#b3802f" strokeWidth=".5" />
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * Math.PI) / 4
              return (
                <g key={i}>
                  <line x1={53} y1={23} x2={53 + Math.cos(a) * 8.4} y2={23 + Math.sin(a) * 8.4} stroke="#8a5a22" strokeWidth="1" strokeLinecap="round" />
                  <circle cx={53 + Math.cos(a) * 8.6} cy={23 + Math.sin(a) * 8.6} r=".8" fill="#b3802f" />
                </g>
              )
            })}
            <circle cx="53" cy="23" r="1.8" fill="#6b4416" />
            <circle cx="53" cy="23" r=".7" fill="#ffd23f" />
          </g>

          {/* rock spire + bubble vent (spot 62-74 / y25.5-37.5) */}
          <ellipse cx="68.4" cy="49" rx="7" ry="1.2" fill="#032b4a" opacity=".4" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <path d="M63 49 Q63.4 38 65 32 Q67 26 69 28 Q72 31 72.6 38 Q73.6 44 74 49 Z" fill="url(#oc-rock2)" />
            <path d="M65.4 32 Q67 30 68.4 32" fill="none" stroke="#bcd0e0" strokeWidth=".4" opacity=".7" />
            <circle cx="66" cy="40" r="1" fill="#e8f2fa" opacity=".5" />
            <circle cx="70" cy="43" r=".7" fill="#e8f2fa" opacity=".5" />
            <ellipse cx="69" cy="28.6" rx="1.2" ry=".5" fill="#1b2a38" />
          </g>
          {[0, 1, 2, 3].map((i) => (
            <motion.circle
              key={i}
              cx={68.6 + (i % 2 ? 0.8 : -0.8)}
              cy="28"
              r={0.5 + (i % 3) * 0.3}
              fill="#e6fbff"
              fillOpacity=".3"
              stroke="#fff"
              strokeWidth=".15"
              animate={{ cy: [28, 8], opacity: [0.9, 0] }}
              transition={{ duration: 3.4, delay: i * 0.85, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}

          {/* rock arch (spot 78-94 / y21-39) */}
          <ellipse cx="87" cy="48" rx="11" ry="1.4" fill="#032b4a" opacity=".42" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <path d="M76 48.6 Q75 36 78 28 Q81 22 86 21 Q93 21 95.6 28 Q98 36 97 48.6 L91.4 48.6 Q92 38 90.6 33 Q89 29.6 86.6 29.6 Q83.6 29.6 82.4 33 Q81 38 81.6 48.6 Z" fill="url(#oc-rock)" />
            <path d="M78.4 27 Q82 22.6 86 22.4" fill="none" stroke="#c7c9ee" strokeWidth=".5" opacity=".6" />
            <path d="M82.2 35 Q81.4 41 81.8 47 M91 36 Q91.8 41 91.4 47" stroke="#2f7d5a" strokeWidth=".9" opacity=".5" fill="none" />
            {[
              [79.4, 33],
              [94, 31],
              [95.2, 40],
              [77.8, 41],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r=".7" fill="#d9dcff" opacity=".55" />
            ))}
            <path d="M84 21.8 q-1 -3 .4 -4.4 M87 21.4 q1.2 -3 -.2 -4.8" stroke="#ff7aa8" strokeWidth=".9" strokeLinecap="round" fill="none" />
          </g>

          {/* coral cave (spot 10-28 / y36-54) */}
          <ellipse cx="19" cy="58.4" rx="12" ry="1.8" fill="#032b4a" opacity=".42" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <path d="M7 58.4 Q6 44 11 38.6 Q16 33.6 22 35 Q28 36.6 30 44 Q31.6 52 31 58.4 Z" fill="url(#oc-rock)" />
            <ellipse cx="19" cy="49" rx="7.6" ry="8" fill="url(#oc-cave)" />
            <path d="M12 58 Q19 52 26 58" fill="#d9a850" opacity=".6" />
            <circle cx="17" cy="48" r=".6" fill="#7fdcff" opacity=".7" />
            <circle cx="21" cy="50" r=".5" fill="#7fdcff" opacity=".6" />
            {/* coral crown */}
            <g stroke="#ff6f91" strokeWidth="1.2" strokeLinecap="round" fill="none">
              <path d="M13 38 L12 33 M12 35.4 L9.6 33.6 M13 37 L15 32.4" />
              <path d="M20 35.4 L20 30 M20 32.6 L17.6 30.6 M20 32 L22.6 29.6" stroke="#ffa94d" />
              <path d="M26 38 L27.6 33.4 M27 35 L29.8 34 M26.4 37 L24.6 33.8" stroke="#c77dff" />
            </g>
            {[
              [12, 33],
              [9.6, 33.6],
              [15, 32.4],
              [20, 30],
              [17.6, 30.6],
              [22.6, 29.6],
              [27.6, 33.4],
              [29.8, 34],
              [24.6, 33.8],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r=".9" fill={['#ff9bb4', '#ffd09b', '#e3b9ff'][Math.floor(i / 3)]} />
            ))}
          </g>

          {/* giant shell (spot 34-50 / y43.5-57) */}
          <ellipse cx="42" cy="57.4" rx="9.6" ry="1.3" fill="#032b4a" opacity=".42" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <path d="M33.4 55 Q31.8 44 42 43.4 Q52.2 44 50.6 55 Q42 59.6 33.4 55Z" fill="url(#oc-shell)" />
            {[-6.4, -4.2, -2.1, 0, 2.1, 4.2, 6.4].map((dx, i) => (
              <path key={i} d={`M42 56.4 Q${42 + dx * 1.1} 50 ${42 + dx * 1.2} 44.2`} stroke="#d9527f" strokeWidth=".45" opacity=".7" fill="none" />
            ))}
            <path d="M34.4 53.6 Q42 57.8 49.6 53.6" fill="none" stroke="#fff3e6" strokeWidth=".6" opacity=".8" />
            <ellipse cx="42" cy="55.2" rx="3.6" ry="1.3" fill="#fff3e6" />
            <circle cx="42" cy="54.8" r="1.4" fill="#fff" />
            <circle cx="41.5" cy="54.3" r=".5" fill="#fff" opacity=".9" />
          </g>

          {/* seaweed (spot 54-66 / y31.5-52.5) */}
          <g transform="translate(0 55)" filter="url(#oc-drop)">
            <Kelp x={55.4} h={22} delay={0} color="#1fa05a" />
            <Kelp x={59.4} h={25} delay={0.8} color="#2bc06b" />
            <Kelp x={63.6} h={20} delay={1.5} color="#1fa05a" />
          </g>

          {/* treasure chest (spot 70-88 / y42-57) */}
          <ellipse cx="79" cy="58.2" rx="11.5" ry="1.4" fill="#032b4a" opacity=".45" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <ellipse cx="80" cy="57.6" rx="12" ry="2.2" fill="#e8bf6a" />
            <circle cx="79" cy="47" r="9" fill="url(#oc-gold)" />
            <rect x="70.4" y="48.6" width="17.6" height="9.2" rx=".8" fill="url(#oc-chest)" />
            <path d="M70.4 50.4 L72 44.4 Q79.2 41.2 86.4 44.4 L88 50.4 Z" fill="#e0953a" />
            <path d="M71 49.6 H88" stroke="#ffd23f" strokeWidth=".7" />
            <rect x="73.4" y="44.2" width="1.5" height="13.4" fill="#ffd23f" opacity=".85" />
            <rect x="83.6" y="44.2" width="1.5" height="13.4" fill="#ffd23f" opacity=".85" />
            <rect x="77.8" y="50" width="2.8" height="3.4" rx=".6" fill="#ffd23f" stroke="#9a6a08" strokeWidth=".3" />
            <circle cx="79.2" cy="51.6" r=".4" fill="#6b4416" />
            {[
              [73, 57],
              [76, 58],
              [84, 58],
              [87.4, 57.2],
              [80.6, 58.6],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1" fill="#ffd23f" stroke="#c98a08" strokeWidth=".25" />
            ))}
            <path d="M78 41.6 l.6 1.4 1.6 .1 -1.2 1 .4 1.6 -1.4 -.9 -1.4 .9 .4 -1.6 -1.2 -1 1.6 -.1z" fill="#fff9c4" opacity=".9" />
          </g>

          {/* anemone (spot 22-34 / y51-61.5) */}
          <ellipse cx="28" cy="61.8" rx="6.6" ry="1" fill="#032b4a" opacity=".42" filter="url(#oc-blur)" />
          <g filter="url(#oc-drop)">
            <path d="M22.4 61 Q22.8 55 28 55 Q33.2 55 33.6 61 Z" fill="url(#oc-anemone)" />
            {Array.from({ length: 9 }).map((_, i) => {
              const x = 23.2 + i * 1.2
              const lean = (i - 4) * 1.2
              return (
                <motion.g
                  key={i}
                  style={{ originX: 0.5, originY: 1 }}
                  animate={{ rotate: [-6, 6, -6] }}
                  transition={{ duration: 2.4 + (i % 3) * 0.4, delay: i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <path d={`M${x} 56 Q${x + lean * 0.4} 53 ${x + lean} 50.6`} stroke="#ff7ac0" strokeWidth=".85" strokeLinecap="round" fill="none" />
                  <circle cx={x + lean} cy="50.6" r=".7" fill="#ffe0f4" />
                </motion.g>
              )
            })}
          </g>
        </Art>
      </StaticLayer>

      {/* FOREGROUND: pebbles, shells, starfish, sea grass */}
      <PLayer depth={-1.4}>
        <Art>
          <ellipse cx="50" cy="76" rx="60" ry="5" fill="#f1cc7a" />
          {[
            [8, 71, 2.2],
            [13, 73, 1.4],
            [88, 72, 2],
            [93, 73.6, 1.3],
            [60, 74, 1.2],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.65} fill={i % 2 ? '#a7aed8' : '#8e97c7'} />
          ))}
          <g transform="translate(78 70.6)">
            <path
              d="M0 -3 L.9 -.9 L3 -.7 L1.4 .7 L1.9 2.8 L0 1.7 L-1.9 2.8 L-1.4 .7 L-3 -.7 L-.9 -.9Z"
              fill="#ff8a5c"
              stroke="#e0613a"
              strokeWidth=".25"
            />
            <circle cx="0" cy="0" r=".5" fill="#ffd1b8" />
          </g>
          <g transform="translate(46 72.4)">
            <path d="M-2.6 1 Q-2.6 -2.6 0 -2.6 Q2.6 -2.6 2.6 1 Z" fill="#ffc6a8" />
            <path d="M0 1 V-2.4 M-1.3 1 L-1 -2.2 M1.3 1 L1 -2.2" stroke="#e8946a" strokeWidth=".25" />
          </g>
          <g transform="translate(0 76)">
            <Kelp x={1.5} h={14} delay={0.2} color="#16a06a" />
            <Kelp x={5.4} h={9} delay={1} color="#2bc085" />
            <Kelp x={96.5} h={13} delay={0.6} color="#16a06a" />
            <Kelp x={99.6} h={8} delay={1.4} color="#2bc085" />
          </g>
        </Art>
      </PLayer>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* MOUNTAIN MEADOW                                                     */
/* ------------------------------------------------------------------ */

function Pine({
  x,
  y,
  s = 1,
  dark = false,
}: {
  x: number
  y: number
  s?: number
  dark?: boolean
}) {
  const green = dark ? '#1f6b3a' : '#2f9e4a'
  const mid = dark ? '#185530' : '#248a40'
  const tip = dark ? '#3d9e5c' : '#5ecf74'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-.7" y="0" width="1.4" height="5.2" rx=".3" fill="#6b3d1e" />
      <path d="M0 -11 L4.6 -3.2 H-4.6 Z" fill={tip} />
      <path d="M0 -7.6 L5.6 -.6 H-5.6 Z" fill={green} />
      <path d="M0 -4.2 L6.6 2.4 H-6.6 Z" fill={mid} />
      <path d="M-1.6 -8.6 L0 -10.4 L.4 -8" fill="#caff9f" opacity=".35" />
    </g>
  )
}

function Sheep({
  x,
  y,
  s = 1,
  flip,
}: {
  x: number
  y: number
  s?: number
  flip?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx="0" cy="2.4" rx="3.2" ry=".7" fill="#3d5a3a" opacity=".3" />
      {/* fluffy body */}
      <circle cx="-1.4" cy="0" r="1.5" fill="#fff" />
      <circle cx="1.2" cy="-.2" r="1.6" fill="#fff" />
      <circle cx="0" cy="-1.2" r="1.5" fill="#fff" />
      <circle cx="-.2" cy=".6" r="1.4" fill="#f4f4f4" />
      <circle cx="1.6" cy=".6" r="1.1" fill="#fff" />
      {/* head */}
      <ellipse cx="2.8" cy="-.1" rx="1.3" ry="1.1" fill="#d9c4a0" />
      <ellipse cx="3.5" cy="-.6" rx=".45" ry=".55" fill="#c4a882" />
      <circle cx="3.2" cy="-.2" r=".22" fill="#2a1f14" />
      <ellipse cx="3.5" cy=".35" rx=".35" ry=".22" fill="#b08968" />
      {/* legs */}
      <rect x="-.9" y="1.4" width=".55" height="1.6" rx=".2" fill="#4a3728" />
      <rect x=".6" y="1.4" width=".55" height="1.6" rx=".2" fill="#4a3728" />
      <rect x="1.7" y="1.3" width=".5" height="1.5" rx=".2" fill="#4a3728" />
    </g>
  )
}

function MountainMeadowBg() {
  return (
    <Stage shade="rgba(30, 58, 95, 0.32)">
      {/* FAR: alpine sky, peaks, distant pines */}
      <PLayer depth={1.2}>
        <Art>
          <defs>
            <linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5eb0ef" />
              <stop offset=".45" stopColor="#a8d8f8" />
              <stop offset="1" stopColor="#d9f0c8" />
            </linearGradient>
            <linearGradient id="mt-peak-a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f5f8ff" />
              <stop offset=".28" stopColor="#d7e2f5" />
              <stop offset="1" stopColor="#6f849e" />
            </linearGradient>
            <linearGradient id="mt-peak-b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".22" stopColor="#e8eef8" />
              <stop offset="1" stopColor="#5c738c" />
            </linearGradient>
            <linearGradient id="mt-peak-c" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eef4ff" />
              <stop offset=".3" stopColor="#c5d3e8" />
              <stop offset="1" stopColor="#7a8fa8" />
            </linearGradient>
            <radialGradient id="mt-sun">
              <stop offset="0" stopColor="#fffbd0" />
              <stop offset=".4" stopColor="#fde68a" stopOpacity=".85" />
              <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mt-cloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e3eefc" />
            </linearGradient>
          </defs>
          <rect width="100" height="75" fill="url(#mt-sky)" />
          <circle cx="88" cy="8" r="16" fill="url(#mt-sun)" />
          <circle cx="88" cy="8" r="4.6" fill="#fff7b0" />

          {/* layered mountain peaks */}
          <path d="M-5 40 L12 14 L28 40 L42 18 L58 40 L74 12 L92 40 L105 22 V48 H-5Z" fill="url(#mt-peak-c)" opacity=".75" />
          <path d="M-5 42 L18 16 L34 42 L52 20 L70 42 L88 15 L105 40 V50 H-5Z" fill="url(#mt-peak-a)" />
          {/* snow caps */}
          <path d="M12 14 L18 28 L6 28 Z" fill="#fff" opacity=".9" />
          <path d="M42 18 L48 30 L36 30 Z" fill="#fff" opacity=".85" />
          <path d="M74 12 L81 28 L67 28 Z" fill="#fff" opacity=".92" />
          <path d="M18 16 L24 30 L12 30 Z" fill="#fff" opacity=".55" />
          <path d="M88 15 L94 29 L82 29 Z" fill="#fff" opacity=".7" />

          {/* nearest big peak */}
          <path d="M30 46 L52 8 L74 46 Z" fill="url(#mt-peak-b)" />
          <path d="M52 8 L58 22 L46 22 Z" fill="#fff" />
          <path d="M48 18 L52 10 L56 20 L52 24 Z" fill="#e8f0ff" opacity=".8" />
          {/* ridge shadow */}
          <path d="M52 8 L74 46 L60 46 Z" fill="#4a5f78" opacity=".28" />

          <motion.g animate={{ x: [0, 6, 0] }} transition={{ duration: 48, repeat: Infinity, ease: 'easeInOut' }}>
            <g transform="translate(18 10)">
              <circle cx="-3" cy="0" r="2.8" fill="url(#mt-cloud)" />
              <circle cx="1" cy="-1.4" r="3.4" fill="url(#mt-cloud)" />
              <circle cx="5" cy="0" r="2.6" fill="url(#mt-cloud)" />
            </g>
          </motion.g>
          <motion.g animate={{ x: [0, -5, 0] }} transition={{ duration: 56, repeat: Infinity, ease: 'easeInOut' }}>
            <g transform="translate(68 16) scale(.75)">
              <circle cx="-3" cy="0" r="2.8" fill="url(#mt-cloud)" />
              <circle cx="1" cy="-1.4" r="3.4" fill="url(#mt-cloud)" />
              <circle cx="5" cy="0" r="2.6" fill="url(#mt-cloud)" />
            </g>
          </motion.g>

          {/* far tree line */}
          {[
            [4, 38, 0.55],
            [9, 39, 0.45],
            [14, 38.5, 0.5],
            [78, 39, 0.5],
            [84, 38, 0.6],
            [90, 39, 0.45],
            [96, 38.5, 0.55],
          ].map(([x, y, s], i) => (
            <Pine key={i} x={x as number} y={y as number} s={s as number} dark />
          ))}
        </Art>
      </PLayer>

      {/* MID: foothills + meadow strip + lake shine */}
      <PLayer depth={0.55}>
        <Art>
          <defs>
            <linearGradient id="mt-foothill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7ecf7a" />
              <stop offset="1" stopColor="#4aa85a" />
            </linearGradient>
            <linearGradient id="mt-meadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9be06a" />
              <stop offset="1" stopColor="#5cbc4a" />
            </linearGradient>
          </defs>
          <path d="M-5 42 Q20 36 40 41 T80 38 T105 42 V56 H-5Z" fill="url(#mt-foothill)" />
          {[6, 12, 18, 24, 70, 76, 82, 88, 94].map((x, i) => (
            <Pine key={x} x={x} y={41 + (i % 3)} s={0.7 + (i % 3) * 0.08} />
          ))}
          <path d="M-5 48 Q30 44 55 48 T105 46 V62 H-5Z" fill="url(#mt-meadow)" />
          {/* distant sheep silhouettes */}
          <Sheep x={44} y={46} s={0.55} />
          <Sheep x={50} y={47} s={0.5} flip />
          <Sheep x={62} y={46.5} s={0.52} />
        </Art>
      </PLayer>

      {/* MAIN: lake, cabin, tent, trees, rocks, sheep — aligned to flaps */}
      <StaticLayer>
        <Art>
          <defs>
            <linearGradient id="mt-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fd85c" />
              <stop offset="1" stopColor="#3da83a" />
            </linearGradient>
            <linearGradient id="mt-lake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7fdcff" />
              <stop offset=".45" stopColor="#38b0e8" />
              <stop offset="1" stopColor="#1a7ab0" />
            </linearGradient>
            <linearGradient id="mt-cabin" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c48a4e" />
              <stop offset="1" stopColor="#8a5528" />
            </linearGradient>
            <linearGradient id="mt-cabin-side" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7a4620" />
              <stop offset="1" stopColor="#5a3014" />
            </linearGradient>
            <linearGradient id="mt-roof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8b3a2a" />
              <stop offset="1" stopColor="#5a2018" />
            </linearGradient>
            <linearGradient id="mt-tent" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f0c070" />
              <stop offset=".5" stopColor="#e8a848" />
              <stop offset="1" stopColor="#c87828" />
            </linearGradient>
            <linearGradient id="mt-rock" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b8c0cc" />
              <stop offset="1" stopColor="#6a7384" />
            </linearGradient>
            <radialGradient id="mt-bush" cx=".4" cy=".3" r=".9">
              <stop offset="0" stopColor="#7be060" />
              <stop offset="1" stopColor="#1f8a3a" />
            </radialGradient>
            <radialGradient id="mt-fire" cx=".5" cy=".7" r=".7">
              <stop offset="0" stopColor="#fff3a0" />
              <stop offset=".45" stopColor="#ff9a2e" />
              <stop offset="1" stopColor="#ff5a1a" stopOpacity="0" />
            </radialGradient>
            <filter id="mt-blur" x="-30%" y="-100%" width="160%" height="300%">
              <feGaussianBlur stdDeviation=".8" />
            </filter>
            <filter id="mt-drop" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx=".5" dy=".8" stdDeviation=".55" floodColor="#14532d" floodOpacity=".35" />
            </filter>
            <clipPath id="mt-ground-clip">
              <path d="M0 44 Q30 41 55 44 T100 42 V75 H0Z" />
            </clipPath>
          </defs>

          {/* meadow ground */}
          <path d="M0 44 Q30 41 55 44 T100 42 V75 H0Z" fill="url(#mt-ground)" />
          <g clipPath="url(#mt-ground-clip)">
            {Array.from({ length: 14 }).map((_, k) => {
              const i = k - 7
              if (i % 2 !== 0) return null
              return (
                <polygon
                  key={k}
                  points={`50,42 ${50 + i * 14},75 ${50 + (i + 1) * 14},75`}
                  fill="#fff"
                  opacity=".08"
                />
              )
            })}
          </g>

          {/* lake (center — lake-rock sits on near shore) */}
          <ellipse cx="52" cy="46" rx="22" ry="8.5" fill="#14532d" opacity=".2" filter="url(#mt-blur)" />
          <ellipse cx="52" cy="45" rx="21" ry="7.8" fill="url(#mt-lake)" />
          <ellipse cx="48" cy="42.5" rx="10" ry="2.4" fill="#c8f0ff" opacity=".45" />
          <motion.ellipse
            cx="56"
            cy="44"
            rx="6"
            ry="1.2"
            fill="#fff"
            opacity=".25"
            animate={{ cx: [54, 58, 54], opacity: [0.15, 0.35, 0.15] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* lily pads */}
          <ellipse cx="44" cy="46.5" rx="2.2" ry="1.1" fill="#3da84a" transform="rotate(-15 44 46.5)" />
          <ellipse cx="58" cy="47" rx="1.8" ry=".9" fill="#2f9e44" transform="rotate(20 58 47)" />
          <circle cx="44.6" cy="46.2" r=".45" fill="#ff6fa6" />

          {/* pine tree (spot 6-20 / y15-37.5) */}
          <ellipse cx="13" cy="43.5" rx="8" ry="1.4" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <Pine x={13} y={38} s={2.15} />
            <Pine x={8} y={40} s={1.35} />
            <Pine x={18} y={40.5} s={1.2} />
          </g>

          {/* cabin (spot 26-42 / y22.5-43.5) */}
          <ellipse cx="35" cy="45" rx="12" ry="1.6" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            {/* side face */}
            <path d="M41 28 L48 31 L48 44 L41 45.5 Z" fill="url(#mt-cabin-side)" />
            <path d="M34 18 L41 20.5 L49.5 30.5 L42 28 Z" fill="url(#mt-roof)" />
            {/* front */}
            <rect x="26" y="28" width="15" height="17.5" fill="url(#mt-cabin)" />
            {[28, 30.5, 33, 35.5, 38].map((lx) => (
              <line key={lx} x1={lx} y1="28.4" x2={lx} y2="45.2" stroke="#6b3d1e" strokeWidth=".2" opacity=".5" />
            ))}
            <path d="M24.8 28.4 L34 16.8 L43.2 28.4" fill="none" stroke="#fff" strokeWidth=".9" strokeLinejoin="round" />
            <path d="M24.8 28.4 L34 16.8 L43.2 28.4 Z" fill="url(#mt-roof)" />
            {/* door */}
            <rect x="30.4" y="34" width="6.2" height="11.5" rx=".4" fill="#4a2814" stroke="#fff" strokeWidth=".55" />
            <circle cx="35.4" cy="40" r=".45" fill="#f4b942" />
            {/* window */}
            <rect x="27.2" y="31.2" width="3.4" height="3.4" rx=".3" fill="#ffe9a8" stroke="#fff" strokeWidth=".45" />
            <path d="M28.9 31.2 V34.6 M27.2 32.9 H30.6" stroke="#fff" strokeWidth=".25" />
            {/* chimney */}
            <rect x="38.4" y="20" width="2.4" height="6" fill="#8a5a3a" />
            <rect x="37.8" y="19.2" width="3.6" height="1.2" fill="#6b3d1e" />
          </g>
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx="39.6"
              cy="19"
              r=".9"
              fill="#d0d5dc"
              initial={{ opacity: 0 }}
              animate={{ y: [0, -8], opacity: [0.7, 0], scale: [0.6, 2.2] }}
              transition={{ duration: 3.2, delay: i * 1.05, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}

          {/* tent (spot 74-90 / y25.5-45) */}
          <ellipse cx="82" cy="47" rx="10" ry="1.4" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <path d="M74 46.5 L82 26 L90 46.5 Z" fill="url(#mt-tent)" />
            <path d="M82 26 L90 46.5 L85.5 46.5 Z" fill="#a86820" opacity=".55" />
            {/* open flap */}
            <path d="M79.2 46.5 L82 33.5 L84.8 46.5 Z" fill="#4a2814" />
            <path d="M79.2 46.5 L80.4 36 L82 33.5" fill="#f5d9a0" opacity=".85" />
            <path d="M84.8 46.5 L83.6 36 L82 33.5" fill="#e8b86a" opacity=".7" />
            {/* stakes / ropes */}
            <line x1="74.2" y1="46.2" x2="71.5" y2="48.5" stroke="#6b3d1e" strokeWidth=".35" />
            <line x1="89.8" y1="46.2" x2="92.5" y2="48.5" stroke="#6b3d1e" strokeWidth=".35" />
            <circle cx="71.5" cy="48.5" r=".4" fill="#4a2814" />
            <circle cx="92.5" cy="48.5" r=".4" fill="#4a2814" />
            <path d="M74 46.5 L82 26 L90 46.5" fill="none" stroke="#fff3d6" strokeWidth=".45" strokeLinejoin="round" />
          </g>

          {/* lake rock (spot 46-60 / y36-49.5) */}
          <ellipse cx="53" cy="50.5" rx="8" ry="1.2" fill="#14532d" opacity=".35" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <path d="M46.5 49.5 Q47 42 53 41.5 Q59 42 59.5 49.5 Q53 52.5 46.5 49.5Z" fill="url(#mt-rock)" />
            <path d="M48 45 Q53 43.2 57.5 45" fill="none" stroke="#e0e6f0" strokeWidth=".4" opacity=".7" />
            <circle cx="50" cy="46.5" r=".7" fill="#d0d6e0" opacity=".55" />
            <ellipse cx="55" cy="50.2" rx="2.4" ry=".7" fill="#7fdcff" opacity=".35" />
          </g>

          {/* boulder (spot 8-22 / y40.5-54) */}
          <ellipse cx="15" cy="55" rx="8" ry="1.3" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <path d="M8.5 54.5 Q8 47 14 45 Q20 43.5 21.5 49 Q22.5 54 18 55.5 Q13 56.5 8.5 54.5Z" fill="url(#mt-rock)" />
            <path d="M10.5 49 Q14 46.5 18 48" fill="none" stroke="#dde2ea" strokeWidth=".4" opacity=".65" />
            <circle cx="12.5" cy="51" r=".8" fill="#c8ced8" opacity=".5" />
            <circle cx="17" cy="50" r=".55" fill="#c8ced8" opacity=".45" />
          </g>

          {/* grazing sheep (spot 58-72 / y42-54) */}
          <ellipse cx="65" cy="55.5" rx="9" ry="1.2" fill="#14532d" opacity=".35" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <Sheep x={61} y={52.5} s={1.15} />
            <Sheep x={67.5} y={53.2} s={1} flip />
            <Sheep x={70.5} y={51.8} s={0.85} />
          </g>
          {/* tiny grass nibble marks */}
          {[59, 64, 69].map((x) => (
            <path key={x} d={`M${x} 55.2 q.6 -1.2 1.2 0`} fill="none" stroke="#2f9e44" strokeWidth=".35" />
          ))}

          {/* campfire (spot 82-94 / y42-54) */}
          <ellipse cx="88" cy="55.5" rx="6" ry="1" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <rect x="84.2" y="53.6" width="5.2" height="1.1" rx=".4" fill="#6b3d1e" transform="rotate(-28 86.8 54.2)" />
            <rect x="86.6" y="53.4" width="5.4" height="1.1" rx=".4" fill="#8a5528" transform="rotate(32 89.3 54)" />
            <rect x="85.4" y="54.2" width="5" height="1" rx=".4" fill="#5a3014" transform="rotate(-8 87.9 54.7)" />
            <circle cx="88" cy="51.5" r="4.2" fill="url(#mt-fire)" />
            <motion.path
              d="M88 54.2 Q86.4 51.5 88 48.5 Q89.6 51.5 88 54.2Z"
              fill="#ff9a2e"
              animate={{ d: [
                'M88 54.2 Q86.4 51.5 88 48.5 Q89.6 51.5 88 54.2Z',
                'M88 54.2 Q86.2 51 88 47.6 Q90 51.2 88 54.2Z',
                'M88 54.2 Q86.4 51.5 88 48.5 Q89.6 51.5 88 54.2Z',
              ] }}
              transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M88 53.6 Q87.2 51.6 88 50 Q88.8 51.6 88 53.6Z"
              fill="#fff3a0"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 0.55, repeat: Infinity }}
            />
          </g>
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={87.2 + i * 0.6}
              cy="48"
              r=".45"
              fill="#ff9a2e"
              animate={{ y: [0, -7], opacity: [0.8, 0], x: [0, (i - 1) * 2] }}
              transition={{ duration: 2.1, delay: i * 0.55, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}

          {/* berry bush (spot 36-48 / y46.5-57) */}
          <ellipse cx="42" cy="58.5" rx="7" ry="1.1" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <ellipse cx="40" cy="54" rx="4.2" ry="3.4" fill="url(#mt-bush)" />
            <ellipse cx="44.5" cy="54.5" rx="3.6" ry="3" fill="url(#mt-bush)" />
            <ellipse cx="42" cy="52.2" rx="3.2" ry="2.6" fill="#5ecf74" />
            {[
              [39.2, 53],
              [41.5, 52],
              [44, 53.5],
              [42.8, 55.2],
              [40, 55],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r=".55" fill="#d6285a" />
            ))}
          </g>

          {/* fallen log (spot 20-34 / y48-58.5) */}
          <ellipse cx="27" cy="59.5" rx="8" ry="1.1" fill="#14532d" opacity=".4" filter="url(#mt-blur)" />
          <g filter="url(#mt-drop)">
            <path d="M20.5 56.5 Q21 53.5 27 53 Q33 52.8 33.5 56 Q33 58.5 27 58.8 Q21 58.6 20.5 56.5Z" fill="#8a5528" />
            <ellipse cx="20.8" cy="56.5" rx="1.1" ry="1.6" fill="#c49a68" />
            <ellipse cx="20.8" cy="56.5" rx=".55" ry=".8" fill="#6b3d1e" />
            <path d="M22.5 54.2 Q27 53.6 31.5 54.4" fill="none" stroke="#6b3d1e" strokeWidth=".3" opacity=".6" />
            <circle cx="25" cy="55.5" r=".4" fill="#5a3014" opacity=".5" />
            <circle cx="29" cy="55.8" r=".35" fill="#5a3014" opacity=".45" />
            {/* mushrooms */}
            <path d="M31.2 55.2 Q31.2 53.6 32.4 53.6 Q33.6 53.6 33.6 55.2 Z" fill="#f08080" />
            <rect x="32.1" y="55" width=".6" height="1.2" fill="#f5e6d0" />
          </g>
        </Art>
      </StaticLayer>

      {/* FOREGROUND: wildflowers, grass, near pines */}
      <PLayer depth={-1.4}>
        <Art>
          <defs>
            <radialGradient id="mt-fg-bush" cx=".4" cy=".3" r=".9">
              <stop offset="0" stopColor="#7be060" />
              <stop offset="1" stopColor="#1f8a3a" />
            </radialGradient>
          </defs>
          <ellipse cx="2" cy="73" rx="10" ry="5.5" fill="url(#mt-fg-bush)" />
          <ellipse cx="10" cy="75" rx="7" ry="4" fill="url(#mt-fg-bush)" />
          <ellipse cx="98" cy="73" rx="10" ry="5.5" fill="url(#mt-fg-bush)" />
          <ellipse cx="90" cy="75" rx="7" ry="4" fill="url(#mt-fg-bush)" />
          <Pine x={3} y={68} s={1.1} />
          <Pine x={97} y={68.5} s={1} />

          {Array.from({ length: 40 }).map((_, i) => {
            const x = i * 2.5 + (i % 3) * 0.3
            const h = 2 + (i % 4) * 0.85
            const lean = i % 2 ? 0.6 : -0.6
            return (
              <polygon
                key={i}
                points={`${x - 0.65},75 ${x + 0.65},75 ${x + lean},${75 - h}`}
                fill={i % 3 ? '#3aa63f' : '#58c24a'}
              />
            )
          })}

          {[
            [22, 71.5, '#ff6fa6'],
            [34, 72.2, '#ffd23f'],
            [48, 71.8, '#ffffff'],
            [62, 72.5, '#a78bfa'],
            [76, 71.6, '#ff8a65'],
          ].map(([cx, cy, c], i) => (
            <g key={i}>
              <line x1={cx as number} y1="75" x2={cx as number} y2={cy as number} stroke="#2f9e44" strokeWidth=".4" />
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse
                  key={a}
                  cx={cx as number}
                  cy={(cy as number) - 0.9}
                  rx=".55"
                  ry=".9"
                  fill={c as string}
                  transform={`rotate(${a} ${cx} ${cy})`}
                />
              ))}
              <circle cx={cx as number} cy={cy as number} r=".4" fill="#fff4b0" />
            </g>
          ))}

          {/* near grazing sheep walking gently */}
          <motion.g
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sheep x={40} y={70} s={0.9} />
          </motion.g>
          <motion.g
            animate={{ x: [0, -3, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          >
            <Sheep x={52} y={71} s={0.8} flip />
          </motion.g>
        </Art>
      </PLayer>
    </Stage>
  )
}
