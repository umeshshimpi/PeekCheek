export type AnimationType = 'slide-left' | 'slide-up' | 'hinge-open' | 'fade-pop'

export type AnimalId =
  | 'chipmunk'
  | 'puppy'
  | 'kitten'
  | 'duckling'
  | 'dino'
  | 'teddy'
  | 'bunny'
  | 'frog'

export type WorldId = 'sunny-farm' | 'cozy-bedroom' | 'ocean-reef' | 'mountain-meadow'

export type HidingSpotDef = {
  id: string
  x: number
  y: number
  width: number
  height: number
  animation: AnimationType
  label: string
}

export type AnimalDef = {
  id: AnimalId
  name: string
  color: string
  soundCue: 'squeak' | 'bark' | 'meow' | 'quack' | 'roar' | 'boing' | 'hop' | 'ribbit'
}

export type SceneDef = {
  id: string
  worldId: WorldId
  title: string
  background: 'sunny-farm' | 'cozy-bedroom' | 'ocean-reef' | 'mountain-meadow'
  hidingSpots: HidingSpotDef[]
  animalPool: AnimalId[]
}

export type WorldDef = {
  id: WorldId
  name: string
  emoji: string
  gradient: string
  locked: boolean
  priceLabel: string
  sceneId: string
}

export type PlacedFind = {
  spotId: string
  animalId: AnimalId
  isTarget: boolean
}

export type GameProgress = {
  unlockedWorlds: WorldId[]
  soundMuted: boolean
  starsByScene: Record<string, number>
  foundAnimals: AnimalId[]
  fullUnlockPurchased: boolean
}

export type AppScreen =
  | { name: 'home' }
  | { name: 'scene'; sceneId: string; worldId: WorldId }
