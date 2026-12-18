import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useAnimation } from 'framer-motion'
import type { AnimalId } from '../types/game'
import { ANIMALS } from '../data/animals'
import { AnimalSvg } from './AnimalSvg'
import { sound } from '../utils/sound'

type Props = {
  animalId: AnimalId
  onCollect: () => void
  canCollect: boolean
}

const SQUISHES_NEEDED = 2
/** Ignores the duplicate pointerup some touch screens fire for one tap; real kid taps are slower. */
const MIN_SQUISH_GAP_MS = 140

export function SquishyAnimal({ animalId, onCollect, canCollect }: Props) {
  const controls = useAnimation()
  const [squishCount, setSquishCount] = useState(0)
  const [smiling, setSmiling] = useState(false)
  const collecting = useRef(false)
  const lastSquishAt = useRef(0)
  const squishRef = useRef(0)
  const drag = useRef<{ x: number; y: number; side: 'left' | 'right' | 'center'; moved: boolean } | null>(null)
  const animal = ANIMALS[animalId]

  const playSquishFx = () => {
    sound.giggle()
    if (animal) sound.animal(animal.soundCue)
  }

  const bounce = async (side: 'left' | 'right' | 'center', stretch = 1) => {
    const skew = (side === 'left' ? 10 : side === 'right' ? -10 : 0) * stretch
    const scaleX = (side === 'center' ? 1.18 : 1.1) * Math.min(1.35, 0.95 + stretch * 0.2)
    const scaleY = (side === 'center' ? 0.86 : 0.9) / Math.min(1.2, 0.95 + stretch * 0.12)

    await controls.start({
      scaleX,
      scaleY,
      skewX: skew,
      transition: { type: 'spring', stiffness: 520, damping: 14 },
    })
    await controls.start({
      scaleX: 1,
      scaleY: 1,
      skewX: 0,
      transition: { type: 'spring', stiffness: 280, damping: 12 },
    })
  }

  const registerSquish = (side: 'left' | 'right' | 'center', stretch = 1) => {
    if (!canCollect || collecting.current) return
    const now = performance.now()
    if (now - lastSquishAt.current < MIN_SQUISH_GAP_MS) return
    lastSquishAt.current = now

    playSquishFx()
    void bounce(side, stretch)

    const next = squishRef.current + 1
    squishRef.current = next
    setSquishCount(next)
    if (next >= SQUISHES_NEEDED) {
      collecting.current = true
      setSmiling(true)
      sound.foundCheer()
      window.setTimeout(onCollect, 260)
    }
  }

  const onCheekPointerDown = (side: 'left' | 'right' | 'center', e: ReactPointerEvent) => {
    if (!canCollect || collecting.current) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, side, moved: false }
  }

  const onCheekPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d || !canCollect || collecting.current) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
    const pull = Math.max(-28, Math.min(28, dx * 0.35))
    const squash = Math.max(0.82, Math.min(1.2, 1 - Math.abs(dy) * 0.002))
    void controls.set({
      skewX: pull,
      scaleX: 1 + Math.abs(pull) * 0.006,
      scaleY: squash,
    })
  }

  const onCheekPointerUp = (e: ReactPointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d || !canCollect || collecting.current) return
    e.stopPropagation()
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const dist = Math.hypot(dx, dy)
    if (d.moved && dist > 18) {
      registerSquish(d.side, Math.min(1.8, dist / 40))
    } else {
      registerSquish(d.side, 1)
    }
  }

  const remaining = Math.max(0, SQUISHES_NEEDED - squishCount)

  return (
    <motion.div
      animate={controls}
      className="relative h-full w-full"
      initial={{ scale: 0.4, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 14 }}
    >
      <AnimalSvg id={animalId} smiling={smiling} className="h-full w-full drop-shadow-md" />

      {canCollect && !smiling && (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-0 z-10 flex -translate-x-1/2 -translate-y-[85%] items-center gap-1 rounded-full bg-amber-300/95 px-1.5 py-0.5 shadow"
          aria-label={remaining === SQUISHES_NEEDED ? 'Squish me!' : 'Again!'}
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 0.7, repeat: Infinity }}
        >
          <span className="text-xs leading-none sm:text-sm" aria-hidden>
            👆
          </span>
          {Array.from({ length: SQUISHES_NEEDED }).map((_, i) => (
            <span
              key={i}
              className={`h-2 w-2 rounded-full border border-amber-700/40 ${i < squishCount ? 'bg-rose-500' : 'bg-white'}`}
            />
          ))}
        </motion.div>
      )}

      <button
        type="button"
        aria-label="Squish left cheek"
        className="absolute left-[6%] top-[42%] h-[40%] w-[30%] touch-none rounded-full"
        onPointerDown={(e) => onCheekPointerDown('left', e)}
        onPointerMove={onCheekPointerMove}
        onPointerUp={onCheekPointerUp}
        onPointerCancel={onCheekPointerUp}
      />
      <button
        type="button"
        aria-label="Squish right cheek"
        className="absolute right-[6%] top-[42%] h-[40%] w-[30%] touch-none rounded-full"
        onPointerDown={(e) => onCheekPointerDown('right', e)}
        onPointerMove={onCheekPointerMove}
        onPointerUp={onCheekPointerUp}
        onPointerCancel={onCheekPointerUp}
      />
      <button
        type="button"
        aria-label="Squish face"
        className="absolute left-[30%] top-[32%] h-[42%] w-[40%] touch-none rounded-full"
        onPointerDown={(e) => onCheekPointerDown('center', e)}
        onPointerMove={onCheekPointerMove}
        onPointerUp={onCheekPointerUp}
        onPointerCancel={onCheekPointerUp}
      />
    </motion.div>
  )
}
