import { AnimatePresence, motion } from 'framer-motion'
import type { AnimationType, AnimalId, HidingSpotDef } from '../types/game'
import { SquishyAnimal } from './SquishyAnimal'

type Props = {
  spot: HidingSpotDef
  open: boolean
  wiggle: boolean
  animalId: AnimalId | null
  isTarget: boolean
  collected: boolean
  onOpen: () => void
  onCollect: () => void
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
  animalId,
  isTarget,
  collected,
  onOpen,
  onCollect,
}: Props) {
  const variants = flapVariants(spot.animation)

  return (
    <motion.div
      className="absolute"
      style={{
        left: `${spot.x}%`,
        top: `${spot.y}%`,
        width: `${spot.width}%`,
        height: `${spot.height}%`,
        perspective: 600,
      }}
      animate={wiggle ? { rotate: [0, -6, 6, -4, 4, 0], scale: [1, 1.05, 1] } : { rotate: 0, scale: 1 }}
      transition={wiggle ? { duration: 0.7 } : undefined}
    >
      {/* Revealed animal under flap */}
      <AnimatePresence>
        {open && animalId && !collected && (
          <motion.div
            className="absolute inset-[8%] z-0"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.2, opacity: 0, y: 40 }}
          >
            {isTarget ? (
              <SquishyAnimal animalId={animalId} canCollect={!collected} onCollect={onCollect} />
            ) : (
              <SquishyAnimal
                animalId={animalId}
                canCollect={false}
                onCollect={() => undefined}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flap cover */}
      <motion.button
        type="button"
        aria-label={spot.label}
        disabled={open || collected}
        onClick={onOpen}
        className="absolute inset-0 z-10 overflow-hidden rounded-2xl border-2 border-white/50 shadow-md"
        style={{ transformOrigin: spot.animation === 'hinge-open' ? 'left center' : 'center' }}
        variants={variants}
        initial="closed"
        animate={open || collected ? 'open' : 'closed'}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      >
        <div
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200/90 via-orange-200/90 to-rose-200/80"
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), transparent 50%)',
          }}
        >
          <span className="rounded-full bg-white/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-900/70 sm:text-xs">
            Peek!
          </span>
        </div>
      </motion.button>
    </motion.div>
  )
}
