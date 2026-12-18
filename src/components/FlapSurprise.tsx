import { motion, type TargetAndTransition, type Transition } from 'framer-motion'
import type { SurpriseDef } from '../data/surprises'

type Props = {
  surprise: SurpriseDef
}

type Frame = { animate: TargetAndTransition; transition: Transition }

const DURATION = 1.5

function singleFrame(surprise: SurpriseDef): Frame {
  switch (surprise.motion) {
    case 'float':
      return {
        animate: {
          y: ['30%', '-60%', '-180%'],
          x: ['0%', '-12%', '10%'],
          scale: [0.3, 1.1, 1],
          opacity: [0, 1, 0],
        },
        transition: { duration: DURATION, ease: 'easeOut', times: [0, 0.35, 1] },
      }
    case 'flutter':
      return {
        animate: {
          y: ['20%', '-40%', '-90%', '-170%'],
          x: ['0%', '-40%', '35%', '-20%'],
          rotate: [0, -18, 16, -10],
          scaleX: [1, 0.6, 1, 0.6],
          opacity: [0, 1, 1, 0],
        },
        transition: { duration: DURATION, ease: 'easeInOut' },
      }
    case 'pop':
      return {
        animate: { scale: [0, 1.35, 1, 1, 0], y: ['10%', '-20%', '-15%', '-15%', '-25%'], opacity: [0, 1, 1, 1, 0] },
        transition: { duration: DURATION, times: [0, 0.2, 0.35, 0.8, 1] },
      }
    case 'spin':
      return {
        animate: {
          rotate: [0, 360, 720],
          y: ['20%', '-90%', '-150%'],
          scale: [0.4, 1.15, 0.9],
          opacity: [0, 1, 0],
        },
        transition: { duration: DURATION, ease: 'easeOut', times: [0, 0.45, 1] },
      }
    case 'bounce':
      return {
        animate: {
          y: ['-90%', '15%', '-55%', '15%', '-25%', '15%', '15%'],
          scaleY: [1, 0.75, 1.05, 0.8, 1, 0.9, 1],
          opacity: [0, 1, 1, 1, 1, 1, 0],
        },
        transition: { duration: DURATION, times: [0, 0.2, 0.4, 0.55, 0.7, 0.8, 1] },
      }
    case 'puff':
      return {
        animate: { scale: [0.2, 1.5, 1.8], x: ['0%', '20%', '45%'], opacity: [0, 1, 0] },
        transition: { duration: DURATION * 0.9, delay: 0.35, ease: 'easeOut', times: [0, 0.3, 1] },
      }
    default:
      return { animate: { opacity: [0, 1, 0] }, transition: { duration: DURATION } }
  }
}

function particleFrame(surprise: SurpriseDef, i: number, count: number): Frame {
  if (surprise.motion === 'rise') {
    const lane = (i - (count - 1) / 2) * 55
    return {
      animate: {
        y: ['40%', '-220%'],
        x: [`${lane}%`, `${lane + (i % 2 ? 25 : -25)}%`, `${lane}%`],
        scale: [0.3, 1, 0.8],
        opacity: [0, 1, 0],
      },
      transition: { duration: DURATION * 0.9, delay: i * 0.12, ease: 'easeOut' },
    }
  }
  const angle = (i / count) * Math.PI * 2 - Math.PI / 2
  const r = 170
  return {
    animate: {
      x: ['0%', `${Math.cos(angle) * r}%`],
      y: ['0%', `${Math.sin(angle) * r - 30}%`],
      scale: [0, 1.15, 0.7],
      rotate: [0, i % 2 ? 90 : -90],
      opacity: [0, 1, 0],
    },
    transition: { duration: DURATION * 0.85, ease: 'easeOut', times: [0, 0.3, 1] },
  }
}

export function FlapSurprise({ surprise }: Props) {
  const particles = surprise.motion === 'burst' || surprise.motion === 'rise'
  const single = particles ? null : singleFrame(surprise)

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center [container-type:size]">
      {particles ? (
        surprise.emojis.map((emoji, i) => {
          const frame = particleFrame(surprise, i, surprise.emojis.length)
          return (
            <motion.span
              key={i}
              className="absolute leading-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
              style={{ fontSize: 'clamp(18px, 42cqmin, 38px)' }}
              initial={{ opacity: 0 }}
              animate={frame.animate}
              transition={frame.transition}
            >
              {emoji}
            </motion.span>
          )
        })
      ) : (
        <motion.span
          className="absolute leading-none drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
          style={{ fontSize: 'clamp(24px, 70cqmin, 60px)' }}
          initial={{ opacity: 0 }}
          animate={single?.animate}
          transition={single?.transition}
        >
          {surprise.emojis[0]}
        </motion.span>
      )}
    </div>
  )
}
