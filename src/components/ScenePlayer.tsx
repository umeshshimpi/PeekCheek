import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Lightbulb, Volume2, VolumeX } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { AnimalId, GameProgress } from '../types/game'
import { ANIMALS } from '../data/animals'
import { getScene } from '../data/scenes'
import { buildRound } from '../utils/placement'
import { sound } from '../utils/sound'
import { AnimalSvg } from './AnimalSvg'
import { CelebrationModal } from './CelebrationModal'
import { HidingSpot } from './HidingSpot'
import { SceneBackground } from './SceneBackground'

type Props = {
  sceneId: string
  progress: GameProgress
  onToggleMute: () => void
  onHome: () => void
  onComplete: (sceneId: string, stars: number) => void
}

type SpotState = {
  open: boolean
  collected: boolean
}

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
  const [celebrating, setCelebrating] = useState(false)
  const [flying, setFlying] = useState<{ animalId: AnimalId; key: number } | null>(null)
  const closeTimers = useRef<Record<string, number>>({})

  const resetRound = useCallback(() => {
    Object.values(closeTimers.current).forEach((t) => window.clearTimeout(t))
    closeTimers.current = {}
    setSpotState({})
    setFound([])
    setHintSpotId(null)
    setCelebrating(false)
    setFlying(null)
    setSeed((s) => s + 1)
  }, [])

  useEffect(() => () => {
    Object.values(closeTimers.current).forEach((t) => window.clearTimeout(t))
  }, [])

  const remainingTargets = round.targets.filter((id) => !found.includes(id))

  const openSpot = (spotId: string) => {
    const placement = placementBySpot.get(spotId)
    sound.flap()

    setSpotState((prev) => ({
      ...prev,
      [spotId]: { open: true, collected: prev[spotId]?.collected ?? false },
    }))
    setHintSpotId(null)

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

  const collectAnimal = (spotId: string, animalId: AnimalId) => {
    if (found.includes(animalId)) return

    setFlying({ animalId, key: Date.now() })
    setSpotState((prev) => ({
      ...prev,
      [spotId]: { open: true, collected: true },
    }))

    const nextFound = [...found, animalId]
    setFound(nextFound)

    if (nextFound.length >= round.targets.length) {
      window.setTimeout(() => {
        sound.celebrate()
        setCelebrating(true)
        onComplete(sceneId, 3)
      }, 550)
    }
  }

  const onHint = () => {
    const unfound = round.placements.filter(
      (p) => p.isTarget && !found.includes(p.animalId) && !spotState[p.spotId]?.open,
    )
    if (unfound.length === 0) return
    const pick = unfound[Math.floor(Math.random() * unfound.length)]
    sound.hint()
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
      {/* Top bar */}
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
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-300 text-amber-950 shadow"
            aria-label="Hint"
          >
            <Lightbulb size={28} />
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

      {/* Aspect-safe canvas */}
      <div className="relative mx-auto flex min-h-0 w-full flex-1 items-center justify-center">
        <div
          className="relative aspect-[4/3] w-full max-h-full overflow-hidden rounded-3xl shadow-2xl"
          style={{ maxWidth: 'min(100%, calc((100dvh - 11rem) * 4 / 3))' }}
        >
          <SceneBackground background={scene.background} />

          {scene.hidingSpots.map((spot) => {
            const placement = placementBySpot.get(spot.id)
            const state = spotState[spot.id]
            if (!placement && !state?.open) {
              // Empty spots still peekable for fun
            }
            const animalId = placement?.animalId ?? null
            const isTarget = placement?.isTarget ?? false

            return (
              <HidingSpot
                key={`${spot.id}-${seed}`}
                spot={spot}
                open={Boolean(state?.open)}
                collected={Boolean(state?.collected)}
                wiggle={hintSpotId === spot.id}
                animalId={animalId}
                isTarget={isTarget}
                onOpen={() => {
                  if (!placement) {
                    sound.flap()
                    sound.rustle()
                    setSpotState((prev) => ({ ...prev, [spot.id]: { open: true, collected: false } }))
                    if (closeTimers.current[spot.id]) window.clearTimeout(closeTimers.current[spot.id])
                    closeTimers.current[spot.id] = window.setTimeout(() => {
                      setSpotState((prev) => ({ ...prev, [spot.id]: { open: false, collected: false } }))
                    }, 1500)
                    return
                  }
                  openSpot(spot.id)
                }}
                onCollect={() => {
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
        </div>
      </div>

      {/* Find These tray */}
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
        <CelebrationModal stars={3} onReplay={resetRound} onHome={onHome} />
      )}
    </div>
  )
}
