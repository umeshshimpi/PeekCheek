import { AnimatePresence, motion } from 'framer-motion'
import type { AnimationType, AnimalId, HidingSpotDef } from '../types/game'
import type { SurpriseDef } from '../data/surprises'
import { AnimalSvg } from './AnimalSvg'
import { FlapCover } from './FlapCover'
import { FlapSurprise } from './FlapSurprise'
import { SquishyAnimal } from './SquishyAnimal'

export type PeekDirection = 'top' | 'left' | 'right'

type Props = {
  spot: HidingSpotDef
  open: boolean
  wiggle: boolean
  idleTease: boolean
  animalId: AnimalId | null
  isTarget: boolean
  collected: boolean
  surprise: { def: SurpriseDef; key: number } | null
  peek: PeekDirection | null
  onOpen: () => void
  onCollect: () => void
}

function peekKeyframes(dir: PeekDirection) {
  switch (dir) {
    case 'top':
      return { y: ['0%', '-58%', '-48%', '-58%', '0%'], rotate: [0, -6, 6, -4, 0] }
    case 'left':
      return { x: ['0%', '-62%', '-52%', '-62%', '0%'], rotate: [0, -14, -8, -14, 0] }
    case 'right':
      return { x: ['0%', '62%', '52%', '62%', '0%'], rotate: [0, 14, 8, 14, 0] }
  }
}

function flapVariants(animation: AnimationType) {
  switch (animation) {
    case 'slide-left':
      return {
        closed: { x: '0%', opacity: 1 },
        open: { x: '-110%', opacity: 0.15 },
      }
    case 'slide-up':
      return {
        closed: { y: '0%', opacity: 1 },
        open: { y: '-110%', opacity: 0.15 },
      }
    case 'hinge-open':
      return {
        closed: { rotateY: 0, opacity: 1 },
        open: { rotateY: -75, opacity: 0.35 },
      }
    case 'fade-pop':
      return {
        closed: { scale: 1, opacity: 1 },
        open: { scale: 0.2, opacity: 0 },
      }
  }
}

export function HidingSpot({
  spot,
  open,
  wiggle,
  idleTease,
  animalId,
  isTarget,
  collected,
  surprise,
  peek,
  onOpen,
  onCollect,
}: Props) {
  const variants = flapVariants(spot.animation)
  const tease = !open && !collected && (wiggle || idleTease)
  const peeking = Boolean(peek && animalId && !open && !collected)

  return (
    <motion.div
      className="absolute"
      style={{
        left: `${spot.x}%`,
        top: `${spot.y}%`,
        width: `${spot.width}%`,
        height: `${spot.height}%`,
        perspective: 600,
        zIndex: (open && !collected) || peeking ? 20 : undefined,
      }}
      animate={
        tease
          ? { rotate: [0, -5, 5, -3, 3, 0], scale: [1, 1.04, 1] }
          : peeking
            ? { rotate: [0, 2, -2, 0], scale: [1, 1.03, 1] }
            : { rotate: 0, scale: 1 }
      }
      transition={tease ? { duration: wiggle ? 0.7 : 1.1 } : peeking ? { duration: 0.5, delay: 0.25 } : undefined}
    >
      <AnimatePresence>
        {open && animalId && !collected && (
          <motion.div
            className="absolute inset-[8%] z-0"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.2, opacity: 0, y: 40 }}
          >
            <SquishyAnimal
              animalId={animalId}
              canCollect={isTarget && !collected}
              onCollect={isTarget ? onCollect : () => undefined}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {peeking && peek && animalId && (
        <motion.button
          type="button"
          aria-label={`Something is peeking from the ${spot.label}`}
          className="absolute inset-[10%] z-0"
          initial={{ x: '0%', y: '0%' }}
          animate={peekKeyframes(peek)}
          transition={{ duration: 1.7, times: [0, 0.22, 0.5, 0.75, 1], ease: 'easeInOut' }}
          onClick={onOpen}
        >
          <AnimalSvg id={animalId} className="h-full w-full drop-shadow-md" />
        </motion.button>
      )}

      {open && !animalId && surprise && <FlapSurprise key={surprise.key} surprise={surprise.def} />}

      <motion.button
        type="button"
        aria-label={spot.label}
        disabled={open || collected}
        onClick={onOpen}
        className={`absolute inset-0 z-10 overflow-hidden rounded-2xl border-2 border-white/55 shadow-lg ${
          open || collected ? 'pointer-events-none' : ''
        }`}
        style={{ transformOrigin: spot.animation === 'hinge-open' ? 'left center' : 'center' }}
        variants={variants}
        initial="closed"
        animate={open || collected ? 'open' : 'closed'}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      >
        <FlapCover spotId={spot.id} />
        {idleTease && !wiggle && !open && (
          <motion.span
            className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-amber-300"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        )}
      </motion.button>
    </motion.div>
  )
}
