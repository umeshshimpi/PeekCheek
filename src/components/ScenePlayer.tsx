import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Lightbulb, Volume2, VolumeX } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { AnimalId, GameProgress } from '../types/game'
import { ANIMALS } from '../data/animals'
import { getScene } from '../data/scenes'
import { pickSurprise, type SurpriseDef } from '../data/surprises'
import { buildRound } from '../utils/placement'
import { starsFromHints } from '../utils/storage'
import { sound } from '../utils/sound'
import { AnimalSvg } from './AnimalSvg'
import { CelebrationModal } from './CelebrationModal'
import { FindBurst } from './FindBurst'
import { HidingSpot, type PeekDirection } from './HidingSpot'
import { SceneBackground } from './SceneBackground'

type Props = {
  sceneId: string
  progress: GameProgress
  onToggleMute: () => void
  onHome: () => void
  onComplete: (sceneId: string, stars: number, foundThisRound: AnimalId[]) => void
}

type SpotState = {
  open: boolean
  collected: boolean
}

/** A hidden animal only peeks out once the child has been idle this long. */
const PEEK_IDLE_MS = 6000
const PEEK_GAP_MS = 5000
const PEEK_DURATION_MS = 1700
const SURPRISE_OPEN_MS = 1700

export function ScenePlayer({ sceneId, progress, onToggleMute, onHome, onComplete }: Props) {
  const scene = getScene(sceneId)
  const [seed, setSeed] = useState(0)
  const round = useMemo(() => buildRound(scene), [scene, seed])

  const placementBySpot = useMemo(() => {
    const map = new Map(round.placements.map((p) => [p.spotId, p]))
    return map
  }, [round])

  const [spotState, setSpotState] = useState<Record<string, SpotState>>({})
  const [found, setFound] = useState<AnimalId[]>([])
  const [hintSpotId, setHintSpotId] = useState<string | null>(null)
  const [idleTeaseIds, setIdleTeaseIds] = useState<string[]>([])
  const [hintsUsed, setHintsUsed] = useState(0)
  const [celebrating, setCelebrating] = useState(false)
  const [earnedStars, setEarnedStars] = useState(3)
  const [newStickers, setNewStickers] = useState(0)
  const [burst, setBurst] = useState<'third' | 'fifth' | null>(null)
  const [flying, setFlying] = useState<{ animalId: AnimalId; key: number } | null>(null)
  const [surprises, setSurprises] = useState<Record<string, { def: SurpriseDef; key: number }>>({})
  const [peek, setPeek] = useState<{ spotId: string; dir: PeekDirection } | null>(null)
  const lastActionAt = useRef(0)
  const lastPeekAt = useRef(0)
  const closeTimers = useRef<Record<string, number>>({})
  const completed = useRef(false)
  const foundRef = useRef<AnimalId[]>([])
  const hintsRef = useRef(0)
  const spotStateRef = useRef(spotState)
  useEffect(() => {
    spotStateRef.current = spotState
  }, [spotState])

  const resetRound = useCallback(() => {
    Object.values(closeTimers.current).forEach((t) => window.clearTimeout(t))
    closeTimers.current = {}
    setSpotState({})
    setFound([])
    setHintSpotId(null)
    setIdleTeaseIds([])
    setHintsUsed(0)
    setCelebrating(false)
    setEarnedStars(3)
    setNewStickers(0)
    setBurst(null)
    setFlying(null)
    setSurprises({})
    setPeek(null)
    lastActionAt.current = performance.now()
    completed.current = false
    foundRef.current = []
    hintsRef.current = 0
    setSeed((s) => s + 1)
  }, [])

  useEffect(() => () => {
    Object.values(closeTimers.current).forEach((t) => window.clearTimeout(t))
  }, [])

  // Idle tease: 1–2 closed flaps occasionally wiggle
  useEffect(() => {
    if (celebrating) return
    const tick = () => {
      const state = spotStateRef.current
      const closed = scene.hidingSpots
        .map((s) => s.id)
        .filter((id) => !state[id]?.open && !state[id]?.collected)
      if (closed.length === 0) {
        setIdleTeaseIds([])
        return
      }
      const shuffled = [...closed].sort(() => Math.random() - 0.5)
      setIdleTeaseIds(shuffled.slice(0, Math.min(2, shuffled.length)))
      window.setTimeout(() => setIdleTeaseIds([]), 1200)
    }
    const id = window.setInterval(tick, 4200)
    const first = window.setTimeout(tick, 1800)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(first)
    }
  }, [scene.hidingSpots, celebrating, seed])

  // Peek-out tease: when the child goes quiet, an unfound animal pokes out of its spot
  useEffect(() => {
    if (celebrating) return
    lastActionAt.current = performance.now()
    let clearPeek: number | undefined
    const id = window.setInterval(() => {
      const now = performance.now()
      if (completed.current) return
      if (now - lastActionAt.current < PEEK_IDLE_MS || now - lastPeekAt.current < PEEK_GAP_MS) return

      const state = spotStateRef.current
      const candidates = round.placements.filter(
        (p) => p.isTarget && !foundRef.current.includes(p.animalId) && !state[p.spotId]?.open,
      )
      if (candidates.length === 0) return
      const pick = candidates[Math.floor(Math.random() * candidates.length)]
      const spot = scene.hidingSpots.find((s) => s.id === pick.spotId)
      if (!spot) return

      const dirs: PeekDirection[] = ['top']
      if (spot.x > 12) dirs.push('left')
      if (spot.x + spot.width < 88) dirs.push('right')

      lastPeekAt.current = now
      setPeek({ spotId: pick.spotId, dir: dirs[Math.floor(Math.random() * dirs.length)] })
      sound.peek()
      clearPeek = window.setTimeout(() => setPeek(null), PEEK_DURATION_MS)
    }, 1000)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(clearPeek)
    }
  }, [round, scene.hidingSpots, celebrating])

  const markAction = () => {
    lastActionAt.current = performance.now()
    setPeek(null)
  }

  const openSurprise = (spotId: string) => {
    const def = pickSurprise(scene.background, surprises[spotId]?.def.id)
    sound.flap()
    sound.surprise(def.sound)
    setSurprises((prev) => ({ ...prev, [spotId]: { def, key: Date.now() } }))
    setSpotState((prev) => ({ ...prev, [spotId]: { open: true, collected: false } }))
    if (closeTimers.current[spotId]) window.clearTimeout(closeTimers.current[spotId])
    closeTimers.current[spotId] = window.setTimeout(() => {
      setSpotState((prev) => ({ ...prev, [spotId]: { open: false, collected: false } }))
      sound.rustle()
    }, SURPRISE_OPEN_MS)
  }

  const remainingTargets = round.targets.filter((id) => !found.includes(id))

  const openSpot = (spotId: string) => {
    const placement = placementBySpot.get(spotId)
    sound.flap()

    setSpotState((prev) => ({
      ...prev,
      [spotId]: { open: true, collected: prev[spotId]?.collected ?? false },
    }))
    setHintSpotId(null)
    setIdleTeaseIds((ids) => ids.filter((id) => id !== spotId))

    if (placement?.animalId) {
      const animal = ANIMALS[placement.animalId]
      if (animal) sound.animal(animal.soundCue)
    }

    const isTarget = Boolean(placement?.isTarget)
    if (!isTarget) {
      sound.boing()
      if (closeTimers.current[spotId]) window.clearTimeout(closeTimers.current[spotId])
      closeTimers.current[spotId] = window.setTimeout(() => {
        setSpotState((prev) => ({
          ...prev,
          [spotId]: { open: false, collected: false },
        }))
        sound.rustle()
      }, 1500)
    }
  }

  const finishRound = (nextFound: AnimalId[], hints: number) => {
    if (completed.current) return
    completed.current = true
    const stars = starsFromHints(hints)
    const already = new Set(progress.foundAnimals)
    const fresh = nextFound.filter((id) => !already.has(id)).length
    setEarnedStars(stars)
    setNewStickers(fresh)
    sound.celebrate()
    setBurst('fifth')
    window.setTimeout(() => {
      setCelebrating(true)
      onComplete(sceneId, stars, nextFound)
    }, 900)
  }

  const collectAnimal = (spotId: string, animalId: AnimalId) => {
    if (foundRef.current.includes(animalId) || completed.current) return

    setFlying({ animalId, key: Date.now() })
    setSpotState((prev) => ({
      ...prev,
      [spotId]: { open: true, collected: true },
    }))

    const nextFound = [...foundRef.current, animalId]
    foundRef.current = nextFound
    setFound(nextFound)

    if (nextFound.length === 3 && nextFound.length < round.targets.length) {
      sound.milestoneCheer()
      setBurst('third')
    }

    if (nextFound.length >= round.targets.length) {
      finishRound(nextFound, hintsRef.current)
    }
  }

  const onHint = () => {
    if (completed.current) return
    const unfound = round.placements.filter(
      (p) => p.isTarget && !foundRef.current.includes(p.animalId) && !spotState[p.spotId]?.open,
    )
    if (unfound.length === 0) return
    markAction()
    const pick = unfound[Math.floor(Math.random() * unfound.length)]
    sound.hint()
    hintsRef.current += 1
    setHintsUsed(hintsRef.current)
    setHintSpotId(pick.spotId)
    window.setTimeout(() => setHintSpotId(null), 900)
  }

  return (
    <div
      className="relative flex h-full w-full flex-col bg-slate-800"
      style={{
        paddingTop: 'max(0.5rem, var(--safe-top))',
        paddingBottom: 'max(0.5rem, var(--safe-bottom))',
        paddingLeft: 'max(0.5rem, var(--safe-left))',
        paddingRight: 'max(0.5rem, var(--safe-right))',
      }}
    >
      <div className="relative z-20 flex items-center justify-between gap-2 px-1 pb-2">
        <button
          type="button"
          onClick={() => {
            sound.tap()
            onHome()
          }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 text-slate-700 shadow"
          aria-label="Home"
        >
          <ArrowLeft size={28} />
        </button>

        <p className="rounded-full bg-white/90 px-4 py-2 text-lg font-black text-slate-800 shadow">
          {scene.title}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onHint}
            className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-300 text-amber-950 shadow"
            aria-label="Hint"
          >
            <Lightbulb size={28} />
            {hintsUsed > 0 && (
              <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-500 px-1 text-xs font-black text-white">
                {hintsUsed}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.tap()
              onToggleMute()
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 text-slate-700 shadow"
            aria-label="Mute"
          >
            {progress.soundMuted ? <VolumeX size={26} /> : <Volume2 size={26} />}
          </button>
        </div>
      </div>

      <div className="relative mx-auto flex min-h-0 w-full flex-1 items-center justify-center">
        <div
          className="relative aspect-[4/3] w-full max-h-full overflow-hidden rounded-3xl shadow-2xl"
          style={{ maxWidth: 'min(100%, calc((100dvh - 11rem) * 4 / 3))' }}
        >
          <SceneBackground background={scene.background} />

          {scene.hidingSpots.map((spot) => {
            const placement = placementBySpot.get(spot.id)
            const state = spotState[spot.id]
            const animalId = placement?.animalId ?? null
            const isTarget = placement?.isTarget ?? false

            return (
              <HidingSpot
                key={`${spot.id}-${seed}`}
                spot={spot}
                open={Boolean(state?.open)}
                collected={Boolean(state?.collected)}
                wiggle={hintSpotId === spot.id}
                idleTease={idleTeaseIds.includes(spot.id) && peek?.spotId !== spot.id}
                animalId={animalId}
                isTarget={isTarget}
                surprise={surprises[spot.id] ?? null}
                peek={peek?.spotId === spot.id ? peek.dir : null}
                onOpen={() => {
                  markAction()
                  if (!placement) openSurprise(spot.id)
                  else openSpot(spot.id)
                }}
                onCollect={() => {
                  markAction()
                  if (animalId && isTarget) collectAnimal(spot.id, animalId)
                }}
              />
            )
          })}

          <AnimatePresence>
            {flying && (
              <motion.div
                key={flying.key}
                className="pointer-events-none absolute z-30 h-16 w-16"
                style={{ left: '45%', top: '40%' }}
                initial={{ scale: 1, opacity: 1, y: 0 }}
                animate={{ scale: 0.4, opacity: 0.2, y: 180 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeIn' }}
                onAnimationComplete={() => setFlying(null)}
              >
                <AnimalSvg id={flying.animalId} smiling className="h-full w-full" />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {burst && (
              <FindBurst
                key={burst}
                kind={burst}
                onDone={() => setBurst(null)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative z-20 mt-2 rounded-3xl bg-white/95 px-3 py-3 shadow-lg">
        <p className="mb-2 text-center text-sm font-black uppercase tracking-wide text-slate-500">
          Find These!
        </p>
        <div className="flex justify-center gap-2 sm:gap-3">
          {round.targets.map((id) => {
            const isFound = found.includes(id)
            return (
              <motion.div
                key={`${id}-${seed}`}
                layout
                className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 sm:h-20 sm:w-20 ${
                  isFound
                    ? 'border-emerald-400 bg-emerald-50'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <AnimalSvg
                  id={id}
                  silhouette={!isFound}
                  smiling={isFound}
                  className={`h-[85%] w-[85%] ${isFound ? '' : 'opacity-80'}`}
                />
              </motion.div>
            )
          })}
        </div>
        <p className="mt-1 text-center text-xs font-bold text-slate-400">
          {found.length} / {round.targets.length}
          {remainingTargets.length > 0 ? '' : ' · Done!'}
        </p>
      </div>

      {celebrating && (
        <CelebrationModal
          stars={earnedStars}
          hintsUsed={hintsUsed}
          newStickers={newStickers}
          onReplay={resetRound}
          onHome={onHome}
        />
      )}
    </div>
  )
}
