import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Confetti } from './Confetti'

type Props = {
  kind: 'third' | 'fifth'
  onDone: () => void
}

export function FindBurst({ kind, onDone }: Props) {
  const title = kind === 'fifth' ? 'All found!' : 'Wow!'
  const subtitle = kind === 'fifth' ? 'Party time!' : 'Keep going!'
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const t = window.setTimeout(() => onDoneRef.current(), kind === 'fifth' ? 850 : 1100)
    return () => window.clearTimeout(t)
  }, [kind])

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
      {kind === 'fifth' && <Confetti />}
      <motion.div
        initial={{ scale: 0.4, opacity: 0, y: 20 }}
        animate={{ scale: [0.4, 1.15, 1], opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: -10 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="rounded-3xl bg-white/95 px-8 py-5 text-center shadow-2xl"
      >
        <p className="text-4xl">{kind === 'fifth' ? '🎉' : '⭐'}</p>
        <p className="mt-1 text-3xl font-black text-amber-600">{title}</p>
        <p className="text-sm font-bold text-slate-500">{subtitle}</p>
      </motion.div>
    </div>
  )
}
