import { useRef, useState } from 'react'
import { motion, useAnimation } from 'framer-motion'
import type { AnimalId } from '../types/game'
import { ANIMALS } from '../data/animals'
import { AnimalSvg } from './AnimalSvg'
import { sound } from '../utils/sound'

type Props = {
  animalId: AnimalId
  onCollect: () => void
  canCollect: boolean
}

export function SquishyAnimal({ animalId, onCollect, canCollect }: Props) {
  const controls = useAnimation()
  const [squishCount, setSquishCount] = useState(0)
  const [smiling, setSmiling] = useState(false)
  const collecting = useRef(false)
  const animal = ANIMALS[animalId]

  const squish = async (side: 'left' | 'right' | 'center') => {
    if (!canCollect || collecting.current) return
    sound.giggle()
    if (animal) sound.animal(animal.soundCue)

    const skew = side === 'left' ? 8 : side === 'right' ? -8 : 0
    const scaleX = side === 'center' ? 1.15 : 1.08
    const scaleY = side === 'center' ? 0.88 : 0.92

    await controls.start({
      scaleX,
      scaleY,
      skewX: skew,
      transition: { type: 'spring', stiffness: 500, damping: 12 },
    })
    await controls.start({
      scaleX: 1,
      scaleY: 1,
      skewX: 0,
      transition: { type: 'spring', stiffness: 300, damping: 10 },
    })

    const next = squishCount + 1
    setSquishCount(next)
    if (next >= 1) {
      collecting.current = true
      setSmiling(true)
      sound.foundCheer()
      onCollect()
    }
  }

  return (
    <motion.div
      animate={controls}
      className="relative h-full w-full"
      initial={{ scale: 0.4, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 14 }}
    >
      <AnimalSvg id={animalId} smiling={smiling} className="h-full w-full drop-shadow-md" />

      {/* Cheek / tug hit zones */}
      <button
        type="button"
        aria-label="Squish left cheek"
        className="absolute left-[8%] top-[45%] h-[35%] w-[28%] rounded-full"
        onPointerDown={(e) => {
          e.stopPropagation()
          void squish('left')
        }}
      />
      <button
        type="button"
        aria-label="Squish right cheek"
        className="absolute right-[8%] top-[45%] h-[35%] w-[28%] rounded-full"
        onPointerDown={(e) => {
          e.stopPropagation()
          void squish('right')
        }}
      />
      <button
        type="button"
        aria-label="Squish face"
        className="absolute left-[30%] top-[35%] h-[40%] w-[40%] rounded-full"
        onPointerDown={(e) => {
          e.stopPropagation()
          void squish('center')
        }}
      />
    </motion.div>
  )
}
