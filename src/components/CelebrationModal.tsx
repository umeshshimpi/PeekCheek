import { motion } from 'framer-motion'
import { Home, RotateCcw, Star } from 'lucide-react'
import { Confetti } from './Confetti'

type Props = {
  stars: number
  hintsUsed: number
  newStickers: number
  onReplay: () => void
  onHome: () => void
}

function starMessage(stars: number, hintsUsed: number) {
  if (stars >= 3) return 'No hints — super star!'
  if (stars === 2) return 'Great job — only 1 hint!'
  if (hintsUsed >= 2) return 'You found them all!'
  return 'You found them!'
}

export function CelebrationModal({ stars, hintsUsed, newStickers, onReplay, onHome }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <Confetti />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        className="relative z-50 w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <p className="text-5xl">🎉</p>
        <h2 className="mt-2 text-3xl font-black text-slate-800">You found them!</h2>
        <p className="mt-1 text-sm font-bold text-slate-500">{starMessage(stars, hintsUsed)}</p>

        <div className="mt-4 flex justify-center gap-2 text-amber-400">
          {Array.from({ length: 3 }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2 + i * 0.12, type: 'spring' }}
            >
              <Star
                size={40}
                fill={i < stars ? 'currentColor' : 'none'}
                className={i < stars ? '' : 'text-slate-200'}
              />
            </motion.span>
          ))}
        </div>

        {newStickers > 0 && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-black text-amber-700"
          >
            +{newStickers} sticker{newStickers > 1 ? 's' : ''} unlocked!
          </motion.p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onHome}
            className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-100 text-lg font-black text-slate-700"
          >
            <Home size={24} /> Home
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-400 text-lg font-black text-amber-950"
          >
            <RotateCcw size={24} /> Again
          </button>
        </div>
      </motion.div>
    </div>
  )
}
