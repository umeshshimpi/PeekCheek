import type { AnimalId, HidingSpotDef, PlacedFind, SceneDef } from '../types/game'
import { pickN, shuffle } from './random'

const TARGET_COUNT = 5

export function buildRound(scene: SceneDef): {
  targets: AnimalId[]
  placements: PlacedFind[]
} {
  const targets = pickN(scene.animalPool, TARGET_COUNT) as AnimalId[]
  const spots = pickN(scene.hidingSpots, Math.min(scene.hidingSpots.length, TARGET_COUNT + 3))
  const targetSpots = spots.slice(0, targets.length)
  const decoySpots = spots.slice(targets.length)

  const placements: PlacedFind[] = targets.map((animalId, i) => ({
    spotId: targetSpots[i].id,
    animalId,
    isTarget: true,
  }))

  const decoyPool = shuffle(scene.animalPool.filter((id) => !targets.includes(id)))
  decoySpots.forEach((spot, i) => {
    const animalId = (decoyPool[i % Math.max(decoyPool.length, 1)] ?? scene.animalPool[0]) as AnimalId
    placements.push({
      spotId: spot.id,
      animalId,
      isTarget: false,
    })
  })

  return { targets, placements }
}

export function getSpot(scene: SceneDef, spotId: string): HidingSpotDef | undefined {
  return scene.hidingSpots.find((s) => s.id === spotId)
}
