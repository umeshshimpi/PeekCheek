import { motion } from 'framer-motion'
import type { AnimalId, GameProgress } from '../types/game'
import { ALL_ANIMAL_IDS, ANIMALS } from '../data/animals'
import { AnimalSvg } from './AnimalSvg'

type Props = {
  progress: GameProgress
}

export function StickerBook({ progress }: Props) {
  const unlocked = new Set(progress.foundAnimals)
  const count = unlocked.size

  return (
    <div className="relative z-10 mt-3 shrink-0">
      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-sm font-black uppercase tracking-wide text-orange-950/70">
          Sticker Book
        </p>
        <p className="text-sm font-bold text-orange-900/60">
          {count} / {ALL_ANIMAL_IDS.length}
        </p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ALL_ANIMAL_IDS.map((id: AnimalId, i) => {
          const got = unlocked.has(id)
          return (
            <motion.div
              key={id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.04 * i }}
              className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 sm:h-[4.5rem] sm:w-[4.5rem] ${
                got
                  ? 'border-amber-300 bg-white/90 shadow'
                  : 'border-white/40 bg-white/35'
              }`}
            >
              <AnimalSvg
                id={id}
                silhouette={!got}
                smiling={got}
                className={`h-10 w-10 sm:h-11 sm:w-11 ${got ? '' : 'opacity-50'}`}
              />
              {got && (
                <span className="max-w-full truncate px-0.5 text-[8px] font-bold text-slate-600">
                  {ANIMALS[id].name}
                </span>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
