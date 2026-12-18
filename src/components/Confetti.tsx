import { motion } from 'framer-motion'

const PIECES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 7) % 100}%`,
  delay: (i % 8) * 0.05,
  duration: 1.4 + (i % 5) * 0.15,
  color: ['#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#fb7185'][i % 6],
  size: 8 + (i % 4) * 4,
  rotate: (i * 47) % 360,
}))

export function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {PIECES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', opacity: [1, 1, 0], rotate: p.rotate + 180 }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
          className="absolute top-0 rounded-sm"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
          }}
        />
      ))}
    </div>
  )
}
