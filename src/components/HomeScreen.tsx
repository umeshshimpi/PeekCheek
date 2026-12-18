import { Lock, Star, Volume2, VolumeX, Shield } from 'lucide-react'
import { motion } from 'framer-motion'
import type { GameProgress, WorldId } from '../types/game'
import { WORLDS } from '../data/scenes'
import { sound } from '../utils/sound'
import { StickerBook } from './StickerBook'

type Props = {
  progress: GameProgress
  onPlayWorld: (worldId: WorldId, sceneId: string) => void
  onLockedWorld: () => void
  onToggleMute: () => void
  onOpenPrivacy: () => void
}

export function HomeScreen({
  progress,
  onPlayWorld,
  onLockedWorld,
  onToggleMute,
  onOpenPrivacy,
}: Props) {
  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        paddingTop: 'max(1rem, var(--safe-top))',
        paddingBottom: 'max(1rem, var(--safe-bottom))',
        paddingLeft: 'max(1rem, var(--safe-left))',
        paddingRight: 'max(1rem, var(--safe-right))',
        background: 'linear-gradient(165deg, #fef08a 0%, #fdba74 35%, #f9a8d4 70%, #a5b4fc 100%)',
      }}
    >
      {/* Soft blobs */}
      <div className="pointer-events-none absolute -left-16 top-24 h-48 w-48 rounded-full bg-white/30 blur-2xl" />
      <div className="pointer-events-none absolute -right-10 bottom-32 h-56 w-56 rounded-full bg-sky-300/40 blur-2xl" />

      <header className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <motion.h1
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl font-black tracking-tight text-orange-950 drop-shadow-sm sm:text-5xl"
          >
            PeekCheek
          </motion.h1>
          <p className="mt-1 text-lg font-bold text-orange-900/70">Lift · Squish · Find!</p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              sound.tap()
              onToggleMute()
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-orange-900 shadow-md backdrop-blur"
            aria-label={progress.soundMuted ? 'Unmute' : 'Mute'}
          >
            {progress.soundMuted ? <VolumeX size={28} /> : <Volume2 size={28} />}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.tap()
              onOpenPrivacy()
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-orange-900 shadow-md backdrop-blur"
            aria-label="Privacy"
          >
            <Shield size={28} />
          </button>
        </div>
      </header>

      <div className="relative z-10 mt-4 flex min-h-0 flex-1 flex-col justify-center gap-3 overflow-y-auto sm:gap-4">
        {WORLDS.map((world, i) => {
          const isLocked = world.locked && !progress.unlockedWorlds.includes(world.id) && !progress.fullUnlockPurchased
          const stars = progress.starsByScene[world.sceneId] ?? 0

          return (
            <motion.button
              key={world.id}
              type="button"
              initial={{ x: i % 2 === 0 ? -40 : 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.08 * i, type: 'spring', stiffness: 260, damping: 20 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (isLocked) {
                  sound.lock()
                  onLockedWorld()
                  return
                }
                sound.tap()
                onPlayWorld(world.id, world.sceneId)
              }}
              className={`relative flex min-h-[88px] w-full items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-r p-4 text-left shadow-lg ${world.gradient}`}
            >
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/40 text-5xl shadow-inner backdrop-blur-sm">
                {world.emoji}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-2xl font-black text-slate-900 drop-shadow-sm sm:text-3xl">
                  {world.name}
                </span>
                <span className="mt-1 flex items-center gap-2">
                  {isLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/25 px-3 py-1 text-sm font-bold text-white">
                      <Lock size={14} /> {world.priceLabel}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/50 px-3 py-1 text-sm font-bold text-slate-800">
                      Free · Play
                    </span>
                  )}
                  {!isLocked && stars > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: stars }).map((_, si) => (
                        <Star key={si} size={18} fill="currentColor" />
                      ))}
                    </span>
                  )}
                </span>
              </span>
              {isLocked && (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-900/30 text-white">
                  <Lock size={28} />
                </span>
              )}
            </motion.button>
          )
        })}
      </div>

      <StickerBook progress={progress} />
    </div>
  )
}
